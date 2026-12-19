import { MochiLaptopBannerSvg } from "@/components/home/pastel-illustrations";

interface EmptyCardsProps {
  onAddCard?: () => void;
  onBulkImport?: () => void;
  onSheetSync?: () => void;
}

export function EmptyCards({ onAddCard, onBulkImport, onSheetSync }: EmptyCardsProps = {}) {
  return (
    <div
      className="rounded-[24px] p-10 sm:p-14 text-center"
      style={{
        background: "linear-gradient(135deg, #FFF5D6 0%, #FCEAE2 55%, #E6F3FB 100%)",
      }}
    >
      <div className="mb-3 flex justify-center animate-float">
        <MochiLaptopBannerSvg className="w-36 h-30 sm:w-44 sm:h-36" />
      </div>
      <p className="mb-1 text-lg font-extrabold text-[#1E2E4A]">Thư mục đang trống</p>
      <p className="mx-auto mb-6 max-w-md text-xs sm:text-sm font-medium text-[#5A6B6C]">
        Bấm &quot;Thêm Thẻ Mới&quot;, &quot;Nhập từ file Excel&quot; hoặc &quot;Đồng bộ Google Sheet&quot; để cùng Mochi thêm từ vựng nhé!
      </p>
      {(onAddCard || onBulkImport || onSheetSync) && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {onAddCard && (
            <button
              type="button"
              onClick={onAddCard}
              className="cursor-pointer rounded-full bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-[#1E2E4A] hover:bg-[#E4F1ED] transition-all"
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
