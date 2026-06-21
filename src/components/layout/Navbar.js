"use client";

import Link from "next/link";
import { Activity, ArrowRight } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-white/82 backdrop-blur-xl supports-[backdrop-filter]:bg-white/72">
      <div className="app-container flex min-h-16 items-center justify-between gap-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
            <Activity size={21} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-bold text-[var(--foreground)]">
              NeuroTrack
            </h1>
            <p className="hidden text-xs font-medium text-[var(--text-muted)] sm:block">
              Cognitive load insights
            </p>
          </div>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-[var(--border)] bg-white/70 p-1 md:flex"
        >
          <a
            href="#measure"
            className="rounded-full px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
          >
            What We Measure
          </a>

          <a
            href="#workflow"
            className="rounded-full px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
          >
            How It Works
          </a>

          <a
            href="#privacy"
            className="rounded-full px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
          >
            Privacy
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/login" className="btn-secondary hidden sm:inline-flex">
            Login
          </Link>
          <Link href="/dashboard" className="btn-primary">
            <span>Start Session</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
