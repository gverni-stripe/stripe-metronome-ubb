# Agent Instructions

Read `docs/IMPLEMENTATION.md` for full technical context, API documentation, and code examples.

## Critical Rules

### Next.js 16

This project uses Next.js 16 which has breaking changes vs. earlier versions. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

### Metronome SDK (`@metronome/sdk`)

- All methods are under `client.v1.*` - never use `client.billableMetrics`, always `client.v1.billableMetrics`
- POST-based list endpoints require `{ body: {} }` even when no filters are needed
- Timestamps for contracts and rate cards must be on **hour boundaries** (`setMinutes(0, 0, 0)`)
- Timestamps for usage queries must be **UTC midnight** - use `Date.UTC()`, never local dates
- Property values in usage events must be **strings**, even numeric ones
- `aggregation_key` requires a matching `property_filters` entry
- Billing provider config requires `stripe_collection_method: "charge_automatically"`
- This app uses **contracts** not plans - do not use plan-based APIs (e.g. `on_current_plan`)

### Stripe SDK (`stripe`)

- Stripe is the customer database - no other DB exists
- Customers created by this app have `metadata.source = "cloudapi-demo"`
- Metronome customer ID is stored in `metadata.metronome_customer_id`

### Architecture

- No database - all state in Stripe + Metronome + session cookie
- Auth via iron-session (signed HTTP-only cookie)
- SDK clients use Proxy pattern for lazy init - do not import SDK directly at module level
- Dark mode with blurple (#5865F2) accent throughout the UI
