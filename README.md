# Newsletter PopUp — Shopify App

A full-featured **Shopify Embedded App** & **Theme App Extension** for creating, customizing, and tracking high-converting storefront newsletter popups with real-time live preview, smooth animations, per-user display limits, and dynamic subscriber analytics.

---

## Screenshots

> Add or capture screenshots at `docs/screenshots/studio-home.png` and `docs/screenshots/analytics.png` to display them here.

| Newsletter PopUp Studio (Home) | Subscriber Analytics |
| --- | --- |
| ![Newsletter PopUp Studio](docs/screenshots/studio-home.png) | ![Subscriber Analytics](docs/screenshots/analytics.png) |

---

## Key Features

### 1. Newsletter PopUp Studio (`/app` — Home Route)
- **One-Click Theme Activation:** **"Select & Enable in Theme"** button deep-links directly to the Shopify Theme Editor's **App Embeds** panel (`themes/current/editor?context=apps&activateAppId=.../newsletter-popup`) so merchants can enable the popup in one click.
- **Content Customization:**
  - Heading text, subtitle/description, email input placeholder, submit button label
  - Custom success message and optional **Discount Code** revealed after signup
- **Full Color Controls:**
  - Popup background, backdrop overlay color, heading color, subtitle color
  - Input background, input text, input border color
  - Button background, button text color, close icon color
- **Typography Controls:**
  - Individual **font size** sliders for Heading (`16px–44px`), Subtitle (`11px–24px`), Input (`12px–20px`), and Button (`12px–22px`)
  - **Font weight** selectors (`300` Light to `800` Extra Bold) for Heading, Subtitle, and Button
- **Layout, Timing & Per-User Limits:**
  - Enable/disable popup toggle
  - Backdrop overlay opacity, popup max width, popup border radius, input/button radius, inner padding
  - Show delay (`0s–30s`)
  - **Per-User Display Limit:** `1`, `2`, `3`, `5`, `10` times total, or `Unlimited` (tracked in `localStorage`)
  - **Show Frequency:** Once per session, once per day (24h), once every 7 days, once every 30 days, or every page load (automatically stops showing once subscribed)
- **Smooth Animations & Live Preview:**
  - 4 animation presets: **Fade & Scale**, **Slide Up**, **Slide Down**, **Spring Bounce** + configurable animation speed (`150ms–800ms`)
  - Sticky **Live Storefront Preview** with **Replay Animation**, Form/Success view toggle, animated SVG checkmark, and one-click discount code copy

### 2. Storefront Theme App Extension (`extensions/newsletter-popup`)
- Lightweight Liquid + vanilla JS app embed (`blocks/newsletter-popup.liquid`, target: `body`)
- Reads live configuration directly from **Shop Metafields** (`shop.metafields.newsletter_popup.settings.value`) with zero extra storefront API roundtrips
- Smooth entry/exit animations, focus states, and animated success state with **Copy Discount Code** button
- Submits emails both to Shopify's native `/contact` customer newsletter form and to the app's App Proxy (`/apps/newsletter-popup/subscribe`) for analytics

### 3. Dynamic Subscriber Analytics (`/app/analytics`)
- **Period Breakdown:** Switch dynamically between **Per Day** (24-hour breakdown), **Per Week** (7-day breakdown), **Per Month** (daily breakdown), and **Per Year** (12-month breakdown)
- **Dynamic Date Picker:** Inspect subscriber counts and charts for **any date** at any time, with a quick **Today** button
- **Interactive Bar Chart & KPI Cards:** Summary counts for Day, Week, Month, Year, and All-Time Total + hover tooltips on every bar
- **Subscriber Table & CSV Export:** View subscriber emails, discount codes, and timestamps for the selected period, and export to CSV

---

## Tech Stack

- **Framework:** [React Router v7](https://reactrouter.com/) + [Vite](https://vite.dev/) + TypeScript
- **Shopify Integration:** `@shopify/shopify-app-react-router`, `@shopify/app-bridge-react`, Polaris Web Components, Shopify Theme App Extension, Shopify App Proxy (`write_app_proxy`)
- **Database:** [Prisma ORM](https://www.prisma.io/) (SQLite `prisma/dev.sqlite` by default; persistent volume supported via Docker)
- **Deployment:** Docker (`Dockerfile`) ready for Railway / Render / Fly.io + `shopify app deploy` for extensions & config

---

## Project Structure

```text
├── app/
│   ├── components/
│   │   └── PopupCustomizer.tsx       # Admin Studio UI & Live Preview
│   ├── routes/
│   │   ├── app.tsx                   # Embedded AppProvider & navigation
│   │   ├── app._index.tsx            # Home route (Studio + Shop Metafield sync)
│   │   ├── app.analytics.tsx         # Dynamic Per Day/Week/Month/Year Analytics
│   │   ├── proxy.subscribe.tsx       # App Proxy endpoint for storefront signups
│   │   ├── auth.$.tsx                # Shopify OAuth / session token handler
│   │   └── webhooks.*.tsx            # App lifecycle webhooks
│   ├── types/
│   │   └── popup-settings.ts         # Shared PopupSettings types & defaults
│   ├── db.server.ts                  # Prisma client singleton
│   └── shopify.server.ts             # Shopify app server configuration
├── extensions/
│   └── newsletter-popup/
│       ├── shopify.extension.toml    # Theme App Extension config
│       └── blocks/
│           └── newsletter-popup.liquid
├── prisma/
│   ├── schema.prisma                 # Session & Subscriber models
│   └── migrations/                   # SQLite migrations
├── Dockerfile                        # Production container build
├── shopify.app.toml                  # Shopify app config, scopes & app proxy
└── shopify.web.toml                  # Shopify CLI web process commands
```

---

## Run Locally (Step-by-Step Guide)

### Prerequisites
- **Node.js** `>= 22.12` ([nodejs.org](https://nodejs.org/))
- **npm** (included with Node.js)
- **Git**
- **Shopify CLI** (`npm install -g @shopify/cli`)
- A **Shopify Partner / Dev Dashboard** account and a **Development Store**

*(Windows PowerShell note: if script execution is blocked, run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force` once.)*

### Step 1: Clone the Repository
```bash
git clone https://github.com/Robin-Ibn-Nur/Shopify-Newsletter-PopUp-app.git
cd Shopify-Newsletter-PopUp-app
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Initialize Database (Prisma)
```bash
npm run setup
```
This runs `prisma generate && prisma migrate deploy` and creates `prisma/dev.sqlite`.

### Step 4: Link Your Own Shopify Partner App
If you are running this on your own Shopify Partner account, link it to create/select your app in your Partner organization:
```bash
npm run config:link
```
*(Or pass `--reset` during `npm run dev` to select your own organization, app, and development store.)*

### Step 5: Start Local Development Server
```bash
npm run dev
```
- Shopify CLI will start a Cloudflare tunnel, update your dev preview URLs, run `react-router dev`, and register the `newsletter-popup` Theme App Extension.
- Press **`p`** in the terminal to open the app preview in your development store's Shopify Admin, then click **Install** when prompted.

### Step 6: Enable the Popup in Your Theme
1. Inside the app (**Home → Newsletter PopUp Studio**), customize your text, colors, typography, and animation.
2. Click **Save Settings**.
3. Click **Select & Enable in Theme** — this opens the Theme Editor directly to **App embeds**.
4. Toggle **Newsletter PopUp** **ON** and click **Save** in the Theme Editor.

---

## Deploying to Production (Railway + Shopify)

1. **Host the Node.js Backend (e.g., Railway):**
   - Connect your GitHub repo (uses `Dockerfile` automatically).
   - Add a persistent Volume mounted at `/app/prisma` (so `dev.sqlite` persists across redeploys).
   - Generate a public domain on port `3000`.
   - Set environment variables:
     - `PORT=3000`
     - `SHOPIFY_API_KEY=<your-client-id>`
     - `SHOPIFY_API_SECRET=<your-client-secret>`
     - `SCOPES=write_products,write_app_proxy`
     - `SHOPIFY_APP_URL=https://<your-live-domain>`
2. **Update `shopify.app.toml`:**
   - Set `application_url`, `[auth] redirect_urls`, and `[app_proxy] url` to your live domain.
3. **Deploy App Config & Theme Extension to Shopify:**
   ```bash
   npm run deploy
   ```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Shopify CLI dev tunnel, Prisma, and React Router dev server |
| `npm run setup` | Generate Prisma Client and apply database migrations |
| `npm run typecheck` | Run React Router typegen and TypeScript compiler check |
| `npm run build` | Build production client and SSR server bundles |
| `npm run deploy` | Deploy app configuration and Theme App Extension to Shopify |
| `npm run lint` | Run ESLint across the repository |
