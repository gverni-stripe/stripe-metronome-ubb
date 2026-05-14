"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Invoice {
  id: string;
  status: string;
  total: number;
  currency: string;
  start_timestamp: string;
  end_timestamp: string;
  line_items?: Array<{
    name: string;
    total: number;
    quantity: number;
  }>;
}

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/invoices")
      .then((r) => r.json())
      .then((d) => setInvoices(d.invoices || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function formatCurrency(amount: number, currency: string) {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: currency || "USD",
    }).format(amount);
  }

  function formatDate(ts: string) {
    return new Date(ts).toLocaleDateString("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Billing</h1>
        <p className="mt-1 text-sm text-white/50">
          Your invoices and payment history
        </p>
      </div>

      <Card className="border-white/[0.06] bg-white/[0.02]">
        <CardHeader>
          <CardTitle className="text-lg text-white">Invoices</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-white/40">Loading invoices...</p>
          ) : invoices.length > 0 ? (
            <div className="space-y-3">
              {invoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-white/80">
                      {formatDate(invoice.start_timestamp)} -{" "}
                      {formatDate(invoice.end_timestamp)}
                    </p>
                    <p className="text-xs text-white/30 font-mono">
                      {invoice.id.slice(0, 12)}...
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        invoice.status === "FINALIZED"
                          ? "default"
                          : "secondary"
                      }
                      className={
                        invoice.status === "FINALIZED"
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-white/5 text-white/50 border-white/10"
                      }
                    >
                      {invoice.status}
                    </Badge>
                    <p className="text-sm font-semibold text-white">
                      {formatCurrency(invoice.total, invoice.currency)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-white/10 p-8 text-center">
              <p className="text-sm text-white/40">
                No invoices yet. Usage is billed at the end of each monthly cycle.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
