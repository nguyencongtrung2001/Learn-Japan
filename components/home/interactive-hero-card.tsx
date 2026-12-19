"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useAudio } from "@/hooks/use-audio";
import { calculateStudyStreak } from "@/lib/streak";

interface InteractiveHeroCardProps {
  initialRetentionRate?: number;
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("studyStreak_global");
}

function getServerSnapshot(): string | null {
  return null;
}

export function InteractiveHeroCard({ initialRetentionRate = 0 }: InteractiveHeroCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const playAudio = useAudio("en-US");

  const streakRaw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const streak = useMemo(() => {
    if (!streakRaw) return 0;
    try {
      const dates = JSON.parse(streakRaw);
      if (Array.isArray(dates)) {
        return calculateStudyStreak(dates).displayCount;
      }
    } catch {
      // ignore
    }
    return 0;
  }, [streakRaw]);

  const handleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    playAudio("Perseverance");
  };

  return (
    <div className="relative mx-auto w-full max-w-sm sm:max-w-md perspective-1000 select-none py-3">
      {/* Floating mini badge: Streak */}
      <div className="animate-float absolute top-0 -left-2 sm:-left-4 z-20 flex items-center gap-2 rounded-full bg-[#FFF5D6] border border-[#EAE4D7] px-3.5 py-1.5">
        <span className="text-base">🔥</span>
        <div className="flex items-baseline gap-1.5">
          <p className="text-xs font-extrabold text-[#1E2E4A]">{streak} ngày</p>
          <p className="text-[10px] font-bold text-[#5A6B6C]">liên tục</p>
        </div>
      </div>

      {/* Floating mini badge: Mastery */}
      <div
        className="animate-float absolute bottom-0 -right-2 sm:-right-3 z-20 flex items-center gap-2 rounded-full bg-[#E4F1ED] border border-[#EAE4D7] px-3.5 py-1.5"
        style={{ animationDelay: "1.5s" }}
      >
        <span className="text-base">🌱</span>
        <p className="text-xs font-extrabold text-[#0D6153]">
          Đã nhớ {initialRetentionRate}%
        </p>
      </div>

      {/* The 3D Flip Card */}
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="group cursor-pointer h-64 sm:h-72 w-full transition-transform duration-300 hover:scale-[1.01]"
        title="Bấm để lật thẻ"
      >
        <div
          className={`flip-card-inner h-full w-full rounded-[24px] transition-transform duration-700 [transform-style:preserve-3d] ${
            isFlipped ? "[transform:rotateY(180deg)]" : ""
          }`}
        >
          {/* ═══════ CARD FRONT ═══════ */}
          <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#EAE4D7] bg-white p-6 [backface-visibility:hidden]">
            {/* Header of front */}
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#E6F3FB] px-3.5 py-1 text-xs font-bold text-[#0D6153]">
                🇬🇧 English • C1
              </span>
              <button
                type="button"
                onClick={handleAudio}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E4F1ED] text-base hover:bg-[#0D6153] hover:text-white active:scale-95 transition-all cursor-pointer"
                title="Nghe phát âm"
                aria-label="Nghe phát âm"
              >
                🔊
              </button>
            </div>

            {/* Core word & IPA */}
            <div className="text-center my-auto py-2">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E2E4A] tracking-tight mb-2">
                Perseverance
              </h2>
              <span className="inline-block rounded-full bg-[#FCEAE2] px-3.5 py-1 text-xs sm:text-sm font-bold text-[#1E2E4A]">
                /ˌpɜː.sɪˈvɪə.rəns/
              </span>
            </div>

            {/* Bottom prompt */}
            <div className="flex items-center justify-between border-t border-[#EAE4D7] pt-3 text-xs">
              <span className="flex items-center gap-1 font-semibold text-[#5A6B6C]">
                🔄 Bấm để lật xem nghĩa
              </span>
              <span className="font-extrabold text-[#0D6153]">Cấp độ 5 ⚡</span>
            </div>
          </div>

          {/* ═══════ CARD BACK ═══════ */}
          <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#EAE4D7] bg-[#E4F1ED] p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#0D6153]">
                ✅ Nghĩa tiếng Việt
              </span>
              <span className="text-xs text-[#5A6B6C] font-semibold">Bấm để lật lại ↩</span>
            </div>

            <div className="my-auto text-left py-2 space-y-2.5">
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#1E2E4A]">
                  Sự kiên trì, bền bỉ
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[#5A6B6C] mt-0.5">
                  Quyết tâm theo đuổi mục tiêu dù gặp nhiều trở ngại
                </p>
              </div>

              <div className="rounded-[18px] bg-white/85 p-3 text-xs leading-relaxed text-[#5A6B6C]">
                <p className="italic">
                  &ldquo;Through hard work and perseverance, you can achieve any goal in life.&rdquo;
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#0D6153]/15 pt-3 text-xs">
              <span className="font-bold text-[#0D6153]">🌱 Đã thuộc vững</span>
              <span className="font-medium text-[#5A6B6C]">Ôn lại sau 24 ngày</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
