import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileCheck2,
  History,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createNotification,
  listExamQuestions,
  listPublishedExaminations,
  listUserExamAttempts,
  recordExaminationAttempt,
} from '../lib/firestoreService';
import { BUILTIN_CBT_EXAMS, SUBJECT_OPTIONS } from '../data/seedData';
import {
  formatTimerSeconds,
  gradeCbtAttempt,
  shuffleQuestions,
  type CbtGradingResult,
} from '../utils/cbtEngine';
import { formatTimestamp } from '../utils/platformLogic';
import type { ExamQuestion, Examination, ExaminationAttempt } from '../types';

type CbtMode = 'lobby' | 'exam' | 'results';

export function CbtPracticePage() {
  const { firebaseUser, profile } = useAuth();

  const [exams, setExams] = useState<Examination[]>(
    BUILTIN_CBT_EXAMS.map((b) => b.exam)
  );
  const [attempts, setAttempts] = useState<ExaminationAttempt[]>([]);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [showHistory, setShowHistory] = useState(false);

  // Active exam state
  const [mode, setMode] = useState<CbtMode>('lobby');
  const [activeExam, setActiveExam] = useState<Examination | null>(null);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number | null>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);
  const [randomizeOrder, setRandomizeOrder] = useState(true);
  const [gradingResult, setGradingResult] = useState<CbtGradingResult | null>(null);
  const [startingExam, setStartingExam] = useState(false);

  const submittedRef = useRef(false);

  useEffect(() => {
    listPublishedExaminations()
      .then((remoteExams) => {
        const builtinList = BUILTIN_CBT_EXAMS.map((b) => b.exam);
        const merged = [
          ...remoteExams,
          ...builtinList.filter((b) => !remoteExams.some((r) => r.id === b.id)),
        ];
        setExams(merged);
      })
      .catch(() => {
        setExams(BUILTIN_CBT_EXAMS.map((b) => b.exam));
      });
  }, []);

  useEffect(() => {
    if (firebaseUser?.emailVerified) {
      listUserExamAttempts(firebaseUser.uid)
        .then(setAttempts)
        .catch(() => setAttempts([]));
    } else {
      setAttempts([]);
    }
  }, [firebaseUser?.uid, firebaseUser?.emailVerified]);

  const finishExam = useCallback(async () => {
    if (!activeExam || submittedRef.current) return;
    submittedRef.current = true;

    const totalDurationSec = activeExam.durationMinutes * 60;
    const elapsed = Math.max(1, totalDurationSec - secondsLeft);
    setTimeSpent(elapsed);

    const graded = gradeCbtAttempt(questions, selectedAnswers, activeExam.passingScore);
    setGradingResult(graded);
    setMode('results');

    if (firebaseUser?.emailVerified && profile) {
      try {
        await recordExaminationAttempt({
          userId: firebaseUser.uid,
          userName: profile.fullName,
          examId: activeExam.id,
          examTitle: activeExam.title,
          subject: activeExam.subject,
          totalQuestions: graded.totalQuestions,
          correctCount: graded.correctCount,
          incorrectCount: graded.incorrectCount,
          unansweredCount: graded.unansweredCount,
          scorePercent: graded.scorePercent,
          passed: graded.passed,
          timeSpentSeconds: elapsed,
        });
        await createNotification({
          userId: firebaseUser.uid,
          title: 'CBT Assessment Completed',
          message: `You scored ${graded.scorePercent}% (${graded.correctCount}/${graded.totalQuestions}) on ${activeExam.title}.`,
          category: 'CBT Result',
          linkPath: '/cbt',
        });
        const updated = await listUserExamAttempts(firebaseUser.uid);
        setAttempts(updated);
      } catch {
        // Results remain visible immediately even if remote attempt logging fails
      }
    }
  }, [activeExam, firebaseUser, profile, questions, secondsLeft, selectedAnswers]);

  // Countdown timer with automatic submission on expiration
  useEffect(() => {
    if (mode !== 'exam') return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          void finishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [mode, finishExam]);

  const startExam = async (exam: Examination) => {
    setStartingExam(true);
    submittedRef.current = false;
    try {
      let loadedQuestions: ExamQuestion[] = [];
      if (exam.isBuiltIn) {
        const bundle = BUILTIN_CBT_EXAMS.find((b) => b.exam.id === exam.id);
        loadedQuestions = bundle ? bundle.questions : [];
      } else {
        loadedQuestions = await listExamQuestions(exam.id);
      }
      if (loadedQuestions.length === 0) {
        setStartingExam(false);
        return;
      }
      const ordered = randomizeOrder ? shuffleQuestions(loadedQuestions) : loadedQuestions;
      setActiveExam(exam);
      setQuestions(ordered);
      setCurrentIndex(0);
      setSelectedAnswers({});
      setSecondsLeft(exam.durationMinutes * 60);
      setGradingResult(null);
      setMode('exam');
    } finally {
      setStartingExam(false);
    }
  };

  const filteredExams = exams.filter((ex) => {
    if (subjectFilter !== 'all' && ex.subject !== subjectFilter) return false;
    if (levelFilter !== 'all' && ex.educationLevel !== levelFilter) return false;
    return true;
  });

  // ---------------------------------------------------------
  // ACTIVE EXAMINATION VIEW
  // ---------------------------------------------------------
  if (mode === 'exam' && activeExam && questions.length > 0) {
    const q = questions[currentIndex];
    const answeredCount = Object.values(selectedAnswers).filter(
      (v) => v !== undefined && v !== null
    ).length;

    return (
      <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Exam Header */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#9A6F04]">
                {activeExam.subject} · {activeExam.educationLevel}
              </p>
              <h1 className="text-lg sm:text-xl font-bold text-[#0B1F3A] mt-0.5">
                {activeExam.title}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div
                aria-label="Remaining time"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border font-mono-tabular text-base font-semibold ${
                  secondsLeft <= 60
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-[#0B1F3A] border-[#0B1F3A] text-white'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatTimerSeconds(secondsLeft)}</span>
              </div>
              <button
                type="button"
                onClick={() => void finishExam()}
                className="px-4 py-2 bg-[#E5B84B] text-[#0B1F3A] text-sm font-bold rounded-lg hover:bg-[#d6a93d] whitespace-nowrap"
              >
                Submit Examination
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Question Stage */}
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                  <span className="font-mono-tabular font-semibold text-[#0B1F3A]">
                    Question {currentIndex + 1} of {questions.length}
                  </span>
                  <span>Difficulty: {q.difficulty}</span>
                </div>

                <h2 className="text-lg sm:text-xl font-semibold text-[#0B1F3A] leading-relaxed mb-6">
                  {q.questionText}
                </h2>

                <div className="space-y-3" role="radiogroup" aria-label="Answer options">
                  {q.options.map((opt, idx) => {
                    const isSelected = selectedAnswers[q.id] === idx;
                    const letter = String.fromCharCode(65 + idx);
                    return (
                      <button
                        key={`${q.id}-${idx}`}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() =>
                          setSelectedAnswers((prev) => ({ ...prev, [q.id]: idx }))
                        }
                        className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3 ${
                          isSelected
                            ? 'border-[#0B1F3A] bg-[#0B1F3A]/5 text-[#0B1F3A]'
                            : 'border-slate-200 hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <span
                          className={`font-mono-tabular text-xs font-bold w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                            isSelected
                              ? 'bg-[#0B1F3A] text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="text-sm sm:text-base">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 text-sm font-semibold text-[#0B1F3A] rounded-lg disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                    className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void finishExam()}
                    className="px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
                  >
                    Submit Examination
                  </button>
                )}
              </div>
            </div>

            {/* Question Palette */}
            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 h-fit">
              <h3 className="text-sm font-semibold text-[#0B1F3A] mb-1">Question Navigation</h3>
              <p className="text-xs text-slate-500 mb-4 tabular-nums">
                {answeredCount} of {questions.length} answered
              </p>

              <div className="grid grid-cols-5 gap-2">
                {questions.map((item, idx) => {
                  const answered =
                    selectedAnswers[item.id] !== undefined && selectedAnswers[item.id] !== null;
                  const current = idx === currentIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      aria-label={`Go to question ${idx + 1}`}
                      className={`h-10 rounded-lg text-xs font-mono-tabular font-semibold border transition-colors ${
                        current
                          ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                          : answered
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------
  // RESULTS VIEW
  // ---------------------------------------------------------
  if (mode === 'results' && activeExam && gradingResult) {
    return (
      <div className="bg-[#F8FAFC] py-10 lg:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04]">
                  Examination Results
                </p>
                <h1 className="text-2xl font-bold text-[#0B1F3A] mt-1">{activeExam.title}</h1>
              </div>
              <div
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold ${
                  gradingResult.passed
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                {gradingResult.passed ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
                <span>
                  {gradingResult.passed
                    ? `Passed (Threshold ${activeExam.passingScore}%)`
                    : `Needs Review (Threshold ${activeExam.passingScore}%)`}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 py-6 border-b border-slate-200">
              <div>
                <span className="text-xs text-slate-500 block">Total Score</span>
                <span className="text-2xl font-bold font-mono-tabular text-[#0B1F3A]">
                  {gradingResult.scorePercent}%
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Questions</span>
                <span className="text-xl font-semibold font-mono-tabular text-[#0B1F3A]">
                  {gradingResult.totalQuestions}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Correct</span>
                <span className="text-xl font-semibold font-mono-tabular text-emerald-700">
                  {gradingResult.correctCount}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Incorrect</span>
                <span className="text-xl font-semibold font-mono-tabular text-red-700">
                  {gradingResult.incorrectCount}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Unanswered</span>
                <span className="text-xl font-semibold font-mono-tabular text-slate-600">
                  {gradingResult.unansweredCount}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Time Spent</span>
                <span className="text-xl font-semibold font-mono-tabular text-[#0B1F3A]">
                  {formatTimerSeconds(timeSpent)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void startExam(activeExam)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Assessment</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('lobby')}
                className="px-4 py-2 border border-slate-300 text-[#0B1F3A] text-sm font-semibold rounded-lg"
              >
                Back to All Exams
              </button>
            </div>
          </div>

          {/* Answer Explanations */}
          <h2 className="text-xl font-bold text-[#0B1F3A] mb-4">
            Answer Review &amp; Explanations
          </h2>
          <div className="space-y-4">
            {gradingResult.details.map((item, idx) => (
              <div
                key={item.questionId}
                className="bg-white border border-slate-200 rounded-xl p-6"
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-2">
                  <span className="font-mono-tabular font-semibold text-slate-500">
                    Question {idx + 1}
                  </span>
                  <span
                    className={`font-semibold inline-flex items-center gap-1 ${
                      item.isCorrect
                        ? 'text-emerald-700'
                        : item.isUnanswered
                        ? 'text-slate-600'
                        : 'text-red-700'
                    }`}
                  >
                    {item.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                      </>
                    ) : item.isUnanswered ? (
                      'Unanswered'
                    ) : (
                      <>
                        <AlertCircle className="w-3.5 h-3.5" /> Incorrect
                      </>
                    )}
                  </span>
                </div>

                <p className="font-semibold text-[#0B1F3A] mb-3">{item.questionText}</p>
                <div className="text-sm space-y-1 mb-3">
                  <p className="text-slate-600">
                    Your Answer:{' '}
                    <span className="font-medium text-[#0B1F3A]">
                      {item.selectedIndex !== null
                        ? item.options[item.selectedIndex]
                        : 'None selected'}
                    </span>
                  </p>
                  <p className="text-emerald-800">
                    Correct Answer:{' '}
                    <span className="font-semibold">{item.options[item.correctIndex]}</span>
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-slate-700">
                  <span className="font-semibold text-[#0B1F3A]">Explanation: </span>
                  {item.explanation}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------
  // CBT LOBBY VIEW
  // ---------------------------------------------------------
  return (
    <div className="bg-[#F8FAFC] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04] mb-2">
              Assessment Engine
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
              CBT Practice &amp; Assessments
            </h1>
            <p className="mt-2 text-slate-600 max-w-2xl">
              Timed computer-based tests for WAEC, NECO, JAMB UTME, and University courses with
              automatic marking and detailed answer explanations.
            </p>
          </div>
          {firebaseUser?.emailVerified && (
            <button
              type="button"
              onClick={() => setShowHistory((s) => !s)}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 bg-white text-[#0B1F3A] text-sm font-semibold rounded-lg hover:bg-slate-50"
            >
              <History className="w-4 h-4" />
              <span>
                {showHistory
                  ? 'Browse Practice Exams'
                  : `Previous Attempts (${attempts.length})`}
              </span>
            </button>
          )}
        </div>

        {showHistory && firebaseUser?.emailVerified ? (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-[#0B1F3A]">Your CBT Attempt History</h2>
            </div>
            {attempts.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-600">
                You have not completed a timed CBT assessment yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F8FAFC] border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="py-3 px-4">Examination</th>
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4 text-right">Score</th>
                      <th className="py-3 px-4 text-right">Correct</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {attempts.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium text-[#0B1F3A]">{a.examTitle}</td>
                        <td className="py-3 px-4 text-slate-600">{a.subject}</td>
                        <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                          {a.scorePercent}%
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular text-slate-600">
                          {a.correctCount}/{a.totalQuestions}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-xs font-semibold ${
                              a.passed ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {a.passed ? 'Passed' : 'Needs Review'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-500">
                          {formatTimestamp(a.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-8 flex flex-wrap items-end gap-4">
              <div className="min-w-[180px] flex-1">
                <label htmlFor="cbt-subject" className="block text-xs font-semibold text-slate-600 mb-1">
                  Subject
                </label>
                <select
                  id="cbt-subject"
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="all">All Subjects</option>
                  {SUBJECT_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-[200px] flex-1">
                <label htmlFor="cbt-level" className="block text-xs font-semibold text-slate-600 mb-1">
                  Level
                </label>
                <select
                  id="cbt-level"
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="all">Secondary &amp; University</option>
                  <option value="Secondary (SSCE/JAMB)">Secondary (SSCE/JAMB)</option>
                  <option value="University (100L-200L)">University (100L-200L)</option>
                  <option value="University (300L-400L)">University (300L-400L)</option>
                </select>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 py-2">
                <input
                  type="checkbox"
                  checked={randomizeOrder}
                  onChange={(e) => setRandomizeOrder(e.target.checked)}
                />
                <span>Randomise question order</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredExams.map((exam) => (
                <div
                  key={exam.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs text-slate-500 mb-2">
                      {exam.subject} · {exam.educationLevel} · {exam.difficulty}
                    </p>
                    <h2 className="text-lg font-bold text-[#0B1F3A]">{exam.title}</h2>
                    <p className="mt-1.5 text-sm text-slate-600">{exam.topic}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-mono-tabular text-slate-600">
                      <span>{exam.questionCount} Questions</span>
                      <span>·</span>
                      <span>{exam.durationMinutes} Mins</span>
                      <span>·</span>
                      <span>Pass: {exam.passingScore}%</span>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={startingExam}
                      onClick={() => void startExam(exam)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C] disabled:opacity-60"
                    >
                      <FileCheck2 className="w-4 h-4" />
                      <span>Start Practice Exam</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
