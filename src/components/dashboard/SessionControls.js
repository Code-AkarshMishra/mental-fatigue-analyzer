import { Download, Play, Puzzle, Square } from "lucide-react";

export default function SessionControls({
  sessionActive,
  startSession,
  stopSession,
  downloadReport,
  downloadCSVReport,
  onInstallExtension,
}) {
  return (
    <div className="surface-card p-6 sm:p-8">
      <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="section-kicker">Session Control</p>

          <h2 className="mt-2 text-2xl font-black text-[var(--foreground)] sm:text-3xl">
            {sessionActive ? "Analysis Running" : "Ready to Start"}
          </h2>

          <p className="mt-3 max-w-xl text-[var(--text-secondary)]">
            Start a session to understand your focus level, fatigue risk and how your work feels over time.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          {!sessionActive ? (
            <button onClick={startSession} className="btn-primary" type="button">
              <Play size={18} aria-hidden="true" />
              <span>Start Analysis</span>
            </button>
          ) : (
            <button onClick={stopSession} className="btn-danger" type="button">
              <Square size={17} aria-hidden="true" />
              <span>Stop Session</span>
            </button>
          )}

          <button className="btn-secondary" type="button" onClick={onInstallExtension}>
            <Puzzle size={18} aria-hidden="true" />
            <span>Install Extension</span>
          </button>

          <button className="btn-secondary" type="button" onClick={downloadReport}>
            <Download size={18} aria-hidden="true" />
            <span>Download PDF</span>
          </button>

          <button className="btn-secondary" type="button" onClick={downloadCSVReport}>
            <Download size={18} aria-hidden="true" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
}
