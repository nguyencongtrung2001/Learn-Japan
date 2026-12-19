"use client";

interface FoldersHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  showSearch: boolean;
  onToggleSearch: () => void;
}

export function FoldersHeader({
  searchQuery,
  onSearchChange,
  showSearch,
  onToggleSearch,
}: FoldersHeaderProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D6153]">
          Lộ trình của bạn
        </h1>

        <button
          type="button"
          onClick={onToggleSearch}
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
            showSearch
              ? "bg-[#0D6153] text-white"
              : "bg-white border border-[#EAE4D7] text-[#1E2E4A] hover:bg-[#E4F1ED]"
          }`}
          title="Tìm kiếm chủ đề"
          aria-label="Tìm kiếm chủ đề"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
            />
          </svg>
        </button>
      </div>

      {showSearch && (
        <div className="relative animate-fade-in">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm chủ đề từ vựng..."
            autoFocus
            className="w-full rounded-full border border-[#EAE4D7] bg-white px-5 py-3 pr-11 text-sm font-medium text-[#1E2E4A] outline-none placeholder:text-[#7F8E8F] focus:border-[#0D6153]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-[#E4F1ED] text-[#0D6153] text-xs font-bold flex items-center justify-center cursor-pointer"
              aria-label="Xóa từ khóa tìm kiếm"
            >
              ✕
            </button>
          )}
        </div>
      )}
    </div>
  );
}
