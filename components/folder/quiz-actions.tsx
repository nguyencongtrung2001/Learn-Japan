import Link from "next/link";

interface QuizActionsProps {
  folderId: number;
  total: number;
  newCount: number;
  dueCount: number;
  learnedCount: number;
}

export function QuizActions({ folderId, total, newCount, dueCount, learnedCount }: QuizActionsProps) {
  const hasEnough = total >= 4;
  return (
    <div className="flex flex-col gap-2.5">
      {/* 🌱 Học Mới */}
      {hasEnough && newCount > 0 ? (
        <Link
          href={`/folders/${folderId}/quiz`}
          className="rounded-full bg-[#0D6153] px-5 py-3 text-center text-xs sm:text-sm font-bold text-white transition-all duration-200 hover:bg-[#0A4D42] active:scale-98"
        >
          🌱 Học Mới ({Math.min(newCount, 5)})
        </Link>
      ) : (
        <div className="rounded-[20px] bg-[#E4F1ED]/70 px-4 py-3 text-center">
          <p className="text-xs font-bold text-[#5A6B6C]">🌱 Học Mới</p>
          <p className="text-[11px] text-[#7F8E8F] mt-0.5">
            {!hasEnough
              ? `Cần ít nhất 4 thẻ (hiện có ${total})`
              : "Tất cả thẻ đã được học!"}
          </p>
        </div>
      )}

      {/* 💧/⚡ Ôn Tập */}
      {hasEnough && learnedCount > 0 ? (
        <Link
          href={`/folders/${folderId}/quiz?mode=review`}
          className="rounded-full bg-[#1E2E4A] px-5 py-3 text-center text-xs sm:text-sm font-bold text-white transition-all duration-200 hover:bg-[#2a3f63] active:scale-98"
        >
          {dueCount > 0 ? `💧 Ôn Tập (${dueCount} đến hạn)` : `⚡ Ôn Tập Tự Do (${learnedCount})`}
        </Link>
      ) : (
        <div className="rounded-[20px] bg-[#FFF5D6]/80 px-4 py-3 text-center">
          <p className="text-xs font-bold text-[#5A6B6C]">⚡ Ôn Tập</p>
          <p className="text-[11px] text-[#7F8E8F] mt-0.5">
            {!hasEnough
              ? `Cần ít nhất 4 thẻ (hiện có ${total})`
              : "Chưa có từ nào đã học"}
          </p>
        </div>
      )}
    </div>
  );
}
