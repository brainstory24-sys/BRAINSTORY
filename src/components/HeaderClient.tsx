"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LanguageToggle from "@/components/LanguageToggle";
import ThemeToggle from "@/components/ThemeToggle";
import type { Dictionary } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n-shared";

type NavItem = {
  label: string;
  href?: string;
  children?: { label: string; href: string }[];
};

type HeaderClientProps = {
  lang: Lang;
  labels: Dictionary;
};

export default function HeaderClient({ lang, labels }: HeaderClientProps) {
  const pathname = usePathname();
  const navItems: NavItem[] = [
    { label: labels.home, href: "/" },
    {
      label: labels.whoWeAre,
      children: [
        { label: labels.about, href: "/about" },
        { label: labels.governance, href: "/governance" },
        { label: labels.policies, href: "/policies" },
      ],
    },
    {
      label: labels.whatWeDo,
      children: [
        { label: labels.programs, href: "/programs" },
        { label: labels.projects, href: "/projects" },
        { label: labels.advocacyTitle, href: "/advocacy" },
      ],
    },
    {
      label: labels.latest,
      children: [
        { label: labels.latestArticles, href: "/articles" },
        { label: labels.subscribeUpdates, href: "/articles#subscribe" },
      ],
    },
    {
      label: labels.resources,
      children: [
        { label: labels.impactTitle, href: "/impact" },
        { label: labels.booklet, href: "/booklet" },
        { label: labels.report, href: "/report" },
        { label: labels.contactTitle, href: "/contact" },
      ],
    },
  ];
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function closeMenu() {
    setIsMenuOpen(false);
    setOpenGroup(null);
  }

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) setOpenGroup(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenGroup(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b border-solid bg-[#f3f6f5]/90 dark:bg-background-dark/90 backdrop-blur-md px-4 sm:px-8 lg:px-12 py-3 duration-300 ${
        scrolled
          ? "border-neutral-soft dark:border-slate-800 "
          : "border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-(--public-shell-width) items-center justify-between gap-3">
        <Link href="/" className="flex items-center" onClick={closeMenu}>
          <div className="relative h-12 w-[160px] sm:h-14 sm:w-[190px] md:h-16 md:w-[220px]">
            <Image
              src="/brand/Asset%202.png"
              alt="Brain Story logo"
              fill
              priority
              className="object-contain"
              sizes="(max-width: 640px) 160px, (max-width: 768px) 190px, 220px"
            />
          </div>
        </Link>

        <div className="hidden xl:flex flex-1 items-center">
          <nav ref={navRef} className="flex flex-1 items-center justify-center gap-1 2xl:gap-3">
            {navItems.map((item) => {
              const groupActive = item.children
                ? item.children.some((child) => isActive(child.href.split("#")[0]))
                : isActive(item.href ?? "");
              const open = openGroup === item.label;
              const itemClass = `relative flex h-11 items-center gap-1 px-3.5 text-[14px] font-semibold transition-colors after:absolute after:inset-x-0 after:bottom-[-13px] after:h-[3px] after:transition-colors ${
                groupActive || open
                  ? "text-accent after:bg-accent"
                  : "text-primary/80 after:bg-transparent hover:text-accent dark:text-slate-200"
              }`;

              if (!item.children) {
                return (
                  <Link
                    key={item.label}
                    aria-current={groupActive ? "page" : undefined}
                    className={itemClass}
                    href={item.href ?? "/"}
                    onClick={closeMenu}
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenGroup(item.label)}
                  onMouseLeave={() => setOpenGroup((current) => (current === item.label ? null : current))}
                >
                  <button
                    aria-expanded={open}
                    aria-haspopup="menu"
                    className={itemClass}
                    onClick={() => setOpenGroup(open ? null : item.label)}
                    type="button"
                  >
                    {item.label}
                    <span
                      className={`material-symbols-outlined text-[20px] transition-transform ${open ? "rotate-180" : ""}`}
                    >
                      expand_more
                    </span>
                  </button>
                  {open ? (
                    <div className="absolute left-0 top-full z-50 pt-3" role="menu">
                      <ul className="min-w-[220px] overflow-hidden rounded-xl border border-neutral-soft bg-white py-2 dark:border-slate-700 dark:bg-slate-900">
                        {item.children.map((child) => (
                          <li key={child.href} role="none">
                            <Link
                              aria-current={isActive(child.href.split("#")[0]) ? "page" : undefined}
                              className={`block px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-slate-100 hover:text-accent dark:hover:bg-slate-800 ${
                                isActive(child.href.split("#")[0]) ? "text-accent" : "text-primary/85 dark:text-slate-200"
                              }`}
                              href={child.href}
                              onClick={closeMenu}
                              role="menuitem"
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
          <LanguageToggle lang={lang} />
          <ThemeToggle />
          <Link
            href="/donate"
            className="flex min-w-[110px] items-center justify-center gap-1.5 rounded-md h-10 px-5 bg-accent text-white text-sm font-bold hover:brightness-105 transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">favorite</span>
            {labels.donate}
          </Link>
          </div>
        </div>

        <div className="xl:hidden flex items-center gap-2">
          <LanguageToggle lang={lang} />
          <ThemeToggle />
          <button
            aria-controls="mobile-nav"
            aria-expanded={isMenuOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-soft dark:border-slate-700 text-primary dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            type="button"
          >
            <span className="material-symbols-outlined">{isMenuOpen ? "close" : "menu"}</span>
          </button>
        </div>
      </div>

      {isMenuOpen ? (
        <div
          id="mobile-nav"
          className="xl:hidden mt-3 rounded-lg border border-neutral-soft dark:border-slate-800 bg-white dark:bg-background-dark/95 p-4 "
        >
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              if (!item.children) {
                return (
                  <Link
                    key={item.label}
                    className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                      isActive(item.href ?? "") ? "bg-accent/10 text-accent" : "hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                    href={item.href ?? "/"}
                    onClick={closeMenu}
                  >
                    {item.label}
                  </Link>
                );
              }
              const expanded = openMobileGroup === item.label;
              return (
                <div key={item.label}>
                  <button
                    aria-expanded={expanded}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                    onClick={() => setOpenMobileGroup(expanded ? null : item.label)}
                    type="button"
                  >
                    {item.label}
                    <span className={`material-symbols-outlined text-[20px] transition-transform ${expanded ? "rotate-180" : ""}`}>
                      expand_more
                    </span>
                  </button>
                  {expanded ? (
                    <div className="ml-3 flex flex-col border-l border-neutral-soft pl-3 dark:border-slate-700">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                            isActive(child.href.split("#")[0]) ? "text-accent" : "hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                          href={child.href}
                          onClick={closeMenu}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
            <Link
              className="mt-2 inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-bold text-white hover:brightness-105 transition-all"
              href="/donate"
              onClick={closeMenu}
            >
              <span className="material-symbols-outlined text-[18px]">favorite</span>
              {labels.donate}
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
