"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { prefersReducedMotion } from "./revealCore";
import { COURSES, coursePath } from "@/lib/courses";
import styles from "./Navbar.module.css";

// Layout effect before paint on the client (falls back to useEffect on the
// server to avoid the React warning), so the active-page pill is placed
// before the first frame.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type NavLink = { label: string; href: string; soon?: boolean };

const COURSE_LINKS: NavLink[] = COURSES.map((c) => ({
  label: c.title,
  href: coursePath(c),
  soon: c.comingSoon,
}));

const SERVICE_LINKS: NavLink[] = [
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

// Top-level items in order. An item with `items` is a dropdown; `base` is
// the path its pages live under, so the toggle shows as active on them.
type NavItem =
  | (NavLink & { items?: undefined })
  | { label: string; base: string; items: NavLink[] };

const ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Gallery", href: "/gallery" },
  { label: "Courses", base: "/courses/", items: COURSE_LINKS },
  { label: "Contact", href: "/contact" },
  { label: "Services", base: "/services/", items: SERVICE_LINKS },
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
  // Which dropdown is open (by label), if any.
  const [menu, setMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const linksRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLLIElement>(null);
  const pathname = usePathname();
  // The page you're on: Home only on "/", every other link on its own pages
  // and the pages beneath it.
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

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
    if (!menu) return;
    function onDocClick(e: MouseEvent) {
      const inside = (e.target as Element | null)?.closest?.("[data-dropdown]");
      if (!inside) setMenu(null);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu(null);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  // Close the drawer if the screen widens to the desktop layout.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 992px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setOpen(false);
        setMenu(null);
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const closeAll = () => {
    setOpen(false);
    setMenu(null);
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
          aria-controls="nav-drawer"
          onClick={() => {
            setOpen((v) => !v);
            setMenu(null);
          }}
        >
          <span />
          <span />
          <span />
        </button>

        <ul
          id="nav-drawer"
          ref={linksRef}
          className={`${styles.links} ${open ? styles.linksOpen : ""}`}
        >
          <li ref={indicatorRef} className={styles.indicator} aria-hidden="true" />
          {ITEMS.map((item) => {
            if (!item.items) {
              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className={`${styles.link} ${isActive(item.href) ? styles.active : ""}`}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    onClick={closeAll}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            }
            const isOpen = menu === item.label;
            const inSection = pathname.startsWith(item.base);
            return (
              <li key={item.label} className={styles.hasDropdown} data-dropdown>
                <button
                  type="button"
                  className={`${styles.link} ${styles.dropdownToggle} ${inSection ? styles.active : ""}`}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  onClick={() => setMenu(isOpen ? null : item.label)}
                >
                  {item.label}
                  <img
                    src="/assets/images/ag-icon-chevron.svg"
                    alt=""
                    width={20}
                    height={20}
                    aria-hidden="true"
                    className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}
                  />
                </button>

                <ul className={`${styles.dropdown} ${isOpen ? styles.dropdownOpen : ""}`}>
                  {item.items.map((s) => (
                    <li key={s.label}>
                      <Link
                        href={s.href}
                        className={`${styles.dropdownLink} ${isActive(s.href) ? styles.dropdownActive : ""}`}
                        aria-current={isActive(s.href) ? "page" : undefined}
                        onClick={closeAll}
                      >
                        {s.label}
                        {s.soon && <span className={styles.soonTag}>Coming soon</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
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
