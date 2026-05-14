import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { getSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  const { email } = await request.json();

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const customers = await stripe.customers.list({ email, limit: 1 });
  if (customers.data.length === 0) {
    return NextResponse.json(
      { error: "No account found with this email" },
      { status: 404 }
    );
  }

  const customer = customers.data[0];
  const session = await getSession();
  session.stripeCustomerId = customer.id;
  session.metronomeCustomerId =
    (customer.metadata?.metronome_customer_id as string) || undefined;
  session.customerName = customer.name || undefined;
  session.customerEmail = customer.email || undefined;
  await session.save();

  return NextResponse.json({ success: true });
}
