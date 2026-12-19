import { QuestionPanel } from "./question-panel";
import type { Card } from "@/db/schema";

interface FlashcardStepProps {
  card: Card;
  onPlay: (text: string) => void;
  onNext: () => void;
}

/** Tách câu ví dụ và bản dịch nghĩa của ví dụ */
function parseExampleAndMeaning(example?: string | null, exampleMeaning?: string | null) {
  const sentence = (example ?? "").trim();
  const directMeaning = (exampleMeaning ?? "").trim();
  if (directMeaning) {
    return { sentence, meaning: directMeaning };
  }
  if (!sentence) {
    return { sentence: "", meaning: "" };
  }
  const bracketMatch = sentence.match(/^([\s\S]*?)\s*[(（]([\s\S]+?)[)）]\s*$/);
  if (bracketMatch) {
    return { sentence: bracketMatch[1].trim(), meaning: bracketMatch[2].trim() };
  }
  const lines = sentence.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length >= 2) {
    return { sentence: lines[0], meaning: lines.slice(1).join(" ") };
  }
  return { sentence, meaning: "" };
}

export function FlashcardStep({ card, onPlay, onNext }: FlashcardStepProps) {
  const romaji = card.romaji || card.phonetic;
  const { sentence: exampleSentence, meaning: exampleMeaning } = parseExampleAndMeaning(
    card.example,
    card.exampleMeaning
  );

  const hasExtraInfo = Boolean(exampleSentence || exampleMeaning || card.definition);

  return (
    <QuestionPanel
      feedback={null}
      className="animate-fade-in max-w-3xl border border-[#EAE4D7] bg-white p-5 sm:p-6 shadow-none"
    >
      {/* Top word section (no horizontal line bar above!) */}
      <div className="mb-3 flex flex-col items-center">
        {/* 1. Kana (kèm Kanji nếu khác và nút loa phát âm thanh) */}
        <div className="mb-2 flex items-center justify-center gap-2.5 flex-wrap">
          <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1E2E4A]">
            {card.word}
          </span>
          {card.kanji && card.kanji !== card.word && (
            <span
              className="rounded-full bg-[#E4F1ED] px-3 py-1 text-base sm:text-lg font-bold text-[#0D6153] font-jp"
              title="Chữ Hán (Kanji)"
            >
              {card.kanji}
            </span>
          )}
          <button
            type="button"
            onClick={() => onPlay(card.word)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E6F3FB] text-[#0D6153] hover:bg-[#0D6153] hover:text-white transition-all cursor-pointer"
            title="Nghe phát âm chuẩn"
            aria-label="Nghe phát âm"
          >
            🔊
          </button>
        </div>

        {/* 2 & 3. Loại từ & Romaji */}
        <div className="flex items-center justify-center gap-2 flex-wrap mb-2">
          {card.partOfSpeech && (
            <span className="rounded-full bg-[#E4F1ED] px-3 py-0.5 text-[11px] sm:text-xs font-bold text-[#0D6153] uppercase tracking-wider">
              {card.partOfSpeech}
            </span>
          )}
          {romaji && (
            <span className="inline-block rounded-full bg-[#FDF9F0] border border-[#EAE4D7] px-3 py-0.5 text-[11px] sm:text-xs font-mono font-semibold text-[#5A6B6C]">
              /{romaji}/
            </span>
          )}
        </div>

        {/* 4. Nghĩa tiếng Việt */}
        <div className="text-2xl sm:text-3xl font-extrabold text-[#1E2E4A] text-center">
          {card.translation}
        </div>
      </div>

      {/* Middle compact content: 2 columns when both image and text details exist */}
      {(card.imageUrl || hasExtraInfo) && (
        <div
          className={`my-3 grid gap-3 items-center ${
            card.imageUrl && hasExtraInfo ? "grid-cols-1 md:grid-cols-12" : "grid-cols-1"
          }`}
        >
          {/* 5. Hình ảnh */}
          {card.imageUrl && (
            <div
              className={`flex flex-col items-center ${
                hasExtraInfo ? "md:col-span-5" : ""
              }`}
            >
              <div className="overflow-hidden rounded-[20px] border border-[#EAE4D7] bg-[#FDF9F0] p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.imageUrl}
                  alt={card.word}
                  loading="lazy"
                  decoding="async"
                  className="max-h-36 sm:max-h-44 w-auto object-contain rounded-2xl"
                />
              </div>
              <span className="mt-1 text-[10px] font-bold text-[#7F8E8F] uppercase tracking-wider">
                🖼️ Hình ảnh minh họa
              </span>
            </div>
          )}

          {/* Text details: Ví dụ, Dịch nghĩa, Ngữ cảnh */}
          {hasExtraInfo && (
            <div className={`space-y-2 text-left ${card.imageUrl ? "md:col-span-7" : ""}`}>
              {/* 6. Ví dụ & 7. Dịch nghĩa */}
              {(exampleSentence || exampleMeaning) && (
                <div className="rounded-[18px] bg-[#E6F3FB] px-3.5 py-2.5 leading-snug">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#0D6153] mb-0.5 flex items-center gap-1">
                    <span>💬</span> Ví dụ
                  </div>
                  {exampleSentence && (
                    <p className="text-sm sm:text-base font-bold text-[#1E2E4A]">
                      &quot;{exampleSentence}&quot;
                    </p>
                  )}
                  {exampleMeaning && (
                    <p className="mt-0.5 text-xs sm:text-sm text-[#5A6B6C] italic">
                      {exampleMeaning}
                    </p>
                  )}
                </div>
              )}

              {/* 8. Ngữ cảnh & Sắc thái */}
              {card.definition && (
                <div className="rounded-[18px] bg-[#FFF5D6] px-3.5 py-2.5 text-xs sm:text-sm leading-snug">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#9A6A18] mb-0.5 flex items-center gap-1">
                    <span>💡</span> Ngữ cảnh &amp; Sắc thái
                  </div>
                  <p className="text-[#1E2E4A] font-medium">{card.definition}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 9. Loa phát âm thanh & Nút xác nhận tiếp tục */}
      <div className="mt-4 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onPlay(card.word)}
          className="group flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#E4F1ED] h-12 w-12 text-xl transition-all hover:bg-[#0D6153] hover:text-white"
          aria-label="Nghe phát âm"
          title="Nghe phát âm"
        >
          <span className="transition-transform group-hover:scale-110">🔊</span>
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex-1 cursor-pointer rounded-full bg-[#0D6153] py-3 text-sm sm:text-base font-bold text-white transition-all duration-200 hover:bg-[#0A4D42] active:scale-[0.98]"
        >
          ✅ Đã nhớ — Tiếp tục
        </button>
      </div>
    </QuestionPanel>
  );
}
