# Implementation Notes

Technical decisions, gotchas, and context for anyone (human or LLM) working on this codebase.

## Tech Stack

| Layer | Choice | Notes |
|-------|--------|-------|
| Framework | Next.js 16 (App Router) | Server components + client components |
| Runtime | Node.js | Vercel serverless functions |
| Styling | Tailwind CSS 4 + shadcn/ui | Dark theme with oklch colours |
| Auth | iron-session | Signed HTTP-only cookie, no database |
| Metronome SDK | `@metronome/sdk` v3.4.1 | All resources under `client.v1.*` namespace |
| Stripe SDK | `stripe` v22.0.1 | API version 2026-03-25.dahlia |
| Font | DM Sans (body) + JetBrains Mono (code) | via next/font/google |

## Architecture Decisions

### No Database

Stripe is the customer store. Metronome holds all billing/usage state. The session cookie bridges the two. This eliminates an entire layer of infrastructure for a demo app.

### Lazy SDK Initialisation (Proxy Pattern)

Both `src/lib/stripe.ts` and `src/lib/metronome.ts` use a JavaScript Proxy to defer client construction until first use. This prevents build failures when environment variables are not set (e.g. during `next build` in CI without secrets).

```typescript
export const stripe = new Proxy({} as Stripe, {
  get(_, prop) {
    return (getClient() as unknown as Record<string | symbol, unknown>)[prop];
  },
});
```

### Contract-Based Billing (not Plan-Based)

Customers are assigned a rate card via a Metronome **contract**, not a plan. This has implications:
- `listBillableMetrics` with `on_current_plan: true` does NOT work - it throws "Customer is not on a plan"
- Use `metronome.v1.usage.list` to fetch actual usage quantities

## API Routes - Detailed Implementation

### POST `/api/auth/signup`

Creates a customer in both Stripe and Metronome, links them, creates a billing contract, and starts a Stripe Checkout session to collect a payment method.

**Flow:**
1. Create Stripe customer
2. Create Metronome customer with billing provider config
3. Store Metronome ID in Stripe customer metadata
4. Create Metronome contract (assigns rate card to customer)
5. Create Stripe Checkout session (setup mode)
6. Save session cookie

**Stripe SDK calls:**

```typescript
// 1. Check for existing customer
const existing = await stripe.customers.list({ email, limit: 1 });

// 2. Create Stripe customer
const stripeCustomer = await stripe.customers.create({
  name,
  email,
  metadata: { source: "cloudapi-demo" },
});

// 3. Store Metronome customer ID in Stripe metadata
await stripe.customers.update(stripeCustomer.id, {
  metadata: {
    source: "cloudapi-demo",
    metronome_customer_id: metronomeCustomer.data.id,
  },
});

// 4. Create Checkout session to save a payment method
const checkoutSession = await stripe.checkout.sessions.create({
  customer: stripeCustomer.id,
  mode: "setup",
  payment_method_types: ["card"],
  success_url: `${origin}/dashboard?setup=complete`,
  cancel_url: `${origin}/signup?setup=cancelled`,
});
```

**Metronome SDK calls:**

```typescript
// 1. Create Metronome customer linked to Stripe
const metronomeCustomer = await metronome.v1.customers.create({
  name,
  ingest_aliases: [stripeCustomer.id],
  customer_billing_provider_configurations: [{
    billing_provider: "stripe",
    configuration: {
      stripe_customer_id: stripeCustomer.id,
      stripe_collection_method: "charge_automatically",
    },
    delivery_method: "direct_to_billing_provider",
  }],
});

// 2. Create contract (assigns rate card, starts billing)
const startingAt = new Date();
startingAt.setMinutes(0, 0, 0); // must be on hour boundary
await metronome.v1.contracts.create({
  customer_id: metronomeCustomer.data.id,
  starting_at: startingAt.toISOString(),
  rate_card_id: process.env.METRONOME_RATE_CARD_ID,
});
```

---

### POST `/api/auth/login`

Looks up a Stripe customer by email and sets the session cookie. Stripe is the customer database.

**Stripe SDK calls:**

```typescript
const customers = await stripe.customers.list({ email, limit: 1 });
// customer.metadata.metronome_customer_id contains the Metronome link
```

---

### POST `/api/auth/logout`

Destroys the iron-session cookie and redirects to `/`.

---

### POST `/api/usage/ingest`

Sends a usage event to Metronome. Each event represents one API call with token counts.

**Metronome SDK calls:**

```typescript
const event = {
  transaction_id: uuidv4(),          // unique ID for deduplication
  customer_id: session.metronomeCustomerId,
  event_type: "api_request",         // matches billable metric filter
  timestamp: new Date().toISOString(),
  properties: {
    model: "gpt-4",                  // informational
    tokens_input: String(500),       // must be strings
    tokens_output: String(200),      // must be strings
  },
};

await metronome.v1.usage.ingest({ usage: [event] });
```

**Important:** Property values must be strings, even for numeric values. Metronome parses them based on the billable metric's aggregation_key type.

---

### GET `/api/usage/current`

Fetches aggregated usage for the current billing period. Returns the total value for each billable metric.

**Metronome SDK calls:**

```typescript
// Dates MUST be UTC midnight
const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
const endOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));

// Returns an async iterator - one item per billable metric
for await (const item of metronome.v1.usage.list({
  customer_ids: [session.metronomeCustomerId],
  starting_on: startOfMonth.toISOString(),   // "2026-05-01T00:00:00.000Z"
  ending_before: endOfToday.toISOString(),   // "2026-05-15T00:00:00.000Z"
  window_size: "NONE",                       // single aggregate, not daily/hourly
})) {
  // item.billable_metric_name = "API Requests"
  // item.billable_metric_id = "uuid"
  // item.value = 42
}
```

**Response shape:**

```json
{
  "usage": [
    { "billable_metric_id": "...", "billable_metric_name": "API Requests", "value": 42 },
    { "billable_metric_id": "...", "billable_metric_name": "Input Tokens", "value": 21000 },
    { "billable_metric_id": "...", "billable_metric_name": "Output Tokens", "value": 8400 }
  ],
  "period": { "start": "2026-05-01T00:00:00.000Z", "end": "2026-05-14T10:30:00.000Z" }
}
```

---

### GET `/api/invoices`

Lists all invoices for the logged-in customer from Metronome.

**Metronome SDK calls:**

```typescript
const invoices = await metronome.v1.customers.invoices.list({
  customer_id: session.metronomeCustomerId,
});
// invoices.data = array of invoice objects
```

---

### GET `/api/admin/customers`

Lists all Stripe customers created by this app (filtered by metadata).

**Stripe SDK calls:**

```typescript
const customers = await stripe.customers.list({ limit: 100 });
// Filter client-side: customer.metadata.source === "cloudapi-demo"
```

---

### POST `/api/webhooks/stripe`

Handles incoming Stripe webhook events. Verifies the signature before processing.

**Stripe SDK calls:**

```typescript
// Verify webhook signature
const event = stripe.webhooks.constructEvent(
  body,           // raw request body as string
  signature,      // stripe-signature header
  process.env.STRIPE_WEBHOOK_SECRET!
);
```

**Handled events:**
- `invoice.paid` - payment successful (logged)
- `invoice.payment_failed` - payment failed (logged)
- `checkout.session.completed` - customer saved payment method (logged)

---

### POST `/api/webhooks/metronome`

Handles incoming Metronome webhook events. No signature verification in current implementation.

**Handled events:**
- `alert.triggered` - usage alert threshold reached (logged)
- `invoice.finalized` - Metronome finalised an invoice (logged)

---

## Setup Script Implementation

### `scripts/setup-metronome.mjs`

Creates the full billing configuration via Metronome API calls in sequence:

```javascript
// 1. Create billable metrics
const apiRequests = await client.v1.billableMetrics.create({
  name: "API Requests",
  aggregation_type: "count",
  event_type_filter: { in_values: ["api_request"] },
});

const inputTokens = await client.v1.billableMetrics.create({
  name: "Input Tokens",
  aggregation_type: "sum",
  aggregation_key: "tokens_input",
  event_type_filter: { in_values: ["api_request"] },
  property_filters: [{ name: "tokens_input", exists: true }],
});

// 2. Create products (one per metric)
const product = await client.v1.contracts.products.create({
  name: "API Requests",
  type: "USAGE",
  billable_metric_id: apiRequests.data.id,
});

// 3. Create rate card
const rateCard = await client.v1.contracts.rateCards.create({
  name: "CloudAPI Pay-as-you-go",
});

// 4. Add rates to the rate card
const startingAt = new Date();
startingAt.setMinutes(0, 0, 0); // hour boundary required
await client.v1.contracts.rateCards.rates.addMany({
  rate_card_id: rateCard.data.id,
  rates: [
    {
      product_id: apiRequestsProduct.data.id,
      starting_at: startingAt.toISOString(),
      entitled: true,
      rate: { rate_type: "flat", price: 0.001 },
    },
    // ... more rates
  ],
});
```

### `scripts/cleanup-metronome.mjs`

Archives all resources in dependency order:

```javascript
// 1. Archive rate cards (they reference products)
const rateCards = await client.v1.contracts.rateCards.list({ body: {} });
for await (const rc of rateCards) {
  await client.v1.contracts.rateCards.archive({ id: rc.id });
}

// 2. Archive products
const products = await client.v1.contracts.products.list({ body: {} });
for await (const product of products) {
  await client.v1.contracts.products.archive({ product_id: product.id });
}

// 3. Archive billable metrics
const metrics = await client.v1.billableMetrics.list();
for await (const metric of metrics) {
  await client.v1.billableMetrics.archive({ id: metric.id });
}
```

---

## Metronome SDK Gotchas

These are non-obvious behaviours discovered during implementation. Critical for any LLM agent working with this SDK.

### 1. All methods are under `client.v1.*`

Wrong: `client.billableMetrics.create()`
Correct: `client.v1.billableMetrics.create()`

### 2. POST-based list endpoints require `{ body: {} }`

Many Metronome list endpoints use POST, not GET. They require an explicit body parameter even when empty.

Wrong: `client.v1.contracts.rateCards.list()`
Correct: `client.v1.contracts.rateCards.list({ body: {} })`

### 3. Timestamps must be on hour boundaries

Both `starting_at` (for contracts and rate cards) must be rounded to the hour.

```typescript
const startingAt = new Date();
startingAt.setMinutes(0, 0, 0);
```

### 4. Usage query timestamps must be UTC midnight

The `metronome.v1.usage.list` endpoint requires `starting_on` and `ending_before` to be UTC midnight timestamps. Using local-timezone dates will return a 400 error.

```typescript
// Wrong - produces 2026-04-30T23:00:00Z in BST
const start = new Date(now.getFullYear(), now.getMonth(), 1);

// Correct - always UTC midnight
const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
```

### 5. `aggregation_key` requires `property_filters`

When creating a billable metric with `aggregation_key`, you must also include `property_filters` that assert the property exists.

```javascript
{
  name: "Input Tokens",
  aggregation_type: "sum",
  aggregation_key: "tokens_input",
  event_type_filter: { in_values: ["api_request"] },
  property_filters: [{ name: "tokens_input", exists: true }]
}
```

### 6. Billing provider config requires `stripe_collection_method`

When creating a Metronome customer with Stripe billing:

```typescript
customer_billing_provider_configurations: [{
  billing_provider: "stripe",
  configuration: {
    stripe_customer_id: stripeCustomer.id,
    stripe_collection_method: "charge_automatically",  // required!
  },
  delivery_method: "direct_to_billing_provider",
}]
```

### 7. Rate card archive uses `{ id }` not `{ rate_card_id }`

```typescript
// Wrong
await client.v1.contracts.rateCards.archive({ rate_card_id: rc.id });

// Correct
await client.v1.contracts.rateCards.archive({ id: rc.id });
```

## File Structure

```
src/
  app/
    page.tsx                    - Landing page (dark, blurple gradients)
    layout.tsx                  - Root layout (fonts, dark class)
    globals.css                 - Theme variables (oklch colour space)
    signup/page.tsx             - Client component, signup form
    login/page.tsx              - Client component, email login
    dashboard/
      layout.tsx                - Auth guard (server component), nav bar
      page.tsx                  - Usage dashboard with stat cards
      billing/page.tsx          - Invoice list
    playground/page.tsx         - API simulator (model select, tokens, send/burst)
    admin/page.tsx              - All customers list
    api/
      auth/signup/route.ts      - Stripe + Metronome customer creation
      auth/login/route.ts       - Email lookup
      auth/logout/route.ts      - Session destroy
      usage/ingest/route.ts     - Send events to Metronome
      usage/current/route.ts    - Fetch aggregated usage (usage.list)
      invoices/route.ts         - List invoices
      webhooks/stripe/route.ts  - Stripe webhook handler
      webhooks/metronome/route.ts - Metronome webhook handler
      admin/customers/route.ts  - List all demo customers
  lib/
    stripe.ts                   - Lazy Stripe client (Proxy)
    metronome.ts                - Lazy Metronome client (Proxy)
    session.ts                  - iron-session config
  components/
    ui/                         - shadcn/ui components
scripts/
  setup-metronome.mjs           - Bootstrap billable metrics, products, rate card
  cleanup-metronome.mjs         - Archive all Metronome resources
docs/
  PRD.md                        - Product requirements
  IMPLEMENTATION.md             - This file
```

## Setup Scripts

### `npm run metronome:setup`

Creates the following in order:
1. Three billable metrics (API Requests as COUNT, Input/Output Tokens as SUM)
2. Three USAGE products (one per metric)
3. One rate card ("CloudAPI Pay-as-you-go")
4. Rates on the rate card (via `addMany`)

Outputs the `METRONOME_RATE_CARD_ID` to add to `.env.local`.

### `npm run metronome:cleanup`

Archives (in order): rate cards, products, billable metrics. Safe to run multiple times.

## Common Pitfalls

| Problem | Cause | Fix |
|---------|-------|-----|
| Build fails without env vars | SDK initialises at import time | Already fixed with Proxy pattern |
| "Rate card is archived" on signup | Stale `METRONOME_RATE_CARD_ID` in .env.local | Run cleanup + setup, update the ID |
| "Customer is not on a plan" | Using plan-specific API with contract customers | Use `usage.list` instead |
| Usage shows zeros | Date range not UTC midnight | Use `Date.UTC()` for all Metronome date params |
| "stripe_collection_method required" | Missing field in billing provider config | Add `stripe_collection_method: "charge_automatically"` |
| List endpoints return parse error | POST-based lists need body | Pass `{ body: {} }` |

## Metronome-Stripe Integration

Metronome creates a Stripe **connected account** when you set up the integration (Connections > Integrations in the Metronome dashboard). The Stripe API keys used in this app must come from that connected account, not from your original Stripe account.

## Session Shape

```typescript
interface SessionData {
  stripeCustomerId?: string;
  metronomeCustomerId?: string;
  customerName?: string;
  customerEmail?: string;
}
```

Cookie name: `cloudapi-session`
