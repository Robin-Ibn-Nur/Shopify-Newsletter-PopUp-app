import { useEffect, useState } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { useFetcher, useLoaderData } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { PopupCustomizer } from "../components/PopupCustomizer";
import {
  DEFAULT_POPUP_SETTINGS,
  type PopupSettings,
} from "../types/popup-settings";

const METAFIELD_NAMESPACE = "newsletter_popup";
const METAFIELD_KEY = "settings";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);

  const response = await admin.graphql(
    `#graphql
      query GetNewsletterPopupSettings($namespace: String!, $key: String!) {
        shop {
          id
          metafield(namespace: $namespace, key: $key) {
            value
          }
        }
      }`,
    {
      variables: {
        namespace: METAFIELD_NAMESPACE,
        key: METAFIELD_KEY,
      },
    },
  );

  const json = await response.json();
  const rawValue = json.data?.shop?.metafield?.value;

  let settings: PopupSettings = DEFAULT_POPUP_SETTINGS;
  if (rawValue) {
    try {
      settings = { ...DEFAULT_POPUP_SETTINGS, ...JSON.parse(rawValue) };
    } catch {
      settings = DEFAULT_POPUP_SETTINGS;
    }
  }

  const shopHandle = session.shop.replace(".myshopify.com", "");
  const apiKey = process.env.SHOPIFY_API_KEY || "";
  const themeEditorUrl = `https://admin.shopify.com/store/${shopHandle}/themes/current/editor?context=apps&activateAppId=${apiKey}/newsletter-popup`;

  return { settings, themeEditorUrl };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const rawSettings = formData.get("settings");

  if (typeof rawSettings !== "string") {
    return { ok: false, error: "Invalid settings payload" };
  }

  let parsed: PopupSettings;
  try {
    parsed = { ...DEFAULT_POPUP_SETTINGS, ...JSON.parse(rawSettings) };
  } catch {
    return { ok: false, error: "Could not parse settings JSON" };
  }

  const shopRes = await admin.graphql(`#graphql
    query GetShopId {
      shop {
        id
      }
    }
  `);
  const shopJson = await shopRes.json();
  const shopId = shopJson.data?.shop?.id;

  if (!shopId) {
    return { ok: false, error: "Could not resolve shop ID" };
  }

  const saveRes = await admin.graphql(
    `#graphql
      mutation SaveNewsletterPopupSettings($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields {
            id
            namespace
            key
          }
          userErrors {
            field
            message
          }
        }
      }`,
    {
      variables: {
        metafields: [
          {
            ownerId: shopId,
            namespace: METAFIELD_NAMESPACE,
            key: METAFIELD_KEY,
            type: "json",
            value: JSON.stringify(parsed),
          },
        ],
      },
    },
  );

  const saveJson = await saveRes.json();
  const userErrors = saveJson.data?.metafieldsSet?.userErrors ?? [];

  if (userErrors.length > 0) {
    return {
      ok: false,
      error: userErrors.map((e: { message: string }) => e.message).join(", "),
    };
  }

  return { ok: true, settings: parsed };
};

export default function Index() {
  const { settings: initialSettings, themeEditorUrl } =
    useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();

  const [settings, setSettings] = useState<PopupSettings>(initialSettings);

  useEffect(() => {
    setSettings(initialSettings);
  }, [initialSettings]);

  const isSaving =
    ["loading", "submitting"].includes(fetcher.state) &&
    fetcher.formMethod === "POST";

  useEffect(() => {
    if (fetcher.state !== "idle" || !fetcher.data) return;
    if (fetcher.data.ok) {
      shopify.toast.show("Popup settings saved & synced to theme!");
    } else if (fetcher.data.error) {
      shopify.toast.show(fetcher.data.error, { isError: true });
    }
  }, [fetcher.state, fetcher.data, shopify]);

  const handleSave = () => {
    fetcher.submit(
      { settings: JSON.stringify(settings) },
      { method: "POST" },
    );
  };

  const handleReset = () => {
    setSettings(DEFAULT_POPUP_SETTINGS);
  };

  return (
    <s-page heading="Newsletter PopUp Studio">
      <div style={{ padding: "8px 0 32px 0" }}>
        <PopupCustomizer
          settings={settings}
          onChange={setSettings}
          onSave={handleSave}
          onReset={handleReset}
          isSaving={isSaving}
          themeEditorUrl={themeEditorUrl}
        />
      </div>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
