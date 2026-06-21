import Link from "next/link";
import { ArrowRight, UserPlus } from "lucide-react";

export default function CTASection() {
  return (
    <section className="bg-white/72">
      <div className="app-container py-16 sm:py-20">
        <div className="surface-card bg-[linear-gradient(135deg,#ffffff_0%,var(--primary-soft)_52%,var(--accent-soft)_100%)] p-8 text-center sm:p-12">
          <h2 className="text-3xl font-black text-[var(--foreground)] sm:text-4xl">
            Ready to start?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-lg text-[var(--text-secondary)]">
            Start a session and understand how focus, workload and mental fatigue
            change over time.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/dashboard" className="btn-primary">
              <span>Start Session</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>

            <Link href="/register" className="btn-secondary">
              <UserPlus size={17} aria-hidden="true" />
              <span>Create Account</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
