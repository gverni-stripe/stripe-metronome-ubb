"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface UsageMetric {
  billable_metric_id: string;
  billable_metric_name: string;
  value: number | null;
}

interface UsageData {
  usage: UsageMetric[];
  period: { start: string; end: string };
}

export default function DashboardPage() {
  const [data, setData] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/usage/current")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Usage Dashboard</h1>
        <p className="mt-1 text-sm text-white/50">
          Current billing period usage overview
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: "API Requests", match: "API Requests" },
          { label: "Input Tokens", match: "Input Tokens" },
          { label: "Output Tokens", match: "Output Tokens" },
        ].map(({ label, match }) => {
          const metric = data?.usage.find((m) =>
            m.billable_metric_name.includes(match)
          );
          const value = metric?.value ?? 0;
          return (
            <Card
              key={label}
              className="border-white/[0.06] bg-white/[0.02]"
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-white/50">
                  {label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-white">
                  {loading ? "..." : value.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-white/30">
                  this billing period
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Usage details */}
      <Card className="border-white/[0.06] bg-white/[0.02]">
        <CardHeader>
          <CardTitle className="text-lg text-white">Billable Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-white/40">Loading usage data...</p>
          ) : data?.usage && data.usage.length > 0 ? (
            <div className="space-y-3">
              {data.usage.map((metric) => (
                <div
                  key={metric.billable_metric_id}
                  className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-white/80">
                      {metric.billable_metric_name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-mono text-[#5865F2]">
                      {(metric.value ?? 0).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-white/10 p-8 text-center">
              <p className="text-sm text-white/40">
                No usage data yet. Head to the{" "}
                <a href="/playground" className="text-[#5865F2] hover:underline">
                  Playground
                </a>{" "}
                to simulate some API calls.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
