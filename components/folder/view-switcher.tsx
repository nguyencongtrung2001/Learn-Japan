"use client";

export type FolderViewMode = "classic" | "minimal" | "split";

interface ViewSwitcherProps {
  currentMode: FolderViewMode;
  onChangeMode: (mode: FolderViewMode) => void;
  cardsCount: number;
}

export function ViewSwitcher({
  currentMode,
  onChangeMode,
  cardsCount,
}: ViewSwitcherProps) {
  return (
    <div className="inline-flex items-center p-1 rounded-full bg-[#E4F1ED]">
      <button
        type="button"
        onClick={() => onChangeMode("classic")}
        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
          currentMode === "classic"
            ? "bg-[#1E2E4A] text-white"
            : "text-[#0D6153] hover:bg-white/60"
        }`}
        title="Giao diện 1: Quản lý thư mục, thêm/sửa/xóa thẻ & danh sách dạng lưới"
      >
        <span>📋</span>
        <span>Quản lý</span>
      </button>

      <button
        type="button"
        disabled={cardsCount === 0}
        onClick={() => onChangeMode("minimal")}
        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
          currentMode === "minimal"
            ? "bg-[#0D6153] text-white"
            : "text-[#0D6153] hover:bg-white/60"
        }`}
        title="Giao diện 2: Flashcard Tối giản & Tập trung"
      >
        <span>📁</span>
        <span>Flashcard</span>
      </button>

      <button
        type="button"
        disabled={cardsCount === 0}
        onClick={() => onChangeMode("split")}
        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hidden sm:flex ${
          currentMode === "split"
            ? "bg-[#0D6153] text-white"
            : "text-[#0D6153] hover:bg-white/60"
        }`}
        title="Giao diện 2 Mở rộng: Chia đôi màn hình 3:7 (Danh sách cuộn đồng bộ + Thẻ)"
      >
        <span>📄</span>
        <span>Split-View</span>
      </button>
    </div>
  );
}
