"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import type { CardListItem } from "@/lib/card-utils";
import type { Folder } from "@/db/schema";
import { MinimalFlashcardPlayer } from "./minimal-flashcard-player";

interface SplitFlashcardViewProps {
  folder: Folder;
  cards: CardListItem[];
  onBackToClassic?: () => void;
  viewSwitcher?: React.ReactNode;
}

export function SplitFlashcardView({
  folder,
  cards,
  onBackToClassic,
  viewSwitcher,
}: SplitFlashcardViewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Filter list by search query
  const filteredIndices = useMemo(() => {
    if (!searchQuery.trim()) {
      return cards.map((_, idx) => idx);
    }
    const q = searchQuery.toLowerCase().trim();
    return cards
      .map((c, idx) => {
        const matchWord = c.word.toLowerCase().includes(q);
        const matchKanji = c.kanji?.toLowerCase().includes(q) || false;
        const matchTrans = c.translation.toLowerCase().includes(q);
        return matchWord || matchKanji || matchTrans ? idx : -1;
      })
      .filter((idx) => idx !== -1);
  }, [cards, searchQuery]);

  // Auto-scroll left list item into view when activeIndex changes
  useEffect(() => {
    const el = itemRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [activeIndex]);

  return (
    <div className="h-full p-2 sm:p-4 overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto h-full">
        {/* Bố cục Split-View 3:7 (Màn hình rộng / Tablet) */}
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-4 lg:gap-6 items-start h-full">
          {/* ══════ CỘT TRÁI (30%): DANH SÁCH TOÀN BỘ TỪ VỰNG DẠNG LIST ══════ */}
          <aside className="lg:col-span-3 bg-white rounded-[24px] border border-[#EAE4D7] p-4 sm:p-5 flex flex-col h-[calc(100vh-6rem)] lg:h-[calc(100vh-6rem)] overflow-hidden">
            {/* Header danh sách & Tìm kiếm */}
            <div className="space-y-3 pb-3 border-b border-[#EAE4D7]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base">📑</span>
                  <h3 className="font-bold text-sm text-[#1E2E4A]">
                    Danh sách từ ({cards.length})
                  </h3>
                </div>
                <span className="text-xs font-bold text-[#0D6153] bg-[#E4F1ED] px-2.5 py-0.5 rounded-full">
                  {activeIndex + 1}/{cards.length}
                </span>
              </div>

              {/* Ô tìm kiếm từ vựng */}
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A6B6C] text-xs">
                  🔍
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm từ trong bài..."
                  className="w-full pl-8 pr-4 py-2 rounded-full border border-[#EAE4D7] bg-[#FDF9F0] text-xs text-[#1E2E4A] placeholder:text-[#7F8E8F] focus:outline-none focus:border-[#0D6153] focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* List danh sách từ có thanh cuộn mượt mà */}
            <div className="flex-1 overflow-y-auto pt-3 space-y-1.5 pr-1 scrollbar-thin">
              {filteredIndices.length > 0 ? (
                filteredIndices.map((cardIndex) => {
                  const card = cards[cardIndex];
                  const isActive = cardIndex === activeIndex;

                  return (
                    <div
                      key={card.id}
                      ref={(el) => {
                        itemRefs.current[cardIndex] = el;
                      }}
                      onClick={() => setActiveIndex(cardIndex)}
                      className={`p-3 rounded-[18px] cursor-pointer transition-all text-xs flex items-center justify-between gap-2 ${
                        isActive
                          ? "bg-[#E4F1ED] border border-[#0D6153]/30 text-[#1E2E4A]"
                          : "bg-transparent border border-transparent hover:bg-[#FDF9F0] text-[#5A6B6C]"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 font-bold text-[#1E2E4A]">
                          {isActive && (
                            <span className="w-2 h-2 rounded-full bg-[#0D6153] shrink-0" />
                          )}
                          <span className="truncate">{card.word}</span>
                          {card.kanji && (
                            <span className="text-[#5A6B6C] font-jp text-[11px] shrink-0">
                              ({card.kanji})
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#5A6B6C] truncate mt-0.5">
                          {card.translation}
                        </div>
                      </div>

                      <div className="text-[10px] font-bold text-[#7F8E8F] shrink-0">
                        #{cardIndex + 1}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-6 text-xs text-[#5A6B6C] italic">
                  Không tìm thấy từ nào khớp với tìm kiếm
                </div>
              )}
            </div>
          </aside>

          {/* ══════ CỘT PHẢI (70%): SÂN KHẤU FLASHCARD ĐANG LẬT ══════ */}
          <main className="lg:col-span-7 h-[calc(100vh-6rem)] overflow-hidden">
            <MinimalFlashcardPlayer
              folder={folder}
              cards={cards}
              externalIndex={activeIndex}
              onCardChange={(idx) => setActiveIndex(idx)}
              onBackToClassic={onBackToClassic}
              isSplitView={true}
              viewSwitcher={viewSwitcher}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
