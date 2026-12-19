"use client";

import { useState, useRef, useEffect } from "react";
import { useColorTheme } from "./color-theme-provider";
import {
  COLOR_PRESETS,
  GRADIENT_PRESETS,
  type ColorMode,
} from "@/lib/color-utils";

export function ColorThemePicker() {
  const { config, computed, updateConfig, resetConfig } = useColorTheme();
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isOpen]);

  const setMode = (mode: ColorMode) => {
    if (mode === "solid") {
      updateConfig({ ...config, mode, colors: [config.colors[0] || "#0D6153"] });
    } else if (config.colors.length < 2) {
      updateConfig({
        ...config,
        mode,
        colors: [config.colors[0] || "#0D6153", "#2A8F9D"],
        weights: [55, 45],
      });
    } else {
      updateConfig({ ...config, mode });
    }
  };

  const setColorAt = (index: number, hex: string) => {
    const nextColors = [...config.colors];
    nextColors[index] = hex.toUpperCase();
    updateConfig({ ...config, colors: nextColors });
  };

  const setWeightAt = (index: number, value: number) => {
    const nextWeights = [...config.weights];
    nextWeights[index] = value;
    updateConfig({ ...config, weights: nextWeights });
  };

  const addThirdColor = () => {
    if (config.colors.length >= 3) return;
    updateConfig({
      ...config,
      colors: [...config.colors, "#F2A93B"],
      weights: [...config.weights.slice(0, config.colors.length), 35],
    });
  };

  const removeColorAt = (index: number) => {
    if (config.colors.length <= 2) return;
    const nextColors = config.colors.filter((_, i) => i !== index);
    const nextWeights = config.weights.filter((_, i) => i !== index);
    updateConfig({ ...config, colors: nextColors, weights: nextWeights });
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Palette trigger button in Header */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[#EAE4D7] bg-white hover:bg-[#FDF9F0] transition-all cursor-pointer active:scale-95"
        title="Tùy chỉnh & pha màu chủ đạo"
        aria-label="Tùy chỉnh màu chủ đạo"
        aria-expanded={isOpen}
      >
        <span
          className="h-4 w-4 rounded-full border border-black/10 shrink-0"
          style={{ background: computed.primaryBg }}
        />
        <span className="hidden lg:inline text-xs font-bold text-[#1E2E4A]">Màu sắc</span>
      </button>

      {isOpen && (
        <div className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-full sm:mt-2 z-50 w-[calc(100vw-1.5rem)] max-w-[340px] max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-[24px] border border-[#EAE4D7] bg-[#FDF9F0] p-4 sm:p-5 shadow-md animate-fade-in space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#1E2E4A] flex items-center gap-1.5">
                <span>🎨</span>
                <span>Pha màu chủ đạo</span>
              </h3>
              <p className="text-[11px] font-medium text-[#5A6B6C]">
                Chỉnh đậm nhạt hoặc pha 2–3 màu tự do
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="h-7 w-7 rounded-full bg-white text-[#5A6B6C] hover:text-[#1E2E4A] text-xs font-bold flex items-center justify-center cursor-pointer"
              aria-label="Đóng"
            >
              ✕
            </button>
          </div>

          {/* Live Preview */}
          <div
            className="rounded-[20px] p-3.5 space-y-2.5 border border-[#EAE4D7]"
            style={{ backgroundColor: computed.primarySoftHex }}
          >
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-extrabold"
                style={{ color: computed.primaryHex }}
              >
                Xem trước: {computed.primaryHex}
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold"
                style={{
                  background: computed.primaryBg,
                  color: computed.primaryTextHex,
                }}
              >
                Tab đang chọn
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="flex-1 rounded-full py-2 text-center text-xs font-bold"
                style={{
                  background: computed.primaryBg,
                  color: computed.primaryTextHex,
                }}
              >
                Tiếp tục học →
              </span>
              <span
                className="rounded-full bg-white px-3 py-2 text-xs font-bold"
                style={{ color: computed.primaryHex }}
              >
                12 thẻ
              </span>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white border border-[#EAE4D7]">
            {(
              [
                { id: "solid", label: "Đơn sắc" },
                { id: "mix-solid", label: "Trộn màu" },
                { id: "mix-gradient", label: "Chuyển sắc" },
              ] as { id: ColorMode; label: string }[]
            ).map((tab) => {
              const active = config.mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`rounded-full py-1.5 text-[11px] font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-[#1E2E4A] text-white"
                      : "text-[#5A6B6C] hover:text-[#1E2E4A]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Color Pickers */}
          {config.mode === "solid" ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-[18px] bg-white p-2.5 border border-[#EAE4D7]">
                <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                  <input
                    type="color"
                    value={config.colors[0] || "#0D6153"}
                    onChange={(e) => setColorAt(0, e.target.value)}
                    className="h-9 w-9 rounded-full border-0 cursor-pointer bg-transparent p-0"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#1E2E4A]">Chọn màu gốc</p>
                    <p className="text-[11px] font-mono text-[#5A6B6C]">
                      {config.colors[0] || "#0D6153"}
                    </p>
                  </div>
                </label>
              </div>

              <div>
                <p className="text-[11px] font-bold text-[#5A6B6C] mb-2">Màu gợi ý</p>
                <div className="grid grid-cols-8 gap-2">
                  {COLOR_PRESETS.map((preset) => {
                    const selected =
                      (config.colors[0] || "").toUpperCase() === preset.hex.toUpperCase();
                    return (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => setColorAt(0, preset.hex)}
                        title={preset.name}
                        className={`h-7 w-7 rounded-full cursor-pointer transition-transform hover:scale-110 ${
                          selected ? "ring-2 ring-[#1E2E4A] ring-offset-2 ring-offset-[#FDF9F0]" : ""
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-2">
                {config.colors.map((hex, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 rounded-[18px] bg-white p-2 border border-[#EAE4D7]"
                  >
                    <input
                      type="color"
                      value={hex}
                      onChange={(e) => setColorAt(idx, e.target.value)}
                      className="h-8 w-8 rounded-full border-0 cursor-pointer shrink-0 bg-transparent p-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#1E2E4A]">
                        <span>Màu {idx + 1}</span>
                        <span className="font-mono text-[#5A6B6C]">{hex}</span>
                      </div>
                      {config.mode === "mix-solid" && (
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={config.weights[idx] ?? 50}
                          onChange={(e) => setWeightAt(idx, Number(e.target.value))}
                          className="w-full h-1.5 accent-[#1E2E4A] cursor-pointer mt-1"
                        />
                      )}
                    </div>
                    {config.colors.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeColorAt(idx)}
                        className="h-6 w-6 rounded-full bg-[#FCEAE2] text-[#B84A32] text-[10px] font-bold hover:bg-[#E07A5F] hover:text-white cursor-pointer"
                        title="Xóa màu này"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                {config.colors.length < 3 ? (
                  <button
                    type="button"
                    onClick={addThirdColor}
                    className="rounded-full bg-white border border-[#EAE4D7] px-3 py-1.5 text-[11px] font-bold text-[#1E2E4A] hover:bg-[#E4F1ED] cursor-pointer"
                  >
                    ＋ Thêm màu thứ 3
                  </button>
                ) : (
                  <span />
                )}

                {config.mode === "mix-gradient" && (
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5A6B6C]">
                    <span>Góc:</span>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={15}
                      value={config.angle}
                      onChange={(e) => updateConfig({ ...config, angle: Number(e.target.value) })}
                      className="w-16 h-1.5 accent-[#1E2E4A] cursor-pointer"
                    />
                    <span className="w-8 text-right font-mono">{config.angle}°</span>
                  </div>
                )}
              </div>

              <div>
                <p className="text-[11px] font-bold text-[#5A6B6C] mb-1.5">Công thức pha gợi ý</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {GRADIENT_PRESETS.map((g) => (
                    <button
                      key={g.name}
                      type="button"
                      onClick={() =>
                        updateConfig({
                          ...config,
                          colors: g.colors,
                          weights: [50, 50],
                        })
                      }
                      className="flex items-center gap-2 rounded-full bg-white border border-[#EAE4D7] px-2.5 py-1.5 text-[11px] font-bold text-[#1E2E4A] hover:border-[#1E2E4A]/30 cursor-pointer"
                    >
                      <span
                        className="h-4 w-4 rounded-full shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${g.colors.join(", ")})`,
                        }}
                      />
                      <span className="truncate">{g.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Shade & Saturation Sliders */}
          <div className="space-y-3 rounded-[20px] bg-white p-3 border border-[#EAE4D7]">
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold text-[#1E2E4A] mb-1">
                <span>Độ đậm / nhạt</span>
                <span className="font-mono text-[#5A6B6C]">
                  {config.lightnessShift > 0
                    ? `+${config.lightnessShift}%`
                    : `${config.lightnessShift}%`}
                </span>
              </div>
              <input
                type="range"
                min={-30}
                max={35}
                value={config.lightnessShift}
                onChange={(e) =>
                  updateConfig({ ...config, lightnessShift: Number(e.target.value) })
                }
                className="w-full h-2 rounded-full cursor-pointer accent-[#1E2E4A]"
              />
              <div className="flex justify-between text-[10px] font-semibold text-[#7F8E8F] mt-0.5">
                <span>Đậm hơn</span>
                <span>Chuẩn</span>
                <span>Nhạt hơn</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] font-bold text-[#1E2E4A] mb-1">
                <span>Độ tươi / dịu</span>
                <span className="font-mono text-[#5A6B6C]">
                  {config.saturationShift > 0
                    ? `+${config.saturationShift}%`
                    : `${config.saturationShift}%`}
                </span>
              </div>
              <input
                type="range"
                min={-40}
                max={35}
                value={config.saturationShift}
                onChange={(e) =>
                  updateConfig({ ...config, saturationShift: Number(e.target.value) })
                }
                className="w-full h-2 rounded-full cursor-pointer accent-[#1E2E4A]"
              />
              <div className="flex justify-between text-[10px] font-semibold text-[#7F8E8F] mt-0.5">
                <span>Dịu nhẹ</span>
                <span>Chuẩn</span>
                <span>Rực rỡ</span>
              </div>
            </div>
          </div>

          {/* Footer actions */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={resetConfig}
              className="flex-1 rounded-full bg-white border border-[#EAE4D7] py-2 text-xs font-bold text-[#5A6B6C] hover:bg-[#FCEAE2] hover:text-[#B84A32] transition-colors cursor-pointer"
            >
              ↺ Đặt lại mặc định
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full px-5 py-2 text-xs font-bold transition-all cursor-pointer"
              style={{
                background: computed.primaryBg,
                color: computed.primaryTextHex,
              }}
            >
              Xong
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
