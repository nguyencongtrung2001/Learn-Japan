"use client";

interface FolderLanguageTabsProps {
  activeLanguage: "japanese" | "english";
  onSelectLanguage: (lang: "japanese" | "english") => void;
  japaneseCount: number;
  englishCount: number;
}

export function FolderLanguageTabs({
  activeLanguage,
  onSelectLanguage,
  japaneseCount,
  englishCount,
}: FolderLanguageTabsProps) {
  return (
    <div className="mx-auto mb-6 max-w-lg">
      <div className="grid grid-cols-2 p-1.5 rounded-full bg-[#E4F1ED] gap-1.5">
        {/* Tab Tiếng Nhật */}
        <button
          type="button"
          onClick={() => onSelectLanguage("japanese")}
          className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-sm font-bold transition-all cursor-pointer select-none ${
            activeLanguage === "japanese"
              ? "bg-[#0D6153] text-white"
              : "text-[#0D6153] hover:bg-white/60"
          }`}
          aria-label="Xem bộ thẻ tiếng Nhật"
          aria-selected={activeLanguage === "japanese"}
          role="tab"
        >
          <span className="text-lg">🇯🇵</span>
          <span>Tiếng Nhật</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-extrabold transition-colors ${
              activeLanguage === "japanese"
                ? "bg-white/20 text-white"
                : "bg-white/80 text-[#0D6153]"
            }`}
          >
            {japaneseCount}
          </span>
        </button>

        {/* Tab Tiếng Anh */}
        <button
          type="button"
          onClick={() => onSelectLanguage("english")}
          className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-sm font-bold transition-all cursor-pointer select-none ${
            activeLanguage === "english"
              ? "bg-[#0D6153] text-white"
              : "text-[#0D6153] hover:bg-white/60"
          }`}
          aria-label="Xem bộ thẻ tiếng Anh"
          aria-selected={activeLanguage === "english"}
          role="tab"
        >
          <span className="text-lg">🇬🇧</span>
          <span>Tiếng Anh</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-extrabold transition-colors ${
              activeLanguage === "english"
                ? "bg-white/20 text-white"
                : "bg-white/80 text-[#0D6153]"
            }`}
          >
            {englishCount}
          </span>
        </button>
      </div>
    </div>
  );
}
