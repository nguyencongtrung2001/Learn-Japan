import { LimitProgress } from "./limit-progress";
import { MochiMascotSvg } from "@/components/home/pastel-illustrations";
import type { Folder } from "@/db/schema";

interface FolderInfoCardProps {
  folder: Folder;
  total: number;
  newCount: number;
  dueCount: number;
  editing: boolean;
}

export function FolderInfoCard({
  folder,
  total,
  newCount,
  dueCount,
  editing,
}: FolderInfoCardProps) {
  const isJapanese = folder.language === "japanese";
  return (
    <div className="relative overflow-hidden rounded-[24px] border border-[#EAE4D7] bg-white">
      {/* Cartoon pastel top strip */}
      <div
        className="relative flex items-center justify-between px-4 pt-4 pb-3"
        style={{
          background: isJapanese
            ? "linear-gradient(135deg, #FCEAE2 0%, #FFF5D6 100%)"
            : "linear-gradient(135deg, #E6F3FB 0%, #E4F1ED 100%)",
        }}
      >
        <span className="rounded-full bg-white/85 px-3 py-1 text-[11px] font-extrabold text-[#0D6153]">
          {isJapanese ? "🇯🇵 Tiếng Nhật" : "🇬🇧 Tiếng Anh"}
        </span>
        <MochiMascotSvg className="h-14 w-14 shrink-0 animate-float" />
      </div>

      <div className="relative z-10 p-5 pt-4">
        <div className="mb-2.5 flex items-center gap-2.5">
          <h1 className="min-w-0 break-words text-xl font-extrabold tracking-tight text-[#1E2E4A]">
            {folder.name}
          </h1>
        </div>

        {folder.description && !editing && (
          <p className="mb-3.5 text-xs sm:text-sm leading-relaxed text-[#5A6B6C]">
            {folder.description}
          </p>
        )}

        {folder.maxCards && !editing && <LimitProgress current={total} max={folder.maxCards} />}

        <div className="flex flex-wrap items-center gap-1.5">
          {folder.maxCards ? (
            <span className="rounded-full bg-[#FFF5D6] px-3 py-1 text-xs font-bold text-[#1E2E4A]">
              📊 {total}/{folder.maxCards}
            </span>
          ) : (
            <span className="rounded-full bg-[#F4EFE3] px-3 py-1 text-xs font-bold text-[#5A6B6C]">
              📚 {total} thẻ
            </span>
          )}
          <span className="rounded-full bg-[#E4F1ED] px-3 py-1 text-xs font-bold text-[#0D6153]">
            🌱 {newCount} chưa học
          </span>
          <span className="rounded-full bg-[#FFF5D6] px-3 py-1 text-xs font-bold text-[#9A6A18]">
            💧 {dueCount} cần ôn
          </span>
          {folder.googleSheetUrl && (
            <a
              href={folder.googleSheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#E6F3FB] px-3 py-1 text-xs font-bold text-[#0D6153] hover:bg-[#0D6153] hover:text-white transition-colors flex items-center gap-1"
              title={
                folder.lastSyncedAt
                  ? `Mở file Google Sheet (Đồng bộ lần cuối: ${new Date(folder.lastSyncedAt).toLocaleString("vi-VN")})`
                  : "Mở file Google Sheet liên kết"
              }
            >
              <span>📊</span> Google Sheet ↗
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
