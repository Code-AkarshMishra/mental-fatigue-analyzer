"use client";

import { useEffect, useRef } from "react";
import { Camera, VideoOff } from "lucide-react";

export default function LiveWebcamPreview({ sessionActive }) {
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

    if (sessionActive) {
      startCamera();
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [sessionActive]);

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
          <span className={`status-dot ${sessionActive ? "active" : ""}`} />
          {sessionActive ? "Camera requested" : "Waiting for session"}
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

        {!sessionActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/88 p-6 text-center text-white">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/12">
              <VideoOff size={27} aria-hidden="true" />
            </span>
            <p className="text-lg font-bold">Preview starts with a session</p>
            <p className="max-w-sm text-sm text-white/68">
              Start analysis to request camera access for fatigue feature extraction.
            </p>
          </div>
        )}

        {sessionActive && (
          <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-sm font-bold text-white backdrop-blur">
            <Camera size={15} aria-hidden="true" />
            Live
          </div>
        )}
      </div>
    </section>
  );
}
