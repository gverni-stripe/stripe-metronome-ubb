import { NextRequest, NextResponse } from "next/server";
import { metronome } from "@/lib/metronome";
import { getSession } from "@/lib/session";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session.metronomeCustomerId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { model, tokensInput, tokensOutput } = await request.json();

  const event = {
    transaction_id: uuidv4(),
    customer_id: session.metronomeCustomerId,
    event_type: "api_request",
    timestamp: new Date().toISOString(),
    properties: {
      model: model || "gpt-4",
      tokens_input: String(tokensInput || 500),
      tokens_output: String(tokensOutput || 200),
    },
  };

  await metronome.v1.usage.ingest({ usage: [event] });

  return NextResponse.json({ success: true, event });
}
