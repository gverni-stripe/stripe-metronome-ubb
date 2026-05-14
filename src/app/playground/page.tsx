"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface EventLog {
  id: string;
  model: string;
  tokensInput: number;
  tokensOutput: number;
  timestamp: string;
}

export default function PlaygroundPage() {
  const [model, setModel] = useState("gpt-4");
  const [tokensInput, setTokensInput] = useState(500);
  const [tokensOutput, setTokensOutput] = useState(200);
  const [sending, setSending] = useState(false);
  const [eventLog, setEventLog] = useState<EventLog[]>([]);
  const [error, setError] = useState("");

  async function sendEvent() {
    setSending(true);
    setError("");

    try {
      const res = await fetch("/api/usage/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, tokensInput, tokensOutput }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to send event");
        return;
      }

      setEventLog((prev) => [
        {
          id: data.event.transaction_id,
          model,
          tokensInput,
          tokensOutput,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
    } catch {
      setError("Network error");
    } finally {
      setSending(false);
    }
  }

  async function sendBurst() {
    setSending(true);
    setError("");

    for (let i = 0; i < 10; i++) {
      const input = Math.floor(Math.random() * 2000) + 100;
      const output = Math.floor(Math.random() * 1000) + 50;
      try {
        const res = await fetch("/api/usage/ingest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: ["gpt-4", "gpt-3.5-turbo", "claude-3"][
              Math.floor(Math.random() * 3)
            ],
            tokensInput: input,
            tokensOutput: output,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          setEventLog((prev) => [
            {
              id: data.event.transaction_id,
              model: data.event.properties.model,
              tokensInput: input,
              tokensOutput: output,
              timestamp: new Date().toISOString(),
            },
            ...prev,
          ]);
        }
      } catch {
        // continue sending
      }
    }
    setSending(false);
  }

  return (
    <div className="min-h-screen bg-[#0a0a12]">
      {/* Nav */}
      <nav className="border-b border-white/[0.06] px-8 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5865F2]">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" className="text-white">
                  <path d="M2 4L8 1L14 4V12L8 15L2 12V4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="font-semibold text-white">CloudAPI</span>
            </Link>
            <div className="flex items-center gap-1">
              <Link href="/dashboard" className="rounded-lg px-3 py-1.5 text-sm text-white/60 hover:bg-white/5 hover:text-white">
                Usage
              </Link>
              <Link href="/dashboard/billing" className="rounded-lg px-3 py-1.5 text-sm text-white/60 hover:bg-white/5 hover:text-white">
                Billing
              </Link>
              <Link href="/playground" className="rounded-lg px-3 py-1.5 text-sm text-[#5865F2] bg-[#5865F2]/10">
                Playground
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-8 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-white">API Playground</h1>
            <p className="mt-1 text-sm text-white/50">
              Simulate API calls to generate usage events in Metronome
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Controls */}
            <Card className="border-white/[0.06] bg-white/[0.02]">
              <CardHeader>
                <CardTitle className="text-lg text-white">Send Usage Event</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {error && (
                  <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label className="text-sm text-white/70">Model</Label>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
                  >
                    <option value="gpt-4">gpt-4</option>
                    <option value="gpt-3.5-turbo">gpt-3.5-turbo</option>
                    <option value="claude-3">claude-3</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm text-white/70">Input Tokens</Label>
                  <Input
                    type="number"
                    value={tokensInput}
                    onChange={(e) => setTokensInput(Number(e.target.value))}
                    className="border-white/10 bg-white/5 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm text-white/70">Output Tokens</Label>
                  <Input
                    type="number"
                    value={tokensOutput}
                    onChange={(e) => setTokensOutput(Number(e.target.value))}
                    className="border-white/10 bg-white/5 text-white"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    onClick={sendEvent}
                    disabled={sending}
                    className="flex-1 bg-[#5865F2] text-white hover:bg-[#4752C4] shadow-lg shadow-[#5865F2]/20"
                  >
                    {sending ? "Sending..." : "Send Event"}
                  </Button>
                  <Button
                    onClick={sendBurst}
                    disabled={sending}
                    variant="ghost"
                    className="border border-white/10 text-white/70 hover:bg-white/5 hover:text-white"
                  >
                    Burst (10x)
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Event Log */}
            <Card className="border-white/[0.06] bg-white/[0.02]">
              <CardHeader>
                <CardTitle className="text-lg text-white">
                  Event Log
                  {eventLog.length > 0 && (
                    <span className="ml-2 text-sm font-normal text-white/40">
                      ({eventLog.length} events)
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {eventLog.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/10 p-8 text-center">
                    <p className="text-sm text-white/40">
                      No events sent yet. Use the form to simulate API usage.
                    </p>
                  </div>
                ) : (
                  <div className="max-h-[400px] space-y-2 overflow-y-auto">
                    {eventLog.map((event) => (
                      <div
                        key={event.id}
                        className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 font-mono text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[#5865F2]">{event.model}</span>
                          <span className="text-white/30">
                            {new Date(event.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="mt-1 text-white/40">
                          in: {event.tokensInput} | out: {event.tokensOutput}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
