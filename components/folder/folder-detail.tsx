"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { updateFolder } from "@/actions/folder-actions";
import { createCard, createCardsBulk, deleteCard, updateCard } from "@/actions/card-actions";
import { useAudio } from "@/hooks/use-audio";
import { MAX_GROWTH_LEVEL } from "@/lib/growth";
import { toCardListItem, type CardInput, type CardListItem } from "@/lib/card-utils";
import type { Folder } from "@/db/schema";
import BulkImport from "@/components/bulk-import";
import { FolderInfoCard } from "./folder-info-card";
import { GoogleSheetSyncPanel } from "./google-sheet-sync-panel";
import { MochiLaptopBannerSvg } from "@/components/home/pastel-illustrations";

import { QuizActions } from "./quiz-actions";
import { FolderEditForm } from "./folder-edit-form";
import { AddCardForm } from "./add-card-form";
import { EditCardModal } from "./edit-card-modal";
import { CardsHeader } from "./cards-header";
import { EmptyCards } from "./empty-cards";
import { VocabGrid } from "./vocab-grid";
import { TransferControls } from "./transfer-controls";
import { ViewSwitcher, type FolderViewMode } from "./view-switcher";
import { MinimalFlashcardPlayer } from "./minimal-flashcard-player";
import { SplitFlashcardView } from "./split-flashcard-view";

interface FolderDetailProps {
  folder: Folder;
  initialCards: CardListItem[];
  /** Thời điểm server render (ms) — dùng để tính thẻ "cần ôn" nhất quán giữa server & client. */
  serverNow: number;
}

/**
 * Component điều phối (client): giữ state danh sách thẻ + các handler.
 * Mọi phần UI đều nằm ở component con; page.tsx chỉ fetch dữ liệu trên server.
 */
export default function FolderDetail({ folder: initialFolder, initialCards, serverNow }: FolderDetailProps) {
  const [folder, setFolder] = useState(initialFolder);
  const [cards, setCards] = useState(initialCards);
  const [showCardForm, setShowCardForm] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [showSheetSync, setShowSheetSync] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editingCard, setEditingCard] = useState<CardListItem | null>(null);
  const [now] = useState(serverNow);

  // ---------- View Mode state (Giao diện 1: Classic | Giao diện 2: Minimalist | Split-View) ----------
  const [viewMode, setViewMode] = useState<FolderViewMode>(() => {
    if (typeof window === "undefined") return "classic";
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlView = urlParams.get("view");
      if (urlView === "minimal" || urlView === "split" || urlView === "classic") {
        return urlView;
      }
      const saved = localStorage.getItem("preferred_folder_view");
      if (saved === "minimal" || saved === "split") {
        return saved;
      }
    } catch {
      // ignore
    }
    return "classic";
  });

  const handleChangeViewMode = (mode: FolderViewMode) => {
    setViewMode(mode);
    try {
      localStorage.setItem("preferred_folder_view", mode);
      const url = new URL(window.location.href);
      if (mode === "classic") {
        url.searchParams.delete("view");
      } else {
        url.searchParams.set("view", mode);
      }
      window.history.replaceState({}, "", url.toString());
    } catch {
      // ignore
    }
  };

  // ---------- Transfer (multi‑select) state ----------
  const [selecting, setSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const selectedCards = cards.filter((c) => selectedIds.has(c.id));
  // ---------------------------------------------------

  // Ref giữ bản mới nhất để các handler có identity ổn định (không phá React.memo của thẻ).
  const cardsRef = useRef(cards);
  const commitCards = useCallback((next: CardListItem[]) => {
    cardsRef.current = next;
    setCards(next);
  }, []);

  const playAudio = useAudio(folder.language === "japanese" ? "ja" : "en-US");
  const folderId = folder.id;
  const maxCards = folder.maxCards;

  const { newCount, dueCount, learnedCount } = useMemo(() => {
    let fresh = 0;
    let due = 0;
    let learned = 0;
    for (const c of cards) {
      if (c.growthLevel > 0) learned++;
      if (c.growthLevel < MAX_GROWTH_LEVEL) fresh++;
      else if (c.nextReviewAt <= now) due++;
    }
    return { newCount: fresh, dueCount: due, learnedCount: learned > 0 ? learned : cards.length };
  }, [cards, now]);

  const handleCreate = useCallback(
    async (input: CardInput): Promise<boolean> => {
      if (maxCards && cardsRef.current.length >= maxCards) {
        alert(`Đã đạt giới hạn ${maxCards} từ cho thư mục này.`);
        return false;
      }
      try {
        const created = await createCard({ folderId, ...input });
        commitCards([toCardListItem(created), ...cardsRef.current]);
        return true;
      } catch (error) {
        console.error("Lỗi tạo thẻ:", error);
        alert("Không thể lưu thẻ. Vui lòng thử lại.");
        return false;
      }
    },
    [folderId, maxCards, commitCards]
  );

  // Xóa lạc quan: gỡ thẻ khỏi UI ngay, lỗi thì hoàn tác.
  const handleDelete = useCallback(
    async (cardId: number) => {
      if (!confirm("Xóa thẻ từ vựng này?")) return;
      const snapshot = cardsRef.current;
      commitCards(snapshot.filter((c) => c.id !== cardId));
      try {
        await deleteCard(cardId, folderId);
      } catch (error) {
        console.error("Lỗi xóa thẻ:", error);
        commitCards(snapshot);
        alert("Không thể xóa thẻ. Vui lòng thử lại.");
      }
    },
    [folderId, commitCards]
  );

  // Import nhanh: 1 lần insert theo lô (server tự áp giới hạn maxCards).
  const handleImport = useCallback(
    async (rows: CardInput[]): Promise<number> => {
      const { created } = await createCardsBulk(folderId, rows);
      if (created.length > 0) {
        commitCards([...created.map(toCardListItem).reverse(), ...cardsRef.current]);
      }
      return created.length;
    },
    [folderId, commitCards]
  );

  // Cập nhật khi đồng bộ Google Sheet thành công
  const handleSyncSuccess = useCallback(
    (newCards: CardListItem[], updatedSheetUrl?: string, lastSynced?: string) => {
      commitCards(newCards);
      if (updatedSheetUrl !== undefined || lastSynced !== undefined) {
        setFolder((prev) => ({
          ...prev,
          googleSheetUrl: updatedSheetUrl !== undefined ? updatedSheetUrl : prev.googleSheetUrl,
          lastSyncedAt: lastSynced ? new Date(lastSynced) : prev.lastSyncedAt,
        }));
      }
    },
    [commitCards]
  );

  const handleSaveFolder = useCallback(
    async (data: { name: string; description?: string; maxCards?: number }): Promise<boolean> => {
      try {
        const updated = await updateFolder(folderId, data);
        if (!updated) return false;
        setFolder(updated);
        setEditing(false);
        return true;
      } catch (error) {
        console.error("Lỗi cập nhật thư mục:", error);
        return false;
      }
    },
    [folderId]
  );

  const handleUpdateCard = useCallback(
    async (cardId: number, input: CardInput): Promise<boolean> => {
      try {
        const updated = await updateCard(cardId, {
          word: input.word,
          kanji: input.kanji,
          furigana: input.furigana,
          romaji: input.romaji,
          translation: input.translation,
          partOfSpeech: input.partOfSpeech,
          phonetic: input.phonetic,
          definition: input.definition,
          example: input.example,
          exampleMeaning: input.exampleMeaning,
          imageUrl: input.imageUrl,
          folderId,
        });
        if (!updated) return false;

        commitCards(
          cardsRef.current.map((c) =>
            c.id === cardId ? updated : c
          )
        );
        setEditingCard(null);
        return true;
      } catch (error) {
        console.error("Lỗi cập nhật thẻ:", error);
        alert(`Không thể cập nhật thẻ: ${error instanceof Error ? error.message : "Vui lòng thử lại"}`);
        return false;
      }
    },
    [folderId, commitCards]
  );

  if (viewMode === "minimal") {
    return (
      <div className="h-[calc(100dvh-3.5rem)] max-h-[calc(100dvh-3.5rem)] overflow-hidden flex flex-col bg-transparent">
        <MinimalFlashcardPlayer
          folder={folder}
          cards={cards}
          onBackToClassic={() => handleChangeViewMode("classic")}
          viewSwitcher={
            <ViewSwitcher
              currentMode={viewMode}
              onChangeMode={handleChangeViewMode}
              cardsCount={cards.length}
            />
          }
        />
      </div>
    );
  }

  if (viewMode === "split") {
    return (
      <div className="h-[calc(100dvh-3.5rem)] max-h-[calc(100dvh-3.5rem)] overflow-hidden flex flex-col bg-transparent">
        <SplitFlashcardView
          folder={folder}
          cards={cards}
          onBackToClassic={() => handleChangeViewMode("classic")}
          viewSwitcher={
            <ViewSwitcher
              currentMode={viewMode}
              onChangeMode={handleChangeViewMode}
              cardsCount={cards.length}
            />
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-8 lg:flex-row">
        {/* ═══════ SIDEBAR ═══════ */}
        <aside className="w-full shrink-0 lg:w-64 xl:w-72">
          <div className="space-y-5 lg:sticky lg:top-20">
            <FolderInfoCard
              folder={folder}
              total={cards.length}
              newCount={newCount}
              dueCount={dueCount}
              editing={editing}
            />

            {/* Transfer controls */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelecting((v) => !v);
                  if (selecting) setSelectedIds(new Set());
                }}
                className={`w-full cursor-pointer rounded-2xl border px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                  selecting
                    ? "border-[#F3CFC1] bg-[#FCEAE2] text-red-600 hover:bg-red-100"
                    : "border-[#EAE4D7] bg-white text-[#5A6B6C] hover:bg-[#E4F1ED] hover:text-[#1E2E4A]"
                }`}
              >
                {selecting ? "✖️ Hủy chọn" : "🔀 Chọn để chuyển"}
              </button>
              {selecting && selectedCards.length > 0 && (
                <TransferControls
                  sourceFolderId={folder.id}
                  selectedCards={selectedCards}
                  onTransferSuccess={(movedIds: number[]) => {
                    const movedSet = new Set(movedIds);
                    commitCards(cardsRef.current.filter((c) => !movedSet.has(c.id)));
                    setSelectedIds(new Set());
                    setSelecting(false);
                  }}
                />
              )}
            </div>

            <QuizActions
              folderId={folderId}
              total={cards.length}
              newCount={newCount}
              dueCount={dueCount}
              learnedCount={learnedCount}
            />

            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                editing
                  ? "border border-[#F3CFC1] bg-[#FCEAE2] text-red-600 hover:bg-red-100"
                  : "border border-[#EAE4D7] bg-white text-[#5A6B6C] hover:bg-[#E4F1ED] hover:text-[#1E2E4A]"
              }`}
            >
              {editing ? "❌ Hủy chỉnh sửa" : "✏️ Chỉnh sửa Thư Mục"}
            </button>

            {editing && (
              <FolderEditForm
                folder={folder}
                total={cards.length}
                onSave={handleSaveFolder}
                onCancel={() => setEditing(false)}
              />
            )}
          </div>
        </aside>

        {/* ═══════ DANH SÁCH THẺ ═══════ */}
        <main className="min-w-0 flex-1 space-y-5">
          {/* Cheerful pastel cartoon banner */}
          <div
            className="flex items-center justify-between gap-4 rounded-[24px] px-5 py-4 sm:px-6 sm:py-5"
            style={{
              background:
                folder.language === "japanese"
                  ? "linear-gradient(135deg, #FCEAE2 0%, #FFF5D6 55%, #E4F1ED 100%)"
                  : "linear-gradient(135deg, #E6F3FB 0%, #E4F1ED 55%, #FFF5D6 100%)",
            }}
          >
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0D6153]">
                {folder.language === "japanese" ? "Góc học tiếng Nhật" : "Góc học tiếng Anh"}
              </p>
              <h2 className="mt-0.5 text-lg sm:text-2xl font-extrabold text-[#1E2E4A] truncate">
                Cùng ôn &ldquo;{folder.name}&rdquo; nào!
              </h2>
              <p className="mt-1 text-xs sm:text-sm font-medium text-[#5A6B6C]">
                {cards.length > 0
                  ? `${learnedCount} từ đã thuộc • ${dueCount} từ cần ôn lại`
                  : "Thêm thẻ mới để bắt đầu hành trình học nhé"}
              </p>
            </div>
            <div className="hidden sm:block shrink-0 animate-float">
              <MochiLaptopBannerSvg className="w-28 h-24 md:w-32 md:h-26" />
            </div>
          </div>

          <CardsHeader
            count={cards.length}
            onToggleAddCard={() => {
              setShowCardForm((v) => !v);
              if (!showCardForm) {
                setShowBulkImport(false);
                setShowSheetSync(false);
              }
            }}
            onToggleBulkImport={() => {
              setShowBulkImport((v) => !v);
              if (!showBulkImport) {
                setShowCardForm(false);
                setShowSheetSync(false);
              }
            }}
            onToggleSheetSync={() => {
              setShowSheetSync((v) => !v);
              if (!showSheetSync) {
                setShowCardForm(false);
                setShowBulkImport(false);
              }
            }}
            showCardForm={showCardForm}
            showBulkImport={showBulkImport}
            showSheetSync={showSheetSync}
            viewMode={viewMode}
            onChangeMode={handleChangeViewMode}
          />

          {cards.length === 0 ? (
            <EmptyCards
              onAddCard={() => {
                setShowCardForm(true);
                setShowBulkImport(false);
                setShowSheetSync(false);
              }}
              onBulkImport={() => {
                setShowBulkImport(true);
                setShowCardForm(false);
                setShowSheetSync(false);
              }}
              onSheetSync={() => {
                setShowSheetSync(true);
                setShowCardForm(false);
                setShowBulkImport(false);
              }}
            />
          ) : (
            <VocabGrid
              cards={cards}
              now={now}
              onPlay={playAudio}
              onDelete={handleDelete}
              onEdit={(card) => setEditingCard(card)}
              selecting={selecting}
              selectedIds={selectedIds}
              toggleSelect={toggleSelect}
              folderLanguage={folder.language}
            />
          )}
        </main>
      </div>

      {/* Modal Thêm Thẻ Từ Vựng (nằm đè lên giao diện) */}
      {showCardForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2E4A]/40 backdrop-blur-xs animate-fade-in"
          onClick={() => setShowCardForm(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-[26px]"
            onClick={(e) => e.stopPropagation()}
          >
            <AddCardForm
              folderLanguage={folder.language}
              onSubmit={handleCreate}
              onClose={() => setShowCardForm(false)}
            />
          </div>
        </div>
      )}

      {/* Modal Nhập File Excel / Nhập Nhanh (nằm đè lên giao diện) */}
      {showBulkImport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2E4A]/40 backdrop-blur-xs animate-fade-in"
          onClick={() => setShowBulkImport(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-4xl max-h-[90dvh] overflow-y-auto rounded-[26px]"
            onClick={(e) => e.stopPropagation()}
          >
            <BulkImport
              folderLanguage={folder.language}
              onImport={handleImport}
              onClose={() => setShowBulkImport(false)}
            />
          </div>
        </div>
      )}

      {/* Modal Đồng Bộ Google Sheet (nằm đè lên giao diện) */}
      {showSheetSync && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2E4A]/40 backdrop-blur-xs animate-fade-in"
          onClick={() => setShowSheetSync(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-[26px]"
            onClick={(e) => e.stopPropagation()}
          >
            <GoogleSheetSyncPanel
              folder={folder}
              onClose={() => setShowSheetSync(false)}
              onSyncSuccess={handleSyncSuccess}
            />
          </div>
        </div>
      )}

      {/* Modal chỉnh sửa thẻ từ vựng */}
      <EditCardModal
        card={editingCard}
        folderLanguage={folder.language}
        isOpen={!!editingCard}
        onClose={() => setEditingCard(null)}
        onSave={handleUpdateCard}
      />
    </div>
  );
}
