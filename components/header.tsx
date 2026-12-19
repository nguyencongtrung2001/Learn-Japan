"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "./language-provider";
import { LanguageSelector } from "./language-selector";
import { ThemeToggle } from "./theme-toggle";
import { ColorThemePicker } from "./color-theme-picker";
import { AppLogo } from "./app-logo";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const { t } = useLanguage();

  const navLinks = [
    { href: "/", label: t("nav", "home") },
    { href: "/folders", label: t("nav", "folders") },
    { href: "/alphabet", label: t("nav", "alphabet") },
    { href: "/tracker", label: t("nav", "tracker") },
    { href: "/note", label: t("nav", "notes") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE4D7] bg-[#FDF9F0]/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group shrink-0 select-none py-1"
            id="header-logo"
            aria-label="LingoMochi Home"
          >
            <AppLogo className="w-9 h-9 transition-transform duration-200 group-hover:scale-105" />
            <span className="text-[#1E2E4A] text-lg sm:text-xl font-extrabold tracking-tight">
              Lingo<span className="text-[#0D6153]">Mochi</span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden md:flex items-center gap-1.5" id="desktop-nav">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`
                    px-4 py-2 rounded-full text-sm transition-all duration-200
                    ${isActive
                      ? "bg-[#0D6153] text-white font-bold"
                      : "text-[#5A6B6C] hover:bg-[#E4F1ED] hover:text-[#0D6153] font-semibold"
                    }
                  `}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right actions: Color Picker + Language Selector + Theme Toggle + Mobile menu toggle */}
          <div className="flex items-center gap-2">
            <ColorThemePicker />
            <LanguageSelector />
            <ThemeToggle />

            {/* Mobile hamburger */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden flex flex-col gap-1.5 p-2.5 rounded-full bg-[#E4F1ED] hover:bg-[#d5e8e2] transition-colors cursor-pointer"
              aria-label="Toggle menu"
              id="mobile-menu-toggle"
            >
              <span
                className={`w-4 h-0.5 rounded-full bg-[#0D6153] transition-all duration-300 ${
                  isMenuOpen ? "rotate-45 translate-y-2" : ""
                }`}
              />
              <span
                className={`w-4 h-0.5 rounded-full bg-[#0D6153] transition-all duration-300 ${
                  isMenuOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`w-4 h-0.5 rounded-full bg-[#0D6153] transition-all duration-300 ${
                  isMenuOpen ? "-rotate-45 -translate-y-2" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile navigation dropdown */}
      <div
        className={`md:hidden border-t border-[#EAE4D7] overflow-hidden transition-all duration-300 bg-[#FDF9F0] ${
          isMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav className="px-4 py-3 space-y-1.5" id="mobile-nav">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className={`
                  block py-2.5 px-4 rounded-full text-sm transition-colors duration-200
                  ${isActive
                    ? "bg-[#0D6153] text-white font-bold"
                    : "text-[#5A6B6C] hover:bg-[#E4F1ED] hover:text-[#0D6153] font-semibold"
                  }
                `}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
