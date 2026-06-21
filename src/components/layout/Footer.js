import Link from "next/link";
import { Activity } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-white/84">
      <div className="app-container py-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <Activity size={21} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-[var(--foreground)]">
                NeuroTrack
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Cognitive Load & Mental Fatigue Analysis Platform
              </p>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-[var(--text-secondary)]"
          >
            <Link className="hover:text-[var(--foreground)]" href="/privacy-policy">
              Privacy Policy
            </Link>
            <Link className="hover:text-[var(--foreground)]" href="/terms-and-conditions">
              Terms & Conditions
            </Link>
            <Link className="hover:text-[var(--foreground)]" href="/login">
              Login
            </Link>
            <Link className="hover:text-[var(--foreground)]" href="/register">
              Register
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
