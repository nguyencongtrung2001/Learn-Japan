import Link from "next/link";
import { connection } from "next/server";
import { InteractiveHeroCard } from "@/components/home/interactive-hero-card";
import {
  MochiMascotSvg,
  StudyTreeIcon,
  ReviewCardsIcon,
  AlphabetIcon,
  NotesBoardIcon,
} from "@/components/home/pastel-illustrations";
import { getGlobalMasteryStats } from "@/actions/card-actions";
import { getFolders } from "@/actions/folder-actions";

export default async function HomePage() {
  await connection();
  const [masteryStats, foldersRes] = await Promise.all([
    getGlobalMasteryStats(),
    getFolders(),
  ]);

  const folders = foldersRes.success && foldersRes.data ? foldersRes.data : [];
  const totalStudying = folders.reduce((sum, f) => sum + (f.studyingCount ?? 0), 0);
  const featuredFolder = folders[0];
  const previewFolders = folders.slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10 space-y-8">
      {/* ═══════ TOP GREETING ═══════ */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#5A6B6C]">
            Chào bạn, cùng học nhẹ nhàng mỗi ngày nhé!
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1E2E4A]">
            Hôm nay học gì?
          </h1>
        </div>

        <Link
          href="/tracker"
          className="inline-flex w-fit items-center gap-2 rounded-full bg-[#FFF5D6] px-4 py-2 text-sm font-extrabold text-[#1E2E4A] transition-transform hover:scale-[1.02]"
        >
          <span className="text-lg leading-none">🔥</span>
          <span>Lịch & Chuỗi học</span>
        </Link>
      </section>

      {/* ═══════ HERO ROW: FEATURED PASTEL BANNER + INTERACTIVE FLIP CARD ═══════ */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Main Flashcard Gradient Card (#E7F4F1 -> #FCD9C5) */}
        <div className="hero-pastel-gradient lg:col-span-7 rounded-[24px] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-3 max-w-md">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0D6153]">
                <span>💌</span>
                <span>Flashcard</span>
              </span>

              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E2E4A] leading-tight">
                  {featuredFolder ? featuredFolder.name : "Học Từ Vựng Bền Vững"}
                </h2>
                <p className="mt-1.5 text-sm font-medium text-[#5A6B6C] leading-relaxed">
                  {featuredFolder
                    ? `${featuredFolder.cardCount ?? 0} thẻ từ vựng • Ôn tập thông minh SRS`
                    : "Tạo bộ thẻ từ vựng tiếng Nhật & tiếng Anh, ôn tập dễ dàng với lặp lại ngắt quãng."}
                </p>
              </div>
            </div>

            <div className="hidden sm:block shrink-0 animate-float">
              <MochiMascotSvg className="w-32 h-32 md:w-36 md:h-36" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={featuredFolder ? `/folders/${featuredFolder.id}` : "/folders"}
              className="btn-primary inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm sm:text-base font-bold text-white bg-[#0D6153] hover:bg-[#0A4D42] rounded-full"
              id="hero-start-btn"
            >
              <span>Tiếp tục học</span>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>

            <Link
              href="/folders"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white/85 px-6 py-3.5 text-sm sm:text-base font-bold text-[#1E2E4A] hover:bg-white transition-colors"
            >
              <span>Xem tất cả bộ thẻ</span>
            </Link>
          </div>
        </div>

        {/* Interactive Demo Flip Card */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <InteractiveHeroCard initialRetentionRate={masteryStats.retentionRate} />
        </div>
      </section>

      {/* ═══════ GAMIFICATION PASTEL FEATURE CARDS ═══════ */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Blue — Cây học tập / Mastery */}
        <Link
          href="/folders"
          className="group flex items-center gap-4 rounded-[22px] bg-[#E6F3FB] p-4 sm:p-5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <StudyTreeIcon className="w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-base sm:text-lg font-bold text-[#0D6153]">Cây học tập</p>
            <p className="text-xl sm:text-2xl font-extrabold text-[#1E2E4A] leading-tight">
              {masteryStats.masteredCards} / {masteryStats.totalCards} từ
            </p>
            <p className="text-xs sm:text-sm font-medium text-[#5A6B6C]">
              Tỉ lệ ghi nhớ {masteryStats.retentionRate}%
            </p>
          </div>
          <span className="text-xl font-bold text-[#1E2E4A]/50 transition-transform group-hover:translate-x-1">
            ›
          </span>
        </Link>

        {/* Card 2: Yellow — Ôn tập */}
        <Link
          href="/tracker"
          className="group flex items-center gap-4 rounded-[22px] bg-[#FFF5D6] p-4 sm:p-5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <ReviewCardsIcon className="w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-base sm:text-lg font-bold text-[#0D6153]">Ôn tập</p>
            <p className="text-xl sm:text-2xl font-extrabold text-[#1E2E4A] leading-tight">
              {totalStudying} thẻ
            </p>
            <p className="text-xs sm:text-sm font-medium text-[#5A6B6C]">
              {totalStudying > 0 ? "đang học & cần củng cố" : "theo dõi lịch học hàng tháng"}
            </p>
          </div>
          <span className="text-xl font-bold text-[#1E2E4A]/50 transition-transform group-hover:translate-x-1">
            ›
          </span>
        </Link>

        {/* Card 3: Peach — Bảng chữ cái */}
        <Link
          href="/alphabet"
          className="group flex items-center gap-4 rounded-[22px] bg-[#FCEAE2] p-4 sm:p-5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <AlphabetIcon className="w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-base sm:text-lg font-bold text-[#0D6153]">Bảng chữ cái</p>
            <p className="text-xl sm:text-2xl font-extrabold text-[#1E2E4A] leading-tight">
              208 ký tự
            </p>
            <p className="text-xs sm:text-sm font-medium text-[#5A6B6C]">
              Hiragana, Katakana & luyện phản xạ
            </p>
          </div>
          <span className="text-xl font-bold text-[#1E2E4A]/50 transition-transform group-hover:translate-x-1">
            ›
          </span>
        </Link>

        {/* Card 4: Mint — Ghi chú học tập */}
        <Link
          href="/note"
          className="group flex items-center gap-4 rounded-[22px] bg-[#E4F1ED] p-4 sm:p-5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <NotesBoardIcon className="w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-base sm:text-lg font-bold text-[#0D6153]">Ghi chú & Kế hoạch</p>
            <p className="text-xl sm:text-2xl font-extrabold text-[#1E2E4A] leading-tight">
              Bảng Kanban
            </p>
            <p className="text-xs sm:text-sm font-medium text-[#5A6B6C]">
              Sắp xếp mục tiêu & mẹo nhớ từ
            </p>
          </div>
          <span className="text-xl font-bold text-[#1E2E4A]/50 transition-transform group-hover:translate-x-1">
            ›
          </span>
        </Link>
      </section>

      {/* ═══════ CHỦ ĐỀ CỦA BẠN (PREVIEW) ═══════ */}
      {previewFolders.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E2E4A]">
              Chủ đề của bạn
            </h2>
            <Link
              href="/folders"
              className="rounded-full bg-[#E4F1ED] px-4 py-1.5 text-sm font-bold text-[#0D6153] hover:bg-[#0D6153] hover:text-white transition-colors"
            >
              Tất cả
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {previewFolders.map((folder, index) => {
              const iconBgClasses = [
                "bg-[#FFF5D6]",
                "bg-[#FCEAE2]",
                "bg-[#E6F3FB]",
                "bg-[#E4F1ED]",
              ];
              const iconBg = iconBgClasses[index % iconBgClasses.length];
              return (
                <Link
                  key={folder.id}
                  href={`/folders/${folder.id}`}
                  className="group flex items-center gap-4 rounded-[22px] border border-[#EAE4D7] bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D6153]/30"
                >
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl ${iconBg}`}
                  >
                    {folder.language === "english" ? "🇬🇧" : "🇯🇵"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-bold text-[#1E2E4A] group-hover:text-[#0D6153] transition-colors">
                      {folder.name}
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-[#5A6B6C]">
                      {folder.cardCount ?? 0} thẻ
                      {folder.learnedCount ? ` • ${folder.learnedCount} đã thuộc` : ""}
                    </p>
                  </div>
                  <span className="text-xl font-bold text-[#1E2E4A]/40 transition-transform group-hover:translate-x-1">
                    ›
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
