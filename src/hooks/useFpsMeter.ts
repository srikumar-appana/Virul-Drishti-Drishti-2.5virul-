import { useState, useEffect, useRef } from 'react';

export interface FpsMetrics {
  fps: number;
  frameTimeMs: number;
  isAdequateHz: boolean; // >20Hz requirement for autonomous navigation
}

export function useFpsMeter(): FpsMetrics {
  const [metrics, setMetrics] = useState<FpsMetrics>({
    fps: 60,
    frameTimeMs: 16.6,
    isAdequateHz: true,
  });

  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const loop = (now: number) => {
      frameCount.current++;
      const elapsed = now - lastTime.current;

      if (elapsed >= 500) {
        const currentFps = Math.round((frameCount.current * 1000) / elapsed);
        const frameTime = Number((elapsed / frameCount.current).toFixed(1));
        
        setMetrics({
          fps: Math.min(120, Math.max(10, currentFps)),
          frameTimeMs: frameTime,
          isAdequateHz: currentFps >= 20,
        });

        frameCount.current = 0;
        lastTime.current = now;
      }

      rafId.current = requestAnimationFrame(loop);
    };

    rafId.current = requestAnimationFrame(loop);
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  return metrics;
}
