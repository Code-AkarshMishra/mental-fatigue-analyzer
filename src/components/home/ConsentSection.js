import { CheckCircle2, HandHeart } from "lucide-react";

const consentItems = [
  "Explicit permission is required before accessing webcam data.",
  "Users can stop a session at any time.",
  "Users can review privacy policies before starting analysis.",
  "Users control when tracking begins and ends.",
];

export default function ConsentSection() {
  return (
    <section className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
      <div className="app-container app-section">
        <div className="surface-card overflow-hidden p-0">
          <div className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="bg-[linear-gradient(135deg,var(--primary),#2563eb)] p-8 text-white sm:p-10">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/18">
                <HandHeart size={24} aria-hidden="true" />
              </span>
              <h2 className="mt-7 text-3xl font-bold text-white">User Consent</h2>
              <p className="mt-4 max-w-xl text-white/86">
                Before starting a session, users are informed about the data being
                collected, why it is collected, and how it is processed.
              </p>
            </div>

            <div className="grid gap-3 p-6 sm:p-8">
              {consentItems.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-white/76 p-4"
                >
                  <CheckCircle2
                    className="mt-0.5 shrink-0 text-[var(--success)]"
                    size={20}
                    aria-hidden="true"
                  />
                  <p className="text-sm font-semibold text-[var(--text-secondary)]">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
