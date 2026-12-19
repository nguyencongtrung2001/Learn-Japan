"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { FolderWithCount } from "@/actions/folder-actions";
import { FoldersHeader } from "./folders-header";
import { FolderLanguageTabs } from "./folder-language-tabs";
import { CreateFolderSection } from "./create-folder-section";
import { FoldersGrid } from "./folders-grid";
import { MochiLaptopBannerSvg } from "@/components/home/pastel-illustrations";

const STORAGE_KEY = "active_folder_language";

export function FoldersContainer({
  initialFolders,
}: {
  initialFolders: FolderWithCount[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Validate URL param
  const urlLang = searchParams.get("lang");
  const validUrlLang = urlLang === "english" || urlLang === "japanese" ? urlLang : null;

  // Lazy initializer for local state from localStorage
  const [selectedLanguage, setSelectedLanguage] = useState<"japanese" | "english">(() => {
    if (typeof window === "undefined") return "japanese";
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "japanese" || saved === "english") return saved;
    } catch {
      // ignore
    }
    return "japanese";
  });

  const activeLanguage = validUrlLang ?? selectedLanguage;

  const handleSelectLanguage = (lang: "japanese" | "english") => {
    setSelectedLanguage(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore
    }

    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("lang", lang);
      router.replace(`/folders?${params.toString()}`, { scroll: false });
    });
  };

  // Partition folders by language
  const { japaneseFolders, englishFolders } = useMemo(() => {
    const jp: FolderWithCount[] = [];
    const en: FolderWithCount[] = [];

    for (const folder of initialFolders) {
      if (folder.language === "english") {
        en.push(folder);
      } else {
        jp.push(folder);
      }
    }

    return { japaneseFolders: jp, englishFolders: en };
  }, [initialFolders]);

  const currentFolders = activeLanguage === "japanese" ? japaneseFolders : englishFolders;

  const searchedFolders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return currentFolders;
    return currentFolders.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        (f.description ?? "").toLowerCase().includes(q)
    );
  }, [currentFolders, searchQuery]);

  const totalCardsInLang = useMemo(
    () => currentFolders.reduce((sum, f) => sum + (f.cardCount ?? 0), 0),
    [currentFolders]
  );

  const isJapanese = activeLanguage === "japanese";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* ══════ CỘT TRÁI: TIÊU ĐỀ, BANNER, TABS & TẠO CHỦ ĐỀ ══════ */}
        <aside className="lg:col-span-5 xl:col-span-4 space-y-5 lg:sticky lg:top-20">
          {/* Top title "Lộ trình của bạn" + search toggle */}
          <FoldersHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            showSearch={showSearch}
            onToggleSearch={() => {
              setShowSearch((prev) => {
                if (prev) setSearchQuery("");
                return !prev;
              });
            }}
          />

          {/* Pastel Roadmap Hero Banner */}
          <div
            className="relative overflow-hidden rounded-[24px] p-5 sm:p-6 flex items-center justify-between gap-3"
            style={{
              background: isJapanese
                ? "linear-gradient(135deg, #FCEAE2 0%, #D9F2EC 100%)"
                : "linear-gradient(135deg, #DCF5ED 0%, #B8E3F6 100%)",
            }}
          >
            <div className="relative z-10 min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5A6B6C]">
                TỪ VỰNG
              </p>
              <h2 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1E2E4A]">
                {isJapanese ? "TIẾNG NHẬT" : "TIẾNG ANH"}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm font-bold text-[#5A6B6C]">
                {currentFolders.length} chủ đề • {totalCardsInLang} thẻ
              </p>
            </div>

            <div className="shrink-0 animate-float">
              <MochiLaptopBannerSvg className="w-28 h-24 sm:w-32 sm:h-28" />
            </div>
          </div>

          {/* Bộ chuyển đổi Tiếng Nhật / Tiếng Anh */}
          <FolderLanguageTabs
            activeLanguage={activeLanguage}
            onSelectLanguage={handleSelectLanguage}
            japaneseCount={japaneseFolders.length}
            englishCount={englishFolders.length}
          />

          {/* Nút mở modal tạo chủ đề mới */}
          <CreateFolderSection defaultLanguage={activeLanguage} />
        </aside>

        {/* ══════ CỘT PHẢI: DANH SÁCH THƯ MỤC / CHỦ ĐỀ ══════ */}
        <section className="lg:col-span-7 xl:col-span-8 min-w-0">
          <FoldersGrid folders={searchedFolders} language={activeLanguage} />
        </section>
      </div>
    </div>
  );
}
