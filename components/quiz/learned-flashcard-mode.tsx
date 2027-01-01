"use client";

import { useState, useMemo, useEffect } from "react";
import type { Card } from "@/db/schema";
import { ImageTypingMode } from "./image-typing-mode";

interface LearnedFlashcardModeProps {
  cards: Card[];
  onPlay: (text: string) => void;
  onExit: () => void;
}

/**
 * Chế độ Flashcard Đầy Đủ dạng lưới (grid) nhiều thẻ nhỏ:
 * - Mỗi thẻ hiển thị gọn gàng Kana, Romaji, Nghĩa và nút nghe phát âm.
 * - Có nút luyện "Nhìn hình nhập từ" (chỉ lấy các thẻ có hình ảnh).
 */
export function LearnedFlashcardMode({
  cards,
  onPlay,
  onExit,
}: LearnedFlashcardModeProps) {
  const [showImageTyping, setShowImageTyping] = useState(false);

  const imageCards = useMemo(
    () => cards.filter((c) => Boolean(c.imageUrl && c.imageUrl.trim())),
    [cards]
  );

  useEffect(() => {
    if (showImageTyping) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onExit();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onExit, showImageTyping]);

  if (showImageTyping) {
    return (
      <ImageTypingMode
        cards={imageCards}
        onPlay={onPlay}
        onExit={() => setShowImageTyping(false)}
      />
    );
  }

  if (cards.length === 0) {
    return (
      <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-xl flex-col items-center justify-center px-4 text-center">
        <p className="text-base font-bold text-[#1E2E4A]">
          Chưa có từ đã học để xem Flashcard.
        </p>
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6">
      {/* Top header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="cursor-pointer rounded-full border border-[#EAE4D7] bg-white px-4 py-2 text-xs sm:text-sm font-bold text-[#1E2E4A] hover:bg-[#E4F1ED] transition-colors"
          >
            ← Quay lại
          </button>
          <h1 className="text-lg sm:text-2xl font-extrabold text-[#1E2E4A]">
            Flashcard Đầy Đủ
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={imageCards.length === 0}
            onClick={() => setShowImageTyping(true)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-all ${
              imageCards.length > 0
                ? "bg-[#0D6153] text-white hover:bg-[#0A4D42]"
                : "cursor-not-allowed bg-[#EAE4D7] text-[#7F8E8F]"
            }`}
            title={
              imageCards.length > 0
                ? "Nhìn hình ảnh và gõ đáp án tiếng Nhật (không giới hạn thời gian)"
                : "Chưa có thẻ nào có hình ảnh"
            }
          >
            🖼️ Nhìn hình nhập từ ({imageCards.length})
          </button>

          <span className="rounded-full bg-[#E6F3FB] px-3.5 py-1.5 text-xs sm:text-sm font-extrabold text-[#0D6153]">
            🃏 {cards.length} thẻ
          </span>
        </div>
      </div>

      {/* Compact grid of cards: Kana, Romaji, Nghĩa */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {cards.map((card) => {
          const romaji = card.romaji || card.phonetic;
          return (
            <div
              key={card.id}
              className="flex flex-col justify-between gap-1.5 rounded-[20px] border border-[#EAE4D7] bg-white p-4 transition-colors hover:border-[#0D6153]/40 hover:bg-[#FDF9F0]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-extrabold text-[#1E2E4A]">
                    {card.word}
                  </p>
                  {romaji && (
                    <p className="truncate text-xs font-mono font-semibold text-[#0D6153]">
                      /{romaji}/
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onPlay(card.word)}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#E6F3FB] text-sm text-[#0D6153] transition-colors hover:bg-[#0D6153] hover:text-white"
                  title="Nghe phát âm"
                  aria-label={`Nghe phát âm ${card.word}`}
                >
                  🔊
                </button>
              </div>

              <p className="mt-1 border-t border-[#EAE4D7]/70 pt-2 text-sm font-semibold text-[#5A6B6C] line-clamp-2">
                {card.translation}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
