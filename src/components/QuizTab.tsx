import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { LessonData, LessonQuizRecord } from '../types/lesson';
import { formatKoreanDateTime } from '../utils/storage';

interface QuizTabProps {
  lesson: LessonData;
  savedRecord?: LessonQuizRecord;
  onSaveResult: (score: number, total: number, answers: number[]) => void;
  onPrevTab: () => void;
  onNextTab: () => void;
}

export function QuizTab({
  lesson,
  savedRecord,
  onSaveResult,
  onPrevTab,
  onNextTab,
}: QuizTabProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    lesson.quiz.map(() => null)
  );
  const [hasSavedThisRun, setHasSavedThisRun] = useState(false);

  useEffect(() => {
    setCurrentIdx(0);
    setAnswers(lesson.quiz.map(() => null));
    setHasSavedThisRun(false);
  }, [lesson.id, lesson.quiz]);

  const totalQuestions = lesson.quiz.length;
  const question = lesson.quiz[currentIdx];
  const chosenOption = answers[currentIdx];
  const isAnswered = chosenOption !== null;
  const isCorrect = isAnswered && chosenOption === question.correctIndex;

  const answeredCount = answers.filter((a) => a !== null).length;
  const allAnswered = answeredCount === totalQuestions;
  const currentScore = answers.reduce<number>(
    (acc, ans, idx) => (ans === lesson.quiz[idx].correctIndex ? acc + 1 : acc),
    0
  );

  const handleSelectOption = (optionIdx: number) => {
    if (isAnswered) return;
    const nextAnswers = [...answers];
    nextAnswers[currentIdx] = optionIdx;
    setAnswers(nextAnswers);

    const nextAnsweredCount = nextAnswers.filter((a) => a !== null).length;
    if (nextAnsweredCount === totalQuestions && !hasSavedThisRun) {
      const finalAnswers = nextAnswers.map((a) => (a === null ? -1 : a));
      const finalScore = finalAnswers.reduce(
        (acc, ans, idx) =>
          ans === lesson.quiz[idx].correctIndex ? acc + 1 : acc,
        0
      );
      onSaveResult(finalScore, totalQuestions, finalAnswers);
      setHasSavedThisRun(true);
    }
  };

  const handleRetry = () => {
    setAnswers(lesson.quiz.map(() => null));
    setCurrentIdx(0);
    setHasSavedThisRun(false);
  };

  return (
    <div className="space-y-6">
      {/* Saved Browser Record Summary (Unboxed metadata line) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A677A] tabular-nums">
          <span className="font-semibold text-[#182230]">확인 퀴즈 5문항</span>
          <span aria-hidden="true">·</span>
          {savedRecord ? (
            <>
              <span className="text-[#1E4D6B] font-semibold">
                브라우저 저장 최고 {savedRecord.bestScore} / {savedRecord.totalQuestions}점
              </span>
              <span aria-hidden="true">·</span>
              <span>
                최근 {savedRecord.lastScore}점 ({formatKoreanDateTime(savedRecord.lastAttemptAt)})
              </span>
              <span aria-hidden="true">·</span>
              <span>총 {savedRecord.attempts}회 응시</span>
            </>
          ) : (
            <span>아직 응시 기록이 없습니다 (완료 시 이 브라우저에 자동 저장)</span>
          )}
        </div>

        <button
          type="button"
          onClick={handleRetry}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4B586B] border border-slate-200 rounded-lg bg-white hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          처음부터 다시 풀기
        </button>
      </div>

      {/* Question Number Stepper (Tablet Touch Targets) */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="퀴즈 문항 선택"
      >
        {lesson.quiz.map((q, idx) => {
          const ans = answers[idx];
          const done = ans !== null;
          const ok = done && ans === q.correctIndex;
          const active = idx === currentIdx;
          return (
            <button
              key={q.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCurrentIdx(idx)}
              className={`min-w-[68px] min-h-[46px] px-3.5 py-2 rounded-lg border text-sm font-semibold tabular-nums inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#1E4D6B] text-white border-[#1E4D6B]'
                  : done
                    ? ok
                      ? 'bg-[#ECFDF5] text-[#14532D] border-[#A7F3D0]'
                      : 'bg-[#FEF2F2] text-[#7F1D1D] border-[#FECACA]'
                    : 'bg-white text-[#4B586B] border-slate-200 hover:border-slate-400'
              }`}
            >
              <span>{idx + 1}번</span>
              {done &&
                (ok ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 shrink-0" />
                ))}
            </button>
          );
        })}
      </div>

      {/* Active Question Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#5A677A] tabular-nums">
              <span>
                문항 {currentIdx + 1} / {totalQuestions}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#1E4D6B]">{question.category}</span>
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-[#182230] leading-relaxed">
              {question.question}
            </h3>

            {question.contextHanja && (
              <div className="rounded-lg bg-[#F6F8FA] border border-slate-200/80 px-5 py-3.5 font-hanja text-2xl sm:text-[26px] font-bold text-[#182230] tracking-wider">
                {question.contextHanja}
              </div>
            )}
          </div>

          {/* 4 Options */}
          <div className="space-y-3">
            {question.options.map((opt, optIdx) => {
              const isSelected = chosenOption === optIdx;
              const isRightOption = optIdx === question.correctIndex;

              let buttonStyle =
                'bg-white border-slate-200 text-[#182230] hover:border-[#1E4D6B] hover:bg-[#F8FAFC]';
              if (isAnswered) {
                if (isRightOption) {
                  buttonStyle =
                    'bg-[#ECFDF5] border-[#1F6E5C] text-[#14532D] font-semibold';
                } else if (isSelected) {
                  buttonStyle =
                    'bg-[#FEF2F2] border-[#B83A2D] text-[#7F1D1D] font-semibold';
                } else {
                  buttonStyle =
                    'bg-[#FAFBFD] border-slate-200 text-[#64748B] opacity-75';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(optIdx)}
                  disabled={isAnswered}
                  className={`w-full min-h-[56px] px-4 py-3.5 rounded-xl border text-left text-sm sm:text-base transition-colors flex items-center justify-between gap-3 ${
                    isAnswered ? 'cursor-default' : 'cursor-pointer'
                  } ${buttonStyle}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full border border-current text-xs font-bold shrink-0 mt-0.5 tabular-nums">
                      {optIdx + 1}
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </div>

                  {isAnswered && isRightOption && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1F6E5C] shrink-0 whitespace-nowrap">
                      <CheckCircle2 className="w-4 h-4" />
                      정답
                    </span>
                  )}
                  {isAnswered && isSelected && !isRightOption && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B83A2D] shrink-0 whitespace-nowrap">
                      <XCircle className="w-4 h-4" />
                      오답
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Explanation */}
          {isAnswered && (
            <div
              className={`rounded-xl p-4 sm:p-5 space-y-1.5 ${
                isCorrect
                  ? 'bg-[#ECFDF5] text-[#14532D]'
                  : 'bg-[#FEF2F2] text-[#7F1D1D]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-sm font-bold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>정답입니다</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>아쉽습니다 · 정답은 {question.correctIndex + 1}번입니다</span>
                  </>
                )}
              </div>
              <p className="text-sm leading-relaxed">{question.explanation}</p>
            </div>
          )}

          {/* Question Prev/Next Controls */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              disabled={currentIdx === 0}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-[#182230] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              이전 문항
            </button>

            {currentIdx < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIdx((i) => Math.min(totalQuestions - 1, i + 1))
                }
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E4D6B] text-white text-sm font-semibold hover:bg-[#163B52] cursor-pointer whitespace-nowrap"
              >
                다음 문항
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onNextTab}
                disabled={!allAnswered}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E4D6B] text-white text-sm font-semibold hover:bg-[#163B52] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                정리 단계로 이동
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>

        {/* Right Status & Score Board */}
        <aside className="lg:col-span-4 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
          <div className="space-y-1">
            <p className="text-xs text-[#5A677A]">현재 풀이 현황</p>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-3xl font-bold text-[#182230]">
                {currentScore}
              </span>
              <span className="text-sm text-[#5A677A]">
                / {totalQuestions}점 (풀이 {answeredCount}/{totalQuestions})
              </span>
            </div>
          </div>

          <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-[#1E4D6B] transition-all duration-200"
              style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
            />
          </div>

          {allAnswered ? (
            <div className="rounded-xl bg-[#F4F7FA] p-4 space-y-3">
              <div className="text-sm font-bold text-[#182230]">
                {currentScore === totalQuestions
                  ? '만점입니다! 이 차시의 명구를 완벽히 익혔습니다.'
                  : currentScore >= 4
                    ? '훌륭합니다! 틀린 문항의 해설만 한 번 더 확인해 보세요.'
                    : '개념 설명과 시뮬레이션을 다시 살펴본 뒤 재도전해 보세요.'}
              </div>
              <p className="text-xs text-[#5A677A]">
                결과가 현재 브라우저에 자동 저장되었습니다.
              </p>
              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={onNextTab}
                  className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#1E4D6B] text-white text-sm font-semibold hover:bg-[#163B52] cursor-pointer"
                >
                  정리 단계로 이동
                </button>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="w-full min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 bg-white text-[#182230] text-sm font-medium hover:bg-slate-50 cursor-pointer"
                >
                  5문항 다시 풀기
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#4B586B] leading-relaxed">
              5문항을 모두 풀면 점수가 이 브라우저에 자동으로 기록되며, 상단{' '}
              <strong>학습 현황</strong>에서 전체 차시 성취도를 한눈에 볼 수 있습니다.
            </p>
          )}
        </aside>
      </div>

      {/* Bottom Step Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        <button
          type="button"
          onClick={onPrevTab}
          className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-[#182230] text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          시뮬레이션
        </button>

        <button
          type="button"
          onClick={onNextTab}
          className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E4D6B] text-white text-sm font-semibold hover:bg-[#163B52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          정리 단계로 이동
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
