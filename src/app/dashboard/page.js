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
import DashboardCharts from "@/components/dashboard/DashboardCharts";
import CircularMetrics from "@/components/dashboard/CircularMetrics";
import SessionHistory from "@/components/dashboard/SessionHistory";
import { downloadSessionCSV, downloadHistoryCSV } from "@/services/csvExporter";

import useKeyboardTracker from "@/hooks/useKeyboardTracker";
import useMouseTracker from "@/hooks/useMouseTracker";
import useSessionTimer from "@/hooks/useSessionTimer";
import useWebcamTracker from "@/hooks/useWebcamTracker";

const STORAGE_KEY = "neurotrack_session_events";

const taskStandards = {
  student: {
    coding: { minWpm: 12, minMouseEvents: 15, idleGraceSeconds: 120, description: "Student Coding is evaluated on active syntax writing, moderate cursor movements, and long thinking times.", scoring: ["Thinking pauses are normal up to 120s and do not penalize you immediately.", "Frequent tab switching suggests distraction and reduces productivity.", "Both typing and scrolling are weighted to measure problem-solving flow."] },
    reading: { minWpm: 0, minMouseEvents: 10, idleGraceSeconds: 180, description: "Student Reading focuses on scrolling activity and stable visual attention without context-switching.", scoring: ["Scrolling and text selection are highly rewarded.", "Generous idle grace time of 180 seconds to allow quiet reading.", "High penalty for leaving the reading tab."] },
    writing: { minWpm: 20, minMouseEvents: 5, idleGraceSeconds: 60, description: "Student Writing demands active drafting, high typing speed, and low correction ratios.", scoring: ["Typing pace (WPM) is the primary driver of productivity.", "Low idle tolerance: pauses longer than 60s are penalized.", "Excessive backspaces raise fatigue warnings."] },
    meeting: { minWpm: 0, minMouseEvents: 2, idleGraceSeconds: 480, description: "Student Meetings prioritize session continuity, listening focus, and low distraction.", scoring: ["Productivity is judged by keeping the tab active and visible.", "Idle timer has an extremely high grace period (480s).", "Active listening is assumed as long as tab focus is maintained."] },
    designing: { minWpm: 0, minMouseEvents: 50, idleGraceSeconds: 90, description: "Student Designing is judged by mouse movement density, canvas navigation, and tool usage.", scoring: ["Continuous mouse operations are highly valued.", "Short thinking intervals (90s grace) are permitted.", "Mouse idle time degrades focus scores quickly."] },
    lecture: { minWpm: 0, minMouseEvents: 2, idleGraceSeconds: 300, description: "Student Lecture watching rewards sustained video focus and sparse note-taking.", scoring: ["Focus continuity is key; tab switching is heavily penalized.", "Large idle grace period (300s) to accommodate video watching.", "Short keystroke bursts are recognized as note taking."] },
    reporting: { minWpm: 15, minMouseEvents: 10, idleGraceSeconds: 90, description: "Student Reporting represents structured document work, requiring balanced keyboard and mouse.", scoring: ["Moderate, stable typing and active mouse editing.", "Distractions count triggers standard focus penalties.", "Short idle grace (90s) for reviewing drafts."] },
  },
  developer: {
    coding: { minWpm: 15, minMouseEvents: 20, idleGraceSeconds: 150, description: "Developer Coding requires active writing, frequent IDE navigation, and deep concentration.", scoring: ["Ample thinking grace time (150s) given for complex design thinking.", "Tab switches are penalized heavily as distractions.", "Keyboard intervals are closely monitored for fatigue indicator."] },
    reading: { minWpm: 0, minMouseEvents: 12, idleGraceSeconds: 180, description: "Developer Reading focuses on reviewing documentation, PRs, and architectural texts.", scoring: ["Document scrolling and text selection are primary inputs.", "Low typing does not penalize reading productivity.", "Generous 180s idle grace to understand complex API docs."] },
    writing: { minWpm: 25, minMouseEvents: 6, idleGraceSeconds: 90, description: "Developer Writing targets specs writing, markdown documentation, or emails.", scoring: ["WPM and Keystroke count are heavily weighted.", "Typing intervals are checked for continuous flow.", "Pauses beyond 90s indicate disruption of drafting."] },
    meeting: { minWpm: 0, minMouseEvents: 2, idleGraceSeconds: 600, description: "Developer Meetings measure active online presence, call participation, and screen visibility.", scoring: ["Productivity is determined by keeping the application active.", "Extremely high idle grace (600s) to watch screen shares.", "Tab blurs reduce focus score aggressively."] },
    designing: { minWpm: 0, minMouseEvents: 60, idleGraceSeconds: 90, description: "Developer Designing evaluates layout planning, UI prototyping, and Figma interactions.", scoring: ["Continuous mouse movements and actions are highly rewarded.", "Short thinking intervals (90s grace) are normal.", "Low typing is expected and doesn't penalize score."] },
    lecture: { minWpm: 0, minMouseEvents: 2, idleGraceSeconds: 300, description: "Developer Lecture covers video learning, technical tutorials, and talks.", scoring: ["Session duration and screen focus are the primary indicators.", "Video watching is accommodated with 300s idle grace.", "Note-taking or code-along typing raises productivity."] },
    reporting: { minWpm: 18, minMouseEvents: 12, idleGraceSeconds: 90, description: "Developer Reporting stands for status reports, Jira updates, and analytics.", scoring: ["Active documentation and reporting metrics are evaluated.", "Balanced typing speed and scroll activity.", "Idle grace is set to 90s."] },
  }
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
  const [sessionHistory, setSessionHistory] = useState(() => {
    if (typeof window === "undefined") return [];
    const stored = window.localStorage.getItem("neurotrack_sessions");
    return stored ? JSON.parse(stored) : [];
  });
  const [extensionConnected, setExtensionConnected] = useState(false);
  const [extensionModalOpen, setExtensionModalOpen] = useState(false);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [windowFocusChangeCount, setWindowFocusChangeCount] = useState(0);
  const [chartHistory, setChartHistory] = useState([]);
  const lastPromptAtRef = useRef(0);
  const lastWellnessAtRef = useRef(0);
  const lastCameraCheckAtRef = useRef(0);

  const keyboardMetrics = useKeyboardTracker(sessionActive);
  const mouseMetrics = useMouseTracker(sessionActive);
  const sessionTimer = useSessionTimer(sessionActive);
  const webcamTracker = useWebcamTracker(sessionActive, webcamTrigger);

  const standards = taskStandards[role][task];
  const engagement = useMemo(
    () => calculateEngagement({ 
      keyboardMetrics, 
      mouseMetrics, 
      standards, 
      task, 
      role, 
      tabSwitchCount, 
      windowFocusChangeCount, 
      sessionSeconds: sessionTimer.seconds 
    }),
    [keyboardMetrics, mouseMetrics, standards, task, role, tabSwitchCount, windowFocusChangeCount, sessionTimer.seconds]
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
    setTabSwitchCount(0);
    setWindowFocusChangeCount(0);
    setChartHistory([]);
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

  const buildSessionSummaryObject = (isStopped = false, endTime = null) => {
    const durationSeconds = sessionTimer.seconds;
    const durationFormatted = sessionTimer.formattedTime;
    return {
      id: `session-${Date.now()}`,
      role,
      task,
      sessionStartAt,
      sessionEndAt: endTime || new Date().toISOString(),
      durationSeconds,
      durationFormatted,
      productivityScore: engagement.productivityScore,
      fatigueRisk: engagement.fatigueRisk,
      engagementState: engagement.engagementState,
      totalKeystrokes: keyboardMetrics.totalKeystrokes,
      backspaceCount: keyboardMetrics.backspaceCount,
      wordsPerMinute: keyboardMetrics.wordsPerMinute,
      averageInterval: keyboardMetrics.averageInterval,
      mouseClicks: mouseMetrics.clickCount,
      mouseDistance: mouseMetrics.totalDistance,
      mouseSpeed: mouseMetrics.movementSpeed,
      mouseIdleTime: mouseMetrics.idleTime,
      tabSwitchCount: tabSwitchCount,
      windowFocusChangeCount: windowFocusChangeCount,
      webcamSnapshots: webcamTracker.metrics.snapshotCount,
    };
  };

  const saveSessionLocallyOnServer = async (summary) => {
    try {
      const response = await fetch("/api/save-session-csv", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(summary),
      });
      const data = await response.json();
      if (data.success) {
        console.log("CSV auto-saved successfully on server:", data.path);
        setLastSessionSummary(prev => prev && prev.id === summary.id ? { ...prev, autoSaved: true, filename: data.filename } : prev);
      }
    } catch (error) {
      console.error("Auto-save CSV failed:", error);
    }
  };

  const stopSession = () => {
    const now = new Date().toISOString();
    const currentSessionSummary = buildSessionSummaryObject(true, now);

    setLastSessionSummary(currentSessionSummary);
    setSessionHistory((prevHistory) => {
      const updated = [currentSessionSummary, ...prevHistory];
      if (typeof window !== "undefined") {
        window.localStorage.setItem("neurotrack_sessions", JSON.stringify(updated));
      }
      return updated;
    });

    saveSessionLocallyOnServer(currentSessionSummary);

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

  const downloadCurrentSessionCSV = () => {
    let summary = lastSessionSummary;
    if (sessionActive || !summary) {
      summary = buildSessionSummaryObject();
    }
    downloadSessionCSV(summary, `Session-${summary.task}-${Date.now()}.csv`);
  };

  const downloadHistoryCSVReport = () => {
    downloadHistoryCSV(sessionHistory, `SessionHistory-${Date.now()}.csv`);
  };

  const clearSessionHistory = () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("neurotrack_sessions");
    }
    setSessionHistory([]);
  };

  const deleteSession = (sessionId) => {
    setSessionHistory((prev) => {
      const updated = prev.filter((s) => s.id !== sessionId);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("neurotrack_sessions", JSON.stringify(updated));
      }
      return updated;
    });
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

      // Check if we have distraction state from extension
      if (sessionActive && event?.data?.payload?.distractions) {
        const extDistractions = event.data.payload.distractions;
        const extTabs = Number(extDistractions.tabSwitches ?? 0);
        const extFocus = Number(extDistractions.windowFocusChanges ?? 0);
        
        setTabSwitchCount((current) => Math.max(current, extTabs));
        setWindowFocusChangeCount((current) => Math.max(current, extFocus));
      }
    };

    window.addEventListener("message", handleExtensionMessage);
    window.postMessage({ type: "neurotrack-extension:ping" }, "*");

    return () => window.removeEventListener("message", handleExtensionMessage);
  }, [sessionActive]);

  useEffect(() => {
    if (!sessionActive) return;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue =
        "Your load detection process will stop if you close this browser tab.";
      return event.returnValue;
    };

    const handleVisibilityChange = () => {
      const isHidden = document.hidden;
      const status = isHidden ? "Background tab" : "Visible";
      setBrowserStatus(status);
      
      if (isHidden) {
        setTabSwitchCount((c) => c + 1);
        appendEvent({
          type: "tab_switch_detected",
          status: "Background tab",
          role,
          task,
        });
      }
    };

    const handleWindowFocusChange = () => {
      const hasFocus = document.hasFocus();
      const status = hasFocus ? "Visible" : "Background tab";
      setBrowserStatus(status);
      
      if (!hasFocus) {
        setWindowFocusChangeCount((c) => c + 1);
        appendEvent({
          type: "window_blur_detected",
          status: "Background tab",
          role,
          task,
        });
      }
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
  }, [appendEvent, engagement, keyboardMetrics, mouseMetrics, role, sessionActive, sessionTimer.seconds, task]);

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

  // Periodic timeline history logger for live charting (real-time, no dummy data)
  useEffect(() => {
    if (!sessionActive) return;

    const interval = setInterval(() => {
      const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setChartHistory((prev) => [
        ...prev,
        {
          timeLabel,
          productivityScore: engagement.productivityScore,
          distractionScore: engagement.distractionScore,
          wpm: keyboardMetrics.wordsPerMinute,
          keystrokes: keyboardMetrics.totalKeystrokes,
          mouseEvents: mouseMetrics.movementEvents,
          tabSwitches: tabSwitchCount,
          windowFocusChanges: windowFocusChangeCount,
          sessionSeconds: sessionTimer.seconds,
          idleSeconds: mouseMetrics.idleTime,
        }
      ].slice(-50));
    }, 5000); // Record a sample every 5 seconds for chart timeline

    return () => clearInterval(interval);
  }, [sessionActive, engagement, keyboardMetrics, mouseMetrics, tabSwitchCount, windowFocusChangeCount, sessionTimer.seconds]);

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
          downloadCSVReport={downloadCurrentSessionCSV}
          onInstallExtension={() => setExtensionModalOpen(true)}
        />

        <div className="surface-card px-5 py-4 text-sm text-[var(--text-secondary)] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="font-semibold text-[var(--foreground)] flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${extensionConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              Browser extension bridge: {extensionConnected ? "Connected" : "Waiting for extension"}
            </p>
            <p className="mt-1.5 text-[var(--text-secondary)] leading-relaxed">
              Real-time keyboard and mouse activity from the browser will be merged into this session once the extension is installed.
            </p>
          </div>
          <button 
            type="button" 
            onClick={() => setExtensionModalOpen(true)}
            className="rounded-xl bg-blue-600 hover:bg-blue-500 dark:bg-blue-700 dark:hover:bg-blue-600 transition px-4 py-2.5 text-xs font-bold text-white shadow-sm shrink-0 self-start md:self-auto"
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
          tabSwitchCount={tabSwitchCount}
          windowFocusChangeCount={windowFocusChangeCount}
          accumulatedIdleTime={mouseMetrics.idleTime}
          activeWorkingTime={Math.max(0, sessionTimer.seconds - mouseMetrics.idleTime)}
          distractionScore={engagement.distractionScore}
          focusPercentage={engagement.productivityScore}
        />

        <CircularMetrics
          sessionActive={sessionActive}
          productivityScore={engagement.productivityScore}
          fatigueRisk={engagement.fatigueRisk}
          wpm={keyboardMetrics.wordsPerMinute}
          activeWorkingTime={Math.max(0, sessionTimer.seconds - mouseMetrics.idleTime)}
          accumulatedIdleTime={mouseMetrics.idleTime}
          standards={standards}
        />

        <DashboardCharts
          history={chartHistory}
          sessionActive={sessionActive}
        />

        <LiveWebcamPreview
          cameraActive={webcamTracker.metrics.cameraActive}
          cameraMetrics={webcamTracker.metrics}
        />

        {!sessionActive && <SessionSummary summary={lastSessionSummary} />}

        <SessionHistory
          history={sessionHistory}
          onClearHistory={clearSessionHistory}
          onDeleteSession={deleteSession}
          onExportHistoryCSV={downloadHistoryCSVReport}
        />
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

const SCORING_PROFILES = {
  student: {
    coding: { kbWeight: 0.40, mouseWeight: 0.30, continuityWeight: 0.30, tabPenalty: 15, focusBlurPenalty: 10 },
    reading: { kbWeight: 0.10, mouseWeight: 0.65, continuityWeight: 0.25, tabPenalty: 20, focusBlurPenalty: 12 },
    writing: { kbWeight: 0.55, mouseWeight: 0.20, continuityWeight: 0.25, tabPenalty: 10, focusBlurPenalty: 8 },
    meeting: { kbWeight: 0.05, mouseWeight: 0.15, continuityWeight: 0.80, tabPenalty: 15, focusBlurPenalty: 10 },
    designing: { kbWeight: 0.10, mouseWeight: 0.70, continuityWeight: 0.20, tabPenalty: 10, focusBlurPenalty: 8 },
    lecture: { kbWeight: 0.25, mouseWeight: 0.10, continuityWeight: 0.65, tabPenalty: 20, focusBlurPenalty: 12 },
    reporting: { kbWeight: 0.35, mouseWeight: 0.30, continuityWeight: 0.35, tabPenalty: 10, focusBlurPenalty: 8 },
  },
  developer: {
    coding: { kbWeight: 0.45, mouseWeight: 0.30, continuityWeight: 0.25, tabPenalty: 15, focusBlurPenalty: 10 },
    reading: { kbWeight: 0.10, mouseWeight: 0.70, continuityWeight: 0.20, tabPenalty: 15, focusBlurPenalty: 12 },
    writing: { kbWeight: 0.55, mouseWeight: 0.20, continuityWeight: 0.25, tabPenalty: 10, focusBlurPenalty: 8 },
    meeting: { kbWeight: 0.05, mouseWeight: 0.10, continuityWeight: 0.85, tabPenalty: 15, focusBlurPenalty: 10 },
    designing: { kbWeight: 0.10, mouseWeight: 0.75, continuityWeight: 0.15, tabPenalty: 10, focusBlurPenalty: 8 },
    lecture: { kbWeight: 0.20, mouseWeight: 0.10, continuityWeight: 0.70, tabPenalty: 20, focusBlurPenalty: 12 },
    reporting: { kbWeight: 0.40, mouseWeight: 0.25, continuityWeight: 0.35, tabPenalty: 10, focusBlurPenalty: 8 },
  }
};

function calculateEngagement({ 
  keyboardMetrics, 
  mouseMetrics, 
  standards, 
  task, 
  role, 
  tabSwitchCount, 
  windowFocusChangeCount, 
  sessionSeconds 
}) {
  const profile = SCORING_PROFILES[role]?.[task] || {
    kbWeight: 0.33,
    mouseWeight: 0.33,
    continuityWeight: 0.34,
    minWpm: 10,
    minMouse: 10,
    idleGrace: 90,
    tabPenalty: 10,
    focusBlurPenalty: 8
  };

  // Keyboard Score
  let kbScore = 0;
  if (standards.minWpm === 0) {
    kbScore = 100;
  } else {
    const typingRatio = keyboardMetrics.wordsPerMinute / standards.minWpm;
    kbScore = Math.min(100, Math.round(typingRatio * 100));
    
    if (sessionSeconds > 0) {
      const expectedTotalKeys = (sessionSeconds * (standards.minWpm * 5 / 60));
      const keyRatio = keyboardMetrics.totalKeystrokes / Math.max(1, expectedTotalKeys);
      kbScore = Math.max(kbScore, Math.min(100, Math.round(keyRatio * 100)));
    }
  }

  // Mouse Score
  let mouseScore = 0;
  if (standards.minMouseEvents === 0) {
    mouseScore = 100;
  } else {
    const expectedEvents = (sessionSeconds * (standards.minMouseEvents / 60));
    const mouseRatio = mouseMetrics.movementEvents / Math.max(1, expectedEvents);
    mouseScore = Math.min(100, Math.round(mouseRatio * 100));
    
    if (standards.minMouseEvents <= 2 && mouseMetrics.movementEvents >= 1) {
      mouseScore = 100;
    }
  }

  // Focus Continuity Score
  const activeWorkingTime = Math.max(0, sessionSeconds - mouseMetrics.idleTime);
  const focusRatio = activeWorkingTime / Math.max(1, sessionSeconds);
  const continuityScore = Math.round(focusRatio * 100);

  // Distraction Score
  const distractionScore = Math.min(
    100,
    (tabSwitchCount * profile.tabPenalty) + (windowFocusChangeCount * profile.focusBlurPenalty)
  );

  // Idle Penalty
  let idlePenalty = 0;
  if (mouseMetrics.idleTime > standards.idleGraceSeconds) {
    const excessIdle = mouseMetrics.idleTime - standards.idleGraceSeconds;
    idlePenalty = Math.min(50, Math.round((excessIdle / 30) * 15));
  }

  // Weighted Productivity Score
  const weightedScore = 
    (kbScore * profile.kbWeight) + 
    (mouseScore * profile.mouseWeight) + 
    (continuityScore * profile.continuityWeight);

  const distractionDiscount = distractionScore * 0.4;
  let productivityScore = Math.max(0, Math.min(100, Math.round(weightedScore - distractionDiscount - idlePenalty)));

  if (sessionSeconds < 15) {
    productivityScore = 100;
  }

  const engagementState =
    mouseMetrics.idleTime > standards.idleGraceSeconds
      ? "Possibly idle"
      : productivityScore < 40
      ? "Needs confirmation"
      : productivityScore > 75
      ? "Focused"
      : "Active";

  const hasHighBackspace = 
    keyboardMetrics.totalKeystrokes > 15 && 
    (keyboardMetrics.backspaceCount / keyboardMetrics.totalKeystrokes) > 0.18;
  const hasSlowIntervals = keyboardMetrics.averageInterval > 2000;

  let fatigueRisk = "Normal";
  if (productivityScore < 30 || mouseMetrics.idleTime > standards.idleGraceSeconds * 1.5) {
    fatigueRisk = "High";
  } else if (hasHighBackspace || hasSlowIntervals) {
    fatigueRisk = "Elevated";
  } else if (productivityScore < 50) {
    fatigueRisk = "Watch";
  }

  return {
    productivityScore,
    distractionScore,
    engagementState,
    fatigueRisk,
    standards,
    focusPercentage: productivityScore
  };
}
