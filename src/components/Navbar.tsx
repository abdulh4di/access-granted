"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { prefersReducedMotion } from "./revealCore";
import styles from "./Navbar.module.css";

// Layout effect before paint on the client (falls back to useEffect on the
// server to avoid the React warning), so the active-page pill is placed
// before the first frame.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const LINKS = [
  { label: "Home", href: "/" },
  { label: "Gallery", href: "/gallery" },
  { label: "Courses", href: "/courses" },
  { label: "Contact", href: "/contact" },
];

// Placeholder hrefs — these will point to dedicated service pages once designed.
const SERVICE_LINKS = [
  { label: "Auto Locksmith Services", href: "/services/auto-locksmith" },
  {
    label: "Vehicle Coding & Diagnostics",
    href: "/services/vehicle-coding-diagnostics",
  },
  { label: "VAG Specialist Services", href: "/services/vag-specialist" },
  {
    label: "Ghost Immobiliser Installation",
    href: "/services/ghost-immobiliser",
  },
  {
    label: "Residential Locksmith Services",
    href: "/services/residential-locksmith",
  },
];

// Where the active-page pill sat on the last page. Each page renders its own
// Navbar, so this lives outside the component: the new page's Navbar reads it
// and slides the pill from there to its own link.
// `arrival` keeps the start point for the current page, so a re-run of the
// effect (React dev mode runs it twice) still slides instead of jumping.
type PillBox = { left: number; top: number; width: number; height: number };
let lastPill: { path: string; box: PillBox } | null = null;
let arrival: { path: string; from: PillBox } | null = null;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const servicesRef = useRef<HTMLLIElement>(null);
  const linksRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLLIElement>(null);
  const pathname = usePathname();
  // The page you're on: Home only on "/", every other link on its own pages
  // and the pages beneath it.
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  const inServices = pathname.startsWith("/services/");

  // Active-page pill: measure the active link and place the pill behind it.
  // Arriving from another page, start where the pill was there and slide over.
  useIsomorphicLayoutEffect(() => {
    const list = linksRef.current;
    const pill = indicatorRef.current;
    if (!list || !pill) return;

    const measure = (): PillBox | null => {
      const link = list.querySelector<HTMLElement>(`.${styles.active}`);
      const item = link?.parentElement;
      if (!link || !item) return null;
      return {
        left: item.offsetLeft + link.offsetLeft,
        top: item.offsetTop + link.offsetTop,
        width: link.offsetWidth,
        height: link.offsetHeight,
      };
    };

    const place = () => {
      const box = measure();
      gsap.killTweensOf(pill, "left,top,width,height");
      if (!box) {
        gsap.set(pill, { autoAlpha: 0 });
        return;
      }
      gsap.set(pill, { autoAlpha: 1, ...box });
      lastPill = { path: pathname, box };
      list.dataset.pill = "on";
    };

    if (lastPill && lastPill.path !== pathname) {
      arrival = { path: pathname, from: lastPill.box };
    }

    let slide: gsap.core.Tween | null = null;
    const box = measure();
    if (box && arrival?.path === pathname && !prefersReducedMotion()) {
      gsap.set(pill, { autoAlpha: 1, ...arrival.from });
      slide = gsap.to(pill, { ...box, duration: 0.6, ease: "power3.inOut" });
      list.dataset.pill = "on";
      lastPill = { path: pathname, box };
    } else {
      place();
    }

    // Web fonts can change link widths after first paint.
    let live = true;
    document.fonts?.ready.then(() => {
      if (live && (!slide || slide.progress() === 1)) place();
    });
    window.addEventListener("resize", place);
    return () => {
      live = false;
      window.removeEventListener("resize", place);
      gsap.killTweensOf(pill);
    };
  }, [pathname]);

  useEffect(() => {
    // Hysteresis: condense above 80px, expand below 20px. The wide gap keeps
    // the sticky nav's height change (and any scroll-anchoring nudge it causes)
    // from flipping the state back and forth near a single threshold.
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > 20 : y > 80));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!servicesOpen) return;
    function onDocClick(e: MouseEvent) {
      if (servicesRef.current && !servicesRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setServicesOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [servicesOpen]);

  const closeAll = () => {
    setOpen(false);
    setServicesOpen(false);
  };

  return (
    <nav
      className={`${styles.nav} ${scrolled ? styles.scrolled : ""}`}
      aria-label="Primary"
    >
      <div className={`container ${styles.inner}`}>
        <a
          href="#top"
          className={styles.logo}
          aria-label="Access Granted — home"
          onClick={closeAll}
        >
          <img
            src="/assets/images/ag-logo-northeast.webp"
            alt="Access Granted Northeast"
            width={310}
            height={56}
          />
        </a>

        <button
          className={styles.burger}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          onClick={() => {
            setOpen((v) => !v);
            setServicesOpen(false);
          }}
        >
          <span />
          <span />
          <span />
        </button>

        <ul
          ref={linksRef}
          className={`${styles.links} ${open ? styles.linksOpen : ""}`}
        >
          <li ref={indicatorRef} className={styles.indicator} aria-hidden="true" />
          {LINKS.map((l) => (
            <li key={l.label}>
              <Link
                href={l.href}
                className={`${styles.link} ${isActive(l.href) ? styles.active : ""}`}
                aria-current={isActive(l.href) ? "page" : undefined}
                onClick={closeAll}
              >
                {l.label}
              </Link>
            </li>
          ))}

          <li className={styles.hasDropdown} ref={servicesRef}>
            <button
              type="button"
              className={`${styles.link} ${styles.dropdownToggle} ${inServices ? styles.active : ""}`}
              aria-expanded={servicesOpen}
              aria-haspopup="true"
              onClick={() => setServicesOpen((v) => !v)}
            >
              Services
              <img
                src="/assets/images/ag-icon-chevron.svg"
                alt=""
                width={20}
                height={20}
                aria-hidden="true"
                className={`${styles.chevron} ${servicesOpen ? styles.chevronOpen : ""}`}
              />
            </button>

            <ul className={`${styles.dropdown} ${servicesOpen ? styles.dropdownOpen : ""}`}>
              {SERVICE_LINKS.map((s) => (
                <li key={s.label}>
                  <Link
                    href={s.href}
                    className={`${styles.dropdownLink} ${isActive(s.href) ? styles.dropdownActive : ""}`}
                    aria-current={isActive(s.href) ? "page" : undefined}
                    onClick={closeAll}
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        </ul>

        <a
          href="tel:+447777474195"
          className={`btn btn-primary ${styles.cta}`}
        >
          Emergency Call Out
        </a>
      </div>
    </nav>
  );
}
