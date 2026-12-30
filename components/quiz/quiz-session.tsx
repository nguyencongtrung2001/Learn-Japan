"use client";

import { useState, useMemo } from "react";
import { useQuizSession } from "@/hooks/use-quiz-session";
import type { Card } from "@/db/schema";
import { QuizSelectMode } from "./quiz-select-mode";
import { QuizResults } from "./quiz-results";
import { QuizTopBar } from "./quiz-top-bar";
import { FlashcardStep } from "./flashcard-step";
import { ChoiceStep } from "./choice-step";
import { TypingStep } from "./typing-step";
import { LearnedFlashcardMode } from "./learned-flashcard-mode";

interface QuizSessionProps {
  folderId: number;
  initialCards: Card[];
  serverNow: number;
  initialMode?: string;
  folderLanguage?: string;
}

/** Điều phối các màn: chọn chế độ → câu hỏi → kết quả. Logic nằm trong useQuizSession. */
export default function QuizSession({
  folderId,
  initialCards,
  serverNow,
  initialMode,
  folderLanguage = "japanese",
}: QuizSessionProps) {
  const quiz = useQuizSession(folderId, initialCards, serverNow, folderLanguage);
  const { phase, currentItem, feedback } = quiz;
  const [showLearnedFlashcard, setShowLearnedFlashcard] = useState(false);

  const learnedCards = useMemo(() => {
    const learned = initialCards.filter((c) => c.growthLevel > 0);
    return learned.length > 0 ? learned : initialCards;
  }, [initialCards]);

  if (showLearnedFlashcard) {
    return (
      <LearnedFlashcardMode
        cards={learnedCards}
        onPlay={quiz.playAudio}
        onExit={() => setShowLearnedFlashcard(false)}
      />
    );
  }

  if (phase === "select-mode") {
    return (
      <QuizSelectMode
        newCount={quiz.counts.newCount}
        dueCount={quiz.counts.dueCount}
        learnedCount={quiz.counts.learnedCount}
        onStartLearn={quiz.startLearn}
        onStartReview={quiz.startReview}
        onStartFlashcard={() => setShowLearnedFlashcard(true)}
        onBack={quiz.goToFolder}
        initialMode={initialMode}
      />
    );
  }

  if (phase === "results") {
    return (
      <QuizResults
        correct={quiz.stats.correct}
        incorrect={quiz.stats.incorrect}
        completedWords={quiz.stats.completed}
        onContinue={quiz.refresh}
        onBack={quiz.goToFolder}
      />
    );
  }

  if (!currentItem) return null;

  const { card } = currentItem.word;

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] max-h-[calc(100dvh-4rem)] max-w-4xl flex-col overflow-hidden px-4 py-2.5 sm:py-3.5 transition-all duration-300">
      <div className="shrink-0">
        <QuizTopBar
          phase={phase}
          levels={quiz.levels}
          reviewPosition={quiz.reviewPosition}
          onExit={quiz.exit}
        />
      </div>

      {/* key={uid}: mỗi câu hỏi mount mới → ô nhập tự reset & autoFocus */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center w-full">
        {currentItem.levelType === "flashcard" && (
          <FlashcardStep key={currentItem.uid} card={card} onPlay={quiz.playAudio} onNext={quiz.continueFlashcard} />
        )}

        {(currentItem.levelType === "abcd-en-vn" ||
          currentItem.levelType === "abcd-vn-en" ||
          currentItem.levelType === "audio-select") && (
          <ChoiceStep
            key={currentItem.uid}
            item={currentItem}
            feedback={feedback}
            selectedOption={quiz.selectedOption}
            onSelect={quiz.selectOption}
            onPlay={quiz.playAudio}
            onTimeout={quiz.handleTimeout}
          />
        )}

        {currentItem.levelType === "typing" && (
          <TypingStep
            key={currentItem.uid}
            card={card}
            feedback={feedback}
            onSubmit={quiz.submitTyping}
            onPlay={quiz.playAudio}
            onTimeout={quiz.handleTimeout}
            disableTimer={folderLanguage === "japanese"}
          />
        )}
      </div>
    </div>
  );
}
