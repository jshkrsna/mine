import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { Line, Stage, at } from "@/components/Stage";
import styles from "@/components/sections/Pages.module.css";
import { projects } from "@/data/content";

export const metadata: Metadata = { title: "Projects" };

// Figma frame 33:33 positions (1383 × 1015)
const ROWS = [
  { no: [136, 375], cat: [282, 407], name: [282, 439], sum: [504, 413], arrow: [926, 390] },
  { no: [244, 585], cat: [399, 617], name: [399, 649], sum: [692, 620], arrow: [1115, 600] },
  { no: [136, 787], cat: [291, 819], name: [291, 851], sum: [581, 822], arrow: [1002, 802] },
] as const;

const DOTS = [
  [128, 617],
  [128, 644],
  [1218, 413],
  [1190, 822],
  [1218, 822],
  [1218, 849],
] as const;

export default function ProjectsPage() {
  return (
    <Stage base={1383} height={1015} label="Projects" className={`${styles.flow} ${styles.fillPage}`}>
      {/* Rails run from the top to the end of the page; rules to both page edges */}
      <Line dir="v" x={96} y={0} end />
      <Line dir="v" x={1288} y={0} end />
      <Line x={73} y={165} span="full" />
      <Line x={96} y={357} span="full" />
      <Line x={96} y={559} span="full" />
      <Line x={96} y={769} span="full" />
      <Line x={96} y={974} span="full" />

      <Reveal as="h1" className={`abs ${styles.pageTitle}`} style={at(136, 183)}>
        Projects
      </Reveal>
      <Reveal as="p" className={`abs ${styles.soon}`} style={at(1072, 290)} delay={0.15}>
        Coming Soon
      </Reveal>

      {/* 143:43 — the list sits behind frosted glass until projects launch */}
      <div className={styles.blurLayer} aria-hidden="true">
      <ol className={styles.projects}>
        {projects.map((p, i) => {
          const r = ROWS[i];
          return (
            <li key={`${p.no}-${p.name}`} className={styles.project}>
              <span className={`abs ${styles.projNo}`} style={at(r.no[0], r.no[1])}>
                {p.no}
              </span>
              <span className={`abs ${styles.projCat}`} style={at(r.cat[0], r.cat[1])}>
                {p.category}
              </span>
              <span className={`abs ${styles.projName}`} style={at(r.name[0], r.name[1])}>
                {p.name}
              </span>
              <span className={`abs ${styles.projSummary}`} style={at(r.sum[0], r.sum[1])}>
                {p.summary}
              </span>
              <span className={`abs ${styles.projArrow}`} style={at(r.arrow[0], r.arrow[1])}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/arrow-project.svg" alt="" />
              </span>
            </li>
          );
        })}
      </ol>
      {DOTS.map(([x, y]) => (
        <span key={`${x}-${y}`} className={`abs ${styles.dot}`} style={at(x, y)} />
      ))}
      </div>
    </Stage>
  );
}
