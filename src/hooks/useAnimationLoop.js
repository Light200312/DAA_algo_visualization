import { useEffect, useRef } from 'react';

/**
 * Runs `onFrame` at a rate derived from `speed` (1–10) while `isRunning` is true.
 * The loop only restarts when `isRunning` or `speed` changes — NOT on every render —
 * so passing a new function reference each render is safe.
 */
export function useAnimationLoop(isRunning, onFrame, speed = 1) {
  const frameRef = useRef(null);
  const lastRef = useRef(0);
  // Always keep the latest onFrame without it being a dependency
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  useEffect(() => {
    if (!isRunning) {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      lastRef.current = 0;
      return undefined;
    }

    const baseDelay = Math.max(25, 180 / Math.max(speed, 1));

    const tick = (timestamp) => {
      if (!lastRef.current) {
        lastRef.current = timestamp;
      }

      if (timestamp - lastRef.current >= baseDelay) {
        onFrameRef.current();
        lastRef.current = timestamp;
      }

      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      lastRef.current = 0;
    };
  }, [isRunning, speed]); // onFrame intentionally excluded — we use the ref
}
