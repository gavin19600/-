import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  NotebookPen,
} from 'lucide-react';
import { LessonData, LessonQuizRecord } from '../types/lesson';

interface SummaryTabProps {
  lesson: LessonData;
  hasNextLesson: boolean;
  quizRecord?: LessonQuizRecord;
  savedReflection: string;
  isCompleted: boolean;
  onSaveReflection: (text: string) => void;
  onToggleCompleted: (completed: boolean) => void;
  onPrevTab: () => void;
  onNextLesson: () => void;
  onOpenProgress: () => void;
}

export function SummaryTab({
  lesson,
  hasNextLesson,
  quizRecord,
  savedReflection,
  isCompleted,
  onSaveReflection,
  onToggleCompleted,
  onPrevTab,
  onNextLesson,
  onOpenProgress,
}: SummaryTabProps) {
  const [hideAllMeanings, setHideAllMeanings] = useState(false);
  const [revealedChars, setRevealedChars] = useState<Record<string, boolean>>({});
  const [noteText, setNoteText] = useState(savedReflection);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setNoteText(savedReflection);
    setRevealedChars({});
    setHideAllMeanings(false);
    setSavedNotice(false);
  }, [lesson.id, savedReflection]);

  const handleToggleGlobalHide = () => {
    const next = !hideAllMeanings;
    setHideAllMeanings(next);
    setRevealedChars({});
  };

  const handleToggleCard = (char: string) => {
    if (!hideAllMeanings) return;
    setRevealedChars((prev) => ({ ...prev, [char]: !prev[char] }));
  };

  const handleNoteChange = (val: string) => {
    setNoteText(val);
    onSaveReflection(val);
    setSavedNotice(true);
  };

  return (
    <div className="space-y-8">
      {/* Core Quotes Side-by-Side Recap */}
      <section aria-label="차시 명구 한눈에 보기" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-[#182230]">
            {lesson.id}차시 핵심 명구 정리
          </h3>
          <span className="text-xs text-[#5A677A] tabular-nums">
            {quizRecord
              ? `확인 퀴즈 최고 ${quizRecord.bestScore} / ${quizRecord.totalQuestions}점`
              : '확인 퀴즈 미응시'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {lesson.quotes.map((q) => (
            <article
              key={q.id}
              className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-3"
            >
              <p className="text-xs text-[#5A677A]">{q.chapter}</p>
              <p className="font-hanja text-2xl sm:text-[26px] font-bold text-[#182230] leading-snug">
                {q.hanja}
              </p>
              <p className="text-sm font-medium text-[#1E4D6B]">{q.reading}</p>
              <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed border-t border-slate-100 pt-3">
                {q.translation}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Flashcard Self-Test Grid */}
      <section aria-label="필수 한자 암기 점검" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#182230]">
              필수 한자 암기 점검
            </h3>
            <p className="text-xs text-[#5A677A] mt-0.5">
              {hideAllMeanings
                ? '각 한자 카드를 눌러 음과 훈을 확인해 보세요.'
                : '암기 점검 모드를 켜면 음과 훈을 가리고 스스로 시험해 볼 수 있습니다.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggleGlobalHide}
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              hideAllMeanings
                ? 'bg-[#1E4D6B] text-white border-[#1E4D6B]'
                : 'bg-white text-[#182230] border-slate-300 hover:bg-slate-50'
            }`}
          >
            {hideAllMeanings ? (
              <>
                <Eye className="w-4 h-4" />
                음·훈 모두 보기
              </>
            ) : (
              <>
                <EyeOff className="w-4 h-4" />
                암기 점검 (음·훈 가리기)
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {lesson.flashcards.map((card) => {
            const isHidden = hideAllMeanings && !revealedChars[card.char];
            return (
              <button
                key={card.char}
                type="button"
                onClick={() => handleToggleCard(card.char)}
                className={`min-h-[132px] p-4 rounded-xl border text-center flex flex-col items-center justify-center gap-2 transition-all ${
                  hideAllMeanings
                    ? 'cursor-pointer hover:border-[#1E4D6B]'
                    : 'cursor-default'
                } ${
                  isHidden
                    ? 'bg-[#F6F8FA] border-slate-300'
                    : 'bg-white border-slate-200/90'
                }`}
              >
                <span className="font-hanja text-4xl font-bold text-[#182230] leading-none">
                  {card.char}
                </span>
                {isHidden ? (
                  <span className="text-xs font-medium text-[#1E4D6B] mt-1">
                    눌러서 확인
                  </span>
                ) : (
                  <div className="space-y-0.5">
                    <div className="text-sm font-bold text-[#1E4D6B]">
                      {card.meaning} {card.sound}
                    </div>
                    <div className="text-[11px] text-[#5A677A] leading-snug">
                      {card.tip}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-Column Key Points + Personal Reflection Note */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-6 bg-white border border-slate-200/90 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-bold text-[#182230]">
            꼭 기억할 핵심 요점
          </h3>
          <ol className="space-y-3">
            {lesson.summaryKeyPoints.map((pt, idx) => (
              <li key={pt} className="flex items-start gap-3 text-sm text-[#334155] leading-relaxed">
                <span className="font-semibold text-[#1E4D6B] tabular-nums shrink-0">
                  0{idx + 1}.
                </span>
                <span>{pt}</span>
              </li>
            ))}
          </ol>

          <div className="border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => onToggleCompleted(!isCompleted)}
              className={`min-h-[46px] w-full px-4 py-2.5 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isCompleted
                  ? 'bg-[#ECFDF5] border-[#1F6E5C] text-[#14532D]'
                  : 'bg-white border-slate-300 text-[#182230] hover:border-[#1E4D6B]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {isCompleted
                ? `${lesson.id}차시 학습 완료됨 (다시 누르면 해제)`
                : `${lesson.id}차시 학습 완료로 표시`}
            </button>
          </div>
        </section>

        <section className="lg:col-span-6 bg-white border border-slate-200/90 rounded-xl p-6 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <NotebookPen className="w-4 h-4 text-[#1E4D6B]" />
              <h3 className="text-base font-bold text-[#182230]">
                오늘의 성찰 한 줄 메모
              </h3>
            </div>
            <span className="text-xs text-[#5A677A]">
              {savedNotice ? '브라우저에 저장됨' : '브라우저 자동 저장'}
            </span>
          </div>

          <p className="text-sm text-[#4B586B] leading-relaxed">
            {lesson.reflectionPrompt}
          </p>

          <textarea
            value={noteText}
            onChange={(e) => handleNoteChange(e.target.value)}
            rows={4}
            placeholder="여기에 나의 생각이나 실천 다짐을 적어 보세요..."
            className="w-full rounded-lg border border-slate-300 bg-[#FAFBFD] px-4 py-3 text-sm text-[#182230] placeholder:text-slate-400 focus:outline-none focus:border-[#1E4D6B] focus:bg-white transition-colors resize-none"
          />
        </section>
      </div>

      {/* Bottom Step Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        <button
          type="button"
          onClick={onPrevTab}
          className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-[#182230] text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          확인 퀴즈
        </button>

        {hasNextLesson ? (
          <button
            type="button"
            onClick={onNextLesson}
            className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E4D6B] text-white text-sm font-semibold hover:bg-[#163B52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lesson.id + 1}차시로 이동
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenProgress}
            className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E4D6B] text-white text-sm font-semibold hover:bg-[#163B52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            전체 단원 학습 현황 보기
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
