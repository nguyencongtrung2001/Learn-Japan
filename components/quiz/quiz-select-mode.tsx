"use client";

import { useState } from "react";

interface QuizSelectModeProps {
  newCount: number;
  dueCount: number;
  learnedCount: number;
  onStartLearn: () => void;
  onStartReview: (limit: number | "all") => void;
  onStartFlashcard?: () => void;
  onBack: () => void;
  initialMode?: string;
}

const LIMIT_OPTIONS: { label: string; value: number | "all" }[] = [
  { label: "10 từ", value: 10 },
  { label: "20 từ", value: 20 },
  { label: "50 từ", value: 50 },
  { label: "Tất cả", value: "all" },
];

export function QuizSelectMode({
  newCount,
  dueCount,
  learnedCount,
  onStartLearn,
  onStartReview,
  onStartFlashcard,
  onBack,
  initialMode,
}: QuizSelectModeProps) {
  const [cramLimit, setCramLimit] = useState<number | "all">(() => {
    if (learnedCount > 0 && learnedCount <= 10) return "all";
    return 10;
  });

  const effectiveCount =
    cramLimit === "all" ? learnedCount : Math.min(cramLimit, learnedCount);

  const isReviewFocused = initialMode === "review";

  return (
    <div className="animate-fade-in-up mx-auto flex h-[calc(100dvh-4rem)] max-h-[calc(100dvh-4rem)] max-w-5xl flex-col items-center justify-center overflow-hidden px-4 py-3 sm:py-4">
      <div className="mb-5 text-center sm:mb-6">
        <h1 className="mb-1 text-2xl font-extrabold text-[#1E2E4A] sm:text-3xl">Chọn Chế Độ</h1>
        <p className="text-xs text-[#5A6B6C] sm:text-sm">Học từ mới, ôn tập hoặc xem Flashcard đầy đủ</p>
      </div>

      <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Card 1: Học từ mới */}
        <div
          className={`flex flex-col justify-between rounded-[24px] bg-[#E4F1ED] p-6 transition-all ${
            newCount > 0 ? "hover:-translate-y-0.5" : "opacity-60"
          }`}
        >
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-4xl">🌱</span>
              {newCount > 0 ? (
                <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#0D6153]">
                  {newCount} từ mới
                </span>
              ) : (
                <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-[#5A6B6C]">
                  Đã hết từ mới
                </span>
              )}
            </div>
            <h3 className="mb-1 text-lg font-extrabold text-[#1E2E4A]">Học từ mới</h3>
            <p className="text-xs sm:text-sm font-medium text-[#5A6B6C] mb-5">
              {newCount > 0
                ? `Gieo hạt ${newCount} từ vựng mới theo từng lô 5 từ (từ mức 🌰 đến 🌺).`
                : "Tất cả từ đã được học! Thêm thẻ mới hoặc chọn ôn tập."}
            </p>
          </div>

          <button
            type="button"
            onClick={onStartLearn}
            disabled={newCount === 0}
            className={`w-full cursor-pointer rounded-full py-3 px-5 text-center text-sm font-bold transition-all ${
              newCount > 0
                ? "bg-[#0D6153] text-white hover:bg-[#0A4D42] active:scale-98"
                : "cursor-not-allowed bg-white/70 text-[#7F8E8F]"
            }`}
          >
            {newCount > 0 ? "Bắt đầu học (5 từ) →" : "Đã học hết"}
          </button>
        </div>

        {/* Card 2: Ôn tập & Luyện tập tự do */}
        <div
          className={`flex flex-col justify-between rounded-[24px] bg-[#FFF5D6] p-6 transition-all ${
            isReviewFocused ? "ring-2 ring-[#0D6153]" : ""
          } ${learnedCount > 0 ? "hover:-translate-y-0.5" : "opacity-60"}`}
        >
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-4xl">{dueCount > 0 ? "💧" : "⚡"}</span>
              <div className="flex items-center gap-1.5 flex-wrap justify-end">
                {dueCount > 0 && (
                  <span className="rounded-full bg-[#FCEAE2] px-3 py-1 text-xs font-extrabold text-[#B84A32]">
                    💧 {dueCount} đến hạn
                  </span>
                )}
                {learnedCount > 0 && (
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#0D6153]">
                    📚 {learnedCount} đã học
                  </span>
                )}
              </div>
            </div>

            <h3 className="mb-1 text-lg font-extrabold text-[#1E2E4A]">
              {dueCount > 0 ? "Ôn tập đến hạn & Tự do" : "⚡ Ôn tập tự do / Cấp tốc"}
            </h3>
            <p className="text-xs sm:text-sm font-medium text-[#5A6B6C] mb-4">
              {dueCount > 0
                ? `Tưới nước ${dueCount} hoa đến hạn và chủ động củng cố thêm từ vựng.`
                : "Luyện tập tự do củng cố trí nhớ trước giờ kiểm tra ngay cả khi chưa đến hạn."}
            </p>

            {/* Bộ chọn số lượng từ ôn tập */}
            {learnedCount > 0 && (
              <div className="mb-4">
                <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#5A6B6C]">
                  <span>Số lượng từ ôn tập:</span>
                  <span className="text-[#0D6153] font-extrabold">
                    {cramLimit === "all" ? `Tất cả (${learnedCount})` : `${cramLimit} từ`}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {LIMIT_OPTIONS.map((opt) => {
                    const isSelected = cramLimit === opt.value;
                    const isUnavailable = typeof opt.value === "number" && opt.value > learnedCount;
                    return (
                      <button
                        key={String(opt.value)}
                        type="button"
                        disabled={isUnavailable}
                        onClick={() => setCramLimit(opt.value)}
                        className={`rounded-full py-1.5 px-1 text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#1E2E4A] text-white"
                            : isUnavailable
                            ? "cursor-not-allowed bg-white/50 text-[#7F8E8F] line-through"
                            : "bg-white text-[#1E2E4A] hover:bg-[#E4F1ED]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Ghi chú chế độ an toàn */}
            <div className="mb-5 flex items-center gap-1.5 rounded-2xl bg-white/80 px-3 py-2 text-xs text-[#0D6153]">
              <span className="shrink-0">🛡️</span>
              <span>
                <strong>Chế độ an toàn:</strong> Không phạt tụt cấp hoa khi ôn luyện tự do.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStartReview(cramLimit)}
            disabled={learnedCount === 0}
            className={`w-full cursor-pointer rounded-full py-3 px-5 text-center text-sm font-bold transition-all ${
              learnedCount > 0
                ? "bg-[#1E2E4A] text-white hover:bg-[#2a3f63] active:scale-98"
                : "cursor-not-allowed bg-white/70 text-[#7F8E8F]"
            }`}
          >
            {learnedCount > 0
              ? `Bắt đầu ôn tập (${effectiveCount} từ) →`
              : "Chưa có từ nào đã học"}
          </button>
        </div>

        {/* Card 3: Flashcard đầy đủ cho từ đã học */}
        {onStartFlashcard && (
          <div
            className={`flex flex-col justify-between rounded-[24px] bg-[#E6F3FB] p-6 transition-all ${
              learnedCount > 0 ? "hover:-translate-y-0.5" : "opacity-60"
            }`}
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-4xl">🃏</span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#0D6153]">
                  {learnedCount} từ đã học
                </span>
              </div>
              <h3 className="mb-1 text-lg font-extrabold text-[#1E2E4A]">Flashcard Đầy Đủ</h3>
              <p className="text-xs sm:text-sm font-medium text-[#5A6B6C] mb-5">
                Hiển thị toàn bộ Kana, Kanji, Romaji, nghĩa, ví dụ và hình ảnh trên 1 thẻ — không cần lật qua lật lại.
              </p>
            </div>

            <button
              type="button"
              onClick={onStartFlashcard}
              disabled={learnedCount === 0}
              className={`w-full cursor-pointer rounded-full py-3 px-5 text-center text-sm font-bold transition-all ${
                learnedCount > 0
                  ? "bg-[#0D6153] text-white hover:bg-[#0A4D42] active:scale-98"
                  : "cursor-not-allowed bg-white/70 text-[#7F8E8F]"
              }`}
            >
              {learnedCount > 0
                ? `Xem Flashcard (${learnedCount} từ) →`
                : "Chưa có từ nào đã học"}
            </button>
          </div>
        )}
      </div>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={onBack}
          className="cursor-pointer text-xs sm:text-sm font-semibold text-[#5A6B6C] transition-colors hover:text-[#1E2E4A]"
        >
          ← Quay lại thư mục
        </button>
      </div>
    </div>
  );
}
