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
  });

  const lastPositionRef = useRef(null);
  const lastMoveTimeRef = useRef(0);

  const totalDistanceRef = useRef(0);
  const clickCountRef = useRef(0);

  useEffect(() => {
    if (!isTracking) return;

    lastMoveTimeRef.current = Date.now();

    const handleMouseMove = (event) => {
      const now = Date.now();

      const currentPosition = {
        x: event.clientX,
        y: event.clientY,
      };

      if (lastPositionRef.current) {
        const dx =
          currentPosition.x -
          lastPositionRef.current.x;

        const dy =
          currentPosition.y -
          lastPositionRef.current.y;

        const distance = Math.sqrt(
          dx * dx + dy * dy
        );

        totalDistanceRef.current += distance;

        const timeDifference =
          now - lastMoveTimeRef.current;

        const speed =
          timeDifference > 0
            ? (
                distance /
                timeDifference
              ).toFixed(2)
            : 0;

        setMetrics((prev) => ({
          ...prev,
          x: currentPosition.x,
          y: currentPosition.y,
          totalDistance: Math.round(
            totalDistanceRef.current
          ),
          movementSpeed: speed,
          idleTime: 0,
        }));
      }

      lastPositionRef.current =
        currentPosition;

      lastMoveTimeRef.current = now;
    };

    const handleClick = () => {
      clickCountRef.current += 1;

      setMetrics((prev) => ({
        ...prev,
        clickCount:
          clickCountRef.current,
      }));
    };

    const idleInterval = setInterval(() => {
      const idleSeconds = Math.floor(
        (Date.now() -
          lastMoveTimeRef.current) /
          1000
      );

      setMetrics((prev) => ({
        ...prev,
        idleTime: idleSeconds,
      }));
    }, 1000);

    window.addEventListener(
      "mousemove",
      handleMouseMove
    );

    window.addEventListener(
      "click",
      handleClick
    );

    return () => {
      window.removeEventListener(
        "mousemove",
        handleMouseMove
      );

      window.removeEventListener(
        "click",
        handleClick
      );

      clearInterval(idleInterval);
    };
  }, [isTracking]);

  return metrics;
}
