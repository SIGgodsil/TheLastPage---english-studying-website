"use client";

import { setImageMode, type ImageMode } from "@/lib/settings";
import { useImageMode } from "./useImageMode";

const OPTIONS: { mode: ImageMode; label: string }[] = [
  { mode: "auto", label: "Tự tải ảnh" },
  { mode: "tap", label: "Chạm để tải ảnh" },
];

/** "Tiết kiệm dữ liệu": load story pictures by themselves, or only when tapped. */
export default function ImageModeSwitch() {
  const mode = useImageMode();
  return (
    <div role="radiogroup" aria-label="Tiết kiệm dữ liệu" className="flex items-center gap-2">
      <span className="italic">Ảnh trong truyện:</span>
      <span className="flex rounded-full border border-line bg-card p-0.5">
        {OPTIONS.map((option) => (
          <button
            key={option.mode}
            type="button"
            role="radio"
            aria-checked={mode === option.mode}
            onClick={() => setImageMode(option.mode)}
            className={`rounded-full px-3 py-1 transition-colors ${
              mode === option.mode ? "bg-ink text-paper" : "text-muted hover:text-ink"
            }`}
          >
            {option.label}
          </button>
        ))}
      </span>
    </div>
  );
}
