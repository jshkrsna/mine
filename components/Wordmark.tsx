"use client";

import { ShaderEffect, type Shader } from "@figma/expressive-components";
import type { CSSProperties } from "react";
import {
  manifest as hatchingManifest,
  render as hatchingRender,
  setup as hatchingSetup,
} from "@/lib/custom-effects/CodeComponentId_09e99fdd7ecbcc2f4868a51f77606f7d90380532_422";
import { useShaderSupport } from "@/lib/shaderSupport";
import styles from "./Wordmark.module.css";

// Figma 81:2 — "Hatching" shader effect, parameters exactly as authored.
// Module scope keeps the array stable so the effect isn't re-initialised on render.
const SHADERS: Shader[] = [
  {
    setup: hatchingSetup,
    render: hatchingRender,
    params: {
      colorB: { r: 0.8298075795173645, g: 0.8553363680839539, b: 1, a: 1 },
      colorA: { r: 0, g: 0, b: 0, a: 1 },
      density: 1,
      waveAmplitude: 2.299999952316284,
      waveFrequency: 2.799999952316284,
      offset: { x: 0, y: 0 },
      softness: 0,
      mode: 0,
      hatchTransform: { x: 46.781639099121094, y: 50, radius: 1, angle: 180 },
    },
    manifest: hatchingManifest,
  },
];

type WordmarkProps = {
  text: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * Footer wordmark "JSHKRSNA" with Figma's Hatching shader (WebGPU +
 * HTML-in-Canvas). The shader only mounts once support is confirmed;
 * otherwise (and while checking) the identical plain text is shown.
 */
export function Wordmark({ text, className, style }: WordmarkProps) {
  const supported = useShaderSupport();
  const label = <p className={styles.wordmark}>{text}</p>;
  return (
    <div className={`${styles.box} ${className ?? ""}`} style={style} aria-hidden="true">
      {supported ? (
        <ShaderEffect shaders={SHADERS} className={styles.canvas}>
          {label}
        </ShaderEffect>
      ) : (
        label
      )}
    </div>
  );
}
