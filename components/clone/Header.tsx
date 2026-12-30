"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import GitaMoment, { GitaTrigger } from "./GitaMoment";
import CrashCourseFloat from "./CrashCourseFloat";

const PHONE_1 = { tel: "+917525864470", label: "+91 75258 64470" };
const PHONE_2 = { tel: "+916201167558", label: "+91 62011 67558" };
const PHONE_LABELS = `${PHONE_1.label} / ${PHONE_2.label}`;
const EMAIL = "bangaloretuitionhub@gmail.com";

type MenuLink = { to: string; title: string; text: string; photo?: string };
type MenuFoot = { to?: string; href?: string; label: string };
type MenuDef = { id: string; label: string; links: MenuLink[]; foot?: MenuFoot; wide?: boolean };

const ABOUT_MENU: MenuDef = {
  id: "about-menu",
  label: "About Us",
  links: [
    { to: "/about-us", title: "About Bangalore Tuition Hub", text: "Who we are, and where we teach", photo: "/images/bth/menu-about.svg" },
    { to: "/our-approach", title: "Our Approach", text: "Measured for one child, step by step" },
    { to: "/why-choose-us", title: "Why Choose Us", text: "Our reasons, and how to check them" },
  ],
  foot: { href: `tel:${PHONE_1.tel}`, label: `Call or WhatsApp ${PHONE_LABELS}` },
};

const TUTOR_MENU: MenuDef = {
  id: "tutor-menu",
  label: "Tutors",
  links: [
    { to: "/become-a-tutor", title: "Become a Tutor", text: "Who can apply, and how to register" },
    { to: "/tutor-benefits", title: "Tutor Benefits", text: "What you get when you teach with us" },
    { to: "/tutor-faqs", title: "Tutor FAQs", text: "Answers before you register" },
    { to: "/teacher/login", title: "Tutor Login", text: "Sign in to check your verification status" },
  ],
  foot: { to: "/#tutors", label: "Meet the tutors on our panel" },
};

const PARENT_MENU: MenuDef = {
  id: "parent-menu",
  label: "Parents",
  wide: true,
  links: [
    { to: "/find-a-tutor", title: "Find a Tutor", text: "Tell us what your child needs" },
    { to: "/home-tuition-bangalore", title: "Home Tuition", text: "A tutor at your child's own table" },
    { to: "/online-tuition-bangalore", title: "Online Tuition", text: "Live one-to-one video classes" },
    { to: "/how-it-works", title: "How It Works", text: "From your enquiry to the first class" },
    { to: "/plans-and-fees", title: "Plans & Fees", text: "Work out the monthly fee" },
    { to: "/parent-faqs", title: "FAQs", text: "Answers for parents" },
  ],
  foot: { to: "/parent-enquiry", label: "Request a tutor now" },
};

const BOARDS_MENU: MenuDef = {
  id: "boards-menu",
  label: "Boards",
  wide: true,
  links: [
    { to: "/cbse-tuition-bangalore", title: "CBSE", text: "NCERT books, Classes 1 to 12", photo: "/images/bth/menu-cbse.svg" },
    { to: "/icse-tuition-bangalore", title: "ICSE and ISC", text: "Strong English, three sciences", photo: "/images/bth/menu-icse.svg" },
    { to: "/igcse-tuition-bangalore", title: "IGCSE", text: "Cambridge, Core and Extended", photo: "/images/bth/menu-igcse.svg" },
    { to: "/ib-tuition-bangalore", title: "IB", text: "Diploma, MYP and PYP", photo: "/images/bth/menu-ib.svg" },
    { to: "/karnataka-state-board-tuition-bangalore", title: "Karnataka State Board", text: "SSLC, 1st PUC and 2nd PUC", photo: "/images/bth/menu-karnataka.svg" },
    { to: "/nios-tuition-bangalore", title: "NIOS", text: "Open schooling, 10 and 12", photo: "/images/bth/menu-nios.svg" },
  ],
  foot: { to: "/boards", label: "Not sure? Compare all six boards" },
};

const CONTACT_MENU: MenuDef = {
  id: "contact-menu",
  label: "Contact",
  links: [
    { to: "/contact-details", title: "Contact Details", text: "Phone, WhatsApp and email" },
    { to: "/general-enquiry", title: "General Enquiry", text: "Ask us any question" },
  ],
  foot: { href: `tel:${PHONE_1.tel}`, label: `Call ${PHONE_LABELS}` },
};

const RESOURCES_MENU: MenuDef = {
  id: "resources-menu",
  label: "Resources",
  links: [
    { to: "/blogs", title: "Educational Blogs", text: "Articles for parents and students" },
    { to: "/study-tips", title: "Study Tips", text: "Timetables, revision dates and subject-wise tips" },
    { to: "/exam-preparation", title: "Exam Preparation", text: "2027 board dates, a study plan and checklist" },
    { to: "/testimonials", title: "Testimonials", text: "What parents and students say" },
  ],
  foot: { href: "/#faqs", label: "Questions parents ask (FAQ)" },
};

type NavEntry =
  | { id: string; kind: "link"; label: string; to: string; active?: string; mobileLabel?: string }
  | { id: string; kind: "hash"; label: string; hash: string; mobileLabel?: string }
  | { id: string; kind: "menu"; menu: MenuDef; mobileLabel?: string };

const NAV: NavEntry[] = [
  { id: "home", kind: "hash", label: "Home", hash: "/#home" },
  { id: "tutors", kind: "menu", menu: TUTOR_MENU },
  { id: "about", kind: "menu", menu: ABOUT_MENU },
  { id: "parents", kind: "menu", menu: PARENT_MENU },
  { id: "subjects", kind: "hash", label: "Subjects", hash: "/#subjects" },
  { id: "boards", kind: "menu", menu: BOARDS_MENU },
  { id: "crash-course", kind: "link", label: "Crash Course", to: "/crash-course", mobileLabel: "Crash Course 2026" },
  { id: "areas", kind: "link", label: "Areas", to: "/areas-we-serve", mobileLabel: "Areas We Serve" },
  { id: "resources", kind: "menu", menu: RESOURCES_MENU },
  { id: "contact", kind: "menu", menu: CONTACT_MENU },
];

function isActivePath(pathname: string, to: string) {
  return pathname === to || pathname.startsWith(`${to}/`);
}

function menuIsActive(pathname: string, menu: MenuDef) {
  return (
    menu.links.some((l) => isActivePath(pathname, l.to)) ||
    !!(menu.foot?.to && isActivePath(pathname, menu.foot.to))
  );
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function GraduationCap() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
      <path d="M22 10v6" />
      <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
    </svg>
  );
}

function MapPin({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
      <rect x="2" y="4" width="20" height="16" rx="2" />
    </svg>
  );
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function MonitorIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <line x1="8" x2="16" y1="21" y2="21" />
      <line x1="12" x2="12" y1="17" y2="21" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 5h16" />
      <path d="M4 12h16" />
      <path d="M4 19h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

type ThemeMode = "light" | "dark" | "system";

function applyTheme(theme: ThemeMode) {
  const dark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function ThemeToggle({ buttonClassName }: { buttonClassName?: string }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = (localStorage.getItem("theme") as ThemeMode | null) || "light";
    if (stored === "light" || stored === "dark" || stored === "system") {
      setTheme(stored);
      applyTheme(stored);
    }
  }, []);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const options: { value: ThemeMode; label: string; icon: ReactNode }[] = [
    { value: "light", label: "Light", icon: <SunIcon className="h-4 w-4" /> },
    { value: "dark", label: "Dark", icon: <MoonIcon className="h-4 w-4" /> },
    { value: "system", label: "System", icon: <MonitorIcon className="h-4 w-4" /> },
  ];
  const Icon = theme === "dark" ? MoonIcon : theme === "system" ? MonitorIcon : SunIcon;

  return (
    <div ref={ref} className="relative z-50 select-none">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={buttonClassName}
        title={`Theme: ${theme}`}
      >
        <Icon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
        <span className="sr-only">Toggle theme</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-36 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 shadow-2xl p-1.5 animate-fadeIn">
          {options.map((opt) => {
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setTheme(opt.value);
                  localStorage.setItem("theme", opt.value);
                  applyTheme(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition duration-200 ${
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20 cursor-pointer"
                    : "cursor-pointer text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CityChip() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  return (
    <div ref={ref} className="sh-city">
      <button
        type="button"
        className="sh-chip"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="City: Bangalore. Change city"
      >
        <MapPin className="sh-pin" />
        <span className="sh-city-long">Bangalore</span>
        <span className="sh-city-tiny">BLR</span>
        <ChevronDown className={`sh-caret${open ? " is-open" : ""}`} />
      </button>
      {open && (
        <div className="sh-city-list animate-fadeIn">
          <button type="button" className="is-on" onClick={() => setOpen(false)}>
            <span>Bangalore / BLR</span>
          </button>
          <button type="button" disabled style={{ opacity: 0.55, cursor: "not-allowed" }}>
            <span>Uttar Pradesh (coming soon)</span>
          </button>
          <button type="button" disabled style={{ opacity: 0.55, cursor: "not-allowed" }}>
            <span>Kolkata (coming soon)</span>
          </button>
        </div>
      )}
    </div>
  );
}

function DesktopMenu({ menu, active }: { menu: MenuDef; active: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMenuActive = active || menuIsActive(pathname, menu);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        ref.current?.querySelector("button")?.focus();
      }
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const onPointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (timer.current) clearTimeout(timer.current);
    setOpen(true);
  };
  const onPointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 180);
  };

  return (
    <div
      ref={ref}
      className="relative z-30 inline-block select-none"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onBlur={(e) => {
        if (e.relatedTarget && !ref.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        onClick={(e) =>
          setOpen((prev) =>
            e.detail > 0 && window.matchMedia("(hover: hover)").matches ? true : !prev
          )
        }
        aria-expanded={open}
        aria-controls={menu.id}
        className={`sh-link${isMenuActive ? " is-active" : ""}${open ? " is-open" : ""}`}
      >
        <span>{menu.label}</span>
        <ChevronDown className="sh-link-caret" />
      </button>
      {open && (
        <div
          id={menu.id}
          className={`absolute left-1/2 top-full -translate-x-1/2 pt-3 ${
            menu.wide ? "w-[664px]" : "w-[352px]"
          }`}
          data-own-colors="true"
        >
          <div className="desk desk-menu p-2 animate-fadeIn">
            <div className={menu.wide ? "grid grid-cols-2 gap-x-1" : undefined}>
              {menu.links.map((link, i) => (
                <Link
                  key={link.to}
                  href={link.to}
                  onClick={() => setOpen(false)}
                  className={`desk-menu-item${link.photo ? "" : " is-plain"}`}
                  style={{ "--tilt": i % 2 ? "1.8deg" : "-2deg" } as CSSProperties}
                  aria-current={isActivePath(pathname, link.to) ? "page" : undefined}
                >
                  {link.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={link.photo} alt="" width={84} height={63} loading="lazy" />
                  )}
                  <span>
                    <strong>{link.title}</strong>
                    <small>{link.text}</small>
                  </span>
                </Link>
              ))}
            </div>
            {menu.foot && <MenuFoot foot={menu.foot} onPick={() => setOpen(false)} />}
          </div>
        </div>
      )}
    </div>
  );
}

function MenuFoot({ foot, onPick }: { foot: MenuFoot; onPick: () => void }) {
  if (foot.to) {
    return (
      <Link href={foot.to} onClick={onPick} className="desk-menu-foot">
        {foot.label}
      </Link>
    );
  }
  return (
    <a href={foot.href} onClick={onPick} className="desk-menu-foot">
      {foot.label}
    </a>
  );
}

function MobileMenu({ menu, onPick }: { menu: MenuDef; onPick: () => void }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="sh-row"
      >
        <span>{menu.label}</span>
        <ChevronDown className="sh-row-caret" />
      </button>
      {open && (
        <div className="desk desk-menu my-2 p-2 animate-fadeIn" data-own-colors="true">
          {menu.links.map((link, i) => (
            <Link
              key={link.to}
              href={link.to}
              onClick={onPick}
              className={`desk-menu-item${link.photo ? "" : " is-plain"}`}
              style={{ "--tilt": i % 2 ? "1.8deg" : "-2deg" } as CSSProperties}
              aria-current={isActivePath(pathname, link.to) ? "page" : undefined}
            >
              {link.photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={link.photo} alt="" width={84} height={63} loading="lazy" />
              )}
              <span>
                <strong>{link.title}</strong>
                <small>{link.text}</small>
              </span>
            </Link>
          ))}
          {menu.foot && <MenuFoot foot={menu.foot} onPick={onPick} />}
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [panelOpen, setPanelOpen] = useState(false);
  const [raised, setRaised] = useState(false);
  const [gitaOpen, setGitaOpen] = useState(false);
  const closeGita = useCallback(() => setGitaOpen(false), []);

  useEffect(() => {
    setPanelOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setRaised(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closePanel = () => setPanelOpen(false);

  return (
    <div className="sh-slot">
      <header className={`sh${raised || panelOpen ? " is-raised" : ""}`}>
        <div className="sh-bar">
          <div className="sh-wrap">
            <Link href="/" className="sh-brand" aria-label="Bangalore Tuition Hub, home">
              <span className="sh-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="" width={48} height={48} className="sh-logo-img" />
              </span>
              <span className="sh-name">
                <b>Bangalore Tuition Hub</b>
                <small>Beyond Tuition</small>
              </span>
            </Link>

            <nav className="sh-nav" aria-label="Main">
              {NAV.map((entry) => {
                if (entry.kind === "menu") {
                  return (
                    <DesktopMenu
                      key={entry.id}
                      menu={entry.menu}
                      active={entry.id === "home" && pathname === "/"}
                    />
                  );
                }
                if (entry.kind === "link") {
                  const active = isActivePath(pathname, entry.to);
                  return (
                    <Link
                      key={entry.id}
                      href={entry.to}
                      aria-current={active ? "page" : undefined}
                      className={`sh-link${active ? " is-active" : ""}${entry.id === "crash-course" ? " is-crash" : ""}`}
                    >
                      {entry.label}
                    </Link>
                  );
                }
                return (
                  <a
                    key={entry.id}
                    href={entry.hash}
                    className={`sh-link${entry.id === "home" && pathname === "/" ? " is-active" : ""}`}
                  >
                    {entry.label}
                  </a>
                );
              })}
            </nav>

            <div className="sh-actions">
              <span className="sh-roomy">
                <CityChip />
              </span>
              <span className="sh-roomy">
                <ThemeToggle buttonClassName="sh-icon" />
              </span>
              <span className="sh-roomy">
                <GitaTrigger variant="icon" onClick={() => setGitaOpen(true)} />
              </span>
              <Link href="/tutor-verification" className="sh-ghost sh-tutor">
                <GraduationCap />
                <span className="sh-cta-long">Become a Tutor</span>
                <span className="sh-cta-short">Be a Tutor</span>
              </Link>
              <Link href="/parent-enquiry" className="sh-cta">
                <span className="sh-cta-long">Book a free demo</span>
                <span className="sh-cta-short">Book demo</span> <ArrowRight />
              </Link>
              <button
                type="button"
                className="sh-icon sh-menu-button"
                onClick={() => setPanelOpen((v) => !v)}
                aria-expanded={panelOpen}
                aria-label="Open Navigation Menu"
              >
                {panelOpen ? <CloseIcon /> : <MenuIcon />}
              </button>
            </div>
          </div>
        </div>

        {panelOpen && (
          <div className="sh-panel">
            <div className="sh-panel-tools">
              <CityChip />
              <ThemeToggle buttonClassName="sh-icon" />
            </div>
            <div className="sh-panel-list">
              {NAV.map((entry) => {
                if (entry.kind === "menu") {
                  return <MobileMenu key={entry.id} menu={entry.menu} onPick={closePanel} />;
                }
                if (entry.kind === "link") {
                  return (
                    <Link
                      key={entry.id}
                      href={entry.to}
                      onClick={closePanel}
                      className={`sh-row${entry.id === "crash-course" ? " is-crash" : ""}`}
                    >
                      <span>{entry.mobileLabel || entry.label}</span>
                      {entry.id === "crash-course" && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                          New
                        </span>
                      )}
                    </Link>
                  );
                }
                return (
                  <a key={entry.id} href={entry.hash} onClick={closePanel} className="sh-row">
                    {entry.mobileLabel || entry.label}
                  </a>
                );
              })}
            </div>
            <GitaTrigger
              variant="card"
              onClick={() => {
                closePanel();
                setGitaOpen(true);
              }}
            />
            <div className="sh-panel-actions">
              <Link href="/parent-enquiry" onClick={closePanel} className="sh-cta">
                Book a free demo <ArrowRight />
              </Link>
              <Link href="/tutor-verification" onClick={closePanel} className="sh-ghost">
                <GraduationCap />
                Become a Tutor
              </Link>
            </div>
            <div className="sh-panel-contact">
              <a href={`tel:${PHONE_1.tel}`}>
                <PhoneIcon />
                {PHONE_LABELS}
              </a>
              <a href={`mailto:${EMAIL}`}>
                <MailIcon />
                {EMAIL}
              </a>
            </div>
          </div>
        )}
      </header>
      {!pathname.startsWith("/teacher") &&
        !pathname.startsWith("/admin") &&
        pathname !== "/crash-course" && <CrashCourseFloat />}
      <GitaMoment open={gitaOpen} onClose={closeGita} />
    </div>
  );
}
