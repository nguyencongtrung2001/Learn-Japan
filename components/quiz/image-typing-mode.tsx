"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import type { Card } from "@/db/schema";
import { QuestionPanel } from "./question-panel";
import { CorrectAnswer } from "./correct-answer";
import {
  isTypingCorrect,
  generateWordHint,
  splitAnswers,
  type Feedback,
} from "@/lib/quiz";

interface ImageTypingModeProps {
  cards: Card[];
  onPlay: (text: string) => void;
  onExit: () => void;
}

/**
 * Chế độ nhìn hình ảnh nhập đáp án tiếng Nhật:
 * - Chỉ gồm các thẻ có hình ảnh.
 * - Không giới hạn thời gian.
 * - Có nút gợi ý (+ Thêm chữ), nút loa phát âm (top-right).
 * - Chỉ phần viết, hỗ trợ Enter (bỏ qua IME composing) & nút Kiểm tra.
 */
export function ImageTypingMode({
  cards,
  onPlay,
  onExit,
}: ImageTypingModeProps) {
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [showHint, setShowHint] = useState(false);
  const [revealLevel, setRevealLevel] = useState(1);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const total = cards.length;
  const currentCard = cards[index];
  const answered = feedback !== null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onExit();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onExit]);

  const hintData = useMemo(
    () => (currentCard ? generateWordHint(currentCard.word, revealLevel) : null),
    [currentCard, revealLevel]
  );

  const hasMoreLettersToReveal = useMemo(
    () =>
      hintData
        ? hintData.words.some((w) =>
            w.chars.some((c) => !c.isPunctuation && !c.isRevealed)
          )
        : false,
    [hintData]
  );

  const acceptableWords = useMemo(
    () => (currentCard ? splitAnswers(currentCard.word) : []),
    [currentCard]
  );

  const resetForNext = () => {
    setValue("");
    setFeedback(null);
    setShowHint(false);
    setRevealLevel(1);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleCheck = () => {
    if (!currentCard || !value.trim() || answered) return;
    const isCorrect = isTypingCorrect(currentCard, value);
    setFeedback(isCorrect ? "correct" : "incorrect");
    if (isCorrect) setCorrectCount((c) => c + 1);
  };

  const handleNext = () => {
    if (index + 1 >= total) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      resetForNext();
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setCorrectCount(0);
    setFinished(false);
    resetForNext();
  };

  if (total === 0) {
    return (
      <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-xl flex-col items-center justify-center px-4 text-center">
        <p className="text-base font-bold text-[#1E2E4A]">
          Không có từ nào có hình ảnh để luyện tập.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 cursor-pointer rounded-full bg-[#0D6153] px-6 py-2.5 text-sm font-bold text-white"
        >
          ← Quay lại Flashcard Đầy Đủ
        </button>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="w-full rounded-[24px] border border-[#EAE4D7] bg-white p-8 space-y-4">
          <div className="text-5xl">🎉</div>
          <h2 className="text-2xl font-extrabold text-[#1E2E4A]">Hoàn thành!</h2>
          <p className="text-sm font-semibold text-[#5A6B6C]">
            Bạn đã trả lời đúng{" "}
            <span className="font-extrabold text-[#0D6153]">
              {correctCount}/{total}
            </span>{" "}
            từ có hình ảnh.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="flex-1 cursor-pointer rounded-full bg-[#0D6153] py-3 text-sm font-bold text-white hover:bg-[#0A4D42]"
            >
              🔄 Luyện lại
            </button>
            <button
              type="button"
              onClick={onExit}
              className="flex-1 cursor-pointer rounded-full border border-[#EAE4D7] bg-[#FDF9F0] py-3 text-sm font-bold text-[#1E2E4A] hover:bg-[#E4F1ED]"
            >
              ← Về Flashcard Đầy Đủ
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progress = Math.round(((index + 1) / total) * 100);
  const borderTone =
    feedback === "correct"
      ? "border-emerald/50 text-emerald"
      : feedback === "incorrect"
        ? "border-rose/50 text-rose"
        : "border-[#EAE4D7] focus:border-[#0D6153] focus:ring-4 focus:ring-[#0D6153]/10";

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] max-h-[calc(100dvh-4rem)] max-w-3xl flex-col overflow-hidden px-4 py-3 sm:py-4">
      {/* Top bar */}
      <div className="mb-3 shrink-0 space-y-2">
        <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-[#5A6B6C]">
          <button
            type="button"
            onClick={onExit}
            className="cursor-pointer hover:text-[#1E2E4A] transition-colors"
          >
            ✕ Thoát
          </button>
          <span className="rounded-full bg-[#FFF5D6] px-3 py-0.5 text-xs font-extrabold text-[#1E2E4A]">
            🖼️ Nhìn hình viết từ • {index + 1}/{total}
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

      {/* Main question card */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center w-full">
        <QuestionPanel
          feedback={feedback}
          className="max-w-xl p-5 sm:p-6 shadow-none border border-[#EAE4D7] bg-white"
        >
          {/* Top-right speaker button */}
          <button
            type="button"
            onClick={() => onPlay(currentCard.word)}
            className="absolute top-3.5 right-3.5 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#E6F3FB] text-lg text-[#0D6153] transition-all hover:scale-105 hover:bg-[#0D6153] hover:text-white active:scale-95"
            title="Nghe phát âm"
            aria-label="Nghe phát âm"
          >
            🔊
          </button>

          {/* Image prompt */}
          <div className="mb-3 flex flex-col items-center">
            <div className="overflow-hidden rounded-[20px] border border-[#EAE4D7] bg-[#FDF9F0] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentCard.imageUrl ?? ""}
                alt="Gợi ý hình ảnh"
                loading="lazy"
                decoding="async"
                className="max-h-40 sm:max-h-48 w-auto object-contain rounded-2xl"
              />
            </div>
            {currentCard.partOfSpeech && (
              <span className="mt-2 rounded-full bg-[#E4F1ED] px-3 py-0.5 text-[11px] font-bold text-[#0D6153] uppercase tracking-wider">
                {currentCard.partOfSpeech}
              </span>
            )}
          </div>

          {/* Hint button & panel */}
          {!answered && hintData && (
            <div className="mb-3 w-full">
              {!showHint ? (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setShowHint(true);
                      setTimeout(() => inputRef.current?.focus(), 50);
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-amber-400/70 bg-[#FFF5D6] px-4 py-1.5 text-xs sm:text-sm font-bold text-[#1E2E4A] hover:bg-amber-200/70 transition-colors cursor-pointer"
                  >
                    <span>💡</span>
                    <span>
                      Gợi ý từ ({hintData.wordCount} từ · {hintData.hintedLettersCount} chữ)
                    </span>
                  </button>
                </div>
              ) : (
                <div className="w-full rounded-2xl border border-amber-400/70 bg-[#FFF5D6] p-3 text-center animate-fade-in">
                  <div className="mb-2 flex items-center justify-between gap-2 flex-wrap">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E2E4A]">
                      <span>💡</span>
                      <span>Gợi ý:</span>
                      <span className="rounded-lg bg-amber-300 px-2 py-0.5 font-mono font-black uppercase text-xs">
                        {hintData.initialsText}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 ml-auto">
                      {hasMoreLettersToReveal && (
                        <button
                          type="button"
                          onClick={() => {
                            setRevealLevel((l) => l + 1);
                            setTimeout(() => inputRef.current?.focus(), 50);
                          }}
                          className="cursor-pointer rounded-full bg-amber-300 px-2.5 py-0.5 text-xs font-bold text-[#1E2E4A] hover:bg-amber-400"
                        >
                          + Thêm chữ
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowHint(false)}
                        className="cursor-pointer rounded-full px-2 py-0.5 text-xs font-bold text-[#5A6B6C] hover:text-[#1E2E4A]"
                      >
                        Ẩn ✕
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-center items-center gap-1.5 select-none">
                    {hintData.words.map((w, wIdx) => (
                      <div key={wIdx} className="flex items-center gap-1 shrink-0">
                        {w.chars.map((c, cIdx) => {
                          if (c.isPunctuation) {
                            return (
                              <span key={cIdx} className="px-0.5 text-sm font-bold text-[#1E2E4A]">
                                {c.char}
                              </span>
                            );
                          }
                          if (c.isRevealed) {
                            return (
                              <span
                                key={cIdx}
                                className="inline-flex h-8 w-7 items-center justify-center rounded-lg border border-amber-500 bg-amber-300 text-sm font-black text-[#1E2E4A]"
                              >
                                {c.char}
                              </span>
                            );
                          }
                          return (
                            <span
                              key={cIdx}
                              className="inline-flex h-8 w-7 items-center justify-center rounded-lg border border-dashed border-[#EAE4D7] bg-white text-sm font-black text-[#7F8E8F]"
                            >
                              _
                            </span>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Input & Check / Next button */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (answered) handleNext();
              else handleCheck();
            }}
            className="space-y-3"
          >
            <input
              ref={inputRef}
              autoFocus
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  if (answered) handleNext();
                  else handleCheck();
                }
              }}
              disabled={answered}
              autoComplete="off"
              spellCheck={false}
              placeholder="Gõ tiếng Nhật / Romaji (nhấn Enter)..."
              className={`w-full rounded-2xl border-2 bg-[#FDF9F0] px-5 py-3.5 text-center text-xl sm:text-2xl font-bold text-[#1E2E4A] outline-none transition-all placeholder:text-[#7F8E8F]/60 ${borderTone}`}
            />

            {!answered ? (
              <button
                type="submit"
                disabled={!value.trim()}
                className="w-full cursor-pointer rounded-full bg-[#0D6153] py-3 text-base font-bold text-white transition-all hover:bg-[#0A4D42] disabled:opacity-50"
              >
                Kiểm tra (Enter)
              </button>
            ) : (
              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-[#1E2E4A] py-3 text-base font-bold text-white transition-all hover:bg-[#2a3f63]"
              >
                {index + 1 >= total ? "Xem kết quả →" : "Từ tiếp theo (Enter) →"}
              </button>
            )}
          </form>

          {/* Feedback */}
          {feedback === "correct" && (
            <div className="mt-3 rounded-2xl bg-[#E4F1ED] px-4 py-2 text-sm font-bold text-[#0D6153]">
              ✅ Chính xác! {currentCard.word}
              {(currentCard.romaji || currentCard.phonetic) && (
                <span className="ml-1.5 font-mono text-xs opacity-80">
                  /{currentCard.romaji || currentCard.phonetic}/
                </span>
              )}{" "}
              — {currentCard.translation}
            </div>
          )}

          {feedback === "incorrect" && (
            <CorrectAnswer textClass="text-2xl sm:text-3xl font-bold text-[#1E2E4A]">
              <div>{currentCard.word}</div>
              {(currentCard.romaji || currentCard.phonetic) && (
                <div className="mt-0.5 text-sm font-mono font-semibold text-[#0D6153]">
                  /{currentCard.romaji || currentCard.phonetic}/
                </div>
              )}
              <div className="mt-0.5 text-sm font-semibold text-[#5A6B6C]">
                {currentCard.translation}
              </div>
              {acceptableWords.length > 1 && (
                <div className="mt-1 text-xs font-normal text-[#7F8E8F]">
                  Chấp nhận: {acceptableWords.join(" | ")}
                </div>
              )}
            </CorrectAnswer>
          )}
        </QuestionPanel>
      </div>
    </div>
  );
}
