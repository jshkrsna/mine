"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import styles from "./AsciiIcon.module.css";

const RAMP = " .:-=+*#%@";
const MAIN = [212, 218, 255]; // --c-main #D4DAFF

type Cell = { x: number; y: number; v: number };

type AsciiIconProps = {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * Skill icon: grayscale at rest; on hover/focus it re-draws as an ASCII
 * texture in the main colour (#D4DAFF), matching the site's ASCII artwork.
 */
export function AsciiIcon({ src, alt, className, style }: AsciiIconProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const cellsRef = useRef<{ cells: Cell[]; size: number; w: number; h: number } | null>(null);
  const animRef = useRef<number>(0);

  /** Sample the icon into a grid of luminance/alpha cells. */
  const sample = useCallback(() => {
    const wrap = wrapRef.current;
    const img = imgRef.current;
    if (!wrap || !img || !img.complete || !img.naturalWidth) return;
    const rect = wrap.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    // ~22 characters across a 64px icon; scales with the rendered size.
    const size = Math.max(2.5, Math.min(w, h) / 22);

    const cols = Math.ceil(w / size);
    const rows = Math.ceil(h / size);
    const off = document.createElement("canvas");
    off.width = cols;
    off.height = rows;
    const ctx = off.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    // object-fit: contain
    const scale = Math.min(cols / img.naturalWidth, rows / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
    const data = ctx.getImageData(0, 0, cols, rows).data;

    const cells: Cell[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 4;
        const a = data[i + 3] / 255;
        if (a < 0.08) continue;
        const lum = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
        // Keep dark-but-opaque pixels visible so the silhouette reads.
        const v = a * (0.35 + 0.65 * lum);
        cells.push({ x: c * size, y: r * size, v });
      }
    }
    cellsRef.current = { cells, size, w, h };
  }, []);

  /** Paint the ASCII cells. `scramble` (0..1) randomises characters. */
  const paint = useCallback((scramble = 0) => {
    const canvas = canvasRef.current;
    const grid = cellsRef.current;
    if (!canvas || !grid) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== grid.w * dpr || canvas.height !== grid.h * dpr) {
      canvas.width = grid.w * dpr;
      canvas.height = grid.h * dpr;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, grid.w, grid.h);
    ctx.font = `700 ${grid.size * 1.3}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.textBaseline = "top";
    for (const cell of grid.cells) {
      let idx = Math.max(1, Math.round(cell.v * (RAMP.length - 1)));
      if (scramble > 0 && Math.random() < scramble) idx = 1 + Math.floor(Math.random() * (RAMP.length - 1));
      const alpha = 0.45 + 0.55 * cell.v;
      ctx.fillStyle = `rgba(${MAIN[0]},${MAIN[1]},${MAIN[2]},${alpha})`;
      ctx.fillText(RAMP[idx], cell.x, cell.y);
    }
  }, []);

  const render = useCallback(() => {
    sample();
    paint();
  }, [sample, paint]);

  // Load the image for sampling, re-render on resize.
  useEffect(() => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    imgRef.current = img;
    img.onload = render;
    const ro = new ResizeObserver(() => render());
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => {
      ro.disconnect();
      img.onload = null;
      cancelAnimationFrame(animRef.current);
    };
  }, [src, render]);

  // Short "decode" scramble when the icon is activated.
  const onEnter = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(animRef.current);
    const start = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / 420);
      paint(1 - p);
      if (p < 1) animRef.current = requestAnimationFrame(step);
    };
    animRef.current = requestAnimationFrame(step);
  }, [paint]);

  return (
    <span
      ref={wrapRef}
      className={`${styles.icon} ${className ?? ""}`}
      style={style}
      tabIndex={0}
      role="img"
      aria-label={alt}
      title={alt}
      onPointerEnter={onEnter}
      onFocus={onEnter}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className={styles.base} draggable={false} />
      <canvas ref={canvasRef} className={styles.ascii} aria-hidden="true" />
    </span>
  );
}
