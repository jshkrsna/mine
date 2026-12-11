import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { Line, Stage, at } from "@/components/Stage";
import styles from "@/components/sections/Pages.module.css";
import { certifications, education } from "@/data/content";

export const metadata: Metadata = { title: "Journey" };

const CERT_Y = [345, 460, 581, 653, 759];
const EDU_Y = [
  { period: 174, school: 213, program: 284 },
  { period: 356, school: 395, program: 466 },
  { period: 586, school: 625, program: 696 },
];

export default function AboutPage() {
  return (
    <>
      {/* Figma 14:45 — Certification */}
      <Stage base={1383} height={1015} label="Certification" className={`${styles.flow} ${styles.clipBottom}`}>
        <div aria-hidden="true" className={styles.artClip}>
          <div className={`abs ${styles.certArt}`} style={at(0, 86)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/ascii-cert.png" alt="" loading="lazy" />
          </div>
        </div>

        {/* Rails run from the top of the page; rules to the page edges */}
        <Line dir="v" x={96} y={0} end />
        <Line dir="v" x={850} y={164} end />
        <Line dir="v" x={1288} y={0} end />
        <Line x={73} y={165} span="full" />
        <Line x={96} y={308} span="full" />
        <Line x={850} y={443} span="right" />
        <Line x={850} y={564} span="right" />
        <Line x={850} y={646} span="right" />
        <Line x={850} y={748} span="right" />
        <Line x={850} y={855} span="right" />

        <Reveal as="h1" className={`abs ${styles.pageTitle}`} style={at(217, 152)}>
          Certification
        </Reveal>

        <ul className={styles.certList}>
          {certifications.map((c, i) => (
            <Reveal as="li" key={c} className={`abs ${styles.certItem}`} style={at(880, CERT_Y[i])} delay={i * 0.06}>
              {c}
            </Reveal>
          ))}
          <Reveal as="li" className={`abs ${styles.certItem} ${styles.certMore}`} style={at(880, 875)} delay={0.32}>
            and more
          </Reveal>
        </ul>
      </Stage>

      {/* Figma 28:42 — Educational */}
      <Stage base={1383} height={1015} label="Education" className={`${styles.flow} ${styles.clipBottom} ${styles.fillRest}`}>
        <div aria-hidden="true" className={styles.artClip}>
          <div className={`abs ${styles.eduArt}`} style={at(522, 238)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/ascii-edu.png" alt="" loading="lazy" />
          </div>
          <span className={`abs ${styles.eduMask}`} style={at(281, 162, { "--w": 284 })} />
          <span className={`abs ${styles.eduMask}`} style={at(1293, 162, { "--w": 90 })} />
        </div>

        <Line dir="v" x={96} y={0} end />
        <Line dir="v" x={1288} y={0} end />
        <Line dir="v" x={565} y={13} end />
        <Line x={73} y={13} span="full" />
        <Line x={96} y={156} span="full" />
        <Line x={96} y={346} len={469} />
        <Line x={96} y={572} len={469} />
        {/* End of content */}
        <Line x={73} y={975} span="full" />

        <Reveal as="h2" className={`abs ${styles.pageTitle}`} style={at(656, 7)}>
          Educational
        </Reveal>

        <ol className={styles.eduList}>
          {education.map((e, i) => {
            const y = EDU_Y[i];
            const past = e.current ? "" : ` ${styles.past}`;
            // Last entry fades out under a progressive blur (Figma 145:53)
            const last = i === education.length - 1;
            const f = (n: 1 | 2 | 3) => (last ? ` ${styles[`fade${n}`]}` : "");
            return (
              <li key={e.school} className={styles.eduItem}>
                <Reveal as="span" className={`abs ${styles.eduPeriod}${past}${f(1)}`} style={at(125, y.period)} delay={i * 0.08}>
                  {e.period}
                </Reveal>
                <Reveal as="span" className={`abs ${styles.eduSchool}${past}${f(2)}`} style={at(125, y.school)} delay={0.04 + i * 0.08}>
                  {e.school}
                </Reveal>
                <Reveal as="span" className={`abs ${styles.eduProgram}${past}${f(3)}`} style={at(125, y.program)} delay={0.08 + i * 0.08}>
                  {e.program}
                </Reveal>
              </li>
            );
          })}
        </ol>
      </Stage>
    </>
  );
}
