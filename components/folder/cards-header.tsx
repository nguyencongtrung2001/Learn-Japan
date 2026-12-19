import { ViewSwitcher, type FolderViewMode } from "./view-switcher";

interface CardsHeaderProps {
  count: number;
  onToggleAddCard?: () => void;
  onToggleBulkImport?: () => void;
  onToggleSheetSync?: () => void;
  showCardForm?: boolean;
  showBulkImport?: boolean;
  showSheetSync?: boolean;
  viewMode?: FolderViewMode;
  onChangeMode?: (mode: FolderViewMode) => void;
}

export function CardsHeader({
  count,
  onToggleAddCard,
  onToggleBulkImport,
  onToggleSheetSync,
  showCardForm,
  showBulkImport,
  showSheetSync,
  viewMode,
  onChangeMode,
}: CardsHeaderProps) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#1E2E4A]">Danh Sách Thẻ</h2>
        <span className="rounded-full bg-[#FFF5D6] px-3 py-0.5 text-xs font-extrabold text-[#1E2E4A]">
          {count} Thẻ
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onToggleAddCard && (
          <button
            type="button"
            onClick={onToggleAddCard}
            className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-all ${
              showCardForm
                ? "bg-[#1E2E4A] text-white"
                : "bg-white border border-[#EAE4D7] text-[#1E2E4A] hover:bg-[#E4F1ED]"
            }`}
          >
            {showCardForm ? "✕ Đóng Form" : "＋ Thêm Thẻ"}
          </button>
        )}
        {onToggleBulkImport && (
          <button
            type="button"
            onClick={onToggleBulkImport}
            className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-all ${
              showBulkImport
                ? "bg-[#1E2E4A] text-white"
                : "bg-[#E6F3FB] text-[#0D6153] hover:bg-[#d5eaf7]"
            }`}
          >
            {showBulkImport ? "✕ Đóng Nhập Excel" : "📊 Nhập File Excel"}
          </button>
        )}
        {onToggleSheetSync && (
          <button
            type="button"
            onClick={onToggleSheetSync}
            className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-all ${
              showSheetSync
                ? "bg-[#0D6153] text-white"
                : "bg-[#E4F1ED] text-[#0D6153] hover:bg-[#0D6153] hover:text-white"
            }`}
            title="Đồng bộ trực tiếp 2 chiều với Google Sheet"
          >
            {showSheetSync ? "✕ Đóng Đồng Bộ Sheet" : "🔄 Đồng Bộ Google Sheet"}
          </button>
        )}
        {viewMode && onChangeMode && (
          <ViewSwitcher
            currentMode={viewMode}
            onChangeMode={onChangeMode}
            cardsCount={count}
          />
        )}
      </div>
    </div>
  );
}
