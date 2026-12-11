import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { Line, Stage, at } from "@/components/Stage";
import { services, stats } from "@/data/content";
import styles from "./Services.module.css";

const COLS = [
  { x: 117, text: 154, title: 157 },
  { x: 499, text: 537, title: 537 },
  { x: 900, text: 940, title: 940 },
];
const STAT_X = [154, 537, 949];

/** Figma frame `lp-page3` (8:301) — services, stats, "Every journey" */
export function Services() {
  return (
    <Stage label="Services" className={styles.stage}>
      {/* Frame grid */}
      <Line dir="v" x={117} y={0} len={1024} />
      <Line dir="v" x={1318} y={0} len={1024} />
      <Line dir="v" x={500} y={51} len={773} />
      <Line dir="v" x={900} y={571} len={253} />
      <Line x={70} y={51} len={1265} solid />
      <Line x={105} y={571} len={1230} solid />
      <Line x={105} y={824} len={1230} />
      <Line dir="v" x={141} y={-83} len={134} />
      <Line dir="v" x={1286} y={-86} len={134} />
      <Line dir="v" x={712} y={824} len={185} />
      <Line dir="v" x={798} y={824} len={185} />
      <Line x={712} y={1009} len={606} />

      {/* Service cards (Project_SUM1–3) */}
      <Line dir="v" x={117} y={51} len={520} solid />
      <Line dir="v" x={500} y={51} len={520} solid />
      <Line dir="v" x={900} y={51} len={520} solid />
      <Line dir="v" x={1318} y={48} len={520} solid />
      <ol className={styles.cards}>
        {services.map((s, i) => {
          const c = COLS[i];
          return (
            <li key={s.no} className={styles.card}>
              <Line dir="v" x={c.x + 119} y={51} len={108} solid />
              <Line x={c.x} y={159} len={119} solid />
              <Reveal as="span" className={`abs ${styles.no}`} style={at(c.text, 81)} delay={i * 0.08}>
                {s.no}
              </Reveal>
              <Reveal as="h2" className={`abs ${styles.title}`} style={at(c.title, 219)} delay={0.05 + i * 0.08}>
                {s.title.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </Reveal>
              <Link href="/projects" className={`abs ${styles.seek}`} style={at(c.title, 474)}>
                <svg className={styles.seekArrow} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M3 13 13 3M5.5 3H13v7.5" />
                </svg>
                <span>seek for details</span>
              </Link>
            </li>
          );
        })}
      </ol>

      {/* Stats */}
      <dl className={styles.stats}>
        {stats.map((s, i) => (
          <Reveal key={s.label} className={`abs ${styles.stat}`} style={at(STAT_X[i], 611)} delay={i * 0.1}>
            <dt className={styles.statValue}>{s.value}</dt>
            <dd className={styles.statLabel}>{s.label}</dd>
          </Reveal>
        ))}
      </dl>

      {/* Decorative dot grid (86:51) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/dots-services.png" alt="" aria-hidden="true" className={`abs ${styles.dots}`} style={at(157, 887)} />

      <Reveal as="p" className={`abs ${styles.journey}`} style={at(810, 911)}>
        Every <span className="serif">journey</span>
      </Reveal>
    </Stage>
  );
}
