import { NextResponse } from "next/server";
import { metronome } from "@/lib/metronome";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session.metronomeCustomerId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const invoices = await metronome.v1.customers.invoices.list({
    customer_id: session.metronomeCustomerId,
  });

  return NextResponse.json({ invoices: invoices.data });
}
