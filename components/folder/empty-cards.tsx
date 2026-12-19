interface EmptyCardsProps {
  onAddCard?: () => void;
  onBulkImport?: () => void;
  onSheetSync?: () => void;
}

export function EmptyCards({ onAddCard, onBulkImport, onSheetSync }: EmptyCardsProps = {}) {
  return (
    <div className="rounded-[24px] border-2 border-dashed border-[#EAE4D7] bg-white py-16 px-4 text-center">
      <div className="mb-3 text-4xl">📭</div>
      <p className="mb-1 text-base font-extrabold text-[#1E2E4A]">Thư mục đang trống</p>
      <p className="mb-6 text-xs sm:text-sm text-[#5A6B6C]">
        Bấm &quot;Thêm Thẻ Mới&quot;, &quot;Nhập từ file Excel&quot; hoặc &quot;Đồng bộ Google Sheet&quot; để tạo từ vựng.
      </p>
      {(onAddCard || onBulkImport || onSheetSync) && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {onAddCard && (
            <button
              type="button"
              onClick={onAddCard}
              className="cursor-pointer rounded-full bg-white border border-[#EAE4D7] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#1E2E4A] hover:bg-[#E4F1ED] transition-all"
            >
              ＋ Thêm Thẻ Mới
            </button>
          )}
          {onBulkImport && (
            <button
              type="button"
              onClick={onBulkImport}
              className="cursor-pointer rounded-full bg-[#1E2E4A] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#2a3f63] transition-all"
            >
              📊 Nhập Từ File Excel
            </button>
          )}
          {onSheetSync && (
            <button
              type="button"
              onClick={onSheetSync}
              className="cursor-pointer rounded-full bg-[#0D6153] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#0A4D42] transition-all"
            >
              🔄 Đồng Bộ Google Sheet
            </button>
          )}
        </div>
      )}
    </div>
  );
}
