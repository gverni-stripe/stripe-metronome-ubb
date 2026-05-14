import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();

  const eventType = body?.type;

  switch (eventType) {
    case "alert.triggered":
      console.log("Metronome alert triggered:", body.properties?.alert_name);
      break;
    case "invoice.finalized":
      console.log("Metronome invoice finalized:", body.properties?.invoice_id);
      break;
    default:
      console.log("Unhandled Metronome event:", eventType);
  }

  return NextResponse.json({ received: true });
}
