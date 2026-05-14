import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "invoice.paid":
      console.log("Invoice paid:", (event.data.object as Stripe.Invoice).id);
      break;
    case "invoice.payment_failed":
      console.log(
        "Payment failed:",
        (event.data.object as Stripe.Invoice).id
      );
      break;
    case "checkout.session.completed":
      console.log("Setup complete:", (event.data.object as Stripe.Checkout.Session).id);
      break;
    default:
      console.log("Unhandled event:", event.type);
  }

  return NextResponse.json({ received: true });
}
