import { useEffect, useRef } from 'react';

export function useAnimationLoop(isRunning, onFrame, speed = 1) {
  const frameRef = useRef(null);
  const lastRef = useRef(0);

  useEffect(() => {
    if (!isRunning) {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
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
        onFrame();
        lastRef.current = timestamp;
      }

      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      lastRef.current = 0;
    };
  }, [isRunning, onFrame, speed]);
}
