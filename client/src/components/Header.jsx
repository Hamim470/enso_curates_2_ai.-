"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  PRIMARY_NAV_ITEMS,
  PRODUCTS_DROPDOWN_ITEMS,
  SECONDARY_NAV_ITEMS,
} from "@/lib/navigation";
import { useCart } from "./CartProvider";
import { useSitePreferences } from "./SitePreferencesProvider";

function isActiveRoute(pathname, href) {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getLabel(item, lang) {
  return lang === "bn" ? item.labelBn : item.label;
}

export default function Header() {
  const pathname = usePathname() || "/";
  const { lang, toggleLang } = useSitePreferences();
  const { itemCount, hydrated } = useCart();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);

  const dropdownRef = useRef(null);
  const dropdownButtonRef = useRef(null);
  const menuButtonRef = useRef(null);
  const drawerCloseRef = useRef(null);

  useEffect(() => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        if (dropdownOpen) {
          setDropdownOpen(false);
          dropdownButtonRef.current?.focus();
        }
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          menuButtonRef.current?.focus();
        }
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen, mobileMenuOpen]);

  useEffect(() => {
    if (mobileMenuOpen) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      drawerCloseRef.current?.focus();
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
    return undefined;
  }, [mobileMenuOpen]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-[var(--color-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      {/* Slim top utility band (non-sticky on desktop so only the primary bar sticks) */}
      <div className="hidden lg:block border-b border-[var(--color-border)] bg-[var(--color-canvas)]">
        <div className="mx-auto flex h-11 max-w-7xl items-center justify-between gap-8 px-8">
          <Link
            href="/"
            className="font-display text-lg font-semibold tracking-tight text-[var(--color-ink)] whitespace-nowrap shrink-0"
          >
            Enso Curates
          </Link>

          <div className="flex items-center gap-6 text-[13px] text-[var(--color-ink-secondary)]">
            {SECONDARY_NAV_ITEMS.slice(0, 2).map((item) => (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActiveRoute(pathname, item.href) ? "page" : undefined}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[var(--color-ink)] ${
                  isActiveRoute(pathname, item.href) ? "font-medium text-[var(--color-accent)]" : ""
                }`}
              >
                {getLabel(item, lang)}
              </Link>
            ))}

            <Link
              href="/cart"
              aria-current={isActiveRoute(pathname, "/cart") ? "page" : undefined}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[var(--color-ink)] ${
                isActiveRoute(pathname, "/cart") ? "font-medium text-[var(--color-accent)]" : ""
              }`}
            >
              {lang === "bn" ? "ব্যাগ" : "Bag"}
              {hydrated && itemCount > 0 ? (
                <span className="ml-1 font-mono text-xs tabular-nums">({itemCount})</span>
              ) : null}
            </Link>

            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === "en" ? "Switch language to Bengali" : "Switch language to English"}
              className="rounded-md border border-[var(--color-border)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)] whitespace-nowrap shrink-0"
            >
              {lang === "en" ? "বাংলা" : "English"}
            </button>
          </div>
        </div>
      </div>

      {/* Primary sticky horizontal navigation (exact PRD §4.1 order) */}
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-canvas)]/95 backdrop-blur-sm">
        {/* Desktop horizontal nav */}
        <nav
          aria-label="Primary"
          className="mx-auto hidden h-[52px] max-w-7xl items-center justify-between gap-4 px-8 lg:flex"
        >
          <ul className="flex w-full items-center justify-between gap-3 xl:gap-5">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = isActiveRoute(pathname, item.href);

              if (item.children) {
                return (
                  <li key={item.id} ref={dropdownRef} className="relative shrink-0">
                    <div className="flex items-center gap-0.5">
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`relative py-3 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? "text-[var(--color-accent)] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[var(--color-accent)]"
                            : "text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]"
                        }`}
                      >
                        {getLabel(item, lang)}
                      </Link>
                      <button
                        ref={dropdownButtonRef}
                        type="button"
                        aria-expanded={dropdownOpen}
                        aria-haspopup="menu"
                        aria-label="Toggle Products menu"
                        onClick={() => setDropdownOpen((open) => !open)}
                        className="inline-flex h-7 w-6 items-center justify-center rounded text-[var(--color-ink-secondary)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]"
                      >
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                          className={`h-3.5 w-3.5 transition-transform duration-150 ${
                            dropdownOpen ? "rotate-180" : ""
                          }`}
                        >
                          <path
                            d="M4 6l4 4 4-4"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </div>

                    {dropdownOpen && (
                      <div
                        role="menu"
                        aria-label="Products collections"
                        className="absolute top-full left-0 mt-1 w-72 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-2 shadow-[var(--shadow-dropdown)]"
                      >
                        {PRODUCTS_DROPDOWN_ITEMS.map((subItem) => {
                          const subActive = isActiveRoute(pathname, subItem.href);
                          return (
                            <Link
                              key={subItem.href}
                              href={subItem.href}
                              role="menuitem"
                              aria-current={subActive ? "page" : undefined}
                              className={`block rounded-lg px-3 py-2.5 transition-colors ${
                                subActive
                                  ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                                  : "text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
                              }`}
                            >
                              <div className="text-sm font-medium">
                                {getLabel(subItem, lang)}
                              </div>
                              {subItem.description && (
                                <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                                  {subItem.description}
                                </p>
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </li>
                );
              }

              return (
                <li key={item.id} className="shrink-0">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative block py-3 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? "text-[var(--color-accent)] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[var(--color-accent)]"
                        : "text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]"
                    }`}
                  >
                    {getLabel(item, lang)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile and tablet sticky bar (<= 56px to respect 15% mobile sticky cap) */}
        <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6 lg:hidden">
          <Link
            href="/"
            className="font-display text-lg font-semibold tracking-tight text-[var(--color-ink)] whitespace-nowrap shrink-0"
          >
            Enso Curates
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/cart"
              aria-label={`Shopping bag${hydrated && itemCount > 0 ? `, ${itemCount} items` : ""}`}
              className="inline-flex h-11 items-center rounded-md border border-[var(--color-border)] px-2.5 text-xs font-medium text-[var(--color-ink)] whitespace-nowrap"
            >
              {lang === "bn" ? "ব্যাগ" : "Bag"}
              {hydrated && itemCount > 0 ? (
                <span className="ml-1 font-mono tabular-nums">({itemCount})</span>
              ) : null}
            </Link>

            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === "en" ? "Switch language to Bengali" : "Switch language to English"}
              className="inline-flex h-11 items-center rounded-md border border-[var(--color-border)] px-3 text-xs font-medium text-[var(--color-ink)] whitespace-nowrap"
            >
              {lang === "en" ? "বাং" : "EN"}
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)]"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over navigation drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Site navigation">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => {
              setMobileMenuOpen(false);
              menuButtonRef.current?.focus();
            }}
            className="fixed inset-0 bg-[#16201f]/40"
          />

          <div
            id="mobile-navigation-drawer"
            className="fixed top-0 right-0 flex h-full w-full max-w-xs flex-col border-l border-[var(--color-border)] bg-[var(--color-canvas)] shadow-[var(--shadow-dropdown)]"
          >
            <div className="flex h-14 items-center justify-between border-b border-[var(--color-border)] px-4">
              <span className="font-display text-lg font-semibold text-[var(--color-ink)]">
                Enso Curates
              </span>
              <button
                ref={drawerCloseRef}
                type="button"
                aria-label="Close navigation menu"
                onClick={() => {
                  setMobileMenuOpen(false);
                  menuButtonRef.current?.focus();
                }}
                className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <nav aria-label="Mobile primary" className="flex-1 overflow-y-auto px-4 py-4">
              <ul className="space-y-1">
                {PRIMARY_NAV_ITEMS.map((item) => {
                  const active = isActiveRoute(pathname, item.href);

                  if (item.children) {
                    return (
                      <li key={item.id}>
                        <div className="flex items-center justify-between">
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={`flex h-11 flex-1 items-center rounded-md px-3 text-[15px] font-medium ${
                              active
                                ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                                : "text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
                            }`}
                          >
                            {getLabel(item, lang)}
                          </Link>
                          <button
                            type="button"
                            aria-expanded={mobileProductsOpen}
                            aria-label="Expand Products links"
                            onClick={() => setMobileProductsOpen((open) => !open)}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)]"
                          >
                            <svg
                              viewBox="0 0 16 16"
                              fill="none"
                              aria-hidden="true"
                              className={`h-4 w-4 transition-transform duration-150 ${
                                mobileProductsOpen ? "rotate-180" : ""
                              }`}
                            >
                              <path
                                d="M4 6l4 4 4-4"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>
                        </div>

                        {mobileProductsOpen && (
                          <ul className="mt-1 space-y-1 border-t border-[var(--color-border)] pt-1 pl-4">
                            {PRODUCTS_DROPDOWN_ITEMS.map((subItem) => {
                              const subActive = isActiveRoute(pathname, subItem.href);
                              return (
                                <li key={subItem.href}>
                                  <Link
                                    href={subItem.href}
                                    aria-current={subActive ? "page" : undefined}
                                    className={`flex h-10 items-center rounded-md px-3 text-sm ${
                                      subActive
                                        ? "bg-[var(--color-accent-soft)] font-medium text-[var(--color-accent)]"
                                        : "text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]"
                                    }`}
                                  >
                                    {getLabel(subItem, lang)}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </li>
                    );
                  }

                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`flex h-11 items-center rounded-md px-3 text-[15px] font-medium ${
                          active
                            ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                            : "text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
                        }`}
                      >
                        {getLabel(item, lang)}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 border-t border-[var(--color-border)] pt-4">
                <p className="px-3 text-xs font-medium text-[var(--color-ink-muted)]">
                  Guides &amp; Support
                </p>
                <ul className="mt-2 space-y-1">
                  {SECONDARY_NAV_ITEMS.map((item) => {
                    const active = isActiveRoute(pathname, item.href);
                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={`flex h-10 items-center rounded-md px-3 text-sm ${
                            active
                              ? "bg-[var(--color-accent-soft)] font-medium text-[var(--color-accent)]"
                              : "text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]"
                          }`}
                        >
                          {getLabel(item, lang)}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
