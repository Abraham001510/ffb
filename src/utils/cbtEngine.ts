import type { ExamQuestion } from '../types';

export interface GradedQuestionDetail {
  questionId: string;
  questionText: string;
  options: string[];
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  isUnanswered: boolean;
  explanation: string;
}

export interface CbtGradingResult {
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  scorePercent: number;
  passed: boolean;
  details: GradedQuestionDetail[];
}

export function gradeCbtAttempt(
  questions: ExamQuestion[],
  selectedAnswers: Record<string, number | null>,
  passingScore: number
): CbtGradingResult {
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const details: GradedQuestionDetail[] = questions.map((q) => {
    const chosen = selectedAnswers[q.id];
    const hasAnswer = chosen !== undefined && chosen !== null;
    const isUnanswered = !hasAnswer;
    const isCorrect = hasAnswer && chosen === q.correctIndex;

    if (isUnanswered) {
      unansweredCount += 1;
    } else if (isCorrect) {
      correctCount += 1;
    } else {
      incorrectCount += 1;
    }

    return {
      questionId: q.id,
      questionText: q.questionText,
      options: q.options,
      selectedIndex: hasAnswer ? chosen : null,
      correctIndex: q.correctIndex,
      isCorrect,
      isUnanswered,
      explanation: q.explanation,
    };
  });

  const totalQuestions = questions.length;
  const scorePercent =
    totalQuestions === 0 ? 0 : Math.round((correctCount / totalQuestions) * 100);

  return {
    totalQuestions,
    correctCount,
    incorrectCount,
    unansweredCount,
    scorePercent,
    passed: scorePercent >= passingScore,
    details,
  };
}

export function shuffleQuestions(questions: ExamQuestion[], seed = Date.now()): ExamQuestion[] {
  const copy = [...questions];
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;

  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

export function formatTimerSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
