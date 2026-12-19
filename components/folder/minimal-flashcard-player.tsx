"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import type { CardListItem } from "@/lib/card-utils";
import type { Folder } from "@/db/schema";

interface MinimalFlashcardPlayerProps {
  folder: Folder;
  cards: CardListItem[];
  onBackToClassic?: () => void;
  // External index control for Split-View synchronization
  externalIndex?: number;
  onCardChange?: (index: number) => void;
  isSplitView?: boolean;
  viewSwitcher?: React.ReactNode;
}

export function MinimalFlashcardPlayer({
  folder,
  cards,
  onBackToClassic,
  externalIndex,
  onCardChange,
  isSplitView = false,
  viewSwitcher,
}: MinimalFlashcardPlayerProps) {
  // State
  const [internalIndex, setInternalIndex] = useState(externalIndex ?? 0);
  const currentIndex = externalIndex !== undefined ? externalIndex : internalIndex;

  const [isFlipped, setIsFlipped] = useState(false);
  const [prevIndex, setPrevIndex] = useState(currentIndex);
  if (prevIndex !== currentIndex) {
    setPrevIndex(currentIndex);
    setIsFlipped(false);
  }
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffledSeed, setShuffledSeed] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [autoAudio, setAutoAudio] = useState(true);
  const [playSpeed, setPlaySpeed] = useState<number>(3); // 3 seconds
  const [showFrontFirst, setShowFrontFirst] = useState<"term" | "def">("term");
  const [showSettings, setShowSettings] = useState(false);
  const [showShortcutsHelp, setShowShortcutsHelp] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Starred cards (Local storage persistence per folder)
  const [starredIds, setStarredIds] = useState<Set<number>>(() => {
    if (typeof window === "undefined") return new Set();
    try {
      const saved = localStorage.getItem(`starred_cards_${folder.id}`);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [onlyStarred, setOnlyStarred] = useState(false);

  // Save starred IDs
  const toggleStar = useCallback(
    (id: number) => {
      setStarredIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        try {
          localStorage.setItem(
            `starred_cards_${folder.id}`,
            JSON.stringify(Array.from(next))
          );
        } catch {
          // ignore
        }
        return next;
      });
    },
    [folder.id]
  );

  // Filter & Shuffle list
  const activeList = useMemo(() => {
    let list = [...cards];
    if (onlyStarred) {
      list = list.filter((c) => starredIds.has(c.id));
    }
    if (isShuffled) {
      let s = shuffledSeed;
      list = [...list].sort(() => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280 - 0.5;
      });
    }
    return list;
  }, [cards, onlyStarred, starredIds, isShuffled, shuffledSeed]);

  // Derived safe index
  const safeIndex =
    activeList.length > 0 && currentIndex >= activeList.length ? 0 : currentIndex;
  const currentCard = activeList[safeIndex];

  // Notify parent onCardChange
  const handleIndexChange = useCallback(
    (newIdx: number) => {
      setInternalIndex(newIdx);
      setIsFlipped(false);
      onCardChange?.(newIdx);
    },
    [onCardChange]
  );

  // Audio player
  const playAudio = useCallback(
    (textToPlay?: string) => {
      if (typeof window === "undefined") return;
      const text = textToPlay || currentCard?.word;
      if (!text) return;

      const langCode = folder.language === "japanese" ? "ja-JP" : "en-US";
      if ("speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = langCode;
          utterance.rate = 0.95;
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // fallback
        }
      }

      const audio = new Audio(
        `/api/tts?text=${encodeURIComponent(text)}&lang=${langCode}`
      );
      audio.play().catch(() => {});
    },
    [currentCard, folder.language]
  );

  // Auto audio on card change
  useEffect(() => {
    if (currentCard && autoAudio && !autoPlay) {
      const timer = setTimeout(() => {
        playAudio(currentCard.word);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [currentCard, autoAudio, autoPlay, playAudio]);

  // Navigation handlers
  const handleNext = useCallback(() => {
    if (activeList.length === 0) return;
    const nextIdx = (safeIndex + 1) % activeList.length;
    handleIndexChange(nextIdx);
  }, [activeList.length, safeIndex, handleIndexChange]);

  const handlePrev = useCallback(() => {
    if (activeList.length === 0) return;
    const prevIdx = (safeIndex - 1 + activeList.length) % activeList.length;
    handleIndexChange(prevIdx);
  }, [activeList.length, safeIndex, handleIndexChange]);

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleShuffleToggle = () => {
    setIsShuffled((prev) => !prev);
    setShuffledSeed(Date.now());
    handleIndexChange(0);
  };

  // Slideshow autoPlay
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    if (!autoPlay || activeList.length === 0) {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
      return;
    }

    autoPlayTimerRef.current = setInterval(() => {
      setIsFlipped(false);
      handleIndexChange((safeIndex + 1) % activeList.length);
    }, playSpeed * 1000);

    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [autoPlay, activeList.length, playSpeed, safeIndex, handleIndexChange]);

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        handleFlip();
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        handleNext();
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        handlePrev();
      } else if (e.code === "KeyR") {
        e.preventDefault();
        playAudio();
      } else if (e.code === "KeyS" && currentCard) {
        e.preventDefault();
        toggleStar(currentCard.id);
      } else if (e.code === "KeyF") {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleFlip, handleNext, handlePrev, playAudio, currentCard, toggleStar]);

  // Mobile Touch Gestures (Swipe left/right, tap to flip)
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;

    // Detect horizontal swipe if deltaX > 50 and horizontal movement > vertical
    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        handleNext(); // Swipe left -> Next
      } else {
        handlePrev(); // Swipe right -> Prev
      }
    }
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  if (activeList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center text-3xl mb-4 border border-gray-200">
          ⭐
        </div>
        <h3 className="text-xl font-bold text-[#1E2E4A] mb-2">
          {onlyStarred
            ? "Không có thẻ nào được gắn sao"
            : "Chưa có thẻ từ vựng nào"}
        </h3>
        <p className="text-sm text-[#5A6B6C] max-w-md mb-6">
          {onlyStarred
            ? "Bạn chưa đánh dấu sao cho thẻ nào. Hãy gắn sao các từ khó để ôn tập riêng!"
            : "Bộ thẻ này hiện chưa có từ vựng nào để học."}
        </p>
        <div className="flex items-center gap-3">
          {onlyStarred && (
            <button
              type="button"
              onClick={() => setOnlyStarred(false)}
              className="px-5 py-2.5 rounded-2xl bg-[#0D6153] text-white font-semibold text-sm hover:bg-[#0A4D42] transition-all cursor-pointer shadow-md"
            >
              Học tất cả các thẻ
            </button>
          )}
          {onBackToClassic && (
            <button
              type="button"
              onClick={onBackToClassic}
              className="px-5 py-2.5 rounded-2xl bg-white border border-gray-300 text-[#1E2E4A] font-semibold text-sm hover:bg-gray-50 transition-all cursor-pointer"
            >
              Về giao diện quản lý
            </button>
          )}
        </div>
      </div>
    );
  }

  const isStarred = currentCard ? starredIds.has(currentCard.id) : false;
  const progressPercent = Math.round(
    ((safeIndex + 1) / activeList.length) * 100
  );

  // Content font scaling based on length
  const termLength = currentCard?.word.length || 0;
  const termFontSize =
    termLength > 20
      ? "text-2xl sm:text-3xl"
      : termLength > 10
      ? "text-3xl sm:text-4xl"
      : "text-4xl sm:text-5xl";

  const defLength = currentCard?.translation.length || 0;
  const defFontSize =
    defLength > 40
      ? "text-xl sm:text-2xl"
      : defLength > 20
      ? "text-2xl sm:text-3xl"
      : "text-3xl sm:text-4xl";

  // Card front / back switch
  const frontContent = showFrontFirst === "term" ? "term" : "def";
  const isFront = !isFlipped;
  const showingTerm =
    (frontContent === "term" && isFront) || (frontContent === "def" && !isFront);

  return (
    <div
      className={`h-full flex flex-col justify-between selection:bg-[#0D6153]/20 overflow-hidden bg-transparent ${
        isSplitView ? "" : "max-w-5xl mx-auto px-4 sm:px-6 py-1.5 sm:py-2"
      }`}
      style={{
        backgroundColor: "transparent",
        color: "#1E2E4A",
      }}
    >
      {/* ════════════════════════════════════════════════════════════
          KHU VỰC 1: TOP BAR (GỌN GÀNG, KHÔNG TỐN DIỆN TÍCH)
          ════════════════════════════════════════════════════════════ */}
      <header className="w-full pb-1 sm:pb-2 space-y-1.5 shrink-0">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Top-Left: [< Quay lại] & ViewSwitcher & Breadcrumb */}
          <div className="flex items-center gap-2 min-w-0">
            {onBackToClassic && (
              <button
                type="button"
                onClick={onBackToClassic}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-2xl text-xs sm:text-sm font-semibold text-[#5A6B6C] hover:text-[#1E2E4A] hover:bg-white transition-all cursor-pointer shadow-xs border border-transparent hover:border-gray-200 shrink-0"
                title="Quay lại giao diện quản lý"
              >
                <span>‹</span>
                <span>Quay lại</span>
              </button>
            )}

            {viewSwitcher}

            <div className="h-4 w-px bg-gray-300 hidden md:block" />

            <div className="min-w-0 hidden sm:block">
              <h1 className="text-sm sm:text-base font-bold text-[#1E2E4A] truncate">
                {folder.name}
              </h1>
              <span className="text-xs text-[#5A6B6C] font-medium hidden md:inline">
                {folder.language === "japanese" ? "🇯🇵 Tiếng Nhật" : "🇬🇧 Tiếng Anh"} • {activeList.length} thẻ
              </span>
            </div>
          </div>

          {/* Top-Center: Progress Counter (hiển thị rõ cả trên desktop & mobile) */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white shadow-xs border border-gray-200 font-mono text-xs font-bold text-[#1E2E4A]">
            <span className="text-[#0D6153]">{safeIndex + 1}</span>
            <span className="text-gray-300">/</span>
            <span>{activeList.length}</span>
          </div>

          {/* Top-Right: Settings & Controls */}
          <div className="relative flex items-center gap-1 sm:gap-2">
            {/* Nút bật/tắt chỉ học thẻ có sao */}
            <button
              type="button"
              onClick={() => setOnlyStarred(!onlyStarred)}
              className={`p-2 rounded-2xl border transition-all cursor-pointer text-sm ${
                onlyStarred
                  ? "bg-[#F2A93B]/20 text-amber-700 border-amber-300 shadow-xs"
                  : "bg-white text-[#5A6B6C] hover:text-[#1E2E4A] border-gray-200"
              }`}
              title={onlyStarred ? "Đang lọc: Thẻ có sao" : "Lọc thẻ có sao"}
            >
              ⭐
            </button>

            {/* Nút phím tắt hướng dẫn */}
            <button
              type="button"
              onClick={() => setShowShortcutsHelp(!showShortcutsHelp)}
              className="p-2 rounded-2xl bg-white border border-gray-200 text-[#5A6B6C] hover:text-[#1E2E4A] hover:bg-gray-50 transition-all cursor-pointer text-sm hidden sm:block"
              title="Phím tắt điều khiển"
            >
              ⌨️
            </button>

            {/* Nút bánh răng cài đặt */}
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-2xl bg-white border border-gray-200 text-[#5A6B6C] hover:text-[#1E2E4A] hover:bg-gray-50 transition-all cursor-pointer text-sm"
              title="Cài đặt hiển thị & phát âm"
            >
              ⚙️
            </button>

            {/* Dropdown cài đặt */}
            {showSettings && (
              <div className="absolute right-0 top-12 z-40 w-72 p-4 rounded-2xl bg-white border border-gray-200 shadow-xs space-y-4 animate-fade-in text-xs">
                <div className="font-bold text-[#1E2E4A] text-sm border-b border-gray-100 pb-2">
                  Tùy chọn học tập
                </div>

                {/* Tự động phát âm thanh */}
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#1E2E4A]">Tự động phát âm</span>
                  <button
                    type="button"
                    onClick={() => setAutoAudio(!autoAudio)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                      autoAudio
                        ? "bg-[#0D6153]/15 text-[#0D6153]"
                        : "bg-gray-100 text-[#5A6B6C]"
                    }`}
                  >
                    {autoAudio ? "Bật" : "Tắt"}
                  </button>
                </div>

                {/* Mặt trước hiển thị */}
                <div>
                  <span className="block font-medium text-[#1E2E4A] mb-1.5">
                    Mặt trước hiển thị:
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowFrontFirst("term")}
                      className={`py-1.5 px-2 rounded-lg font-semibold text-center transition-all cursor-pointer border ${
                        showFrontFirst === "term"
                          ? "bg-[#0D6153] text-white border-[#0D6153]"
                          : "bg-gray-50 text-[#5A6B6C] border-gray-200"
                      }`}
                    >
                      Thuật ngữ
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowFrontFirst("def")}
                      className={`py-1.5 px-2 rounded-lg font-semibold text-center transition-all cursor-pointer border ${
                        showFrontFirst === "def"
                          ? "bg-[#0D6153] text-white border-[#0D6153]"
                          : "bg-gray-50 text-[#5A6B6C] border-gray-200"
                      }`}
                    >
                      Định nghĩa
                    </button>
                  </div>
                </div>

                {/* Tốc độ trình chiếu */}
                <div>
                  <span className="block font-medium text-[#1E2E4A] mb-1.5">
                    Tốc độ trình chiếu tự động:
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[2, 3, 5].map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => setPlaySpeed(spd)}
                        className={`py-1 rounded-lg font-semibold text-center cursor-pointer border ${
                          playSpeed === spd
                            ? "bg-[#0D6153] text-white border-[#0D6153]"
                            : "bg-gray-50 text-[#5A6B6C] border-gray-200"
                        }`}
                      >
                        {spd}s
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Thanh tiến độ mỏng chạy ngang ở mép dưới header */}
        <div className="h-1 w-full bg-gray-200/80 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0D6153] transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* ════════════════════════════════════════════════════════════
          KHU VỰC 2: MAIN STAGE (TRỌNG TÂM THỊ GIÁC - CHIỀU CAO VỪA VẶN)
          ════════════════════════════════════════════════════════════ */}
      <main className="flex-1 flex items-center justify-center my-1 sm:my-2 select-none min-h-0">
        <div
          className="w-full max-w-2xl mx-auto perspective-1000 flex flex-col items-center justify-center h-full max-h-[50vh] sm:max-h-[55vh] md:max-h-[60vh]"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Tấm thẻ Flashcard với Soft Neumorphism & Material Shadow */}
          <div
            onClick={handleFlip}
            className="relative w-full h-full max-h-[460px] cursor-pointer transition-all duration-500 rounded-2xl sm:rounded-3xl border border-gray-200/70 dark:border-gray-800 p-5 sm:p-7 flex flex-col justify-between bg-white/95 dark:bg-[#1E2E4A]/95 backdrop-blur-md"
            style={{
              boxShadow:
                "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03), 0 20px 25px -5px rgba(0, 0, 0, 0.03)",
            }}
          >
            {/* Top row inside card: Star Icon & Audio Icon */}
            <div className="flex items-center justify-between w-full">
              {/* Star / Bookmark Icon (Top-Left) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleStar(currentCard.id);
                }}
                className={`p-2 rounded-2xl transition-transform duration-200 hover:scale-110 cursor-pointer ${
                  isStarred
                    ? "text-[#F2A93B]"
                    : "text-gray-300 hover:text-gray-400"
                }`}
                title={isStarred ? "Bỏ gắn sao" : "Gắn sao thẻ khó"}
              >
                <svg
                  className="w-6 h-6 fill-current"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                </svg>
              </button>

              {/* Tag phân loại mặt trước/sau */}
              <span className="text-[11px] font-semibold text-[#5A6B6C] uppercase tracking-wider px-2.5 py-1 rounded-full bg-gray-100">
                {showingTerm ? "Thuật ngữ" : "Định nghĩa"}
              </span>

              {/* Audio Icon (Top-Right, cách lề chuẩn xác) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playAudio(showingTerm ? currentCard.word : currentCard.translation);
                }}
                className="p-2 rounded-2xl text-[#5A6B6C] hover:text-[#0D6153] hover:bg-gray-100/80 transition-all cursor-pointer"
                title="Nghe phát âm chuẩn (R)"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                  />
                </svg>
              </button>
            </div>

            {/* Nội dung chữ ở trung tâm tuyệt đối của thẻ */}
            <div className="flex-1 flex flex-col items-center justify-center text-center my-2 sm:my-4 px-3">
              {showingTerm ? (
                /* ── MẶT THUẬT NGỮ (TỪ VỰNG / KANJI) ── */
                <div className="space-y-3">
                  {/* Chữ Kanji nếu có */}
                  {currentCard.kanji && (
                    <div className="text-4xl sm:text-6xl font-black font-jp text-[#1E2E4A] tracking-wide">
                      {currentCard.kanji}
                    </div>
                  )}

                  {/* Từ chính (Hiragana hoặc English) */}
                  <div
                    className={`${termFontSize} font-bold text-[#1E2E4A] leading-tight`}
                  >
                    {currentCard.word}
                  </div>

                  {/* Phiên âm Romaji / IPA */}
                  {(currentCard.romaji || currentCard.phonetic) && (
                    <div className="text-sm sm:text-base font-mono font-medium text-[#5A6B6C]">
                      /{currentCard.romaji || currentCard.phonetic}/
                    </div>
                  )}

                  {/* Loại từ nếu có */}
                  {currentCard.partOfSpeech && (
                    <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-md bg-gray-100 text-[#5A6B6C]">
                      {currentCard.partOfSpeech}
                    </span>
                  )}
                </div>
              ) : (
                /* ── MẶT ĐỊNH NGHĨA (TIẾNG VIỆT & VÍ DỤ) ── */
                <div className="space-y-4 max-w-lg">
                  {/* Nghĩa tiếng Việt */}
                  <div
                    className={`${defFontSize} font-bold text-[#0D6153] leading-snug`}
                  >
                    {currentCard.translation}
                  </div>

                  {/* Giải thích / Định nghĩa thêm */}
                  {currentCard.definition && (
                    <p className="text-xs sm:text-sm text-[#5A6B6C] leading-relaxed">
                      {currentCard.definition}
                    </p>
                  )}

                  {/* Ví dụ thực tế */}
                  {currentCard.example && (
                    <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200/60 text-xs sm:text-sm text-[#1E2E4A] text-left leading-relaxed">
                      <span className="font-bold text-[#0D6153] block mb-0.5">
                        Ví dụ:
                      </span>
                      {currentCard.example}
                      {currentCard.exampleMeaning && (
                        <div className="mt-1 text-xs text-emerald-600 font-medium italic">
                          Dịch nghĩa: {currentCard.exampleMeaning}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Hint nhỏ ở sát mép dưới thẻ */}
            <div className="flex items-center justify-between text-[11px] text-[#5A6B6C] pt-2 border-t border-gray-100/80">
              <span className="hidden sm:inline">
                Nhấp chuột hoặc bấm <kbd className="px-1.5 py-0.5 rounded bg-gray-100 border text-gray-700 font-mono">Space</kbd> để lật
              </span>
              <span className="sm:hidden">Chạm vào thẻ để lật</span>

              <span className="text-[#5A6B6C] font-mono">
                {safeIndex + 1} / {activeList.length}
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* ════════════════════════════════════════════════════════════
          KHU VỰC 3: BOTTOM CONTROL BAR (GỌN GÀNG, DỊCH LÊN TRÊN)
          ════════════════════════════════════════════════════════════ */}
      <footer
        className="w-full pt-1 sm:pt-2 pb-1.5 transition-all shrink-0 bg-transparent z-20"
      >
        <div className="flex items-center justify-between max-w-2xl mx-auto gap-4">
          {/* Cụm trái: Nút Play (Tự động phát slideshow) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoPlay(!autoPlay)}
              className={`p-2.5 sm:px-3.5 sm:py-2 rounded-2xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                autoPlay
                  ? "bg-[#0D6153] text-white border-[#0D6153] shadow-sm"
                  : "bg-white text-[#5A6B6C] hover:text-[#1E2E4A] border-gray-200 shadow-xs"
              }`}
              title="Tự động lật thẻ (Slideshow)"
            >
              <span>{autoPlay ? "⏸️" : "▶️"}</span>
              <span className="hidden sm:inline">
                {autoPlay ? "Dừng" : "Phát tự động"}
              </span>
            </button>
          </div>

          {/* Cụm giữa: [< Prev] — [ 1 / 50 ] — [> Next] (Quan trọng nhất) */}
          <div className="flex items-center gap-3">
            {/* Nút Mũi tên Trái (Prev) */}
            <button
              type="button"
              onClick={handlePrev}
              className="w-11 h-11 rounded-2xl bg-white border border-gray-200 shadow-xs text-[#5A6B6C] hover:text-[#1E2E4A] hover:bg-gray-50 flex items-center justify-center text-lg font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer"
              title="Thẻ trước (Mũi tên trái)"
            >
              ‹
            </button>

            {/* Tiến độ thẻ trung tâm */}
            <div className="text-xs font-bold font-mono text-[#1E2E4A] px-3 py-2 bg-white rounded-2xl border border-gray-200 shadow-xs min-w-[70px] text-center">
              {safeIndex + 1} / {activeList.length}
            </div>

            {/* Nút Mũi tên Phải (Next) - To hơn & Đậm màu hơn như đặc tả */}
            <button
              type="button"
              onClick={handleNext}
              className="w-12 h-12 rounded-2xl bg-[#0D6153] text-white shadow-md shadow-[#0D6153]/25 hover:bg-[#0A4D42] flex items-center justify-center text-xl font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer"
              title="Thẻ kế tiếp (Mũi tên phải)"
            >
              ›
            </button>
          </div>

          {/* Cụm phải: Shuffle & Fullscreen */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Shuffle */}
            <button
              type="button"
              onClick={handleShuffleToggle}
              className={`p-2.5 rounded-2xl border text-sm transition-all cursor-pointer ${
                isShuffled
                  ? "bg-[#0D6153] text-white border-[#0D6153] shadow-xs"
                  : "bg-white text-[#5A6B6C] hover:text-[#1E2E4A] border-gray-200 shadow-xs"
              }`}
              title="Xáo trộn ngẫu nhiên thứ tự thẻ"
            >
              🔀
            </button>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2.5 rounded-2xl bg-white border border-gray-200 text-[#5A6B6C] hover:text-[#1E2E4A] shadow-xs text-sm transition-all cursor-pointer hidden sm:block"
              title="Toàn màn hình (F)"
            >
              {isFullscreen ? "🗗" : "⛶"}
            </button>
          </div>
        </div>
      </footer>

      {/* Modal Phím tắt trợ giúp */}
      {showShortcutsHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-sm border border-gray-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-[#1E2E4A]">
                ⌨️ Phím tắt bàn phím
              </h3>
              <button
                type="button"
                onClick={() => setShowShortcutsHelp(false)}
                className="text-gray-400 hover:text-gray-600 text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#5A6B6C]">Lật mặt thẻ</span>
                <kbd className="px-2 py-1 rounded bg-gray-100 font-mono font-bold">
                  Space / Enter
                </kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5A6B6C]">Thẻ tiếp theo</span>
                <kbd className="px-2 py-1 rounded bg-gray-100 font-mono font-bold">
                  → / D
                </kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5A6B6C]">Thẻ trước đó</span>
                <kbd className="px-2 py-1 rounded bg-gray-100 font-mono font-bold">
                  ← / A
                </kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5A6B6C]">Nghe phát âm</span>
                <kbd className="px-2 py-1 rounded bg-gray-100 font-mono font-bold">
                  R
                </kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5A6B6C]">Gắn sao thẻ khó</span>
                <kbd className="px-2 py-1 rounded bg-gray-100 font-mono font-bold">
                  S
                </kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5A6B6C]">Toàn màn hình</span>
                <kbd className="px-2 py-1 rounded bg-gray-100 font-mono font-bold">
                  F
                </kbd>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
