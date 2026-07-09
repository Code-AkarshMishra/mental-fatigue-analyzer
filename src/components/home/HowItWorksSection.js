export default function HowItWorksSection() {
  return (
    <section id="workflow" className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
      <div className="app-container app-section">
        <div className="max-w-3xl">
          <span className="section-kicker">How It Works</span>
          <h2 className="section-title">Analysis workflow</h2>
          <p className="section-copy">
            Watch the workflow video to see how NeuroTrack analyzes focus and fatigue.
          </p>
        </div>

        <div className="mt-12 overflow-hidden rounded-[28px] border border-[var(--border)] bg-black shadow-sm sm:mt-14">
          <div className="relative h-0 overflow-hidden pb-[56.25%]">
            <video
              className="absolute inset-0 h-full w-full object-cover object-bottom"
              autoPlay
              loop
              muted
              playsInline
              controls
              src="/videos/workflow-demo.mp4"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
