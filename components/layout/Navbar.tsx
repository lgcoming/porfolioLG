"use client";

import { AnimatePresence, motion, useScroll, type Variants } from "motion/react";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import type { Dictionary } from "@/data/dictionaries";
import { navigation } from "@/data/navigation";
import type { Locale } from "@/lib/i18n";

type NavbarProps = {
  locale: Locale;
  copy: Dictionary["nav"];
};

/** Ancho base del indicador: se escala con `transform` hasta el del enlace activo. */
const INDICATOR_WIDTH = 100;

const menuVariants: Variants = {
  closed: {
    opacity: 0,
    clipPath: "inset(0 0 100% 0)",
    transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
  },
  open: {
    opacity: 1,
    clipPath: "inset(0 0 0% 0)",
    transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1], delayChildren: 0.06, staggerChildren: 0.05 },
  },
};

const menuItemVariants: Variants = {
  closed: { opacity: 0, x: -26 },
  open: { opacity: 1, x: 0, transition: { duration: 0.44, ease: [0.16, 1, 0.3, 1] } },
};

export function Navbar({ locale, copy }: NavbarProps) {
  const [active, setActive] = useState("hero");
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const compactRef = useRef(false);
  const linksRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    // Evita programar una actualización de React en cada scroll si el estado no cambia.
    const onScroll = () => {
      const nextCompact = window.scrollY > 40;
      if (compactRef.current === nextCompact) return;
      compactRef.current = nextCompact;
      setCompact(nextCompact);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sections = ["hero", ...navigation.map((item) => item.href.slice(1))]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-30% 0px -55%", threshold: [0, 0.2, 0.5] },
    );
    sections.forEach((section) => observer.observe(section));

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  // El indicador se desliza de un enlace a otro; se recoloca si cambian fuente, idioma o ancho.
  useLayoutEffect(() => {
    const list = linksRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator) return;
    const place = () => {
      // Se mide el <li>: mientras se anima su entrada, el enlace toma la posición relativa a él.
      const item = list.querySelector<HTMLElement>('li:has(> a[data-active="true"])');
      indicator.style.opacity = item ? "1" : "0";
      if (!item) return;
      indicator.style.transform = `translateX(${item.offsetLeft}px) scaleX(${item.offsetWidth / INDICATOR_WIDTH})`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(list);
    return () => observer.disconnect();
  }, [active, locale]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="site-header" data-compact={compact}>
      <nav className="navbar" aria-label={copy.ariaLabel}>
        <a className="brand" href="#hero" aria-label={copy.home}>
          {/* `sizes` cubre también el tamaño del sello con el que se presenta en la entrada. */}
          <Image src="/logo-lg-blanco.png" alt="" width={64} height={64} preload sizes="192px" />
        </a>

        <ul className="nav-links" ref={linksRef}>
          {navigation.map((item, index) => {
            const isActive = active === item.href.slice(1);
            const label = item.label[locale];
            return (
              <li key={item.href} style={{ "--i": index } as CSSProperties}>
                <a href={item.href} data-active={isActive} aria-current={isActive ? "location" : undefined}>
                  <span className="roll"><span data-text={label}>{label}</span></span>
                </a>
              </li>
            );
          })}
          <li className="nav-indicator" ref={indicatorRef} role="presentation" />
        </ul>

        <div className="navbar-actions">
          <LanguageSwitch locale={locale} label={copy.languageLabel} switchLabel={copy.languageSwitch} />
          <button
            className="menu-toggle"
            type="button"
            aria-label={open ? copy.closeMenu : copy.openMenu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="menu-toggle-glyph" aria-hidden="true">
              <span className="menu-toggle-line menu-toggle-line-top" />
              <span className="menu-toggle-line menu-toggle-line-middle" />
              <span className="menu-toggle-line menu-toggle-line-bottom" />
            </span>
          </button>
        </div>
      </nav>
      <motion.span className="scroll-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            variants={menuVariants}
            initial="closed"
            animate="open"
            exit="closed"
          >
            {navigation.map((item, index) => (
              <motion.a
                key={item.href}
                href={item.href}
                variants={menuItemVariants}
                data-active={active === item.href.slice(1)}
                onClick={() => setOpen(false)}
              >
                <span>0{index + 1}</span>
                {item.label[locale]}
              </motion.a>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
