import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0a12]">
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[#5865F2]/8 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[600px] translate-x-1/4 translate-y-1/4 rounded-full bg-[#5865F2]/5 blur-[100px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.3) 1px, transparent 0)`,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 md:px-16">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5865F2]">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="text-white"
            >
              <path
                d="M2 4L8 1L14 4V12L8 15L2 12V4Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M8 1V15M2 4L14 4M2 12L14 12"
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.5"
              />
            </svg>
          </div>
          <span className="text-lg font-semibold tracking-tight text-white">
            CloudAPI
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button
              variant="ghost"
              className="text-white/70 hover:text-white hover:bg-white/5"
            >
              Sign In
            </Button>
          </Link>
          <Link href="/signup">
            <Button className="bg-[#5865F2] text-white hover:bg-[#4752C4] shadow-lg shadow-[#5865F2]/20">
              Get Started
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 flex flex-col items-center px-8 pt-24 pb-32 text-center md:pt-36">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-white/60 backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-[#5865F2] animate-pulse" />
          Usage-based billing powered by Metronome + Stripe
        </div>

        <h1 className="max-w-4xl text-5xl font-bold leading-[1.1] tracking-tight md:text-7xl">
          <span className="bg-gradient-to-b from-white via-white to-white/40 bg-clip-text text-transparent">
            AI inference,{" "}
          </span>
          <span className="bg-gradient-to-r from-[#5865F2] via-[#7B8AFF] to-[#5865F2] bg-clip-text text-transparent">
            priced fairly
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/50 md:text-xl">
          Pay only for what you use. Real-time metering, transparent invoicing,
          and no surprises on your bill.
        </p>

        <div className="mt-10 flex items-center gap-4">
          <Link href="/signup">
            <Button
              size="lg"
              className="bg-[#5865F2] px-8 text-white hover:bg-[#4752C4] shadow-xl shadow-[#5865F2]/25 transition-all hover:shadow-[#5865F2]/40 hover:-translate-y-0.5"
            >
              Get Started Free
            </Button>
          </Link>
          <Link href="/login">
            <Button
              size="lg"
              variant="ghost"
              className="border border-white/10 px-8 text-white/70 hover:text-white hover:bg-white/5 backdrop-blur-sm"
            >
              Sign In
            </Button>
          </Link>
        </div>

        {/* Decorative terminal preview */}
        <div className="mt-20 w-full max-w-2xl rounded-xl border border-white/[0.06] bg-white/[0.02] p-1 shadow-2xl backdrop-blur-sm">
          <div className="rounded-lg bg-[#0d0d18] p-6 font-mono text-sm">
            <div className="flex items-center gap-2 pb-4 border-b border-white/5 mb-4">
              <span className="h-3 w-3 rounded-full bg-white/10" />
              <span className="h-3 w-3 rounded-full bg-white/10" />
              <span className="h-3 w-3 rounded-full bg-white/10" />
              <span className="ml-4 text-xs text-white/30">api-request.sh</span>
            </div>
            <div className="space-y-1.5 text-left">
              <p className="text-white/40">
                <span className="text-[#5865F2]">$</span> curl -X POST
                https://api.cloudapi.dev/v1/completions \
              </p>
              <p className="pl-4 text-white/30">
                -H &quot;Authorization: Bearer sk_live_...&quot; \
              </p>
              <p className="pl-4 text-white/30">
                -d &apos;&#123;&quot;model&quot;: &quot;gpt-4&quot;, &quot;tokens&quot;: 1200&#125;&apos;
              </p>
              <p className="mt-3 text-emerald-400/70">
                &#123; &quot;status&quot;: &quot;ok&quot;, &quot;cost&quot;: &quot;$0.042&quot;, &quot;tokens_used&quot;: 1200 &#125;
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 px-8 pb-32 md:px-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-4 text-center text-sm font-medium uppercase tracking-widest text-[#5865F2]/80">
            How it works
          </h2>
          <p className="mb-16 text-center text-3xl font-semibold tracking-tight text-white/90 md:text-4xl">
            Simple, honest pricing for AI
          </p>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.02] p-8 backdrop-blur-sm transition-all hover:border-[#5865F2]/20 hover:bg-white/[0.04]">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#5865F2]/10 text-[#5865F2] transition-colors group-hover:bg-[#5865F2]/20">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              <h3 className="mb-2 text-lg font-semibold text-white/90">Pay Per Request</h3>
              <p className="text-sm leading-relaxed text-white/40">
                Every API call is metered in real-time. You only pay for the tokens you consume, down to the fraction of a cent.
              </p>
            </div>

            <div className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.02] p-8 backdrop-blur-sm transition-all hover:border-[#5865F2]/20 hover:bg-white/[0.04]">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#5865F2]/10 text-[#5865F2] transition-colors group-hover:bg-[#5865F2]/20">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </div>
              <h3 className="mb-2 text-lg font-semibold text-white/90">Real-time Usage</h3>
              <p className="text-sm leading-relaxed text-white/40">
                Monitor your spend as it happens. Set budget alerts, view breakdowns by model, and never be surprised by a bill.
              </p>
            </div>

            <div className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.02] p-8 backdrop-blur-sm transition-all hover:border-[#5865F2]/20 hover:bg-white/[0.04]">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#5865F2]/10 text-[#5865F2] transition-colors group-hover:bg-[#5865F2]/20">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2" y="3" width="20" height="18" rx="2" />
                  <path d="M8 7h8M8 11h5M8 15h8" />
                </svg>
              </div>
              <h3 className="mb-2 text-lg font-semibold text-white/90">Transparent Billing</h3>
              <p className="text-sm leading-relaxed text-white/40">
                Clear invoices with line-by-line breakdowns. Powered by Stripe for secure payment collection and receipts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] px-8 py-8 md:px-16">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-white/30">
            <div className="flex h-5 w-5 items-center justify-center rounded bg-[#5865F2]/30">
              <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className="text-[#5865F2]">
                <path d="M2 4L8 1L14 4V12L8 15L2 12V4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              </svg>
            </div>
            CloudAPI Demo
          </div>
          <p className="text-sm text-white/20">Built with Stripe + Metronome</p>
        </div>
      </footer>
    </div>
  );
}
