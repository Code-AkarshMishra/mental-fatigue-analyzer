"use client";

import { useEffect, useRef, useState } from "react";

export default function useWebcamTracker(isTracking) {
  const videoRef = useRef(null);

  const streamRef = useRef(null);

  const [metrics, setMetrics] = useState({
    permissionGranted: false,
    cameraActive: false,
    snapshotCount: 0,
    lastCaptureTime: null,
  });

  useEffect(() => {
    if (!isTracking) return;

    let snapshotInterval;

    const startCamera = async () => {
      try {
        const stream =
          await navigator.mediaDevices.getUserMedia({
            video: true,
          });

        streamRef.current = stream;

        setMetrics((prev) => ({
          ...prev,
          permissionGranted: true,
          cameraActive: true,
        }));

        snapshotInterval = setInterval(() => {
          setMetrics((prev) => ({
            ...prev,
            snapshotCount:
              prev.snapshotCount + 1,

            lastCaptureTime:
              new Date().toLocaleTimeString(),
          }));
        }, 30000);
      } catch (error) {
        console.error(error);
      }
    };

    startCamera();

    return () => {
      if (snapshotInterval) {
        clearInterval(snapshotInterval);
      }

      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) => track.stop());
      }

      setMetrics({
        permissionGranted: false,
        cameraActive: false,
        snapshotCount: 0,
        lastCaptureTime: null,
      });
    };
  }, [isTracking]);

  return {
    videoRef,
    metrics,
  };
}