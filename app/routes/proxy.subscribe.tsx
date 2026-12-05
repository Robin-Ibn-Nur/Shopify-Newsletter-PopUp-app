import type { ActionFunctionArgs } from "react-router";
import prisma from "../db.server";
import { authenticate } from "../shopify.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.public.appProxy(request);
  const url = new URL(request.url);
  const shop = session?.shop || url.searchParams.get("shop") || "";

  if (!shop) {
    return Response.json(
      { ok: false, error: "Missing shop context" },
      { status: 400 },
    );
  }

  let email = "";
  let discountCode: string | null = null;

  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = (await request.json()) as {
      email?: string;
      discountCode?: string;
    };
    email = (body.email || "").trim().toLowerCase();
    discountCode = body.discountCode?.trim() || null;
  } else {
    const formData = await request.formData();
    email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();
    const code = String(formData.get("discountCode") || "").trim();
    discountCode = code || null;
  }

  if (!email || !email.includes("@")) {
    return Response.json(
      { ok: false, error: "Invalid email address" },
      { status: 400 },
    );
  }

  await prisma.subscriber.upsert({
    where: {
      shop_email: { shop, email },
    },
    update: {
      discountCode,
    },
    create: {
      shop,
      email,
      discountCode,
    },
  });

  return Response.json({ ok: true });
};
