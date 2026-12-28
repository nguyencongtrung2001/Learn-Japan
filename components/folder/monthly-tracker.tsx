"use client";

import { useState } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isSameDay,
  addMonths,
  subMonths,
} from "date-fns";

const STORAGE_KEY = "studyStreak_global";

export function MonthlyTracker() {
  const [selectedDates, setSelectedDates] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set<string>();
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const arr: string[] = JSON.parse(stored);
        return new Set<string>(arr);
      }
    } catch {
      // ignore
    }
    return new Set<string>();
  });
  const [viewMonthDate, setViewMonthDate] = useState<Date>(() => new Date());

  const save = (set: Set<string>) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set)));
  };

  const today = new Date();

  // Formula: Ngày còn lại = ngày cuối tháng - ngày hiện tại
  const monthEnd = endOfMonth(today);
  const lastDayOfMonth = monthEnd.getDate();
  const currentDay = today.getDate();
  const remainingDays = Math.max(0, lastDayOfMonth - currentDay);

  const toggleDate = (date: Date) => {
    const key = format(date, "yyyy-MM-dd");
    const newSet = new Set<string>(selectedDates);
    if (newSet.has(key)) newSet.delete(key);
    else newSet.add(key);
    setSelectedDates(newSet);
    save(newSet);
  };

  // Streak calculations
  const currentMonthPrefix = format(today, "yyyy-MM");
  const monthStreakCount = Array.from(selectedDates).filter((k) =>
    k.startsWith(currentMonthPrefix)
  ).length;
  const totalStreakCount = selectedDates.size;

  // Month calendar calculation (Monday to Sunday)
  const viewMonthStart = startOfMonth(viewMonthDate);
  const viewMonthEnd = endOfMonth(viewMonthDate);
  const monthDays = eachDayOfInterval({
    start: viewMonthStart,
    end: viewMonthEnd,
  });

  const monthWeeks: (Date | null)[][] = [];
  let currentMonthWeek: (Date | null)[] = [];
  const leadingEmpty = (getDay(viewMonthStart) + 6) % 7;
  for (let i = 0; i < leadingEmpty; i++) {
    currentMonthWeek.push(null);
  }
  monthDays.forEach((d) => {
    currentMonthWeek.push(d);
    if (currentMonthWeek.length === 7) {
      monthWeeks.push(currentMonthWeek);
      currentMonthWeek = [];
    }
  });
  if (currentMonthWeek.length > 0) {
    while (currentMonthWeek.length < 7) {
      currentMonthWeek.push(null);
    }
    monthWeeks.push(currentMonthWeek);
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-center lg:items-stretch">
      {/* ─── Cột bên trái: Theo dõi học tập & Thống kê ─── */}
      <div className="w-full lg:w-[300px] xl:w-[320px] shrink-0 flex flex-col justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E2E4A] flex items-center gap-2">
            <span>📅</span>
            <span>Theo dõi học tập</span>
          </h1>
          <p className="text-xs text-[#5A6B6C] mt-0.5 font-medium">
            Ghi nhận tiến độ học và duy trì chuỗi ngày rèn luyện.
          </p>
        </div>

        {/* 2 thẻ thống kê: Ngày đã học & Ngày còn lại */}
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
          <div className="rounded-[20px] bg-[#E4F1ED] p-4 text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#0D6153]">{monthStreakCount}</p>
            <p className="text-xs sm:text-sm font-bold text-[#1E2E4A] mt-0.5">
              Ngày đã học tháng này
            </p>
            <p className="text-[11px] font-medium text-[#5A6B6C] mt-0.5">
              Tổng cộng: {totalStreakCount} ngày
            </p>
          </div>

          <div className="rounded-[20px] bg-[#FFF5D6] p-4 text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#1E2E4A]">{remainingDays}</p>
            <p className="text-xs sm:text-sm font-bold text-[#1E2E4A] mt-0.5">Ngày còn lại</p>
            <p className="text-[11px] font-medium text-[#5A6B6C] mt-0.5">
              Cuối tháng ({lastDayOfMonth}) - Hiện tại ({currentDay})
            </p>
          </div>
        </div>

        {/* Chú thích màu sắc (Legend) */}
        <div className="rounded-[20px] bg-[#E6F3FB] p-4">
          <p className="text-[11px] font-bold text-[#0D6153] mb-2 uppercase tracking-wider">
            Chú thích lịch
          </p>
          <div className="flex flex-col gap-2 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-3.5 h-3.5 rounded-full bg-[#0D6153] shrink-0" />
              <span className="font-bold text-[#1E2E4A]">Đã học (điểm danh ngày)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-3.5 h-3.5 rounded-full bg-[#FCEAE2] ring-2 ring-[#E07A5F] shrink-0" />
              <span className="font-bold text-[#1E2E4A]">Hôm nay</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-3.5 h-3.5 rounded-full bg-white border border-[#EAE4D7] shrink-0" />
              <span className="font-semibold text-[#5A6B6C]">Chưa học</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Cột bên phải: Lịch tháng ─── */}
      <div className="flex-1 w-full">
        <div className="rounded-[24px] border border-[#EAE4D7] bg-white p-4 sm:p-5 h-full flex flex-col justify-center">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base sm:text-lg font-extrabold text-[#1E2E4A] flex items-center gap-2">
              <span>🗓️</span>
              <span>Tháng {format(viewMonthDate, "MM/yyyy")}</span>
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewMonthDate((prev) => subMonths(prev, 1))}
                className="p-2 rounded-full bg-[#E4F1ED] text-[#0D6153] hover:bg-[#0D6153] hover:text-white transition-colors cursor-pointer"
                title="Tháng trước"
                aria-label="Tháng trước"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setViewMonthDate(new Date())}
                className="px-3.5 py-1.5 text-xs font-bold rounded-full bg-[#FFF5D6] text-[#1E2E4A] hover:bg-[#fcecb8] transition-colors cursor-pointer"
                title="Về tháng hiện tại"
              >
                Hôm nay
              </button>
              <button
                type="button"
                onClick={() => setViewMonthDate((prev) => addMonths(prev, 1))}
                className="p-2 rounded-full bg-[#E4F1ED] text-[#0D6153] hover:bg-[#0D6153] hover:text-white transition-colors cursor-pointer"
                title="Tháng sau"
                aria-label="Tháng sau"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-sm">
            {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => (
              <div
                key={d}
                className="font-bold text-[#5A6B6C] py-1 text-xs sm:text-sm"
              >
                {d}
              </div>
            ))}
            {monthWeeks.map((w, wi) =>
              w.map((d, di) => {
                if (!d)
                  return (
                    <div
                      key={`empty-${wi}-${di}`}
                      className="h-10 sm:h-12"
                    />
                  );
                const key = format(d, "yyyy-MM-dd");
                const isToday = isSameDay(d, today);
                const selected = selectedDates.has(key);

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleDate(d)}
                    className={`
                      h-10 sm:h-12 flex items-center justify-center rounded-2xl text-sm font-bold
                      transition-all duration-200 cursor-pointer select-none relative
                      ${
                        selected
                          ? "bg-[#0D6153] text-white"
                          : isToday
                            ? "bg-[#FCEAE2] text-[#1E2E4A] ring-2 ring-[#E07A5F]"
                            : "bg-[#FDF9F0] hover:bg-[#E4F1ED] text-[#1E2E4A]"
                      }
                    `}
                    title={`${format(d, "dd/MM/yyyy")}: ${
                      selected ? "Đã học (Bấm để hủy)" : "Chưa học (Bấm để đánh dấu)"
                    }`}
                  >
                    {d.getDate()}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
