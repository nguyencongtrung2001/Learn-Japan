import Link from "next/link";
import { DeleteFolderButton } from "./delete-folder-button";
import type { FolderWithCount } from "@/actions/folder-actions";

const ICON_BG_CLASSES = [
  "bg-[#FFF5D6]",
  "bg-[#FCEAE2]",
  "bg-[#E6F3FB]",
  "bg-[#E4F1ED]",
];

const TOPIC_EMOJIS_JP = ["🌸", "🗣️", "⏰", "👨‍👩‍👧", "👕", "🍱", "🏠", "🚃", "🌿", "📚", "✨", "🎯"];
const TOPIC_EMOJIS_EN = ["🎓", "🌍", "💻", "🩺", "💼", "✈️", "📚", "🎯", "🎧", "📝", "🌱", "⭐"];

/** Thẻ chủ đề dạng dòng ngang mềm mại theo phong cách Soft UI / Pastel Flat */
export function FolderCard({
  folder,
  index = 0,
}: {
  folder: FolderWithCount;
  index?: number;
}) {
  const href = `/folders/${folder.id}`;
  const isJapanese = folder.language !== "english";
  const iconBg = ICON_BG_CLASSES[index % ICON_BG_CLASSES.length];
  const emojiPool = isJapanese ? TOPIC_EMOJIS_JP : TOPIC_EMOJIS_EN;
  const emoji = emojiPool[Math.abs(folder.id + index) % emojiPool.length];

  return (
    <div className="group flex items-center gap-3.5 sm:gap-4 rounded-[22px] border border-[#EAE4D7] bg-white p-3.5 sm:p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D6153]/30">
      <Link href={href} className="flex flex-1 min-w-0 items-center gap-3.5 sm:gap-4">
        {/* Pastel rounded square icon */}
        <div
          className={`flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-[18px] text-2xl sm:text-3xl transition-transform duration-200 group-hover:scale-105 ${iconBg}`}
        >
          {emoji}
        </div>

        {/* Title & meta */}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base sm:text-lg font-extrabold text-[#0D6153] leading-snug">
            {folder.name}
          </h3>
          <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#5A6B6C]">
            {folder.maxCards
              ? `${folder.cardCount ?? 0}/${folder.maxCards} thẻ`
              : `${folder.cardCount ?? 0} thẻ`}
            {folder.learnedCount ? ` • ${folder.learnedCount} đã thuộc` : ""}
          </p>
        </div>
      </Link>

      {/* Right actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="opacity-75 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <DeleteFolderButton folderId={folder.id} />
        </div>
        <Link
          href={href}
          aria-label={`Mở ${folder.name}`}
          className="flex h-9 w-9 items-center justify-center rounded-full text-2xl font-bold text-[#1E2E4A]/50 transition-all group-hover:text-[#0D6153] group-hover:translate-x-0.5"
        >
          ›
        </Link>
      </div>
    </div>
  );
}
