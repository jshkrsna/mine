import { FractalGlass } from "@/components/FractalGlass";
import { Stage, at } from "@/components/Stage";
import styles from "./Hero.module.css";

/** Figma frame `lp` (1:3) */
export function Hero() {
  return (
    <Stage label="Introduction" className={styles.stage}>
      {/* Fractal glass (66:42) — background only. It sits behind the cut-out
          portrait so the strips never cover the person. */}
      <FractalGlass className={styles.bgGlass} opacity={1} />

      {/* Portrait — clear photo, no glass on it (66:92) */}
      <div className={`abs ${styles.photo}`} style={at(324, 154)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/me-cutout.png" alt="Portrait of Joshua Kresna" fetchPriority="high" />
      </div>

      {/* Title (81:16) */}
      <h1 className={styles.title}>
        <span className={`abs ${styles.first}`} style={at(168, 423)}>
          Joshua
        </span>
        <span className={`abs ${styles.last}`} style={at(1324, 423)}>
          Kresna
        </span>
      </h1>
      <p className={`abs serif ${styles.tag} ${styles.tagLeft}`} style={at(311, 556)}>
        transforming complex challanges
      </p>
      <p className={`abs serif ${styles.tag} ${styles.tagRight}`} style={at(1161, 556)}>
        into elegant digital solutions
      </p>
    </Stage>
  );
}
