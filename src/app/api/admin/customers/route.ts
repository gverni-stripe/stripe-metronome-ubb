import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";

export async function GET() {
  const customers = await stripe.customers.list({
    limit: 100,
  });

  const cloudapiCustomers = customers.data.filter(
    (c) => c.metadata?.source === "cloudapi-demo"
  );

  return NextResponse.json({ customers: cloudapiCustomers });
}
