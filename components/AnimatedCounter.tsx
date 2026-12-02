'use client';

import { useEffect, useRef, useState } from 'react';

interface Props {
  target: number;
  durationMs?: number;
  suffix?: string;
  className?: string;
}

export function AnimatedCounter({ target, durationMs = 1600, suffix = '', className }: Props) {
  const [value, setValue] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) {
      setValue(target);
      return;
    }
    started.current = true;
    const start = performance.now();
    let raf: number;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return (
    <span className={className} aria-live="polite">
      {value.toLocaleString('ru-RU')}
      {suffix}
    </span>
  );
}
