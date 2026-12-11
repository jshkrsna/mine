import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { Line, MRule, Stage, at } from "@/components/Stage";
import { Wordmark } from "@/components/Wordmark";
import { site } from "@/data/site";
import styles from "./Contact.module.css";

const SOCIAL_Y = [610, 661, 709];

/** Figma frame `lp-page4` (8:442) — "has a story", contact, footer */
export function Contact() {
  return (
    <Stage id="contact" label="Contact" className={styles.stage}>
      <Line dir="v" x={117} y={0} len={1024} />
      <Line dir="v" x={1318} y={0} len={1024} />
      <Line x={117} y={4} len={595} />
      <Line dir="v" x={245} y={4} len={376} />
      <Line dir="v" x={712} y={-18} len={129} />
      <Line dir="v" x={712} y={29} len={567} />
      <Line x={712} y={111} len={604} />
      <Line x={412} y={533} len={300} />
      <Line x={103} y={596} len={1215} />
      <Line x={103} y={748} len={1215} />
      <Line x={103} y={849} len={1229} />
      <Line dir="v" x={348} y={748} len={101} />
      <Line dir="v" x={555} y={748} len={101} />
      <Line dir="v" x={712} y={596} len={152} />
      <Line dir="v" x={1188} y={597} len={152} />
      <Line x={1188} y={648} len={130} />
      <Line x={1188} y={697} len={130} />

      <Reveal as="p" className={`abs ${styles.story}`} style={at(736, -11)}>
        has a <span className="serif">story</span>
      </Reveal>

      {/* ASCII artwork */}
      <div className={styles.art}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/ascii-magic-2.png" alt="ASCII portrait seen from behind" loading="lazy" className={`abs ${styles.back}`} style={at(245, -11)} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/ascii-magic-4.png" alt="" aria-hidden="true" loading="lazy" className={`abs ${styles.eye}`} style={at(214, 380)} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/dots-story.png" alt="" aria-hidden="true" className={`abs ${styles.dots}`} style={at(532, 339)} />
        <div className={`abs ${styles.flower}`} style={at(806, 111)}>
          <div className={styles.flowerInner}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/ascii-magic-5.png" alt="ASCII-rendered blossom" loading="lazy" />
          </div>
        </div>
      </div>

      <Link href="/about" className={`abs ${styles.seeMore}`} style={at(447, 489)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/chevron-left.svg" alt="" className={styles.chev} />
        <span>SEE MORE</span>
      </Link>

      <MRule />
      <Reveal as="h2" className={`abs ${styles.touch}`} style={at(155, 611)}>
        Get in Touch!
      </Reveal>

      <a href={`mailto:${site.email}`} className={`abs ${styles.btn} ${styles.btnFill}`} style={at(155, 768)}>
        Email me
      </a>
      <a href={site.contactUrl} className={`abs ${styles.btn} ${styles.btnLine}`} style={at(362, 768)}>
        Contact
      </a>

      <MRule />
      <ul className={styles.socials}>
        {site.socials.map((s, i) => (
          <li key={s.label} className="abs" style={at(1206, SOCIAL_Y[i])}>
            <a href={s.href} target="_blank" rel="noreferrer" className={styles.social}>
              {s.label}
            </a>
          </li>
        ))}
      </ul>

      <Link href="/" className={`abs ${styles.logo}`} style={at(1213, 759)} aria-label="Back to top">
        <Image src="/images/logo-j.png" alt="" width={80} height={80} />
      </Link>

      <MRule />
      <p className={`abs ${styles.copy}`} style={at(848, 876)}>
        Copyright © 2026 {site.handle}. All Rights Reserved
      </p>

      {/* 81:2 — the shader box keeps Figma's 1228×238 geometry; the clip ends it
          exactly at the frame bottom so the letters run off the end of the page
          without adding scroll space below it. */}
      <div className={`abs ${styles.wordmarkClip}`} style={at(88, 864)}>
        <Wordmark className={styles.wordmark} text="JSHKRSNA" />
      </div>
    </Stage>
  );
}
