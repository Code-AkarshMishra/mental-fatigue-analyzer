import { Activity, BrainCircuit, BriefcaseBusiness, Clock3, Gauge, Monitor, Sparkles } from "lucide-react";

const roleLabels = {
  student: "Student",
  developer: "Developer",
};

const taskLabels = {
  reading: "Reading",
  coding: "Coding",
  writing: "Writing",
  designing: "Designing",
  lecture: "Lecture",
  reporting: "Report Work",
};

const roleOptions = [
  { value: "student", label: "Student" },
  { value: "developer", label: "Developer" },
];

const taskOptions = [
  { value: "reading", label: "Reading" },
  { value: "coding", label: "Coding" },
  { value: "writing", label: "Writing" },
  { value: "designing", label: "Designing" },
  { value: "lecture", label: "Lecture" },
  { value: "reporting", label: "Report Work" },
];

export default function ProductivitySummary({
  role,
  task,
  standards,
  productivityScore,
  fatigueRisk,
  engagementState,
  browserStatus,
  sessionActive,
  formattedTime,
  keyboardMetrics,
  mouseMetrics,
  webcamMetrics,
  onRoleChange,
  onTaskChange,
}) {
  const statusCopy = sessionActive
    ? "We are tracking your focus and fatigue signals in the background."
    : "Choose the kind of work you are doing and start a session.";

  const insight = getInsight({
    sessionActive,
    productivityScore,
    keyboardMetrics,
    mouseMetrics,
  });

  const cameraInfo = webcamMetrics.cameraActive
    ? "Camera is active during a short capture window for fatigue analysis."
    : webcamMetrics.lastCaptureReason
    ? `Last camera check: ${webcamMetrics.lastCaptureReason}.`
    : "Camera checks will start once the session is active and permission is available.";

  return (
    <section className="surface-card p-6 sm:p-8">
      <div className="grid gap-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <OverviewCard
            icon={Gauge}
            title="Productivity"
            value={`${productivityScore}%`}
            note={sessionActive ? "Current focus strength" : "Start a session to measure"}
          />
          <OverviewCard
            icon={BrainCircuit}
            title="Fatigue risk"
            value={fatigueRisk}
            note="Shows how tired focus may feel"
          />
          <OverviewCard
            icon={Clock3}
            title="Session time"
            value={formattedTime}
            note={sessionActive ? "Active now" : "Ready to begin"}
          />
          <OverviewCard
            icon={Monitor}
            title="Camera"
            value={webcamMetrics.cameraActive ? "Active" : "Idle"}
            note={webcamMetrics.permissionGranted ? "Permission granted" : "Permission pending"}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.23fr_0.95fr]">
          <div className="grid gap-6">
            <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface-muted)] p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-[var(--foreground)]">
                    Work context
                  </p>
                  <h2 className="mt-3 text-2xl font-black text-[var(--foreground)]">
                    Choose your task and role
                  </h2>
                </div>
                <span className="rounded-full border border-[var(--border)] bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                  {sessionActive ? "Session active" : "Ready to start"}
                </span>
              </div>

              <p className="mt-4 text-sm text-[var(--text-secondary)]">{statusCopy}</p>

              <div className="mt-5 space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Role</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {roleOptions.map(({ value, label }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => onRoleChange(value)}
                        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                          value === role
                            ? "bg-[var(--primary)] text-white shadow-sm"
                            : "border border-[var(--border)] bg-white/80 text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Current task</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {taskOptions.map(({ value, label }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => onTaskChange(value)}
                        className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                          value === task
                            ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--foreground)] shadow-sm"
                            : "border border-[var(--border)] bg-white/80 text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
                        }`}
                      >
                        <span className="block font-semibold">{label}</span>
                        <span className="mt-1 block text-xs text-[var(--text-muted)]">Keeps the dashboard tuned to your work.</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface-muted)] p-5">
              <div className="flex items-start gap-3">
                <span className="mt-1 rounded-2xl bg-[var(--primary-soft)] p-3 text-[var(--primary)]">
                  <Sparkles size={20} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-[var(--foreground)]">
                    Smart insight
                  </p>
                  <h3 className="mt-3 text-lg font-black text-[var(--foreground)]">{insight.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">{insight.body}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface-muted)] p-5">
              <p className="text-sm font-semibold uppercase tracking-wide text-[var(--foreground)]">Session roadmap</p>
              <ol className="mt-4 space-y-4 text-sm text-[var(--text-secondary)]">
                <li className="flex gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">Current mode</p>
                    <p>{roleLabels[role]} · {taskLabels[task]}</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-sky-400" />
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">Camera cadence</p>
                    <p>{webcamMetrics.cameraActive ? "Running a 10-second capture" : "Next check will trigger when needed"}</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-violet-400" />
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">Focus score</p>
                    <p>{productivityScore >= 80 ? "Good" : productivityScore >= 50 ? "Moderate" : "Needs attention"}</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">Browser state</p>
                    <p>{browserStatus}</p>
                  </div>
                </li>
              </ol>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface-muted)] p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-[var(--foreground)]">Live metrics</p>
                  <h3 className="mt-3 text-2xl font-black text-[var(--foreground)]">Background scorecard</h3>
                </div>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <ActivityBox title="Keys" value={keyboardMetrics.totalKeystrokes} />
                <ActivityBox title="WPM" value={keyboardMetrics.wordsPerMinute} />
                <ActivityBox title="Mouse" value={mouseMetrics.movementEvents} />
              </div>
              <div className="mt-5 rounded-[16px] bg-white/10 p-4 text-sm text-[var(--text-secondary)]">
                <p className="font-semibold text-[var(--foreground)]">Live focus note</p>
                <p className="mt-2">{sessionActive ? insight.mini : "Start a session to get live focus guidance."}</p>
              </div>
            </div>

            <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface-muted)] p-5">
              <p className="text-sm font-semibold uppercase tracking-wide text-[var(--foreground)]">How productivity is judged</p>
              <p className="mt-3 text-[var(--text-secondary)]">{standards.description}</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-[var(--text-secondary)]">
                {standards.scoring.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface-muted)] p-5">
              <p className="text-sm font-semibold uppercase tracking-wide text-[var(--foreground)]">Camera check</p>
              <p className="mt-3 text-[var(--text-secondary)]">{cameraInfo}</p>
              <p className="mt-3 text-[var(--text-secondary)]">
                {webcamMetrics.permissionGranted
                  ? "The system is monitoring frame quality and brightness during capture windows."
                  : "Camera permission not granted yet; the system cannot record face-based fatigue signals."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function OverviewCard({ icon: Icon, title, value, note }) {
  return (
    <article className="rounded-[22px] border border-[var(--border)] bg-[var(--surface-muted)] p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-[var(--primary)]">
          <Icon size={20} aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[var(--text-muted)]">{title}</p>
          <p className="mt-3 text-2xl font-black text-[var(--foreground)]">{value}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--text-secondary)]">{note}</p>
    </article>
  );
}

function Metric({ icon: Icon, title, value }) {
  return (
    <article className="metric-card">
      <Icon className="text-[var(--primary)]" size={20} aria-hidden="true" />
      <p className="mt-4 text-sm font-semibold text-[var(--text-muted)]">{title}</p>
      <h3 className="mt-2 text-xl font-black text-[var(--foreground)]">{value}</h3>
    </article>
  );
}

function ActivityBox({ title, value }) {
  return (
    <div className="rounded-[16px] border border-[var(--border)] bg-white/70 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">{title}</p>
      <p className="mt-2 text-lg font-black text-[var(--foreground)]">{value}</p>
    </div>
  );
}

function getInsight({ sessionActive, productivityScore, keyboardMetrics, mouseMetrics }) {
  if (!sessionActive) {
    return {
      title: "Ready when you are",
      body: "Start a session to watch how your focus changes and receive useful prompts when you slow down.",
      mini: "Start a session to see live guidance.",
    };
  }

  if (productivityScore >= 80) {
    return {
      title: "Good focus flow",
      body: "Your typing and mouse activity are aligned with the selected work type. Keep the rhythm going.",
      mini: "You are in a good productivity zone.",
    };
  }

  if (mouseMetrics.idleTime > 90 && keyboardMetrics.wordsPerMinute < 5) {
    return {
      title: "Low interaction detected",
      body: "Your session is quiet right now. A short break or a reset could help refresh your mind.",
      mini: "A break may improve your next focus period.",
    };
  }

  return {
    title: "Keep steady",
    body: "Your activity is moderate. A small focus boost can help you stay consistent through the next task block.",
    mini: "Maintain your current pace and avoid distractions.",
  };
}
