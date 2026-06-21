import { BrainCircuit, Clock3, Database, Hourglass } from "lucide-react";

const cards = [
  { icon: Database, title: "Status", value: "Collecting Data" },
  { icon: Clock3, title: "Minimum Session", value: "30 Seconds" },
  { icon: Hourglass, title: "Output", value: "Pending" },
];

export default function FatigueAnalysis() {
  return (
    <section className="surface-card overflow-hidden p-0">
      <div className="grid gap-0 lg:grid-cols-[0.88fr_1.12fr]">
        <div className="bg-[linear-gradient(135deg,var(--warning-soft),#ffffff)] p-6 sm:p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[var(--warning)] shadow-sm">
            <BrainCircuit size={24} aria-hidden="true" />
          </span>
          <p className="mt-6 section-kicker text-[var(--warning)]">Analysis Engine</p>
          <h2 className="mt-3 text-3xl font-black text-[var(--foreground)]">
            Fatigue Assessment
          </h2>
          <p className="mt-4 max-w-2xl text-[var(--text-secondary)]">
            The system is collecting behavioral signals and preparing data for the
            fatigue prediction model.
          </p>
        </div>

        <div className="grid gap-4 p-6 sm:grid-cols-3 sm:p-8">
          {cards.map(({ icon: Icon, title, value }) => (
            <article key={title} className="metric-card">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--warning-soft)] text-[var(--warning)]">
                <Icon size={19} aria-hidden="true" />
              </span>
              <p className="mt-5 text-sm font-semibold text-[var(--text-muted)]">
                {title}
              </p>
              <h3 className="mt-2 text-lg font-black text-[var(--foreground)]">
                {value}
              </h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
