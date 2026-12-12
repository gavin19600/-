import { useState } from 'react';
import { CheckCircle2, Trash2, X } from 'lucide-react';
import { LessonData, StoredProgress } from '../types/lesson';
import { formatKoreanDateTime } from '../utils/storage';

interface ProgressModalProps {
  open: boolean;
  lessons: LessonData[];
  progress: StoredProgress;
  onClose: () => void;
  onJumpToLesson: (lessonId: number) => void;
  onResetAll: () => void;
}

export function ProgressModal({
  open,
  lessons,
  progress,
  onClose,
  onJumpToLesson,
  onResetAll,
}: ProgressModalProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  if (!open) return null;

  const totalPossible = lessons.reduce((acc, l) => acc + l.quiz.length, 0);
  const totalBestScore = lessons.reduce(
    (acc, l) => acc + (progress.quizRecords[l.id]?.bestScore ?? 0),
    0
  );
  const attemptedLessons = lessons.filter((l) => Boolean(progress.quizRecords[l.id])).length;
  const completedCount = progress.completedLessons.length;

  const handleConfirmReset = () => {
    onResetAll();
    setConfirmingReset(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-xl p-6 sm:p-7 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2
              id="progress-modal-title"
              className="text-xl font-bold text-[#182230]"
            >
              단원 학습 현황 및 브라우저 저장 점수
            </h2>
            <p className="text-xs text-[#5A677A] mt-1">
              퀴즈 점수와 성찰 메모는 서버로 전송되지 않고 이 기기의 브라우저에만 저장됩니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-[#4B586B] hover:bg-slate-50 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-3 gap-4 rounded-xl bg-[#F6F8FA] p-4 sm:p-5">
          <div>
            <p className="text-xs text-[#5A677A]">누적 최고 점수</p>
            <p className="text-2xl font-bold text-[#1E4D6B] tabular-nums mt-1">
              {totalBestScore} / {totalPossible}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5A677A]">퀴즈 응시 차시</p>
            <p className="text-2xl font-bold text-[#182230] tabular-nums mt-1">
              {attemptedLessons} / {lessons.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5A677A]">학습 완료 표시</p>
            <p className="text-2xl font-bold text-[#182230] tabular-nums mt-1">
              {completedCount} / {lessons.length}
            </p>
          </div>
        </div>

        {/* Per-lesson table */}
        <div className="divide-y divide-slate-200/80 border border-slate-200/90 rounded-xl overflow-hidden">
          {lessons.map((lesson) => {
            const rec = progress.quizRecords[lesson.id];
            const done = progress.completedLessons.includes(lesson.id);
            const hasNote = Boolean(progress.reflections[lesson.id]?.trim());
            return (
              <div
                key={lesson.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#182230] truncate">
                      {lesson.id}차시. {lesson.title}
                    </span>
                    {done && (
                      <CheckCircle2
                        className="w-4 h-4 text-[#1F6E5C] shrink-0"
                        aria-label="완료됨"
                      />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A677A] tabular-nums">
                    {rec ? (
                      <>
                        <span className="font-semibold text-[#1E4D6B]">
                          최고 {rec.bestScore}/{rec.totalQuestions}점
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>최근 {rec.lastScore}점</span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.attempts}회 응시</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatKoreanDateTime(rec.lastAttemptAt)}</span>
                      </>
                    ) : (
                      <span>퀴즈 미응시</span>
                    )}
                    {hasNote && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>성찰 메모 작성됨</span>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onJumpToLesson(lesson.id);
                    onClose();
                  }}
                  className="min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#182230] hover:border-[#1E4D6B] hover:text-[#1E4D6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                >
                  차시로 이동
                </button>
              </div>
            );
          })}
        </div>

        {/* Inline Reset Confirmation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#B83A2D] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              저장된 기록 초기화
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#7F1D1D]">
                이 브라우저의 모든 점수와 메모를 삭제할까요?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#B83A2D] text-white text-xs font-semibold hover:bg-[#991B1B] cursor-pointer whitespace-nowrap"
              >
                삭제 확인
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-[#4B586B] hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                취소
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-lg bg-[#1E4D6B] text-white text-sm font-semibold hover:bg-[#163B52] cursor-pointer whitespace-nowrap"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
