import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { metronome } from "@/lib/metronome";
import { getSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  const { name, email } = await request.json();

  if (!name || !email) {
    return NextResponse.json(
      { error: "Name and email are required" },
      { status: 400 }
    );
  }

  const existing = await stripe.customers.list({ email, limit: 1 });
  if (existing.data.length > 0) {
    return NextResponse.json(
      { error: "A customer with this email already exists" },
      { status: 409 }
    );
  }

  const stripeCustomer = await stripe.customers.create({
    name,
    email,
    metadata: { source: "cloudapi-demo" },
  });

  const metronomeCustomer = await metronome.v1.customers.create({
    name,
    ingest_aliases: [stripeCustomer.id],
    customer_billing_provider_configurations: [
      {
        billing_provider: "stripe",
        configuration: {
          stripe_customer_id: stripeCustomer.id,
          stripe_collection_method: "charge_automatically",
        },
        delivery_method: "direct_to_billing_provider",
      },
    ],
  });

  await stripe.customers.update(stripeCustomer.id, {
    metadata: {
      source: "cloudapi-demo",
      metronome_customer_id: metronomeCustomer.data.id,
    },
  });

  const rateCardId = process.env.METRONOME_RATE_CARD_ID;
  if (rateCardId) {
    const startingAt = new Date();
    startingAt.setMinutes(0, 0, 0);
    await metronome.v1.contracts.create({
      customer_id: metronomeCustomer.data.id,
      starting_at: startingAt.toISOString(),
      rate_card_id: rateCardId,
    });
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: stripeCustomer.id,
    mode: "setup",
    payment_method_types: ["card"],
    success_url: `${request.nextUrl.origin}/dashboard?setup=complete`,
    cancel_url: `${request.nextUrl.origin}/signup?setup=cancelled`,
  });

  const session = await getSession();
  session.stripeCustomerId = stripeCustomer.id;
  session.metronomeCustomerId = metronomeCustomer.data.id;
  session.customerName = name;
  session.customerEmail = email;
  await session.save();

  return NextResponse.json({
    checkoutUrl: checkoutSession.url,
    stripeCustomerId: stripeCustomer.id,
    metronomeCustomerId: metronomeCustomer.data.id,
  });
}
