import Link from "next/link";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session.stripeCustomerId) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#0a0a12]">
      {/* Top nav */}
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
              <Link
                href="/dashboard"
                className="rounded-lg px-3 py-1.5 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
              >
                Usage
              </Link>
              <Link
                href="/dashboard/billing"
                className="rounded-lg px-3 py-1.5 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
              >
                Billing
              </Link>
              <Link
                href="/playground"
                className="rounded-lg px-3 py-1.5 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
              >
                Playground
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-white/40">{session.customerEmail}</span>
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="rounded-lg px-3 py-1.5 text-sm text-white/40 transition-colors hover:bg-white/5 hover:text-white"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-8 py-8">{children}</main>
    </div>
  );
}
