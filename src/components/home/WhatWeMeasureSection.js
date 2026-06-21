import { CheckCircle2, Eye, Keyboard, MousePointer2 } from "lucide-react";

const groups = [
  {
    icon: Keyboard,
    title: "Keyboard Metrics",
    description: "Measures typing behavior during active sessions.",
    items: [
      "Typing Speed",
      "Typing Consistency",
      "Response Delay",
      "Error Frequency",
      "Backspace Usage",
      "Activity Duration",
    ],
  },
  {
    icon: MousePointer2,
    title: "Mouse Metrics",
    description: "Measures interaction and navigation behavior.",
    items: [
      "Cursor Speed",
      "Movement Pattern",
      "Idle Time",
      "Click Frequency",
      "Interaction Intensity",
      "Activity Stability",
    ],
  },
  {
    icon: Eye,
    title: "Facial Metrics",
    description: "Measures fatigue-related indicators using privacy-first processing.",
    items: [
      "Blink Frequency",
      "Eye Closure Duration",
      "Yawn Detection",
      "Head Position",
      "Face Visibility",
      "Attention Indicators",
    ],
  },
];

export default function WhatWeMeasureSection() {
  return (
    <section id="measure" className="border-b border-[var(--border)] bg-white/70">
      <div className="app-container app-section">
        <div className="max-w-3xl">
          <span className="section-kicker">What We Measure</span>
          <h2 className="section-title">Signals used for cognitive analysis</h2>
          <p className="section-copy">
            NeuroTrack does not rely on surveys or self-reported answers. The system
            uses behavioral and interaction signals generated during a work or study
            session.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {groups.map(({ icon: Icon, title, description, items }) => (
            <article key={title} className="surface-card p-6 sm:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                <Icon size={23} aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-xl font-bold text-[var(--foreground)]">
                {title}
              </h3>
              <p className="mt-3 text-[var(--text-secondary)]">{description}</p>

              <ul className="mt-6 space-y-3 text-[var(--text-secondary)]">
                {items.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckCircle2
                      className="shrink-0 text-[var(--success)]"
                      size={18}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
