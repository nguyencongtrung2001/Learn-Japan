"use client";

import { useState, useTransition } from "react";
import { updateFolder } from "@/actions/folder-actions";
import type { Folder } from "@/db/schema";

const inputClass =
  "w-full rounded-full border border-[#EAE4D7] bg-[#FDF9F0] px-5 py-3 text-sm font-medium text-[#1E2E4A] outline-none transition-all placeholder:text-[#7F8E8F] focus:border-[#0D6153] focus:bg-white";
const textareaClass =
  "w-full rounded-[20px] border border-[#EAE4D7] bg-[#FDF9F0] px-5 py-3 text-sm font-medium text-[#1E2E4A] outline-none transition-all placeholder:text-[#7F8E8F] focus:border-[#0D6153] focus:bg-white resize-none";
const labelClass = "mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5A6B6C]";

export function EditFolderButton({ folder }: { folder: Folder }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(folder.name);
  const [description, setDescription] = useState(folder.description ?? "");
  const [limit, setLimit] = useState(folder.maxCards ? String(folder.maxCards) : "");
  const [language, setLanguage] = useState<string>(folder.language || "japanese");
  const [pending, startTransition] = useTransition();

  const handleOpen = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setName(folder.name);
    setDescription(folder.description ?? "");
    setLimit(folder.maxCards ? String(folder.maxCards) : "");
    setLanguage(folder.language || "japanese");
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("Tên thư mục không được để trống!");
      return;
    }

    startTransition(async () => {
      try {
        const parsed = limit ? parseInt(limit, 10) : undefined;
        await updateFolder(folder.id, {
          name: name.trim(),
          description: description.trim() || undefined,
          maxCards: parsed && parsed > 0 ? parsed : undefined,
          language,
        });
        setOpen(false);
      } catch (error) {
        console.error("Lỗi cập nhật thư mục:", error);
        alert("Không thể cập nhật thư mục. Vui lòng thử lại.");
      }
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="cursor-pointer rounded-full bg-[#E4F1ED] px-3.5 py-2 text-sm text-[#0D6153] transition-all duration-200 hover:bg-[#0D6153] hover:text-white"
        title="Chỉnh sửa thư mục"
        aria-label="Chỉnh sửa thư mục"
      >
        ✏️
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2E4A]/35 backdrop-blur-xs animate-fade-in"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
          }}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-[24px] border border-[#EAE4D7] bg-white p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-[#1E2E4A] text-xl font-extrabold flex items-center gap-2">
                <span>📁</span> Chỉnh Sửa Thư Mục
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E4F1ED] text-[#0D6153] hover:bg-[#0D6153] hover:text-white transition-colors font-bold cursor-pointer"
                title="Đóng"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className={labelClass}>Ngôn ngữ học tập</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setLanguage("japanese")}
                    className={`flex items-center justify-center gap-2 rounded-full py-2.5 px-3 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      language === "japanese"
                        ? "bg-[#FCEAE2] text-[#1E2E4A] ring-2 ring-[#E07A5F]"
                        : "bg-[#F4EFE3] text-[#5A6B6C] hover:bg-[#FCEAE2]/60"
                    }`}
                  >
                    <span>🇯🇵</span> Tiếng Nhật
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage("english")}
                    className={`flex items-center justify-center gap-2 rounded-full py-2.5 px-3 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      language === "english"
                        ? "bg-[#E6F3FB] text-[#1E2E4A] ring-2 ring-[#0D6153]"
                        : "bg-[#F4EFE3] text-[#5A6B6C] hover:bg-[#E6F3FB]/60"
                    }`}
                  >
                    <span>🇬🇧</span> Tiếng Anh
                  </button>
                </div>
              </div>

              <div>
                <label className={labelClass} htmlFor={`edit-folder-name-${folder.id}`}>
                  Tên thư mục <span className="text-[#E07A5F]">*</span>
                </label>
                <input
                  id={`edit-folder-name-${folder.id}`}
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nhập tên thư mục..."
                  className={`${inputClass} text-base font-bold`}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor={`edit-folder-desc-${folder.id}`}>
                  Mô tả (tùy chọn)
                </label>
                <textarea
                  id={`edit-folder-desc-${folder.id}`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả nội dung thư mục..."
                  rows={3}
                  className={textareaClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor={`edit-folder-limit-${folder.id}`}>
                  Giới hạn số từ
                </label>
                <input
                  id={`edit-folder-limit-${folder.id}`}
                  type="number"
                  min="1"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  placeholder="VD: 50 (để trống nếu không giới hạn)"
                  className={inputClass}
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="submit"
                  disabled={pending}
                  className="flex-1 cursor-pointer rounded-full bg-[#0D6153] py-3 text-sm font-bold text-white transition-all duration-200 hover:bg-[#0A4D42] active:scale-[0.98] disabled:opacity-50"
                >
                  {pending ? "⏳ Đang lưu..." : "💾 Lưu Thay Đổi"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="cursor-pointer rounded-full bg-[#F4EFE3] px-5 py-3 text-sm font-bold text-[#5A6B6C] transition-all duration-200 hover:bg-[#FCEAE2] hover:text-[#B84A32]"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
