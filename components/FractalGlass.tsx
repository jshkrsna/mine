"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import styles from "./FractalGlass.module.css";

type FractalGlassProps = {
  /** Number of vertical strips (Figma 66:42 uses 9) */
  count?: number;
  /** Strip width / height and origin in design px */
  stripWidth?: number;
  height?: number;
  x?: number;
  y?: number;
  /** Overall visibility — kept low so content stays readable */
  opacity?: number;
  /** Max parallax drift in px for alternating strips (0 disables) */
  drift?: number;
  className?: string;
};

/**
 * Background "fractal glass": a row of vertical gradient strips
 * (Figma node 66:42 — fractal-strip.png). Sits behind the content.
 */
export function FractalGlass({
  count = 9,
  stripWidth = 81.889,
  height = 1028,
  x = -17,
  y = 0,
  opacity = 0.75,
  drift = 14,
  className,
}: FractalGlassProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !drift) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // -1 … 1 as the hero scrolls through the viewport
      const p = Math.max(-1, Math.min(1, (vh / 2 - (rect.top + rect.height / 2)) / vh));
      el.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [drift]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`${styles.glass} ${className ?? ""}`}
      style={
        {
          "--x": x,
          "--y": y,
          "--sw": stripWidth,
          "--sh": height,
          "--n": count,
          "--o": opacity,
          "--drift": drift,
        } as CSSProperties
      }
    >
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={styles.strip} style={{ "--i": i, "--dir": i % 2 ? 1 : -1 } as CSSProperties} />
      ))}
    </div>
  );
}
