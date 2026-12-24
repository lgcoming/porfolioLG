"use client";

import { AnimatePresence, motion, useScroll, type Variants } from "motion/react";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { SectionLink } from "@/components/ui/SectionLink";
import type { Dictionary } from "@/data/dictionaries";
import { navigation } from "@/data/navigation";
import type { Locale } from "@/lib/i18n";

type NavbarProps = {
  locale: Locale;
  copy: Dictionary["nav"];
  /** Dirección de la portada cuando se está en otra página; vacía dentro de ella. */
  base: string;
  /** Dirección de esta misma página en cada idioma. */
  paths: Record<Locale, string>;
};

const MenuLink = motion.create(SectionLink);

/** Ancho base del indicador: se escala con `transform` hasta el del enlace activo. */
const INDICATOR_WIDTH = 100;
/** Desplazamiento a partir del cual la cabecera se compacta y se vuelve opaca. */
const COMPACT_FROM = 40;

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

export function Navbar({ locale, copy, base, paths }: NavbarProps) {
  // Las páginas de fuera de la portada son fichas de proyecto.
  const [active, setActive] = useState(base ? "projects" : "hero");
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const linksRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll();

  // El estado vive en el DOM: ni el scroll ni volver a mitad de la portada repintan React.
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const update = () => {
      const compact = String(window.scrollY > COMPACT_FROM);
      if (header.dataset.compact !== compact) header.dataset.compact = compact;
    };
    // Al llegar de otra página, el router coloca el scroll justo después de montar esto.
    queueMicrotask(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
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
    return () => observer.disconnect();
  }, []);

  // El indicador se desliza de un enlace a otro, pero la primera vez aparece ya en su sitio.
  // Se recoloca si cambian fuente, idioma o ancho.
  useLayoutEffect(() => {
    const list = linksRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator) return;
    const place = () => {
      // Se mide el <li>: mientras se anima su entrada, el enlace toma la posición relativa a él.
      const item = list.querySelector<HTMLElement>('li:has(> a[data-active="true"])');
      const appears = item && !indicator.style.transform;
      if (appears) indicator.style.transition = "none";
      indicator.style.opacity = item ? "1" : "0";
      if (!item) return;
      indicator.style.transform = `translateX(${item.offsetLeft}px) scaleX(${item.offsetWidth / INDICATOR_WIDTH})`;
      if (!appears) return;
      indicator.getBoundingClientRect();
      indicator.style.transition = "";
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
    <header className="site-header" data-compact="false" ref={headerRef}>
      <nav className="navbar" aria-label={copy.ariaLabel}>
        <SectionLink className="brand" hash="#hero" base={base} aria-label={copy.home}>
          {/* `sizes` cubre también el tamaño del sello con el que se presenta en la entrada. */}
          <Image src="/logo-lg-blanco.png" alt="" width={64} height={64} preload sizes="192px" />
        </SectionLink>

        <ul className="nav-links" ref={linksRef}>
          {navigation.map((item, index) => {
            const isActive = active === item.href.slice(1);
            const label = item.label[locale];
            return (
              <li key={item.href} style={{ "--i": index } as CSSProperties}>
                <SectionLink
                  hash={item.href}
                  base={base}
                  data-active={isActive}
                  aria-current={isActive && !base ? "location" : undefined}
                >
                  <span className="roll"><span data-text={label}>{label}</span></span>
                </SectionLink>
              </li>
            );
          })}
          <li className="nav-indicator" ref={indicatorRef} aria-hidden="true" />
        </ul>

        <div className="navbar-actions">
          <LanguageSwitch locale={locale} paths={paths} label={copy.languageLabel} switchLabel={copy.languageSwitch} />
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
              <MenuLink
                key={item.href}
                hash={item.href}
                base={base}
                variants={menuItemVariants}
                data-active={active === item.href.slice(1)}
                onClick={() => setOpen(false)}
              >
                <span>0{index + 1}</span>
                {item.label[locale]}
              </MenuLink>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
