/**
 * Setup script to bootstrap Metronome platform configuration.
 * Run once after creating your Metronome account and connecting Stripe.
 *
 * Prerequisites:
 *   1. Sign up at https://signup.metronome.com
 *   2. Connect your Stripe test account in Connections > Integrations
 *   3. Set METRONOME_API_KEY in .env.local
 *
 * Usage: npm run setup
 */

import Metronome from "@metronome/sdk";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const client = new Metronome({
  bearerToken: process.env.METRONOME_API_KEY,
});

async function main() {
  console.log("Setting up Metronome platform configuration...\n");

  // Step 1: Create Billable Metrics
  console.log("1. Creating billable metrics...");

  const apiRequestsMetric = await client.v1.billableMetrics.create({
    name: "API Requests",
    aggregation_type: "COUNT",
    event_type_filter: { in_values: ["api_request"] },
  });
  console.log(`   - API Requests: ${apiRequestsMetric.data.id}`);

  const inputTokensMetric = await client.v1.billableMetrics.create({
    name: "Input Tokens",
    aggregation_type: "SUM",
    aggregation_key: "tokens_input",
    event_type_filter: { in_values: ["api_request"] },
    property_filters: [
      { name: "tokens_input", exists: true },
    ],
  });
  console.log(`   - Input Tokens: ${inputTokensMetric.data.id}`);

  const outputTokensMetric = await client.v1.billableMetrics.create({
    name: "Output Tokens",
    aggregation_type: "SUM",
    aggregation_key: "tokens_output",
    event_type_filter: { in_values: ["api_request"] },
    property_filters: [
      { name: "tokens_output", exists: true },
    ],
  });
  console.log(`   - Output Tokens: ${outputTokensMetric.data.id}`);

  // Step 2: Create Products
  console.log("\n2. Creating products...");

  const apiRequestsProduct = await client.v1.contracts.products.create({
    name: "API Requests",
    type: "USAGE",
    billable_metric_id: apiRequestsMetric.data.id,
  });
  console.log(`   - API Requests product: ${apiRequestsProduct.data.id}`);

  const inputTokensProduct = await client.v1.contracts.products.create({
    name: "Input Tokens",
    type: "USAGE",
    billable_metric_id: inputTokensMetric.data.id,
  });
  console.log(`   - Input Tokens product: ${inputTokensProduct.data.id}`);

  const outputTokensProduct = await client.v1.contracts.products.create({
    name: "Output Tokens",
    type: "USAGE",
    billable_metric_id: outputTokensMetric.data.id,
  });
  console.log(`   - Output Tokens product: ${outputTokensProduct.data.id}`);

  // Step 3: Create Rate Card
  console.log("\n3. Creating rate card...");

  const rateCard = await client.v1.contracts.rateCards.create({
    name: "CloudAPI Pay-as-you-go",
  });
  console.log(`   - Rate Card: ${rateCard.data.id}`);

  // Step 4: Add rates to the rate card
  console.log("\n4. Adding rates to rate card...");

  const now = new Date();
  now.setMinutes(0, 0, 0);
  const startingAt = now.toISOString();

  await client.v1.contracts.rateCards.rates.addMany({
    rate_card_id: rateCard.data.id,
    rates: [
      {
        product_id: apiRequestsProduct.data.id,
        starting_at: startingAt,
        entitled: true,
        rate_type: "FLAT",
        price: 0.001, // $0.001 per request
      },
      {
        product_id: inputTokensProduct.data.id,
        starting_at: startingAt,
        entitled: true,
        rate_type: "FLAT",
        price: 0.00001, // $0.01 per 1000 tokens = $0.00001 per token
      },
      {
        product_id: outputTokensProduct.data.id,
        starting_at: startingAt,
        entitled: true,
        rate_type: "FLAT",
        price: 0.00003, // $0.03 per 1000 tokens = $0.00003 per token
      },
    ],
  });
  console.log("   - Rates added successfully");

  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("Setup complete! Add this to your .env.local:");
  console.log("=".repeat(60));
  console.log(`\nMETRONOME_RATE_CARD_ID=${rateCard.data.id}`);
  console.log("\nMetric IDs (for reference):");
  console.log(`  API Requests:  ${apiRequestsMetric.data.id}`);
  console.log(`  Input Tokens:  ${inputTokensMetric.data.id}`);
  console.log(`  Output Tokens: ${outputTokensMetric.data.id}`);
  console.log("\nProduct IDs (for reference):");
  console.log(`  API Requests:  ${apiRequestsProduct.data.id}`);
  console.log(`  Input Tokens:  ${inputTokensProduct.data.id}`);
  console.log(`  Output Tokens: ${outputTokensProduct.data.id}`);
}

main().catch((err) => {
  console.error("Setup failed:", err.message || err);
  process.exit(1);
});
