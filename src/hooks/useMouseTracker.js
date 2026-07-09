"use client";

import { useEffect, useRef, useState } from "react";

export default function useMouseTracker(isTracking) {
  const [metrics, setMetrics] = useState({
    x: 0,
    y: 0,
    clickCount: 0,
    totalDistance: 0,
    movementSpeed: 0,
    idleTime: 0,
    lastActivityAt: null,
    movementEvents: 0,
  });

  const lastPositionRef = useRef(null);
  const lastMoveTimeRef = useRef(0);
  const totalDistanceRef = useRef(0);
  const clickCountRef = useRef(0);
  const movementEventsRef = useRef(0);

  useEffect(() => {
    if (!isTracking) return;

    lastMoveTimeRef.current = Date.now();

    const handleMove = (event) => {
      const now = Date.now();
      const currentPosition = {
        x: event.clientX ?? 0,
        y: event.clientY ?? 0,
      };

      movementEventsRef.current += 1;

      if (lastPositionRef.current) {
        const dx = currentPosition.x - lastPositionRef.current.x;
        const dy = currentPosition.y - lastPositionRef.current.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        totalDistanceRef.current += distance;

        const timeDifference = now - lastMoveTimeRef.current;
        const speed = timeDifference > 0 ? (distance / timeDifference).toFixed(2) : 0;

        setMetrics((prev) => ({
          ...prev,
          x: currentPosition.x,
          y: currentPosition.y,
          totalDistance: Math.round(totalDistanceRef.current),
          movementSpeed: speed,
          idleTime: 0,
          lastActivityAt: now,
          movementEvents: movementEventsRef.current,
        }));
      }

      lastPositionRef.current = currentPosition;
      lastMoveTimeRef.current = now;
    };

    const handleClick = () => {
      clickCountRef.current += 1;
      lastMoveTimeRef.current = Date.now();

      setMetrics((prev) => ({
        ...prev,
        clickCount: clickCountRef.current,
        idleTime: 0,
        lastActivityAt: Date.now(),
      }));
    };

    const idleInterval = setInterval(() => {
      const idleSeconds = Math.floor((Date.now() - lastMoveTimeRef.current) / 1000);

      setMetrics((prev) => ({
        ...prev,
        idleTime: idleSeconds,
        lastActivityAt: lastMoveTimeRef.current,
      }));
    }, 1000);

    window.addEventListener("mousemove", handleMove, true);
    window.addEventListener("mousedown", handleClick, true);
    window.addEventListener("click", handleClick, true);
    document.addEventListener("mousemove", handleMove, true);
    document.addEventListener("mousedown", handleClick, true);
    document.addEventListener("click", handleClick, true);

    return () => {
      window.removeEventListener("mousemove", handleMove, true);
      window.removeEventListener("mousedown", handleClick, true);
      window.removeEventListener("click", handleClick, true);
      document.removeEventListener("mousemove", handleMove, true);
      document.removeEventListener("mousedown", handleClick, true);
      document.removeEventListener("click", handleClick, true);
      clearInterval(idleInterval);
    };
  }, [isTracking]);

  return metrics;
}
