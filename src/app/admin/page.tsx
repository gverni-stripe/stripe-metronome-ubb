"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Customer {
  id: string;
  name: string;
  email: string | null;
  metadata: Record<string, string>;
  created: number;
}

export default function AdminPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/customers")
      .then((r) => r.json())
      .then((d) => setCustomers(d.customers || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a12]">
      <nav className="border-b border-white/[0.06] px-8 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5865F2]">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" className="text-white">
                  <path d="M2 4L8 1L14 4V12L8 15L2 12V4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="font-semibold text-white">CloudAPI</span>
            </Link>
            <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20">
              Admin
            </Badge>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-8 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
          <p className="mt-1 text-sm text-white/50">
            Overview of all CloudAPI customers
          </p>
        </div>

        <Card className="border-white/[0.06] bg-white/[0.02]">
          <CardHeader>
            <CardTitle className="text-lg text-white">
              Customers ({customers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-white/40">Loading...</p>
            ) : customers.length > 0 ? (
              <div className="space-y-3">
                {customers.map((customer) => (
                  <div
                    key={customer.id}
                    className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-white/80">
                        {customer.name || "Unnamed"}
                      </p>
                      <p className="text-xs text-white/30">{customer.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-mono text-white/30">
                        {customer.id.slice(0, 18)}...
                      </p>
                      <p className="text-xs text-white/20">
                        {new Date(customer.created * 1000).toLocaleDateString("en-GB")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-white/10 p-8 text-center">
                <p className="text-sm text-white/40">No customers yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
