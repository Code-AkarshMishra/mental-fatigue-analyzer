import { BarChart3, BrainCircuit, FileText, Play, Radio } from "lucide-react";

const steps = [
  {
    icon: Play,
    title: "Start Session",
    description:
      "The user starts a study or work session and grants the required permissions.",
  },
  {
    icon: Radio,
    title: "Collect Signals",
    description:
      "Keyboard activity, mouse interactions and fatigue-related facial indicators are captured.",
  },
  {
    icon: BarChart3,
    title: "Process Features",
    description:
      "Raw behavioral signals are converted into structured features for analysis.",
  },
  {
    icon: BrainCircuit,
    title: "Analyze Patterns",
    description:
      "The analysis engine evaluates behavioral patterns and workload indicators.",
  },
  {
    icon: FileText,
    title: "Generate Insights",
    description:
      "The system provides cognitive load indicators, fatigue observations and recommendations.",
  },
];

export default function HowItWorksSection() {
  return (
    <section id="workflow" className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
      <div className="app-container app-section">
        <div className="max-w-3xl">
          <span className="section-kicker">How It Works</span>
          <h2 className="section-title">Analysis workflow</h2>
          <p className="section-copy">
            A simple workflow designed to understand cognitive load using real
            behavioral signals.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-5">
          {steps.map(({ icon: Icon, title, description }, index) => (
            <article key={title} className="surface-card p-5">
              <div className="flex items-center justify-between gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary)] text-white shadow-sm">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="text-sm font-black text-[var(--border-strong)]">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-6 text-lg font-bold text-[var(--foreground)]">
                {title}
              </h3>
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
