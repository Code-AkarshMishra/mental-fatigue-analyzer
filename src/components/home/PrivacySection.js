import { CheckCircle2, ShieldCheck, XCircle } from "lucide-react";

const collected = [
  "Keyboard Interaction Metrics",
  "Mouse Interaction Metrics",
  "Fatigue Related Facial Features",
  "Session Activity Data",
];

const notStored = [
  "Webcam Videos",
  "Webcam Images",
  "Audio Recordings",
  "Personal Screen Content",
];

export default function PrivacySection() {
  return (
    <section id="privacy" className="border-b border-[var(--border)] bg-white/75">
      <div className="app-container app-section">
        <div className="max-w-3xl">
          <span className="section-kicker">Privacy</span>
          <h2 className="section-title">Privacy comes first</h2>
          <p className="section-copy">
            NeuroTrack is designed to minimize data collection while still providing
            meaningful analysis.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <InfoCard
            icon={CheckCircle2}
            title="What We Collect"
            items={collected}
            tone="collect"
          />
          <InfoCard
            icon={XCircle}
            title="What We Do Not Store"
            items={notStored}
            tone="private"
          />
        </div>
      </div>
    </section>
  );
}

function InfoCard({ icon: Icon, title, items, tone }) {
  const isPrivate = tone === "private";

  return (
    <article className="surface-card p-6 sm:p-8">
      <div className="flex items-center gap-4">
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
            isPrivate
              ? "bg-[var(--success-soft)] text-[var(--success)]"
              : "bg-[var(--accent-soft)] text-[var(--accent)]"
          }`}
        >
          <Icon size={23} aria-hidden="true" />
        </span>
        <h3 className="text-xl font-bold text-[var(--foreground)]">{title}</h3>
      </div>

      <ul className="mt-7 grid gap-3 text-[var(--text-secondary)] sm:grid-cols-2">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-3 rounded-2xl bg-[var(--surface-muted)] p-3">
            <ShieldCheck
              className="shrink-0 text-[var(--primary)]"
              size={17}
              aria-hidden="true"
            />
            <span className="text-sm font-semibold">{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
