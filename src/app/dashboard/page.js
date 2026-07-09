"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import ActivityPrompt from "@/components/dashboard/ActivityPrompt";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import LiveWebcamPreview from "@/components/dashboard/LiveWebcamPreview";
import ProductivitySummary from "@/components/dashboard/ProductivitySummary";
import SessionSummary from "@/components/dashboard/SessionSummary";
import SessionControls from "@/components/dashboard/SessionControls";
import WellnessNudge from "@/components/dashboard/WellnessNudge";

import useKeyboardTracker from "@/hooks/useKeyboardTracker";
import useMouseTracker from "@/hooks/useMouseTracker";
import useSessionTimer from "@/hooks/useSessionTimer";
import useWebcamTracker from "@/hooks/useWebcamTracker";

const STORAGE_KEY = "neurotrack_session_events";

const taskStandards = {
  student: {
    reading: {
      minWpm: 0,
      minMouseEvents: 2,
      idleGraceSeconds: 150,
      description: "Reading is judged mainly by steady attention and low idle time.",
      scoring: [
        "Low idle time keeps productivity high",
        "Mouse movement is a secondary signal",
        "Typing speed is not the main driver",
      ],
    },
    lecture: {
      minWpm: 0,
      minMouseEvents: 1,
      idleGraceSeconds: 180,
      description: "Lecture watching is judged by passive engagement and calm focus.",
      scoring: [
        "Stable attention matters more than typing",
        "Long idle periods may indicate passive watching",
        "Fatigue risk rises when attention drops suddenly",
      ],
    },
    writing: {
      minWpm: 18,
      minMouseEvents: 3,
      idleGraceSeconds: 90,
      description: "Writing is judged by sustained typing pace and lower error frequency.",
      scoring: [
        "Typing pace is the main productivity signal",
        "Backspaces and long pauses raise fatigue risk",
        "Mouse movement supports active editing",
      ],
    },
    reporting: {
      minWpm: 16,
      minMouseEvents: 4,
      idleGraceSeconds: 90,
      description: "Reporting is judged by steady typing flow and structured work rhythm.",
      scoring: [
        "Typing pace matters, but consistency matters more",
        "Moderate mouse activity suggests document work",
        "Long idle periods suggest a pause or review cycle",
      ],
    },
    coding: {
      minWpm: 12,
      minMouseEvents: 4,
      idleGraceSeconds: 100,
      description: "Coding is judged by active typing, editing, and navigation rhythm.",
      scoring: [
        "Typing and mouse activity both matter",
        "Frequent navigation indicates active problem solving",
        "Long pauses or low movement may suggest friction",
      ],
    },
    designing: {
      minWpm: 0,
      minMouseEvents: 10,
      idleGraceSeconds: 90,
      description: "Designing is judged by sustained cursor movement and visual exploration.",
      scoring: [
        "Mouse activity is the biggest driver",
        "Typing is secondary",
        "High movement with low idle time suggests active design work",
      ],
    },
  },
  developer: {
    reading: {
      minWpm: 0,
      minMouseEvents: 2,
      idleGraceSeconds: 150,
      description: "Reading is judged mainly by steady attention and low idle time.",
      scoring: [
        "Low idle time keeps productivity high",
        "Mouse movement is a secondary signal",
        "Typing speed is not the main driver",
      ],
    },
    lecture: {
      minWpm: 0,
      minMouseEvents: 1,
      idleGraceSeconds: 180,
      description: "Lecture watching is judged by passive engagement and calm focus.",
      scoring: [
        "Stable attention matters more than typing",
        "Long idle periods may indicate passive watching",
        "Fatigue risk rises when attention drops suddenly",
      ],
    },
    writing: {
      minWpm: 20,
      minMouseEvents: 4,
      idleGraceSeconds: 90,
      description: "Writing is judged by sustained typing pace and lower error frequency.",
      scoring: [
        "Typing pace is the main productivity signal",
        "Backspaces and long pauses raise fatigue risk",
        "Mouse movement supports active editing",
      ],
    },
    reporting: {
      minWpm: 18,
      minMouseEvents: 4,
      idleGraceSeconds: 90,
      description: "Reporting is judged by steady typing flow and structured work rhythm.",
      scoring: [
        "Typing pace matters, but consistency matters more",
        "Moderate mouse activity suggests document work",
        "Long idle periods suggest a pause or review cycle",
      ],
    },
    coding: {
      minWpm: 14,
      minMouseEvents: 5,
      idleGraceSeconds: 100,
      description: "Coding is judged by active typing, editing, and navigation rhythm.",
      scoring: [
        "Typing and mouse activity both matter",
        "Frequent navigation indicates active problem solving",
        "Long pauses or low movement may suggest friction",
      ],
    },
    designing: {
      minWpm: 0,
      minMouseEvents: 12,
      idleGraceSeconds: 90,
      description: "Designing is judged by sustained cursor movement and visual exploration.",
      scoring: [
        "Mouse activity is the biggest driver",
        "Typing is secondary",
        "High movement with low idle time suggests active design work",
      ],
    },
  },
};

export default function DashboardPage() {
  const [sessionActive, setSessionActive] = useState(false);
  const [role, setRole] = useState("student");
  const [task, setTask] = useState("coding");
  const [activityPromptOpen, setActivityPromptOpen] = useState(false);
  const [events, setEvents] = useState(() => {
    if (typeof window === "undefined") return [];

    const storedEvents = window.localStorage.getItem(STORAGE_KEY);
    return storedEvents ? JSON.parse(storedEvents) : [];
  });
  const [browserStatus, setBrowserStatus] = useState(() => {
    if (typeof document === "undefined") return "Visible";
    return document.hidden ? "Background tab" : "Visible";
  });
  const [webcamTrigger, setWebcamTrigger] = useState(0);
  const [wellnessNudgeOpen, setWellnessNudgeOpen] = useState(false);
  const [lastSessionSummary, setLastSessionSummary] = useState(null);
  const lastPromptAtRef = useRef(0);
  const lastWellnessAtRef = useRef(0);
  const lastCameraCheckAtRef = useRef(0);

  const keyboardMetrics = useKeyboardTracker(sessionActive);
  const mouseMetrics = useMouseTracker(sessionActive);
  const sessionTimer = useSessionTimer(sessionActive);
  const webcamTracker = useWebcamTracker(sessionActive, webcamTrigger);

  const standards = taskStandards[role][task];
  const engagement = useMemo(
    () => calculateEngagement({ keyboardMetrics, mouseMetrics, standards, task }),
    [keyboardMetrics, mouseMetrics, standards, task]
  );

  const appendEvent = useCallback((event) => {
    const nextEvent = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      ...event,
    };

    setEvents((currentEvents) => {
      const updatedEvents = [...currentEvents, nextEvent].slice(-250);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedEvents));
      return updatedEvents;
    });
  }, []);

  const startSession = () => {
    setSessionActive(true);
    setLastSessionSummary(null);
    setActivityPromptOpen(true);
    setBrowserStatus(document.hidden ? "Background tab" : "Visible");
    lastCameraCheckAtRef.current = Date.now();
    setWebcamTrigger((value) => value + 1);
    appendEvent({
      type: "session_started",
      role,
      task,
    });
  };

  const stopSession = () => {
    setLastSessionSummary({
      durationFormatted: sessionTimer.formattedTime,
      durationSeconds: sessionTimer.seconds,
      productivityScore: engagement.productivityScore,
      fatigueRisk: engagement.fatigueRisk,
      engagementState: engagement.engagementState,
      role,
      task,
    });
    appendEvent({
      type: "session_stopped",
      role,
      task,
      durationSeconds: sessionTimer.seconds,
    });
    setSessionActive(false);
    setActivityPromptOpen(false);
    setWellnessNudgeOpen(false);
    sessionTimer.resetTimer();
  };

  const buildDetailedReport = () => {
    const cameraSummary = {
      permissionGranted: webcamTracker.metrics.permissionGranted,
      cameraActive: webcamTracker.metrics.cameraActive,
      snapshotCount: webcamTracker.metrics.snapshotCount,
      lastCaptureTime: webcamTracker.metrics.lastCaptureTime,
      lastCaptureReason: webcamTracker.metrics.lastCaptureReason,
      lastFrameSummary: webcamTracker.metrics.lastFrameSummary,
    };

    return {
      exportedAt: new Date().toISOString(),
      role,
      task,
      browserStatus,
      sessionActive,
      session: {
        seconds: sessionTimer.seconds,
        formattedTime: sessionTimer.formattedTime,
      },
      keyboard: keyboardMetrics,
      mouse: mouseMetrics,
      webcam: cameraSummary,
      engagement,
      report: {
        overview: {
          role,
          task,
          criteria: standards.description,
          scoringSignals: standards.scoring,
          productivityNotes: `Productivity is judged using typing pace, mouse movement, idle time, and fatigue signals for ${task}.`,
        },
        whatIsTracked: [
          "Keyboard activity including total key presses and backspaces",
          "Typing pace measured as words per minute and average key interval",
          "Mouse movement activity and movement intensity",
          "Camera-based fatigue checks when permission is available",
        ],
        whatMightPause: [
          "The browser cannot observe keystrokes or mouse movement outside the browser environment",
          "If the tab or window is not active, only browser-visible activity will be captured",
          "Camera checks may pause or fail without user permission or device availability",
        ],
        timeline: events.slice(-30),
      },
    };
  };

  const downloadReport = () => {
    const payload = buildDetailedReport();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `neurotrack-session-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (!sessionActive) return;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue =
        "Your load detection process will stop if you close this browser tab.";
      return event.returnValue;
    };

    const handleVisibilityChange = () => {
      const status = document.hidden ? "Background tab" : "Visible";
      setBrowserStatus(status);
      appendEvent({
        type: "visibility_changed",
        status,
        role,
        task,
      });
    };

    const handleWindowFocusChange = () => {
      const status = document.hasFocus() ? "Visible" : "Background tab";
      setBrowserStatus(status);
      appendEvent({
        type: "visibility_changed",
        status,
        role,
        task,
      });
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("blur", handleWindowFocusChange);
    window.addEventListener("focus", handleWindowFocusChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("blur", handleWindowFocusChange);
      window.removeEventListener("focus", handleWindowFocusChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [appendEvent, role, sessionActive, task]);

  useEffect(() => {
    if (!sessionActive) return;

    const warmupComplete = sessionTimer.seconds > 60;
    const shouldPrompt =
      warmupComplete &&
      (engagement.engagementState === "Possibly idle" || engagement.engagementState === "Needs confirmation");
    const promptCooldownPassed = Date.now() - lastPromptAtRef.current > 90000;

    if (shouldPrompt && promptCooldownPassed) {
      lastPromptAtRef.current = Date.now();
      setActivityPromptOpen(true);
      setWebcamTrigger((value) => value + 1);
      appendEvent({
        type: "activity_drop_detected",
        role,
        task,
        engagement,
      });
    }
  }, [appendEvent, engagement, role, sessionActive, sessionTimer.seconds, task]);

  useEffect(() => {
    if (!sessionActive) return;

    const warmupComplete = sessionTimer.seconds > 120;
    const shouldSuggestRest =
      warmupComplete &&
      (engagement.fatigueRisk === "Elevated" ||
        engagement.fatigueRisk === "High" ||
        engagement.productivityScore < 45);
    const cooldownPassed = Date.now() - lastWellnessAtRef.current > 180000;

    if (shouldSuggestRest && cooldownPassed) {
      lastWellnessAtRef.current = Date.now();
      setWellnessNudgeOpen(true);
      appendEvent({
        type: "wellness_nudge_shown",
        role,
        task,
        engagement,
      });
    }
  }, [appendEvent, engagement, role, sessionActive, sessionTimer.seconds, task]);

  useEffect(() => {
    if (!sessionActive) return;

    const periodicCameraCheck = window.setInterval(() => {
      if (Date.now() - lastCameraCheckAtRef.current > 60000) {
        lastCameraCheckAtRef.current = Date.now();
        setWebcamTrigger((value) => value + 1);
        appendEvent({
          type: "scheduled_camera_check_requested",
          role,
          task,
          reason: "periodic-check",
        });
      }
    }, 15 * 60 * 1000);

    return () => clearInterval(periodicCameraCheck);
  }, [appendEvent, role, sessionActive, task]);

  useEffect(() => {
    if (!sessionActive || sessionTimer.seconds < 20) return;

    const lowTyping = keyboardMetrics.wordsPerMinute < 3 && keyboardMetrics.totalKeystrokes < 6;
    const lowMovement = mouseMetrics.movementEvents < 4 && mouseMetrics.idleTime > 90;
    const erraticMovement = mouseMetrics.movementEvents > 60 && keyboardMetrics.wordsPerMinute < 3;
    const lowProductivity = engagement.productivityScore <= 40;
    const enoughTimePassed = Date.now() - lastCameraCheckAtRef.current > 90000;

    if ((lowTyping || lowMovement || erraticMovement || lowProductivity) && enoughTimePassed) {
      lastCameraCheckAtRef.current = Date.now();
      setWebcamTrigger((value) => value + 1);
      appendEvent({
        type: "activity_camera_check_requested",
        role,
        task,
        reason: lowProductivity
          ? "low-productivity"
          : lowTyping
          ? "low-typing"
          : lowMovement
          ? "low-movement"
          : "erratic-movement",
        keyboard: keyboardMetrics,
        mouse: mouseMetrics,
        engagement,
      });
    }
  }, [appendEvent, engagement, keyboardMetrics.totalKeystrokes, keyboardMetrics.wordsPerMinute, mouseMetrics.idleTime, mouseMetrics.movementEvents, role, sessionActive, sessionTimer.seconds, task]);

  useEffect(() => {
    if (!sessionActive) return;

    const interval = setInterval(() => {
      appendEvent({
        type: "metrics_sample",
        role,
        task,
        keyboard: keyboardMetrics,
        mouse: mouseMetrics,
        webcam: webcamTracker.metrics,
        engagement,
      });
    }, 15000);

    return () => clearInterval(interval);
  }, [
    appendEvent,
    engagement,
    keyboardMetrics,
    mouseMetrics,
    role,
    sessionActive,
    task,
    webcamTracker.metrics,
  ]);

  return (
    <main className="app-shell">
      <div className="app-container space-y-6 py-6 sm:py-8 lg:py-10">
        <DashboardHeader
          sessionActive={sessionActive}
          formattedTime={sessionTimer.formattedTime}
        />

        <SessionControls
          sessionActive={sessionActive}
          startSession={startSession}
          stopSession={stopSession}
          downloadReport={downloadReport}
        />

        <ProductivitySummary
          role={role}
          task={task}
          standards={standards}
          productivityScore={engagement.productivityScore}
          fatigueRisk={engagement.fatigueRisk}
          engagementState={engagement.engagementState}
          browserStatus={browserStatus}
          sessionActive={sessionActive}
          formattedTime={sessionTimer.formattedTime}
          keyboardMetrics={keyboardMetrics}
          mouseMetrics={mouseMetrics}
          webcamMetrics={webcamTracker.metrics}
          onRoleChange={setRole}
          onTaskChange={setTask}
        />

        <LiveWebcamPreview
          cameraActive={webcamTracker.metrics.cameraActive}
          cameraMetrics={webcamTracker.metrics}
        />

        {!sessionActive && <SessionSummary summary={lastSessionSummary} />}
      </div>

      <ActivityPrompt
        open={activityPromptOpen}
        onSelect={(selectedTask) => {
          setTask(selectedTask);
          setActivityPromptOpen(false);
          appendEvent({
            type: "activity_confirmed",
            role,
            task: selectedTask,
          });
        }}
        onDismiss={() => {
          setActivityPromptOpen(false);
          appendEvent({
            type: "activity_prompt_dismissed",
            role,
            task,
          });
        }}
      />

      <WellnessNudge
        open={wellnessNudgeOpen}
        fatigueRisk={engagement.fatigueRisk}
        productivityScore={engagement.productivityScore}
        onDismiss={() => {
          setWellnessNudgeOpen(false);
          appendEvent({
            type: "wellness_nudge_dismissed",
            role,
            task,
          });
        }}
      />
    </main>
  );
}

function calculateEngagement({ keyboardMetrics, mouseMetrics, standards, task }) {
  const typingScore =
    standards.minWpm === 0
      ? 100
      : Math.min(100, Math.round((keyboardMetrics.wordsPerMinute / standards.minWpm) * 100));
  const mouseScore = Math.min(
    100,
    Math.round((mouseMetrics.movementEvents / Math.max(standards.minMouseEvents, 1)) * 100)
  );
  const idlePenalty = Math.min(
    45,
    Math.round((mouseMetrics.idleTime / standards.idleGraceSeconds) * 45)
  );
  const readingModeBonus = ["reading", "lecture"].includes(task) ? 20 : 0;
  const productivityScore = Math.max(
    0,
    Math.min(100, Math.round((typingScore * 0.45 + mouseScore * 0.35 + readingModeBonus) - idlePenalty))
  );

  const engagementState =
    mouseMetrics.idleTime > standards.idleGraceSeconds
      ? "Possibly idle"
      : productivityScore < 35
      ? "Needs confirmation"
      : productivityScore > 75
      ? "Focused"
      : "Active";

  const fatigueRisk =
    productivityScore < 25 || mouseMetrics.idleTime > standards.idleGraceSeconds * 1.5
      ? "High"
      : keyboardMetrics.backspaceCount > 25 || keyboardMetrics.averageInterval > 1800
      ? "Elevated"
      : productivityScore < 45
      ? "Watch"
      : "Normal";

  return {
    productivityScore,
    engagementState,
    fatigueRisk,
    standards,
  };
}
