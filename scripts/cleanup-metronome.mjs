/**
 * Cleanup script to archive all billable metrics, products, and rate cards.
 * Use this to reset your Metronome account before re-running setup.
 *
 * Usage: npm run cleanup
 */

import Metronome from "@metronome/sdk";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const client = new Metronome({
  bearerToken: process.env.METRONOME_API_KEY,
});

async function main() {
  console.log("Cleaning up Metronome resources...\n");

  // Archive rate cards first (they reference products)
  console.log("1. Archiving rate cards...");
  const rateCards = await client.v1.contracts.rateCards.list({ body: {} });
  let rateCardCount = 0;
  for await (const rc of rateCards) {
    try {
      await client.v1.contracts.rateCards.archive({ id: rc.id });
      console.log(`   - Archived: ${rc.name} (${rc.id})`);
      rateCardCount++;
    } catch (err) {
      console.log(`   - Skipped: ${rc.name} (${err.message})`);
    }
  }
  console.log(`   ${rateCardCount} rate cards archived`);

  // Archive products
  console.log("\n2. Archiving products...");
  const products = await client.v1.contracts.products.list({ body: {} });
  let productCount = 0;
  for await (const product of products) {
    try {
      await client.v1.contracts.products.archive({ product_id: product.id });
      console.log(`   - Archived: ${product.name} (${product.id})`);
      productCount++;
    } catch (err) {
      console.log(`   - Skipped: ${product.name} (${err.message})`);
    }
  }
  console.log(`   ${productCount} products archived`);

  // Archive billable metrics
  console.log("\n3. Archiving billable metrics...");
  const metrics = await client.v1.billableMetrics.list();
  let metricCount = 0;
  for await (const metric of metrics) {
    try {
      await client.v1.billableMetrics.archive({ id: metric.id });
      console.log(`   - Archived: ${metric.name} (${metric.id})`);
      metricCount++;
    } catch (err) {
      console.log(`   - Skipped: ${metric.name} (${err.message})`);
    }
  }
  console.log(`   ${metricCount} billable metrics archived`);

  console.log("\nCleanup complete!");
}

main().catch((err) => {
  console.error("Cleanup failed:", err.message || err);
  process.exit(1);
});
