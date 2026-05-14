# Product Requirements Document: CloudAPI Demo

## Overview

CloudAPI is a demo web application showcasing Usage-Based Billing (UBB) using Stripe (payments/invoicing) and Metronome (usage metering/rating). It serves as a reference implementation for Professional Services engagements demonstrating how to integrate the two platforms.

## Demo Use Case

A fictional AI inference platform ("CloudAPI") that charges customers based on API usage.

### Billing Model

Pay-as-you-go with per-unit pricing:

| Metric | Aggregation | Price |
|--------|-------------|-------|
| API Requests | COUNT of `api_request` events | $0.001/request |
| Input Tokens | SUM of `tokens_input` property | $0.01 per 1,000 tokens |
| Output Tokens | SUM of `tokens_output` property | $0.03 per 1,000 tokens |

### Commercial Model

- Monthly invoicing
- Stripe payment collection (charge automatically)
- Contract-based (Metronome contract assigns a rate card to each customer)

## Functional Requirements

### Customer Signup

1. User provides name and email
2. System creates a Stripe customer
3. System creates a Metronome customer linked to the Stripe customer via billing provider config
4. System creates a Metronome contract (assigns the rate card)
5. User is redirected to Stripe Checkout (setup mode) to save a payment method
6. Session cookie is set

### Customer Login

1. User provides email
2. System looks up Stripe customer by email
3. If found, session cookie is set with customer IDs
4. Redirect to dashboard

### Usage Playground

1. User selects an AI model and token parameters
2. System sends a usage event to Metronome via the ingest API
3. Event includes: `transaction_id`, `customer_id`, `event_type`, `timestamp`, and properties (`model`, `tokens_input`, `tokens_output`)
4. User can send single events or bursts of multiple events

### Usage Dashboard

1. Displays aggregated usage for the current billing period
2. Shows three stat cards: API Requests, Input Tokens, Output Tokens
3. Lists all billable metrics with their current values
4. Data is fetched from Metronome's usage.list endpoint

### Billing Page

1. Lists invoices from Metronome
2. Shows invoice status, amount, and date

### Admin Panel

1. Lists all customers created by the app (filtered by `metadata.source = "cloudapi-demo"`)

## Non-Functional Requirements

### No Database

All persistent state lives in Stripe + Metronome:
- Customer records: Stripe
- Customer-to-Metronome mapping: Metronome billing provider config + Stripe customer metadata
- Usage data: Metronome
- Invoices: Metronome generates, Stripe collects
- Payment methods: Stripe
- Session state: signed HTTP-only cookie (iron-session)

### Authentication

Cookie-based session using iron-session. No passwords - this is a demo app. The session stores:
- `stripeCustomerId`
- `metronomeCustomerId`
- `customerName`
- `customerEmail`

### Design

- Dark mode by default
- Blurple (#5865F2) accent colour
- DM Sans font for body, JetBrains Mono for code
- Tailwind CSS + shadcn/ui components

## Data Flow

```
Usage Event --> Billable Metric --> Product --> Rate Card --> Invoice --> Stripe
```

1. App sends usage events to Metronome (POST /v1/usage/ingest)
2. Metronome aggregates events against billable metrics
3. At billing cycle end, Metronome applies rate card pricing
4. Metronome creates invoice line items in Stripe
5. Stripe collects payment from the customer

## Pages

| Path | Purpose |
|------|---------|
| `/` | Landing page |
| `/signup` | Customer registration |
| `/login` | Email-based login |
| `/dashboard` | Usage overview |
| `/dashboard/billing` | Invoices and billing |
| `/playground` | Simulate API usage events |
| `/admin` | View all customers |

## API Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/auth/signup` | POST | Create Stripe + Metronome customer, start checkout |
| `/api/auth/login` | POST | Email lookup, set session |
| `/api/auth/logout` | POST | Clear session |
| `/api/usage/ingest` | POST | Send usage events to Metronome |
| `/api/usage/current` | GET | Fetch current period usage |
| `/api/invoices` | GET | List customer invoices |
| `/api/webhooks/stripe` | POST | Handle Stripe webhook events |
| `/api/webhooks/metronome` | POST | Handle Metronome webhook events |
| `/api/admin/customers` | GET | List all demo customers |

## Future Enhancements (v2)

- Prepaid credit wallet with auto-recharge threshold
- Usage alerts when spend reaches 80% of a budget
- Embeddable Metronome usage dashboard
- Multiple pricing tiers / plan upgrades
