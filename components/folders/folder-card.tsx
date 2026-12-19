import Link from "next/link";
import { DeleteFolderButton } from "./delete-folder-button";
import type { FolderWithCount } from "@/actions/folder-actions";

const dateFormatter = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

/** Server Component — hiển thị thẻ thư mục theo Quizlet Minimalist style. */
export function FolderCard({ folder }: { folder: FolderWithCount }) {
  const href = `/folders/${folder.id}`;
  const isJapanese = folder.language !== "english";

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-[#EAE4D7] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D6153]/30">
      <Link href={href} className="relative z-10 mb-4 block flex-1">
        <div className="flex items-start gap-3 mb-2">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl transition-transform group-hover:scale-105 ${
              isJapanese ? "bg-[#FCEAE2]" : "bg-[#E6F3FB]"
            }`}
          >
            {isJapanese ? "🇯🇵" : "🇬🇧"}
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <h3 className="text-base sm:text-lg font-bold text-[#1E2E4A] transition-colors group-hover:text-[#0D6153] truncate">
              {folder.name}
            </h3>
            <p className="text-xs font-medium text-[#5A6B6C]">
              {dateFormatter.format(folder.createdAt)}
            </p>
          </div>
        </div>

        {folder.description && (
          <p className="mt-2 line-clamp-2 text-xs sm:text-sm leading-relaxed text-[#5A6B6C]">
            {folder.description}
          </p>
        )}

        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
              isJapanese
                ? "bg-[#FCEAE2] text-[#B84A32]"
                : "bg-[#E6F3FB] text-[#0D6153]"
            }`}
          >
            {isJapanese ? "Tiếng Nhật" : "Tiếng Anh"}
          </span>
          {folder.maxCards ? (
            <span className="rounded-full bg-[#FFF5D6] px-3 py-0.5 text-[11px] font-bold text-[#1E2E4A]">
              {folder.cardCount ?? 0}/{folder.maxCards} từ
            </span>
          ) : (
            <span className="rounded-full bg-[#E4F1ED] px-3 py-0.5 text-[11px] font-bold text-[#0D6153]">
              {folder.cardCount ?? 0} thẻ
            </span>
          )}
        </div>
      </Link>

      <div className="relative z-10 flex items-center gap-2 border-t border-[#EAE4D7] pt-3.5 mt-auto">
        <Link
          href={href}
          className="flex-1 rounded-full bg-[#0D6153] py-2.5 text-center text-xs sm:text-sm font-bold text-white transition-all duration-200 hover:bg-[#0A4D42]"
        >
          Mở Thư Mục
        </Link>
        <DeleteFolderButton folderId={folder.id} />
      </div>
    </div>
  );
}
