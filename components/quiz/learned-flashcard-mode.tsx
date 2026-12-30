"use client";

import { useState, useEffect, useCallback } from "react";
import type { Card } from "@/db/schema";
import { FlashcardStep } from "./flashcard-step";

interface LearnedFlashcardModeProps {
  cards: Card[];
  onPlay: (text: string) => void;
  onExit: () => void;
}

/**
 * Chế độ xem Flashcard đầy đủ cho các từ đã học:
 * - Hiển thị toàn bộ thông tin trên 1 mặt thẻ, không cần lật qua lật lại.
 * - Hỗ trợ nút Trước / Tiếp và phím mũi tên Trái / Phải.
 */
export function LearnedFlashcardMode({
  cards,
  onPlay,
  onExit,
}: LearnedFlashcardModeProps) {
  const [index, setIndex] = useState(0);
  const total = cards.length;
  const currentCard = cards[index];

  const handlePrev = useCallback(() => {
    setIndex((prev) => (prev > 0 ? prev - 1 : total - 1));
  }, [total]);

  const handleNext = useCallback(() => {
    setIndex((prev) => (prev < total - 1 ? prev + 1 : 0));
  }, [total]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "Escape") {
        onExit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePrev, handleNext, onExit]);

  if (!currentCard) {
    return (
      <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-xl flex-col items-center justify-center px-4 text-center">
        <p className="text-base font-bold text-[#1E2E4A]">Chưa có từ đã học để xem Flashcard.</p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 cursor-pointer rounded-full bg-[#0D6153] px-6 py-2.5 text-sm font-bold text-white"
        >
          ← Quay lại
        </button>
      </div>
    );
  }

  const progress = Math.round(((index + 1) / total) * 100);

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] max-h-[calc(100dvh-4rem)] max-w-4xl flex-col overflow-hidden px-4 py-2.5 sm:py-3.5">
      {/* Top bar */}
      <div className="mb-2 shrink-0 space-y-2">
        <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-[#5A6B6C]">
          <button
            type="button"
            onClick={onExit}
            className="cursor-pointer hover:text-[#1E2E4A] transition-colors"
          >
            ✕ Thoát
          </button>
          <span className="rounded-full bg-[#E6F3FB] px-3 py-0.5 text-xs font-extrabold text-[#0D6153]">
            🃏 Flashcard • {index + 1}/{total}
          </span>
          <span className="font-mono text-xs">{progress}%</span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAE4D7]">
          <div
            className="h-full rounded-full bg-[#0D6153] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Full single-sided flashcard */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center w-full">
        <FlashcardStep
          key={currentCard.id}
          card={currentCard}
          onPlay={onPlay}
          onNext={handleNext}
        />

        {/* Prev / Next quick navigation */}
        <div className="mt-3 flex items-center justify-center gap-3 text-xs font-bold">
          <button
            type="button"
            onClick={handlePrev}
            className="cursor-pointer rounded-full border border-[#EAE4D7] bg-white px-4 py-1.5 text-[#1E2E4A] hover:bg-[#E4F1ED] transition-colors"
          >
            ← Từ trước
          </button>
          <span className="text-[#7F8E8F] hidden sm:inline">
            Phím ← / → để chuyển nhanh
          </span>
          <button
            type="button"
            onClick={handleNext}
            className="cursor-pointer rounded-full border border-[#EAE4D7] bg-white px-4 py-1.5 text-[#1E2E4A] hover:bg-[#E4F1ED] transition-colors"
          >
            Từ tiếp →
          </button>
        </div>
      </div>
    </div>
  );
}
