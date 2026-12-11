"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navLinks, site } from "@/data/site";
import { useLenis } from "./SmoothScroll";
import styles from "./Header.module.css";

export function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  const lenis = useLenis();
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Hide on scroll down, reveal on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 160 && y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menu on navigation.
  useEffect(() => setOpen(false), [pathname]);

  // Move focus into the overlay when it opens, back to the Menu button when it closes.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) closeBtnRef.current?.focus({ preventScroll: true });
    else if (wasOpen.current) menuBtnRef.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);

  // Lock scroll + Escape to close while the menu is open.
  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  return (
    <>
      {/* The bar slides away while the menu is open so it never sits over the menu content. */}
      <header className={`${styles.header} ${hidden || open ? styles.hidden : ""}`} inert={open}>
        <div className={styles.inner}>
          <Link href="/" className={styles.logo} aria-label={`${site.name} — home`}>
            <Image src="/images/logo-j.png" alt="" width={80} height={80} priority />
          </Link>
          <button
            ref={menuBtnRef}
            type="button"
            className={styles.menuBtn}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(true)}
          >
            Menu
          </button>
        </div>
      </header>

      <nav id="site-menu" className={`${styles.menu} ${open ? styles.menuOpen : ""}`} aria-hidden={!open}>
        <div className={`${styles.inner} ${styles.menuTop}`}>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.menuBtn}
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
          >
            Close
          </button>
        </div>
        <ul className={styles.menuList}>
          {navLinks.map((l, i) => (
            <li key={l.href} style={{ transitionDelay: open ? `${0.08 + i * 0.06}s` : "0s" }}>
              <Link
                href={l.href}
                tabIndex={open ? 0 : -1}
                className={pathname === l.href ? styles.active : undefined}
                onClick={() => setOpen(false)}
              >
                <span className={`serif ${styles.menuNo}`}>0{i + 1}</span>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className={styles.menuFoot}>
          <a href={`mailto:${site.email}`} tabIndex={open ? 0 : -1}>
            {site.email}
          </a>
          <div className={styles.menuSocials}>
            {site.socials.map((s) => (
              <a key={s.label} href={s.href} tabIndex={open ? 0 : -1} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </nav>
    </>
  );
}
