# CloudAPI - Usage-Based Billing Demo

A Next.js demo app showcasing usage-based billing with **Stripe** (payments/invoicing) and **Metronome** (usage metering/rating).

**Demo use case**: A fictional AI inference platform that charges customers per API request and per token consumed.

## Tech Stack

- Next.js 16 (App Router)
- Stripe SDK (customers, checkout, invoices)
- Metronome SDK (usage events, billable metrics, contracts)
- Tailwind CSS + shadcn/ui
- Deployed on Vercel

## Quick Start

```bash
npm install
cp .env.local.example .env.local
# Fill in your credentials (see below)
npm run dev
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `STRIPE_SECRET_KEY` | Stripe test mode secret key |
| `STRIPE_PUBLISHABLE_KEY` | Stripe test mode publishable key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `METRONOME_API_KEY` | Metronome API bearer token |
| `METRONOME_WEBHOOK_SECRET` | Metronome webhook secret |
| `SESSION_SECRET` | 32-char hex string for cookie signing (`openssl rand -hex 32`) |
| `METRONOME_RATE_CARD_ID` | Populated by setup script |

---

## Metronome Setup

### 1. Create a Metronome account

1. Go to https://signup.metronome.com
2. Fill in your details (name, email, company)
3. The onboarding wizard will walk you through a few steps (subscription, usage, prices, etc.). You can either click "Next" through all of them (it will create some default resources like a rate card, sample customer, contract, and usage events), or press the X button to skip it entirely. Either way is fine.

### 2. Connect Stripe

Metronome creates a Stripe connected account during this step. Your Stripe API keys should come from this connected account.

1. In the Metronome dashboard, go to **Connections > Integrations**
2. Find Stripe and click "Connect" - this uses OAuth and creates a connected account
3. Confirm the connection is active
4. Copy the Stripe API keys from the connected account and set them in `.env.local`:
   - `STRIPE_SECRET_KEY`
   - `STRIPE_PUBLISHABLE_KEY`

### 3. Create a Metronome API token

1. In the Metronome dashboard, go to **Connections > API tokens & webhooks**
2. Click **+ Add**, give it a name, select **Admin** as the permission level, and click **Create new token**
3. Copy the token immediately (it won't be shown again)
4. Set it as `METRONOME_API_KEY` in `.env.local`

### 4. Configure billing (choose one)

**Option A: Run the setup script** (recommended - creates our specific CloudAPI config)

```bash
npm run metronome:setup
```

**Option B: Use the resources from onboarding**

If you prefer to use the rate card and products created by the Metronome onboarding wizard, just copy the rate card ID from the Metronome dashboard and add it to `.env.local` as `METRONOME_RATE_CARD_ID`. Note that the pricing and metric names may differ from what our app expects.

This creates:

- **Billable metrics**
  - `API Requests` (COUNT of `api_request` events)
  - `Input Tokens` (SUM of `tokens_input` property)
  - `Output Tokens` (SUM of `tokens_output` property)
- **Products** (one per metric, type: USAGE)
- **Rate card** ("CloudAPI Pay-as-you-go") with rates:
  - API Requests: $0.001/request
  - Input Tokens: $0.00001/token ($0.01 per 1K)
  - Output Tokens: $0.00003/token ($0.03 per 1K)

After the script completes, copy the outputted `METRONOME_RATE_CARD_ID` into your `.env.local`.

**To reset and start fresh:**

```bash
npm run metronome:cleanup
```

This archives all rate cards, products, and billable metrics. You can then re-run `metronome:setup`.

### 5. Verify

1. Start the app: `npm run dev`
2. Sign up a test customer at http://localhost:3000/signup
3. Go to the Playground and send some usage events
4. Check the Metronome dashboard to confirm events are being ingested

---

## Metronome Concepts

| Concept | Description |
|---------|-------------|
| **Billable metric** | Defines what to count from raw usage events (e.g. SUM of tokens) |
| **Product** | A line item on an invoice, linked to a billable metric |
| **Rate card** | A price list - defines default pricing per product |
| **Contract** | Assigns a rate card to a customer for a billing period |
| **Usage event** | A raw event sent via the ingest API (e.g. one API call) |

### Data flow

```
Usage Event --> Billable Metric --> Product --> Rate Card --> Invoice --> Stripe
```

1. App sends usage events to Metronome
2. Metronome aggregates events against billable metrics
3. At billing cycle end, Metronome applies rate card pricing
4. Metronome creates invoice line items in Stripe
5. Stripe collects payment from the customer

---

## Project Structure

```
src/
  app/
    page.tsx              - Landing page
    signup/               - Customer signup
    login/                - Email-based login
    dashboard/            - Usage overview + billing
    playground/           - Simulate API usage events
    admin/                - View all customers
    api/
      auth/               - Signup, login, logout
      usage/              - Ingest events, get current usage
      invoices/           - List invoices from Metronome
      webhooks/           - Stripe + Metronome webhook handlers
      admin/              - Admin endpoints
  lib/
    stripe.ts             - Stripe client
    metronome.ts          - Metronome client
    session.ts            - Cookie session management
scripts/
  setup-metronome.mjs     - Bootstrap Metronome config
  cleanup-metronome.mjs   - Archive all Metronome resources
```

---

## Reference Documentation

### Stripe + Metronome Integration

| Resource | Description |
|----------|-------------|
| [How Metronome works with Stripe](https://docs.stripe.com/billing/how-metronome-works-with-stripe) | Official Stripe doc explaining the integration architecture, invoice flow, payment sync, and supported pricing models |
| [Stripe Usage-Based Billing](https://docs.stripe.com/billing/usage-based) | Stripe's UBB landing page - recommends Metronome for all new integrations |

### Metronome Documentation

| Resource | Description |
|----------|-------------|
| [Metronome Docs](https://docs.metronome.com) | Main documentation hub - guides for pay-as-you-go, enterprise commits, subscriptions with usage, and pre-paid credits |
| [How Metronome Works](https://docs.metronome.com/how-metronome-works) | Core concepts: Price x Quantity x Commercial Model. Explains billable metrics, products, rate cards, and contracts |
| [API Authentication](https://docs.metronome.com/api-reference/authentication) | How to create and manage API tokens (Connections > API tokens & webhooks) |
| [SDKs](https://docs.metronome.com/developer-resources/sdks) | Official SDKs for Node.js, Python, Go, and Ruby. Includes installation and usage examples |
| [OpenAPI Spec](https://docs.metronome.com/openapi.json) | Full API schema - useful for understanding request/response formats |

### Metronome API Endpoints Used

| Endpoint | Purpose |
|----------|---------|
| `POST /v1/billable-metrics/create` | Create billable metrics (COUNT, SUM aggregations) |
| `POST /v1/contract-pricing/products/create` | Create products linked to billable metrics |
| `POST /v1/contract-pricing/rate-cards/create` | Create rate cards (price lists) |
| `POST /v1/contract-pricing/rate-cards/rates/addMany` | Add pricing rates to a rate card |
| `POST /v1/customers/create` | Create customers with billing provider config |
| `POST /v1/contracts/create` | Assign a rate card to a customer |
| `POST /v1/usage/ingest` | Send usage events (up to 100K events/sec) |
| `POST /v1/customers/listBillableMetrics` | Get metrics active on a customer's plan |
| `GET /v1/customers/{id}/invoices` | List invoices for a customer |

### Stripe API Endpoints Used

| Endpoint | Purpose |
|----------|---------|
| `POST /v1/customers` | Create customers (used as the primary data store) |
| `GET /v1/customers` | List/search customers by email for login |
| `POST /v1/checkout/sessions` | Create setup-mode sessions to save payment methods |
| Webhooks: `invoice.paid`, `invoice.payment_failed` | Track payment outcomes from Metronome-generated invoices |
