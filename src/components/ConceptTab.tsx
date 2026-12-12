import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { LessonData } from '../types/lesson';

interface ConceptTabProps {
  lesson: LessonData;
  onNextTab: () => void;
}

export function ConceptTab({ lesson, onNextTab }: ConceptTabProps) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [selectedTokenIdx, setSelectedTokenIdx] = useState(0);
  const [showReading, setShowReading] = useState(true);
  const [showOrder, setShowOrder] = useState(false);
  const [showClauseBreak, setShowClauseBreak] = useState(true);
  const [showModernMeaning, setShowModernMeaning] = useState(true);

  useEffect(() => {
    setQuoteIdx(0);
    setSelectedTokenIdx(0);
  }, [lesson.id]);

  const activeQuote = lesson.quotes[quoteIdx] ?? lesson.quotes[0];
  const activeToken =
    activeQuote.tokens[selectedTokenIdx] ?? activeQuote.tokens[0];

  const handleSelectQuote = (idx: number) => {
    setQuoteIdx(idx);
    setSelectedTokenIdx(0);
  };

  const handleStepToken = (delta: number) => {
    const next = selectedTokenIdx + delta;
    if (next >= 0 && next < activeQuote.tokens.length) {
      setSelectedTokenIdx(next);
    }
  };

  return (
    <div className="space-y-8">
      {/* Quote selector + Reading aid controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-200 pb-5">
        <div
          className="inline-flex items-center gap-1 rounded-lg bg-[#EEF1F5] p-1 self-start"
          role="tablist"
          aria-label="명구 선택"
        >
          {lesson.quotes.map((q, idx) => (
            <button
              key={q.id}
              type="button"
              role="tab"
              aria-selected={quoteIdx === idx}
              onClick={() => handleSelectQuote(idx)}
              className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                quoteIdx === idx
                  ? 'bg-white text-[#182230] shadow-xs'
                  : 'text-[#4B586B] hover:text-[#182230]'
              }`}
            >
              명구 {idx + 1} · {q.idiom ? q.idiom.split('(')[0] : q.reading.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowReading((v) => !v)}
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showReading
                ? 'bg-[#1E4D6B] text-white border-[#1E4D6B]'
                : 'bg-white text-[#4B586B] border-slate-200 hover:border-slate-300'
            }`}
          >
            {showReading ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            독음
          </button>
          <button
            type="button"
            onClick={() => setShowOrder((v) => !v)}
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showOrder
                ? 'bg-[#1E4D6B] text-white border-[#1E4D6B]'
                : 'bg-white text-[#4B586B] border-slate-200 hover:border-slate-300'
            }`}
          >
            풀이 순서
          </button>
          <button
            type="button"
            onClick={() => setShowClauseBreak((v) => !v)}
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showClauseBreak
                ? 'bg-[#1E4D6B] text-white border-[#1E4D6B]'
                : 'bg-white text-[#4B586B] border-slate-200 hover:border-slate-300'
            }`}
          >
            끊어 읽기
          </button>
          <button
            type="button"
            onClick={() => setShowModernMeaning((v) => !v)}
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showModernMeaning
                ? 'bg-[#1E4D6B] text-white border-[#1E4D6B]'
                : 'bg-white text-[#4B586B] border-slate-200 hover:border-slate-300'
            }`}
          >
            속뜻
          </button>
        </div>
      </div>

      {/* Tablet-optimized two-column Hanja Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Hanja Sentence Canvas */}
        <section
          aria-label="원문 한자 탐색"
          className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A677A]">
            <span>{activeQuote.chapter}</span>
            <span>글자를 누르면 음·훈과 문장 성분을 확인할 수 있습니다</span>
          </div>

          {/* Interactive Hanja Tiles */}
          <div className="flex flex-wrap items-end gap-y-4 gap-x-2 pt-2">
            {activeQuote.tokens.map((token, idx) => {
              const isSelected = idx === selectedTokenIdx;
              return (
                <div key={`${activeQuote.id}-${idx}`} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => setSelectedTokenIdx(idx)}
                    aria-pressed={isSelected}
                    className={`relative flex flex-col items-center justify-center min-w-[58px] sm:min-w-[66px] min-h-[76px] sm:min-h-[84px] px-2.5 py-2 rounded-lg border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4D6B] ${
                      isSelected
                        ? 'bg-[#1E4D6B] text-white border-[#1E4D6B] shadow-sm -translate-y-0.5'
                        : token.highlight
                          ? 'bg-[#F8FAFC] text-[#182230] border-[#1E4D6B]/30 hover:border-[#1E4D6B]'
                          : 'bg-white text-[#182230] border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {showOrder && (
                      <span
                        className={`absolute -top-2.5 -right-1.5 text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded bg-[#B83A2D] text-white leading-none`}
                      >
                        {token.orderIndex}
                      </span>
                    )}
                    <span className="font-hanja text-3xl sm:text-[34px] font-semibold leading-none">
                      {token.char}
                    </span>
                    <span
                      className={`mt-1.5 text-xs font-medium leading-none ${
                        isSelected
                          ? 'text-slate-100'
                          : showReading
                            ? 'text-[#4B586B]'
                            : 'text-transparent select-none'
                      }`}
                    >
                      {token.sound}
                    </span>
                  </button>

                  {showClauseBreak && token.clauseBreakAfter && (
                    <span
                      aria-hidden="true"
                      className="mx-2 text-lg font-serif text-[#B83A2D] select-none"
                      title="끊어 읽기"
                    >
                      /
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Reading & Translation */}
          <div className="border-t border-slate-200/80 pt-5 space-y-3">
            {showReading && (
              <p className="text-sm font-medium text-[#1E4D6B] tracking-wide">
                {activeQuote.reading}
              </p>
            )}
            <p className="text-lg sm:text-xl font-semibold text-[#182230] leading-relaxed">
              “{activeQuote.translation}”
            </p>
            {showModernMeaning && (
              <p className="text-sm sm:text-[15px] text-[#4B586B] leading-relaxed pt-1">
                {activeQuote.modernMeaning}
              </p>
            )}
          </div>
        </section>

        {/* Right: Hanja Character Dictionary Inspector */}
        <aside
          aria-label="선택한 한자 해설"
          className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5">
            <div className="flex items-center gap-2 text-xs text-[#5A677A] tabular-nums">
              <span>한자 풀이</span>
              <span aria-hidden="true">·</span>
              <span>
                {selectedTokenIdx + 1} / {activeQuote.tokens.length}자
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleStepToken(-1)}
                disabled={selectedTokenIdx === 0}
                aria-label="이전 한자"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-[#182230] hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleStepToken(1)}
                disabled={selectedTokenIdx === activeQuote.tokens.length - 1}
                aria-label="다음 한자"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-[#182230] hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-start gap-5">
            {/* Traditional calligraphy crosshair box */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-lg border border-slate-300 bg-[#FAFBFD] flex items-center justify-center overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 border-t border-dashed border-slate-200"
              />
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-1/2 border-l border-dashed border-slate-200"
              />
              <span className="relative font-hanja text-5xl sm:text-6xl font-bold text-[#182230] leading-none">
                {activeToken.char}
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-2.5">
              <div>
                <p className="text-xs text-[#5A677A]">음과 훈</p>
                <p className="text-xl font-bold text-[#182230] mt-0.5">
                  {activeToken.meaning}{' '}
                  <span className="text-[#1E4D6B]">{activeToken.sound}</span>
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs pt-1">
                <div>
                  <dt className="text-[#5A677A]">부수</dt>
                  <dd className="font-medium text-[#182230] mt-0.5">
                    {activeToken.radical}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5A677A]">총획 · 풀이순서</dt>
                  <dd className="font-medium text-[#182230] mt-0.5 tabular-nums">
                    {activeToken.strokes}획 · {activeToken.orderIndex}번째
                  </dd>
                </div>
                <div className="col-span-2 pt-1">
                  <dt className="text-[#5A677A]">문장 성분 / 품사</dt>
                  <dd className="font-semibold text-[#1E4D6B] mt-0.5">
                    {activeToken.role}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {activeToken.note && (
            <div className="rounded-lg bg-[#F4F7FA] px-4 py-3 text-sm text-[#334155] leading-relaxed">
              <span className="font-semibold text-[#1E4D6B] mr-1.5">핵심 참고</span>
              {activeToken.note}
            </div>
          )}
        </aside>
      </div>

      {/* Grammar & Reading Points Section */}
      <section aria-label="핵심 문법 및 독음 포인트" className="pt-2 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#1E4D6B]" />
          <h3 className="text-lg font-bold text-[#182230]">
            이 차시의 핵심 문법과 독음
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {lesson.grammarPoints.map((point, idx) => (
            <article
              key={point.pattern}
              className="bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="text-xs text-[#5A677A] tabular-nums">
                  0{idx + 1}. {point.meaning}
                </div>
                <h4 className="font-hanja text-lg font-bold text-[#182230]">
                  {point.pattern}
                </h4>
                <p className="text-xs font-medium text-[#1E4D6B]">
                  {point.reading}
                </p>
                <p className="text-sm text-[#4B586B] leading-relaxed pt-1">
                  {point.explanation}
                </p>
              </div>
              <div className="border-t border-slate-100 pt-3 text-xs font-medium text-[#182230]">
                예) {point.example}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom Step Action */}
      <div className="flex items-center justify-between border-t border-slate-200 pt-5">
        <p className="text-sm text-[#5A677A]">
          원문의 한자와 문법을 살펴보았다면 시뮬레이션으로 직접 체험해 보세요.
        </p>
        <button
          type="button"
          onClick={onNextTab}
          className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E4D6B] text-white text-sm font-semibold hover:bg-[#163B52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          시뮬레이션으로 이동
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
