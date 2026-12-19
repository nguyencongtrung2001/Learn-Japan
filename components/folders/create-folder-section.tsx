"use client";

import { useState } from "react";
import { createFolder } from "@/actions/folder-actions";

const inputClass =
  "w-full rounded-full border border-[#EAE4D7] bg-[#FDF9F0] px-5 py-3 font-medium text-[#1E2E4A] outline-none transition-all placeholder:text-[#7F8E8F] focus:border-[#0D6153] focus:bg-white text-sm";
const textareaClass =
  "w-full rounded-[20px] border border-[#EAE4D7] bg-[#FDF9F0] px-5 py-3 font-medium text-[#1E2E4A] outline-none transition-all placeholder:text-[#7F8E8F] focus:border-[#0D6153] focus:bg-white text-sm resize-none";
const labelClass = "mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5A6B6C]";

export function CreateFolderSection({
  defaultLanguage = "japanese",
}: {
  defaultLanguage?: "japanese" | "english";
}) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [language, setLanguage] = useState<"japanese" | "english">(defaultLanguage);
  const [prevDefaultLanguage, setPrevDefaultLanguage] = useState(defaultLanguage);

  if (prevDefaultLanguage !== defaultLanguage) {
    setPrevDefaultLanguage(defaultLanguage);
    setLanguage(defaultLanguage);
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    const description = String(fd.get("description") ?? "").trim();
    const limitRaw = String(fd.get("limit") ?? "").trim();
    if (!name) return;

    setSubmitting(true);
    try {
      const res = await createFolder({
        name,
        description: description || undefined,
        maxCards: limitRaw ? parseInt(limitRaw, 10) : undefined,
        language,
      });
      if (res.success) {
        setOpen(false);
      } else {
        alert(res.error || "Lỗi khi tạo thư mục!");
      }
    } catch (error) {
      console.error(error);
      alert("Lỗi kết nối khi tạo thư mục!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="group relative inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0D6153] px-7 py-3 text-sm sm:text-base font-bold text-white transition-all duration-200 hover:bg-[#0A4D42] active:scale-95 w-full sm:w-auto justify-center"
        >
          <span>{open ? "✕ Đóng" : "＋ Tạo chủ đề mới"}</span>
        </button>
      </div>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="animate-fade-in relative mx-auto mb-8 max-w-lg space-y-5 rounded-[24px] border border-[#EAE4D7] bg-white p-6 sm:p-8"
        >
          <div className="border-b border-[#EAE4D7] pb-3">
            <h3 className="text-xl font-extrabold text-[#1E2E4A]">Thêm Thư Mục Mới</h3>
            <p className="text-xs font-medium text-[#5A6B6C] mt-0.5">Tạo không gian học tập cho chủ đề của bạn</p>
          </div>

          <div>
            <label className={labelClass}>Ngôn ngữ học tập</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLanguage("japanese")}
                className={`flex items-center justify-center gap-2 rounded-full py-2.5 px-4 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  language === "japanese"
                    ? "bg-[#FCEAE2] text-[#1E2E4A] ring-2 ring-[#E07A5F]"
                    : "bg-[#F4EFE3] text-[#5A6B6C] hover:bg-[#FCEAE2]/60"
                }`}
              >
                <span className="text-lg">🇯🇵</span> Tiếng Nhật
              </button>
              <button
                type="button"
                onClick={() => setLanguage("english")}
                className={`flex items-center justify-center gap-2 rounded-full py-2.5 px-4 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  language === "english"
                    ? "bg-[#E6F3FB] text-[#1E2E4A] ring-2 ring-[#0D6153]"
                    : "bg-[#F4EFE3] text-[#5A6B6C] hover:bg-[#E6F3FB]/60"
                }`}
              >
                <span className="text-lg">🇬🇧</span> Tiếng Anh
              </button>
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="folder-name">
              Tên thư mục <span className="text-[#E07A5F]">*</span>
            </label>
            <input
              id="folder-name"
              name="name"
              type="text"
              required
              autoComplete="off"
              placeholder={language === "japanese" ? "VD: Minna no Nihongo Bài 1 / N3 Kanji" : "VD: Oxford 3000 Words"}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="folder-desc">
              Mô tả (tùy chọn)
            </label>
            <textarea
              id="folder-desc"
              name="description"
              rows={2}
              placeholder={
                language === "japanese"
                  ? "VD: Từ vựng giao tiếp, Kanji, ngữ cảnh & câu ví dụ..."
                  : "VD: Từ vựng chủ đề gia đình, giao tiếp cơ bản..."
              }
              className={textareaClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="folder-max">
              Giới hạn số từ (tùy chọn)
            </label>
            <input id="folder-max" name="limit" type="number" min="1" placeholder="VD: 50" className={inputClass} />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-full bg-[#0D6153] py-3.5 text-sm sm:text-base font-bold text-white transition-all duration-200 hover:bg-[#0A4D42] active:scale-98 disabled:opacity-50"
          >
            {submitting ? "⏳ Đang tạo..." : "✅ Lưu Thư Mục"}
          </button>
        </form>
      )}
    </>
  );
}
