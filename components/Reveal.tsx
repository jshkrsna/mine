"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

type RevealProps = {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  delay?: number;
  children?: ReactNode;
} & Record<string, unknown>;

/** Fades/slides content in once it enters the viewport. */
export function Reveal({ as: Tag = "div", className, style, delay = 0, children, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${className ?? ""}`}
      style={{ ...style, ["--delay" as string]: `${delay}s` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
