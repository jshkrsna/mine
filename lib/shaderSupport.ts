"use client";

import { useEffect, useState } from "react";

// Figma's ShaderEffect needs WebGPU *and* HTML-in-Canvas (to copy DOM children
// into a GPU texture). When either is missing it only discovers that after
// mounting, then logs a warning and falls back. Probing up-front lets us render
// the plain fallback directly and never start the runtime on unsupported browsers.

let support: Promise<boolean> | null = null;

async function probe(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown | null> } }).gpu;
  if (!gpu) return false;

  // HTML-in-Canvas: canvas paint API + one of the queue copy methods.
  if (!("requestPaint" in HTMLCanvasElement.prototype)) return false;
  const Queue = (globalThis as { GPUQueue?: { prototype: object } }).GPUQueue;
  if (
    !Queue ||
    !("drawElementImageToTexture" in Queue.prototype || "copyElementImageToTexture" in Queue.prototype)
  ) {
    return false;
  }

  // A null adapter means WebGPU exists but is unavailable (blocklisted GPU,
  // disabled hardware acceleration, headless without GPU, ...).
  try {
    return (await gpu.requestAdapter()) != null;
  } catch {
    return false;
  }
}

/** `null` while checking, then whether ShaderEffect can run in this browser. */
export function useShaderSupport(): boolean | null {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    support ??= probe();
    support.then((v) => alive && setOk(v));
    return () => {
      alive = false;
    };
  }, []);
  return ok;
}
