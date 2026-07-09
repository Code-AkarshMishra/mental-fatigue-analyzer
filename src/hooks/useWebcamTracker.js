"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export default function useWebcamTracker(isTracking, captureTrigger = 0) {
  const streamRef = useRef(null);
  const videoRef = useRef(null);
  const captureTimeoutRef = useRef(null);
  const captureInFlightRef = useRef(false);

  const [metrics, setMetrics] = useState({
    permissionGranted: false,
    cameraActive: false,
    snapshotCount: 0,
    lastCaptureTime: null,
    lastCaptureReason: null,
    lastFrameSummary: null,
  });

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setMetrics((prev) => ({
      ...prev,
      cameraActive: false,
    }));
  }, []);

  const stopCameraAfterDelay = useCallback(
    (delayMs) => {
      window.clearTimeout(captureTimeoutRef.current);
      captureTimeoutRef.current = window.setTimeout(() => {
        stopCamera();
      }, delayMs);
    },
    [stopCamera]
  );

  const captureSnapshot = useCallback(
    async (reason = "scheduled", durationMs = 10000) => {
      if (!isTracking || captureInFlightRef.current || !navigator.mediaDevices?.getUserMedia) {
        return null;
      }

      captureInFlightRef.current = true;

      try {
        stopCamera();
        setMetrics((prev) => ({
          ...prev,
          cameraActive: true,
        }));

        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        const video = document.createElement("video");
        video.muted = true;
        video.playsInline = true;
        video.srcObject = stream;
        videoRef.current = video;
        streamRef.current = stream;

        await video.play();
        stopCameraAfterDelay(durationMs);
        await new Promise((resolve) => setTimeout(resolve, durationMs));

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth || 320;
        canvas.height = video.videoHeight || 240;
        const context = canvas.getContext("2d");
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        const sample = context.getImageData(0, 0, canvas.width, canvas.height).data;
        let brightnessTotal = 0;

        for (let index = 0; index < sample.length; index += 4) {
          brightnessTotal += (sample[index] + sample[index + 1] + sample[index + 2]) / 3;
        }

        const averageBrightness = Math.round(brightnessTotal / (sample.length / 4));
        const frameSummary = {
          width: canvas.width,
          height: canvas.height,
          averageBrightness,
          likelyUsableFrame: averageBrightness > 24,
        };

        const lastCaptureTime = new Date().toISOString();

        stopCamera();
        setMetrics((prev) => ({
          permissionGranted: true,
          cameraActive: false,
          snapshotCount: prev.snapshotCount + 1,
          lastCaptureTime,
          lastCaptureReason: reason,
          lastFrameSummary: frameSummary,
        }));

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        return {
          capturedAt: lastCaptureTime,
          reason,
          frameSummary,
        };
      } catch (error) {
        console.error("Camera capture failed:", error);
        stopCamera();
        setMetrics((prev) => ({
          ...prev,
          permissionGranted: false,
          cameraActive: false,
        }));
        return null;
      } finally {
        captureInFlightRef.current = false;
      }
    },
    [isTracking]
  );

  useEffect(() => {
    if (!isTracking) return;

    const scheduleNextCapture = () => {
      const intervalMs = 15 * 60 * 1000;

      captureTimeoutRef.current = window.setTimeout(async () => {
        await captureSnapshot("scheduled-check", 10000);
        scheduleNextCapture();
      }, intervalMs);
    };

    window.setTimeout(() => {
      captureSnapshot("session-start", 10000);
    }, 0);
    scheduleNextCapture();

    return () => {
      if (captureTimeoutRef.current) {
        clearTimeout(captureTimeoutRef.current);
      }

      stopCamera();

      setMetrics({
        permissionGranted: false,
        cameraActive: false,
        snapshotCount: 0,
        lastCaptureTime: null,
        lastCaptureReason: null,
        lastFrameSummary: null,
      });
    };
  }, [captureSnapshot, isTracking, stopCamera]);

  useEffect(() => {
    if (isTracking && captureTrigger > 0) {
      window.setTimeout(() => {
        captureSnapshot("activity-drop");
      }, 0);
    }
  }, [captureSnapshot, captureTrigger, isTracking]);

  return {
    videoRef,
    metrics,
    captureSnapshot,
  };
}
