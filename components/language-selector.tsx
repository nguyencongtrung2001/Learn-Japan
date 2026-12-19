"use client";

import { useState, useRef, useEffect } from "react";
import { useLanguage, LANGUAGES } from "./language-provider";
import type { AppLanguage } from "@/lib/i18n";

export function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (code: AppLanguage) => {
    setLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#EAE4D7] bg-white text-xs font-bold text-[#1E2E4A] hover:bg-[#E4F1ED] transition-all cursor-pointer"
        aria-label={t("lang", "select")}
        aria-expanded={isOpen}
      >
        <span className="text-base leading-none">{currentLang.flag}</span>
        <span className="hidden sm:inline font-bold">{currentLang.nativeLabel}</span>
        <svg
          className={`w-3.5 h-3.5 text-[#5A6B6C] transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 z-50 w-48 rounded-[20px] border border-[#EAE4D7] bg-white p-2 animate-fade-in text-xs shadow-sm">
          <div className="px-3 py-1.5 text-[11px] font-bold text-[#5A6B6C] border-b border-[#EAE4D7] mb-1">
            {t("lang", "select")}
          </div>

          <div className="space-y-1">
            {LANGUAGES.map((lang) => {
              const isSelected = lang.code === language;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelect(lang.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-full text-left transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#E4F1ED] text-[#0D6153] font-bold"
                      : "text-[#1E2E4A] hover:bg-[#FDF9F0] font-semibold"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-base">{lang.flag}</span>
                    <span>{lang.label}</span>
                  </span>
                  {isSelected && (
                    <span className="text-[#0D6153] text-xs font-extrabold">✓</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
