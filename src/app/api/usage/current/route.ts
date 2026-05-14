import { NextResponse } from "next/server";
import { metronome } from "@/lib/metronome";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session.metronomeCustomerId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const now = new Date();
  const startOfMonth = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
  );
  const endOfToday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
  );

  try {
    const results: Array<{
      billable_metric_id: string;
      billable_metric_name: string;
      value: number | null;
    }> = [];

    for await (const item of metronome.v1.usage.list({
      customer_ids: [session.metronomeCustomerId],
      starting_on: startOfMonth.toISOString(),
      ending_before: endOfToday.toISOString(),
      window_size: "NONE",
    })) {
      results.push({
        billable_metric_id: item.billable_metric_id,
        billable_metric_name: item.billable_metric_name,
        value: item.value,
      });
    }

    return NextResponse.json({
      usage: results,
      period: { start: startOfMonth.toISOString(), end: now.toISOString() },
    });
  } catch {
    return NextResponse.json({
      usage: [],
      period: { start: startOfMonth.toISOString(), end: now.toISOString() },
    });
  }
}
