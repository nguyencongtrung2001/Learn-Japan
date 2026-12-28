import { memo, useMemo } from "react";
import { VocabCard } from "./vocab-card";
import { isCardDue, type CardListItem } from "@/lib/card-utils";
import { MAX_GROWTH_LEVEL } from "@/lib/growth";

/** Thứ tự hiển thị: Đang học (0) → Đã học (1) → Chưa học (2). */
function getCardStatusRank(growthLevel: number): number {
  if (growthLevel > 0 && growthLevel < MAX_GROWTH_LEVEL) return 0;
  if (growthLevel >= MAX_GROWTH_LEVEL) return 1;
  return 2;
}

interface VocabGridProps {
  cards: CardListItem[];
  now: number;
  onPlay: (text: string) => void;
  onDelete: (id: number) => void;
  onEdit?: (card: CardListItem) => void;
  /** Selection mode */
  selecting?: boolean;
  selectedIds?: Set<number>;
  toggleSelect?: (id: number) => void;
  folderLanguage?: string;
}

/** Lưới 3 cột: 1 cột (mobile) → 2 cột (sm) → 3 cột (lg+). */
function VocabGridBase({
  cards,
  now,
  onPlay,
  onDelete,
  onEdit,
  selecting = false,
  selectedIds,
  toggleSelect,
  folderLanguage = "japanese",
}: VocabGridProps) {
  const sortedCards = useMemo(() => {
    return [...cards].sort(
      (a, b) => getCardStatusRank(a.growthLevel) - getCardStatusRank(b.growthLevel)
    );
  }, [cards]);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {sortedCards.map((card) => {
        const isSelected = selecting && selectedIds?.has(card.id);
        return (
          <div
            key={card.id}
            className={`relative ${selecting ? "cursor-pointer" : ""} ${
              isSelected ? "ring-2 ring-indigo rounded-xl" : ""
            }`}
            onClick={selecting ? () => toggleSelect?.(card.id) : undefined}
          >
            {selecting && (
              <div className="absolute left-2 top-2 z-10">
                <input
                  type="checkbox"
                  checked={!!isSelected}
                  onChange={() => toggleSelect?.(card.id)}
                  className="h-4 w-4 cursor-pointer rounded border-gray-300 accent-indigo"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            )}
            <VocabCard
              card={card}
              isDue={isCardDue(card, now)}
              onPlay={onPlay}
              onDelete={onDelete}
              onEdit={onEdit}
              folderLanguage={folderLanguage}
            />
          </div>
        );
      })}
    </div>
  );
}

export const VocabGrid = memo(VocabGridBase);
