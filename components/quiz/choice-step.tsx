"use client";

import { useState, useCallback } from "react";
import { QuestionPanel } from "./question-panel";
import { CorrectAnswer } from "./correct-answer";
import { QuizTimerBar } from "./quiz-timer-bar";
import { getChoiceAnswer, type Feedback, type QuizItem } from "@/lib/quiz";

interface ChoiceStepProps {
  item: QuizItem;
  feedback: Feedback;
  selectedOption: string | null;
  onSelect: (option: string) => void;
  onPlay: (text: string) => void;
  onTimeout: () => void;
  disableTimer?: boolean;
}

/** Dùng cho 3 dạng trắc nghiệm ABCD: Anh→Việt, Việt→Anh, Nghe chọn từ. Tiếng Anh: 20s, Tiếng Nhật: không giới hạn. */
export function ChoiceStep({
  item,
  feedback,
  selectedOption,
  onSelect,
  onPlay,
  onTimeout,
  disableTimer = false,
}: ChoiceStepProps) {
  const { card } = item.word;
  const correctAnswer = getChoiceAnswer(item);
  const answered = feedback !== null;
  const [timedOut, setTimedOut] = useState(false);

  const handleTimeout = useCallback(() => {
    if (answered) return;
    setTimedOut(true);
    onTimeout();
  }, [answered, onTimeout]);

  return (
    <div className="w-full max-w-2xl space-y-4">
      {/* Thanh đếm ngược thời gian (Tiếng Anh: 20s, Tiếng Nhật: không giới hạn) */}
      {!disableTimer && (
        <div className="mx-auto w-full max-w-lg">
          <QuizTimerBar
            totalSeconds={20}
            isPaused={answered}
            onTimeout={handleTimeout}
            isTimedOut={timedOut}
          />
        </div>
      )}

      <QuestionPanel feedback={feedback} className="max-w-lg p-7 sm:p-10 shadow-none">
        {!disableTimer && timedOut && (
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-rose/40 bg-rose/10 px-3 py-1 text-xs font-bold text-rose animate-bounce">
            <span>⏰ Hết thời gian trả lời (20s)!</span>
          </div>
        )}

        {item.levelType === "audio-select" ? (
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => onPlay(card.word)}
              className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-full bg-[#E6F3FB] text-4xl text-[#0D6153] transition-all hover:scale-105 hover:bg-[#0D6153] hover:text-white active:scale-95"
              aria-label="Nghe phát âm"
            >
              🔊
            </button>
            <p className="mt-4 text-sm font-medium text-[#5A6B6C] sm:text-base">Nghe và chọn đáp án đúng</p>
          </div>
        ) : (
          <div className="text-3xl font-extrabold tracking-tight text-[#1E2E4A] sm:text-4xl">
            {item.levelType === "abcd-en-vn" ? card.word : card.translation}
          </div>
        )}

        {feedback === "incorrect" && <CorrectAnswer>{correctAnswer}</CorrectAnswer>}
      </QuestionPanel>

      <div className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
        {item.options?.map((opt) => (
          <OptionButton
            key={opt}
            label={opt}
            disabled={answered}
            state={optionState(opt, selectedOption, correctAnswer, feedback)}
            onClick={() => onSelect(opt)}
          />
        ))}
      </div>
    </div>
  );
}

type OptionState = "idle" | "selected-correct" | "selected-wrong" | "reveal-correct" | "faded";

function optionState(opt: string, selected: string | null, correct: string, feedback: Feedback): OptionState {
  if (selected === opt) return feedback === "correct" ? "selected-correct" : "selected-wrong";
  if (feedback) return opt === correct ? "reveal-correct" : "faded";
  return "idle";
}

const OPTION_STYLES: Record<OptionState, string> = {
  idle: "bg-surface border-2 border-border/50 text-foreground hover:bg-surface-hover hover:border-indigo/30 hover:shadow-md hover:-translate-y-1",
  "selected-correct": "bg-emerald/20 border-2 border-emerald/50 text-emerald shadow-emerald/20 scale-[1.02]",
  "selected-wrong": "bg-rose/20 border-2 border-rose/50 text-rose shadow-rose/20 scale-[0.98]",
  "reveal-correct": "bg-emerald/20 border-2 border-emerald/50 text-emerald shadow-emerald/20 scale-[1.02] animate-pulse",
  faded: "bg-surface border-2 border-border/50 text-foreground opacity-50 grayscale",
};

function OptionButton({
  label,
  state,
  disabled,
  onClick,
}: {
  label: string;
  state: OptionState;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`cursor-pointer rounded-2xl p-5 text-center text-lg font-semibold shadow-sm transition-all sm:text-xl ${OPTION_STYLES[state]}`}
    >
      {label}
    </button>
  );
}
