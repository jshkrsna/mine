import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { Line, MRule, Stage, at } from "@/components/Stage";
import styles from "@/components/sections/Pages.module.css";

export const metadata: Metadata = { title: "Others" };

// Figma 33:12 — Others (work in progress). The frame is shifted down by TOP so
// its grid starts at the very top of the page, behind the glass header.
const TOP = 144;

export default function OthersPage() {
  return (
    <Stage base={1383} height={1015 + TOP} label="Others" className={`${styles.flow} ${styles.fillPage}`}>
      {/* Rails run from the top to the very end of the page */}
      <Line dir="v" x={96} y={0} end />
      <Line dir="v" x={1319} y={0} end />
      {/* Rules run to the left and right ends of the page */}
      <Line x={73} y={13 + TOP} span="full" />
      <Line x={96} y={156 + TOP} span="full" />
      {/* End of content */}
      <Line x={73} y={975 + TOP} span="full" />

      <Reveal as="h1" className={`abs ${styles.pageTitle} ${styles.othersTitle}`} style={at(691.5, TOP)}>
        Others
      </Reveal>
      <Reveal as="p" className={`abs ${styles.wip}`} style={at(691.5, 479 + TOP)} delay={0.1}>
        WIP
      </Reveal>
      <Reveal as="p" className={`abs ${styles.tuned}`} style={at(691.5, 615 + TOP)} delay={0.2}>
        Stay Tuned!
      </Reveal>
      <MRule />
    </Stage>
  );
}
