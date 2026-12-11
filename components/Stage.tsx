import type { CSSProperties, ReactNode } from "react";

type Vars = Record<`--${string}`, string | number>;

/** Inline style helper for CSS custom properties. */
export function vars(v: Vars, extra?: CSSProperties): CSSProperties {
  return { ...(v as CSSProperties), ...extra };
}

/** Position helper: design-pixel coordinates inside a Stage. */
export function at(x: number, y: number, extra?: Vars): CSSProperties {
  return vars({ "--x": x, "--y": y, ...extra });
}

type StageProps = {
  /** Figma frame width / height in px */
  base?: number;
  height?: number;
  id?: string;
  className?: string;
  wrapClassName?: string;
  label?: string;
  children: ReactNode;
};

/**
 * A Figma frame reproduced 1:1 at desktop widths. Children use design
 * pixel coordinates (see `.abs` / `.line` in globals.css) that scale with
 * the viewport; below 900px (phones and portrait tablets) each section supplies its own flow layout.
 */
export function Stage({
  base = 1440,
  height = 1024,
  id,
  className,
  wrapClassName,
  label,
  children,
}: StageProps) {
  return (
    <section id={id} aria-label={label} className={`stage-wrap ${wrapClassName ?? ""}`}>
      <div className={`stage ${className ?? ""}`} style={vars({ "--base": base, "--height": height })}>
        {children}
      </div>
    </section>
  );
}

type LineProps = {
  x: number;
  y: number;
  /** Length in design px (not needed with `end`) */
  len?: number;
  dir?: "h" | "v";
  solid?: boolean;
  /** Vertical rail that runs on to the bottom edge of the stage */
  end?: boolean;
  /** Horizontal rule that runs to the page edge: "full" = both sides,
   *  "right" = from its x to the right edge */
  span?: "full" | "right";
};

/** Decorative grid line from the Figma frames. */
export function Line({ x, y, len = 0, dir = "h", solid, end, span }: LineProps) {
  return (
    <span
      aria-hidden="true"
      className={`line line--${dir}${solid ? " line--solid" : ""}${end ? " line--end" : ""}${span ? ` line--${span}` : ""}`}
      style={at(x, y, { "--len": len })}
    />
  );
}

/** Horizontal grid rule shown only in the mobile flow layouts (full-bleed). */
export function MRule({ solid, className }: { solid?: boolean; className?: string }) {
  return <hr aria-hidden="true" className={`m-rule${solid ? " m-rule--solid" : ""} ${className ?? ""}`} />;
}
