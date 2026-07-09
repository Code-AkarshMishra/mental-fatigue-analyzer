"use client";

import { useEffect, useRef } from "react";
import { Camera, VideoOff } from "lucide-react";

export default function LiveWebcamPreview({ cameraActive, cameraMetrics }) {
  const videoRef = useRef(null);

  useEffect(() => {
    let stream;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Camera Error:", error);
      }
    };

    if (cameraActive) {
      startCamera();
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraActive]);

  return (
    <section className="surface-card p-6 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-black text-[var(--foreground)]">
            Live Webcam Preview
          </h2>
          <p className="mt-2 text-[var(--text-secondary)]">
            Camera feed used for fatigue feature extraction.
          </p>
        </div>
        <span className="status-pill self-start">
          <span className={`status-dot ${cameraActive ? "active" : ""}`} />
          {cameraActive ? "Camera active" : "Waiting for capture"}
        </span>
      </div>

      <div className="relative mt-6 overflow-hidden rounded-[22px] border border-[var(--border)] bg-slate-950">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          aria-label="Live webcam preview"
          className="h-[260px] w-full object-cover sm:h-[360px]"
        />

        {!cameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/88 p-6 text-center text-white">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/12">
              <VideoOff size={27} aria-hidden="true" />
            </span>
            <p className="text-lg font-bold">Preview starts when capture is active</p>
            <p className="max-w-sm text-sm text-white/68">
              Camera access is requested only during a recording window for fatigue feature extraction.
            </p>
          </div>
        )}

        {cameraActive ? (
          <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-sm font-bold text-white backdrop-blur">
            <Camera size={15} aria-hidden="true" />
            Live
          </div>
        ) : (
          <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-sm font-bold text-slate-200 backdrop-blur">
            <VideoOff size={15} aria-hidden="true" />
            Idle
          </div>
        )}
      </div>
    </section>
  );
}
