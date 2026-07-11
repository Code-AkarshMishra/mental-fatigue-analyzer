"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";

import { EXTENSION_SOURCE } from "@/services/browserExtensionBridge";

import ActivityPrompt from "@/components/dashboard/ActivityPrompt";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import LiveWebcamPreview from "@/components/dashboard/LiveWebcamPreview";
import ProductivitySummary from "@/components/dashboard/ProductivitySummary";
import SessionSummary from "@/components/dashboard/SessionSummary";
import SessionControls from "@/components/dashboard/SessionControls";
import WellnessNudge from "@/components/dashboard/WellnessNudge";
import InstallExtensionModal from "@/components/dashboard/InstallExtensionModal";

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
  const [browserStatus, setBrowserStatus] = useState("Visible");
  const [webcamTrigger, setWebcamTrigger] = useState(0);
  const [wellnessNudgeOpen, setWellnessNudgeOpen] = useState(false);
  const [sessionStartAt, setSessionStartAt] = useState(null);
  const [sessionEndAt, setSessionEndAt] = useState(null);
  const [lastSessionSummary, setLastSessionSummary] = useState(null);
  const [extensionConnected, setExtensionConnected] = useState(false);
  const [extensionModalOpen, setExtensionModalOpen] = useState(false);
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
    const now = new Date().toISOString();
    setSessionActive(true);
    setLastSessionSummary(null);
    setActivityPromptOpen(true);
    setSessionStartAt(now);
    setSessionEndAt(null);
    setBrowserStatus(document.hidden ? "Background tab" : "Visible");
    lastCameraCheckAtRef.current = Date.now();
    setWebcamTrigger((value) => value + 1);
    appendEvent({
      type: "session_started",
      role,
      task,
      timestamp: now,
    });
    if (typeof window !== "undefined") {
      window.postMessage({ type: "neurotrack-extension:start-session" }, "*");
    }
  };

  const stopSession = () => {
    const now = new Date().toISOString();
    setLastSessionSummary({
      durationFormatted: sessionTimer.formattedTime,
      durationSeconds: sessionTimer.seconds,
      productivityScore: engagement.productivityScore,
      fatigueRisk: engagement.fatigueRisk,
      engagementState: engagement.engagementState,
      role,
      task,
      sessionStartAt,
      sessionEndAt: now,
    });
    appendEvent({
      type: "session_stopped",
      role,
      task,
      durationSeconds: sessionTimer.seconds,
      timestamp: now,
    });
    setSessionActive(false);
    setActivityPromptOpen(false);
    setWellnessNudgeOpen(false);
    setSessionEndAt(now);
    sessionTimer.resetTimer();
    if (typeof window !== "undefined") {
      window.postMessage({ type: "neurotrack-extension:stop-session" }, "*");
    }
  };

  const buildDetailedReport = () => {
    const cameraSummary = {
      permissionGranted: webcamTracker.metrics.permissionGranted,
      cameraActive: webcamTracker.metrics.cameraActive,
      snapshotCount: webcamTracker.metrics.snapshotCount,
      lastCaptureTime: webcamTracker.metrics.lastCaptureTime,
      lastCaptureReason: webcamTracker.metrics.lastCaptureReason,
      lastFrameSummary: webcamTracker.metrics.lastFrameSummary,
      estimatedCaptureSeconds: webcamTracker.metrics.snapshotCount * 10,
      cameraEventCount: events.filter((event) => /camera/.test(event.type)).length,
    };

    const productivityStatus = engagement.productivityScore >= 80
      ? "High productivity"
      : engagement.productivityScore >= 50
      ? "Moderate productivity"
      : "Low productivity";

    const mentalStatus = engagement.fatigueRisk === "High"
      ? "Elevated fatigue"
      : engagement.fatigueRisk === "Elevated"
      ? "Mildly tired"
      : "Stable focus";

    const userName = "Guest user";

    const metricSamples = events
      .filter((event) => event.type === "metrics_sample")
      .map((event) => ({
        timestamp: event.timestamp,
        productivityScore: event.engagement.productivityScore,
        fatigueRisk: event.engagement.fatigueRisk,
        keyPresses: event.keyboard.totalKeystrokes,
        wordsPerMinute: event.keyboard.wordsPerMinute,
        mouseMovement: event.mouse.movementEvents,
      }));

    return {
      exportedAt: new Date().toISOString(),
      reportId: `NR-${Date.now()}`,
      role,
      task,
      browserStatus,
      sessionActive,
      userName,
      user: {
        name: userName,
        role,
        task,
        mentalStatus,
        productivityStatus,
      },
      environment: {
        device: typeof navigator !== "undefined" ? navigator.platform || "Unknown" : "Unknown",
        browser: typeof navigator !== "undefined" ? navigator.userAgent : "Unknown",
      },
      session: {
        seconds: sessionTimer.seconds,
        formattedTime: sessionTimer.formattedTime,
        startedAt: sessionStartAt,
        endedAt: sessionEndAt || new Date().toISOString(),
        activeWorkingTime: Math.max(0, sessionTimer.seconds - mouseMetrics.idleTime),
        idleTime: mouseMetrics.idleTime,
        breakTime: Math.max(0, mouseMetrics.idleTime - 30),
        totalFocusTime: Math.max(0, sessionTimer.seconds - mouseMetrics.idleTime),
        lineSummary: events.slice(-30).map((event) => ({
          at: event.timestamp,
          type: event.type,
          detail: event.reason || event.status || event.engagement?.engagementState || null,
        })),
      },
      keyboard: keyboardMetrics,
      mouse: mouseMetrics,
      webcam: cameraSummary,
      engagement,
      report: {
        overview: {
          role,
          task,
          mentalStatus,
          productivityStatus,
          criteria: standards.description,
          scoringSignals: standards.scoring,
          productivityNotes: `Productivity is judged using typing pace, mouse movement, idle time, and fatigue signals for ${task}.`,
        },
        whatIsTracked: [
          "Keyboard activity including total key presses, backspaces, and typing speed",
          "Typing pace measured as words per minute and average key interval",
          "Mouse movement activity, clicks, and idle time",
          "Camera-based fatigue checks during short capture windows",
        ],
        whatMightPause: [
          "The browser cannot observe keystrokes or mouse movement outside the browser environment",
          "If the tab or window is not active, only browser-visible activity will be captured",
          "Camera checks may pause or fail without user permission or device availability",
        ],
        productivityGraph: metricSamples,
        timeline: events.slice(-30),
      },
    };
  };

  const downloadReport = () => {
    const payload = buildDetailedReport();
    const doc = new jsPDF({ format: "a4", unit: "pt" });
    const margin = 40;
    let y = 50;

    const addFooter = (pageNum) => {
      const footerY = 780;
      doc.setFontSize(9);
      doc.setTextColor("#6b7280");
      doc.text(`Generated by Mental Fatigue Analyzer`, margin, footerY);
      doc.text(`Page ${pageNum}`, 555, footerY, { align: "right" });
    };

    const addCard = (x, yPos, width, height, title, value, color) => {
      doc.setFillColor(color);
      doc.roundedRect(x, yPos, width, height, 8, 8, "F");
      doc.setFontSize(10);
      doc.setTextColor("#ffffff");
      doc.text(title, x + 12, yPos + 20);
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text(value, x + 12, yPos + 42);
      doc.setFont("helvetica", "normal");
    };

    doc.setFillColor("#1d4ed8");
    doc.rect(0, 0, 595, 110, "F");
    doc.setFontSize(24);
    doc.setTextColor("#ffffff");
    doc.text("Mental Fatigue Analysis Report", margin, 70);
    doc.setFontSize(10);
    doc.text(`Generated On: ${new Date(payload.exportedAt).toLocaleString()}`, margin, 90);
    doc.text(`Session ID: ${payload.reportId}`, margin + 300, 90);

    y = 140;
    doc.setFontSize(12);
    doc.setTextColor("#111827");
    doc.text("User Information", margin, y);
    y += 18;
    doc.setFontSize(10);
    doc.text(`Name: ${payload.user.name}`, margin, y);
    doc.text(`Role: ${payload.user.role}`, margin + 260, y);
    y += 16;
    doc.text(`Task: ${payload.task}`, margin, y);
    doc.text(`Device: ${payload.environment.device}`, margin + 260, y);
    y += 16;
    doc.text(`Browser/App: ${payload.environment.browser}`, margin, y, { maxWidth: 520 });
    y += 16;
    doc.text(`Report Generated: ${new Date(payload.exportedAt).toLocaleString()}`, margin, y);
    y += 30;

    doc.setFontSize(12);
    doc.text("Session Summary", margin, y);
    y += 18;
    const summaryRows = [
      [`Start Time`, payload.session.startedAt || "N/A"],
      [`End Time`, payload.session.endedAt || "N/A"],
      [`Total Duration`, payload.session.formattedTime],
      [`Active Working Time`, `${payload.session.activeWorkingTime}s`],
      [`Idle Time`, `${payload.session.idleTime}s`],
      [`Break Time`, `${payload.session.breakTime}s`],
      [`Total Focus Time`, `${payload.session.totalFocusTime}s`],
    ];
    doc.setFontSize(10);
    summaryRows.forEach(([label, value]) => {
      doc.text(`${label}:`, margin, y);
      doc.text(`${value}`, margin + 140, y);
      y += 14;
    });
    y += 10;

    doc.setFontSize(12);
    doc.text("Overall Performance", margin, y);
    y += 20;
    addCard(margin, y, 125, 70, "Productivity Score", `${payload.engagement.productivityScore}%`, "#22c55e");
    addCard(margin + 135, y, 125, 70, "Cognitive Load", payload.engagement.engagementState || "N/A", "#f59e0b");
    addCard(margin + 270, y, 125, 70, "Fatigue Risk", payload.engagement.fatigueRisk || "N/A", "#ef4444");
    addCard(margin + 405, y, 125, 70, "Attention", payload.engagement.engagementState || "N/A", "#3b82f6");
    y += 90;

    doc.setFontSize(12);
    doc.text("Task Information", margin, y);
    y += 18;
    doc.setFontSize(10);
    doc.text(`Selected Task: ${payload.task}`, margin, y);
    y += 14;
    doc.text("Evaluation Standard Used:", margin, y);
    y += 14;
    payload.report.overview.scoringSignals.forEach((item) => {
      doc.text(`• ${item}`, margin + 10, y);
      y += 14;
    });
    y += 10;
    doc.text(`Performance Level: ${payload.user.productivityStatus}`, margin, y);
    y += 24;

    doc.setFontSize(12);
    doc.text("Keyboard & Mouse Analytics", margin, y);
    y += 18;
    const analyticsRows = [
      [`Total Key Press Count`, payload.keyboard.totalKeystrokes],
      [`Typing Speed (WPM)`, payload.keyboard.wordsPerMinute],
      [`Typing Speed (KPM)`, Math.round(payload.keyboard.wordsPerMinute * 5)],
      [`Total Mouse Movement`, payload.mouse.totalDistance],
      [`Mouse Click Count`, payload.mouse.clickCount],
      [`Idle Events`, payload.mouse.idleTime],
    ];
    analyticsRows.forEach(([label, value]) => {
      doc.text(`${label}:`, margin, y);
      doc.text(`${value}`, margin + 210, y);
      y += 14;
    });
    y += 20;

    doc.setFontSize(12);
    doc.text("Camera Analysis", margin, y);
    y += 18;
    const cameraRows = [
      [`Face Detection Status`, payload.webcam.permissionGranted ? "Available" : "Not available"],
      [`Blink Rate`, "Unavailable"],
      [`Eye Tracking Status`, "Unavailable"],
      [`Head Pose`, "Unavailable"],
      [`Yawning Detection`, "Unavailable"],
      [`Camera Confidence`, payload.webcam.cameraActive ? "Active" : "Idle"],
    ];
    cameraRows.forEach(([label, value]) => {
      doc.text(`${label}:`, margin, y);
      doc.text(`${value}`, margin + 220, y);
      y += 14;
    });
    y += 20;

    doc.setFontSize(12);
    doc.text("AI Analysis", margin, y);
    y += 18;
    const aiRows = [
      [`Productivity Status`, payload.user.productivityStatus],
      [`Fatigue Status`, payload.user.mentalStatus],
      [`Cognitive Load Level`, payload.engagement.engagementState || "N/A"],
      [`Attention Level`, payload.engagement.engagementState || "N/A"],
      [`Burnout Risk`, payload.engagement.fatigueRisk || "N/A"],
      [`Focus Stability`, payload.user.productivityStatus],
    ];
    aiRows.forEach(([label, value]) => {
      doc.text(`${label}:`, margin, y);
      doc.text(`${value}`, margin + 220, y);
      y += 14;
    });
    y += 24;

    if (y + 220 > 760) {
      addFooter(1);
      doc.addPage();
      y = 50;
    }

    doc.setFontSize(12);
    doc.text("Productivity Timeline", margin, y);
    y += 18;
    const graphItems = payload.report.productivityGraph.length > 0 ? payload.report.productivityGraph : [{ productivityScore: 0 }, { productivityScore: 0 }];
    const graphWidth = 515;
    const graphHeight = 110;
    const graphX = margin;
    const graphY = y;
    doc.setDrawColor("#d1d5db");
    doc.rect(graphX, graphY, graphWidth, graphHeight);
    const pointSpacing = graphWidth / Math.max(graphItems.length - 1, 1);
    const scores = graphItems.map((item) => item.productivityScore || 0);
    const maxScore = Math.max(...scores, 100);
    const minScore = Math.min(...scores, 0);
    const range = Math.max(maxScore - minScore, 10);
    doc.setDrawColor("#2563eb");
    doc.setLineWidth(2);
    let prev = null;
    graphItems.forEach((item, index) => {
      const xPos = graphX + index * pointSpacing;
      const yPos = graphY + graphHeight - ((item.productivityScore - minScore) / range) * graphHeight;
      if (prev) {
        doc.line(prev.x, prev.y, xPos, yPos);
      }
      prev = { x: xPos, y: yPos };
      doc.circle(xPos, yPos, 2, "F");
    });
    y += graphHeight + 24;

    doc.setFontSize(12);
    doc.text("Activity Timeline", margin, y);
    y += 18;
    const timelineItems = payload.session.lineSummary.slice(-6);
    timelineItems.forEach((item) => {
      const time = item.at ? item.at.substring(11, 19) : "--:--:--";
      const detail = item.detail ? ` - ${item.detail}` : "";
      doc.setFontSize(10);
      doc.text(`${time} ${item.type}${detail}`, margin, y);
      y += 14;
    });
    y += 20;

    if (y + 120 > 780) {
      addFooter(2);
      doc.addPage();
      y = 50;
    }

    doc.setFontSize(12);
    doc.text("Task-wise Evaluation Criteria", margin, y);
    y += 18;
    payload.report.overview.scoringSignals.forEach((item) => {
      doc.setFontSize(10);
      doc.text(`• ${item}`, margin + 10, y);
      y += 14;
    });
    y += 18;

    doc.setFontSize(12);
    doc.text("AI Recommendations", margin, y);
    y += 18;
    const recommendations = [
      "Take a 5-minute break.",
      "Reduce continuous screen time.",
      "Maintain hydration.",
      "Continue working (Low Fatigue).",
      "Try the Pomodoro Technique.",
      "Perform eye relaxation exercises.",
    ];
    recommendations.forEach((recommendation) => {
      doc.setFontSize(10);
      doc.text(`• ${recommendation}`, margin + 10, y);
      y += 14;
    });
    y += 20;

    doc.setFontSize(9);
    doc.setTextColor("#6b7280");
    doc.text("Report generated by Mental Fatigue Analyzer", margin, y);
    doc.text(`AI Analysis Version: 1.0`, margin + 260, y);
    y += 12;
    doc.text("Data privacy note: Session data is analyzed locally and exported securely.", margin, y);
    y += 12;
    doc.text(`Report generated: ${new Date(payload.exportedAt).toLocaleString()}`, margin, y);

    const pageCount = doc.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      doc.setPage(page);
      doc.setFontSize(9);
      doc.setTextColor("#6b7280");
      doc.text(`Page ${page} of ${pageCount}`, 555, 790, { align: "right" });
    }

    doc.save(`MentalFatigueReport-${Date.now()}.pdf`);
  };

  useEffect(() => {
    if (typeof document !== "undefined") {
      const updateStatus = () => {
        setBrowserStatus(document.hidden ? "Background tab" : "Visible");
      };
      const t = setTimeout(updateStatus, 0);
      return () => clearTimeout(t);
    }
  }, []);


  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleExtensionMessage = (event) => {
      const isExtensionSignal = event?.data?.source === EXTENSION_SOURCE || event?.data?.type?.includes("neurotrack-extension");
      if (isExtensionSignal) {
        setExtensionConnected(true);
      }
    };

    window.addEventListener("message", handleExtensionMessage);
    window.postMessage({ type: "neurotrack-extension:ping" }, "*");

    return () => window.removeEventListener("message", handleExtensionMessage);
  }, []);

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
          onInstallExtension={() => setExtensionModalOpen(true)}
        />

        <div className="rounded-2xl border border-slate-700/70 bg-slate-900/70 px-5 py-4 text-sm text-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="font-semibold text-white flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${extensionConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              Browser extension bridge: {extensionConnected ? "Connected" : "Waiting for extension"}
            </p>
            <p className="mt-1.5 text-slate-400 leading-relaxed">
              Real-time keyboard and mouse activity from the browser will be merged into this session once the extension is installed.
            </p>
          </div>
          <button 
            type="button" 
            onClick={() => setExtensionModalOpen(true)}
            className="rounded-xl bg-blue-600 hover:bg-blue-500 transition px-4 py-2.5 text-xs font-bold text-white shadow-sm shrink-0 self-start md:self-auto"
          >
            How to Install Extension
          </button>
        </div>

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
      <InstallExtensionModal
        open={extensionModalOpen}
        onDismiss={() => setExtensionModalOpen(false)}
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
