import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import { BookOpen, Camera, Keyboard, MousePointer2 } from "lucide-react";

const docs = [
  {
    icon: Keyboard,
    title: "Keyboard Signals",
    text: "NeuroTrack collects keyboard behavioral signals for analysis.",
  },
  {
    icon: MousePointer2,
    title: "Mouse Signals",
    text: "Mouse activity contributes interaction and inactivity patterns.",
  },
  {
    icon: Camera,
    title: "Fatigue Features",
    text: "Fatigue-related behavioral signals are used for analysis.",
  },
];

export default function DocumentationPage() {
  return (
    <>
      <Navbar />
      <main className="app-shell">
        <div className="app-container py-14 sm:py-20">
          <section className="mx-auto max-w-4xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <BookOpen size={24} aria-hidden="true" />
            </span>
            <p className="mt-6 section-kicker">Documentation</p>
            <h1 className="mt-3 text-4xl font-black text-[var(--foreground)] sm:text-5xl">
              Documentation
            </h1>
            <p className="mt-5 text-lg text-[var(--text-secondary)]">
              NeuroTrack collects keyboard, mouse and fatigue-related behavioral
              signals for analysis.
            </p>
          </section>

          <section className="mx-auto mt-10 grid max-w-4xl gap-4 md:grid-cols-3">
            {docs.map(({ icon: Icon, title, text }) => (
              <article key={title} className="surface-card p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface-muted)] text-[var(--primary)]">
                  <Icon size={21} aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-lg font-black text-[var(--foreground)]">
                  {title}
                </h2>
                <p className="mt-3 text-sm text-[var(--text-secondary)]">{text}</p>
              </article>
            ))}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
