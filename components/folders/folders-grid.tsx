"use client";

import { useMemo, useState } from "react";
import { FolderCard } from "./folder-card";
import type { FolderWithCount } from "@/actions/folder-actions";
import { getFolderStatus, type FolderStatus } from "@/lib/folder-status";

type FilterTab = "all" | FolderStatus;

interface FoldersGridProps {
  folders: FolderWithCount[];
  language?: "japanese" | "english";
}

export function FoldersGrid({ folders, language }: FoldersGridProps) {
  const [filter, setFilter] = useState<FilterTab>("all");

  const counts = useMemo(() => {
    let completed = 0;
    let learning = 0;
    let notStarted = 0;

    for (const f of folders) {
      const st = getFolderStatus(f.cardCount ?? 0, f.learnedCount ?? 0, f.studyingCount ?? 0).status;
      if (st === "completed") completed++;
      else if (st === "learning") learning++;
      else if (st === "not_started") notStarted++;
    }

    return { all: folders.length, completed, learning, not_started: notStarted };
  }, [folders]);

  const filteredFolders = useMemo(() => {
    if (filter === "all") return folders;
    return folders.filter((f) => {
      const st = getFolderStatus(f.cardCount ?? 0, f.learnedCount ?? 0, f.studyingCount ?? 0).status;
      return st === filter;
    });
  }, [folders, filter]);

  if (folders.length === 0) {
    const isJapanese = language === "japanese";
    return (
      <div className="mx-auto max-w-md rounded-[24px] bg-[#E4F1ED] py-16 px-6 text-center">
        <div className="mb-3 text-4xl">{isJapanese ? "🇯🇵" : "🇬🇧"}</div>
        <p className="font-extrabold text-[#1E2E4A]">
          {isJapanese
            ? "Chưa có bộ thẻ Tiếng Nhật nào"
            : language === "english"
            ? "Chưa có bộ thẻ Tiếng Anh nào"
            : "Chưa có thư mục nào"}
        </p>
        <p className="mt-1.5 text-xs sm:text-sm text-[#5A6B6C] leading-relaxed">
          {isJapanese
            ? "Bấm nút \"Tạo Thư Mục Mới\" để bắt đầu học Kanji, Furigana & Từ vựng!"
            : language === "english"
            ? "Bấm nút \"Tạo Thư Mục Mới\" để bắt đầu học Từ vựng, IPA & Ví dụ tiếng Anh!"
            : "Bấm nút \"Tạo Thư Mục Mới\" để bắt đầu!"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Bộ lọc trạng thái thư mục */}
      <div className="flex flex-wrap items-center gap-2 pb-1">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-all ${
            filter === "all"
              ? "bg-[#1E2E4A] text-white"
              : "bg-white border border-[#EAE4D7] hover:bg-[#E4F1ED] text-[#5A6B6C] hover:text-[#0D6153]"
          }`}
        >
          Tất cả ({counts.all})
        </button>

        <button
          type="button"
          onClick={() => setFilter("learning")}
          className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
            filter === "learning"
              ? "bg-[#0D6153] text-white"
              : "bg-[#E6F3FB] text-[#0D6153] hover:bg-[#d5eaf7]"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${filter === "learning" ? "bg-white" : "bg-[#0D6153]"}`} />
          <span>Đang học ({counts.learning})</span>
        </button>

        <button
          type="button"
          onClick={() => setFilter("completed")}
          className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
            filter === "completed"
              ? "bg-[#0D6153] text-white"
              : "bg-[#E4F1ED] text-[#0D6153] hover:bg-[#d2e8e1]"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${filter === "completed" ? "bg-white" : "bg-[#0D6153]"}`} />
          <span>Đã hoàn thành ({counts.completed})</span>
        </button>

        <button
          type="button"
          onClick={() => setFilter("not_started")}
          className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
            filter === "not_started"
              ? "bg-[#1E2E4A] text-white"
              : "bg-[#FFF5D6] text-[#1E2E4A] hover:bg-[#fcecb8]"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${filter === "not_started" ? "bg-[#FFF5D6]" : "bg-[#F2A93B]"}`} />
          <span>Chưa học ({counts.not_started})</span>
        </button>
      </div>

      {filteredFolders.length === 0 ? (
        <div className="rounded-[24px] border-2 border-dashed border-[#EAE4D7] bg-white py-12 text-center">
          <p className="text-sm font-semibold text-[#5A6B6C]">
            Không có thư mục nào ở trạng thái này.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFolders.map((folder) => (
            <FolderCard key={folder.id} folder={folder} />
          ))}
        </div>
      )}
    </div>
  );
}
