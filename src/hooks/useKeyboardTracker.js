"use client";

import { useEffect, useRef, useState } from "react";

export default function useKeyboardTracker(isTracking) {
  const [metrics, setMetrics] = useState({
    totalKeystrokes: 0,
    backspaceCount: 0,
    typingSpeed: 0,
    averageInterval: 0,
  });

  const startTimeRef = useRef(null);

  const lastKeyTimeRef = useRef(null);

  const intervalsRef = useRef([]);

  const keystrokeCountRef = useRef(0);

  const backspaceCountRef = useRef(0);

  useEffect(() => {
    if (!isTracking) return;

    startTimeRef.current = Date.now();

    const handleKeyDown = (event) => {
      const now = Date.now();

      keystrokeCountRef.current += 1;

      if (event.key === "Backspace") {
        backspaceCountRef.current += 1;
      }

      if (lastKeyTimeRef.current) {
        const interval =
          now - lastKeyTimeRef.current;

        intervalsRef.current.push(interval);
      }

      lastKeyTimeRef.current = now;

      const elapsedMinutes =
        (now - startTimeRef.current) / 60000;

      const typingSpeed =
        elapsedMinutes > 0
          ? Math.round(
              keystrokeCountRef.current /
                elapsedMinutes
            )
          : 0;

      const avgInterval =
        intervalsRef.current.length > 0
          ? Math.round(
              intervalsRef.current.reduce(
                (sum, value) => sum + value,
                0
              ) /
                intervalsRef.current.length
            )
          : 0;

      setMetrics({
        totalKeystrokes:
          keystrokeCountRef.current,

        backspaceCount:
          backspaceCountRef.current,

        typingSpeed,

        averageInterval: avgInterval,
      });
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [isTracking]);

  return metrics;
}