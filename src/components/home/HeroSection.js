import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Eye,
  Keyboard,
  MousePointer2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const measurementCards = [
  {
    icon: Keyboard,
    title: "Keyboard Activity",
    description: "Typing speed, typing delay, correction patterns and consistency.",
  },
  {
    icon: MousePointer2,
    title: "Mouse Behavior",
    description: "Cursor movement, idle periods, interaction frequency and patterns.",
  },
  {
    icon: Eye,
    title: "Facial Indicators",
    description: "Blink rate, eye closure, yawning and head position.",
  },
];

export default function HeroSection() {
  return (
    <section className="overflow-hidden border-b border-[var(--border)]">
      <div className="app-container app-section">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
          <div>
            <span className="status-pill">
              <Sparkles size={15} aria-hidden="true" />
              Cognitive Load & Mental Fatigue Analysis
            </span>

            <h1 className="mt-7 max-w-3xl text-[clamp(2.65rem,6vw,5.7rem)] font-black leading-[0.96] text-[var(--foreground)]">
              Understand how your mind is working.
            </h1>

            <p className="mt-6 max-w-2xl text-lg text-[var(--text-secondary)] sm:text-xl">
              NeuroTrack helps users understand focus, workload and mental fatigue using
              keyboard activity, mouse behavior and privacy-first facial analysis.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/dashboard" className="btn-primary">
                <span>Start Free Session</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>

              <Link href="/documentation" className="btn-secondary">
                Documentation
              </Link>
            </div>

            <div className="mt-9 grid max-w-2xl gap-3 sm:grid-cols-3">
              {["Private by design", "Real-time signals", "Actionable insights"].map(
                (item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-[var(--border)] bg-white/70 px-4 py-3 text-sm font-semibold text-[var(--text-secondary)]"
                  >
                    {item}
                  </div>
                )
              )}
            </div>
          </div>

          <div className="surface-card p-5 sm:p-7">
            <div className="rounded-[22px] bg-[linear-gradient(135deg,var(--primary-soft),#ffffff_55%,var(--accent-soft))] p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="section-kicker">Live Session Preview</p>
                  <h2 className="mt-3 text-2xl font-bold">NeuroTrack Measures</h2>
                </div>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[var(--primary)] shadow-sm">
                  <Brain size={24} aria-hidden="true" />
                </span>
              </div>

              <div className="mt-7 space-y-3">
                {measurementCards.map(({ icon: Icon, title, description }) => (
                  <div
                    key={title}
                    className="rounded-2xl border border-white/80 bg-white/78 p-4 shadow-sm"
                  >
                    <div className="flex gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                        <Icon size={19} aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-bold text-[var(--foreground)]">
                          {title}
                        </h3>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          {description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="rounded-2xl border border-[rgba(15,118,110,0.22)] bg-[var(--primary-soft)] p-4">
                  <div className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[var(--primary)]">
                      <ShieldCheck size={19} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-bold text-[var(--primary-strong)]">
                        Analysis Output
                      </h3>
                      <p className="mt-1 text-sm text-[var(--primary-strong)]">
                        Cognitive load assessment, fatigue indicators and actionable insights.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
