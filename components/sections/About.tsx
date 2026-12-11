import { AsciiIcon } from "@/components/AsciiIcon";
import { Reveal } from "@/components/Reveal";
import { Line, MRule, Stage, at } from "@/components/Stage";
import { skills } from "@/data/content";
import styles from "./About.module.css";

/** Figma frame `lp-page2` (6:16) */
export function About() {
  return (
    <Stage label="About and skills" className={styles.stage}>
      <Line dir="v" x={117} y={146} len={878} />
      <Line dir="v" x={743} y={0} len={639} />
      <Line dir="v" x={1318} y={139} len={878} />
      <Line x={103} y={170} len={1246} />
      <Line x={103} y={639} len={1246} />
      <Line x={103} y={883} len={1246} />
      <Line x={117} y={532} len={626} />
      <Line dir="v" x={141} y={883} len={134} />
      <Line dir="v" x={1286} y={883} len={134} />

      <MRule />
      <Reveal as="p" className={`abs ${styles.lead}`} style={at(156, 197)}>
        <span className={`serif ${styles.leadEm}`}>Experienced</span> in deploying machine learning models into
        scalable web applications.
      </Reveal>

      <MRule />
      <Reveal as="p" className={`abs ${styles.sub}`} style={at(156, 551)} delay={0.1}>
        Lifelong learner, actively improving through real-world projects and specialized programs.
      </Reveal>

      <Reveal className={`abs ${styles.flower}`} style={at(828, 197)} delay={0.15}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/ascii-flower-pixel.png" alt="ASCII-rendered flower" loading="lazy" />
      </Reveal>

      <MRule />
      <ul className={styles.skills} aria-label="Skills">
        {skills.map((s) => (
          <li
            key={s.name}
            className={`abs ${styles.skill}${s.w > 100 ? ` ${styles.wide}` : ""}`}
            style={at(s.x, s.y, { "--w": s.w, "--h": s.h })}
          >
            <AsciiIcon src={s.src} alt={s.name} className={styles.skillIcon} />
          </li>
        ))}
      </ul>

      <MRule />
      <Reveal as="p" className={`abs ${styles.motto}`} style={at(303, 909)}>
        bringing <span className={`serif ${styles.mottoEm}`}>ideas</span> down to earth
      </Reveal>
    </Stage>
  );
}

