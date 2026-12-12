import { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';

interface OrderChunk {
  id: string;
  hanja: string;
  reading: string;
  korean: string;
  role: string;
  correctStep: number; // 1-based
}

const SENTENCE_PUZZLES: {
  id: string;
  title: string;
  fullHanja: string;
  fullKorean: string;
  tip: string;
  chunks: OrderChunk[];
}[] = [
  {
    id: 'hak',
    title: '學而時習之 不亦說乎',
    fullHanja: '學 而 時 習 之 不亦說乎',
    fullKorean: '배우고 그리고 때때로 그것을 익히면 또한 기쁘지 아니한가',
    tip: '술목 구조 「習之」는 목적어 「之(그것을)」를 서술어 「習(익히면)」보다 먼저 풀이합니다.',
    chunks: [
      { id: 'c1', hanja: '學', reading: '학', korean: '배우고', role: '서술어', correctStep: 1 },
      { id: 'c2', hanja: '而', reading: '이', korean: '그리고', role: '순접 접속사', correctStep: 2 },
      { id: 'c3', hanja: '時', reading: '시', korean: '때때로', role: '부사어', correctStep: 3 },
      { id: 'c4', hanja: '習', reading: '습', korean: '익히면', role: '서술어', correctStep: 5 },
      { id: 'c5', hanja: '之', reading: '지', korean: '그것을', role: '목적어', correctStep: 4 },
      { id: 'c6', hanja: '不亦說乎', reading: '불역열호', korean: '또한 기쁘지 아니한가', role: '설의 구문', correctStep: 6 },
    ],
  },
  {
    id: 'ongo',
    title: '溫故而知新 可以爲師矣',
    fullHanja: '溫 故 而 知 新 爲 師',
    fullKorean: '옛것을 익히고 그리고 새것을 알면 스승이 될 수 있다',
    tip: '「溫故(옛것을 익히고)」, 「知新(새것을 알면)」, 「爲師(스승이 되다)」 모두 뒤의 목적어·보어를 먼저 풀이합니다.',
    chunks: [
      { id: 'o1', hanja: '溫', reading: '온', korean: '익히고', role: '서술어', correctStep: 2 },
      { id: 'o2', hanja: '故', reading: '고', korean: '옛것을', role: '목적어', correctStep: 1 },
      { id: 'o3', hanja: '而', reading: '이', korean: '그리고', role: '순접 접속사', correctStep: 3 },
      { id: 'o4', hanja: '知', reading: '지', korean: '알면', role: '서술어', correctStep: 5 },
      { id: 'o5', hanja: '新', reading: '신', korean: '새것을', role: '목적어', correctStep: 4 },
      { id: 'o6', hanja: '師', reading: '사', korean: '스승이', role: '보어', correctStep: 6 },
      { id: 'o7', hanja: '可以爲矣', reading: '가이위의', korean: '될 수 있다', role: '조동사+서술어', correctStep: 7 },
    ],
  },
];

export function Lesson1Sim() {
  const [mode, setMode] = useState<'order' | 'curve'>('order');
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'idle' | 'ok' | 'hint'; text: string }>({
    type: 'idle',
    text: '아래 한자 어절을 우리말 풀이 순서대로 하나씩 눌러 문장을 완성해 보세요.',
  });

  // Curve simulator state
  const [studyLevel, setStudyLevel] = useState(70); // 學
  const [practiceLevel, setPracticeLevel] = useState(65); // 時習
  const [reviewOldLevel, setReviewOldLevel] = useState(60); // 溫故

  const puzzle = SENTENCE_PUZZLES[puzzleIdx];
  const isCompleted = selectedIds.length === puzzle.chunks.length;

  const handleSelectPuzzle = (idx: number) => {
    setPuzzleIdx(idx);
    setSelectedIds([]);
    setFeedback({
      type: 'idle',
      text: '아래 한자 어절을 우리말 풀이 순서대로 하나씩 눌러 문장을 완성해 보세요.',
    });
  };

  const handleChunkClick = (chunk: OrderChunk) => {
    if (selectedIds.includes(chunk.id)) return;
    const expectedStep = selectedIds.length + 1;
    if (chunk.correctStep === expectedStep) {
      const next = [...selectedIds, chunk.id];
      setSelectedIds(next);
      if (next.length === puzzle.chunks.length) {
        setFeedback({
          type: 'ok',
          text: `완성! “${puzzle.fullKorean}” — 한문의 술목(서술어+목적어) 어순 차이를 정확히 적용했습니다.`,
        });
      } else {
        setFeedback({
          type: 'ok',
          text: `정확합니다! ${expectedStep}단계: 「${chunk.hanja}」 → “${chunk.korean}” (${chunk.role})`,
        });
      }
    } else {
      const expectedChunk = puzzle.chunks.find((c) => c.correctStep === expectedStep);
      setFeedback({
        type: 'hint',
        text: `잠깐! 지금은 ${expectedStep}번째 풀이 차례입니다. (${expectedChunk?.role}에 해당하는 어절을 먼저 찾아보세요. 힌트: “${expectedChunk?.korean}”)`,
      });
    }
  };

  const handleResetPuzzle = () => {
    setSelectedIds([]);
    setFeedback({
      type: 'idle',
      text: '다시 시작합니다. 우리말 풀이 순서대로 한자 어절을 눌러 보세요.',
    });
  };

  // Mastery calculations for Mode B
  const joyIndex = Math.round(studyLevel * 0.4 + practiceLevel * 0.6);
  const newInsightIndex = Math.round(studyLevel * 0.3 + practiceLevel * 0.3 + reviewOldLevel * 0.4);
  const masteryScore = Math.round((joyIndex + newInsightIndex) / 2);

  let masteryStage = {
    label: '초학 단계 (初學)',
    status: '▲ 보완 필요',
    desc: '배움(學)에 비해 반복 익힘(時習)과 옛것 되새김(溫故)이 부족해 배운 내용이 쉽게 흐려집니다.',
    tone: 'text-[#B83A2D]',
  };
  if (masteryScore >= 78 && practiceLevel >= 65 && reviewOldLevel >= 65) {
    masteryStage = {
      label: '온고지신 통달 (可以爲師)',
      status: '● 통달 도달',
      desc: '배우고 때때로 익히며 옛 원리를 새 지식에 연결해, 남을 가르칠 수 있는 경지에 이르렀습니다.',
      tone: 'text-[#1F6E5C]',
    };
  } else if (masteryScore >= 52) {
    masteryStage = {
      label: '습득과 확장 단계 (時習)',
      status: '◆ 성장 중',
      desc: '배운 내용을 꾸준히 익히며 즐거움을 느끼는 단계입니다. 옛것(溫故)을 더 되새기면 새로운 깨달음이 커집니다.',
      tone: 'text-[#1E4D6B]',
    };
  }

  // Generate SVG path points for retention curve (days 0..7)
  const buildCurvePath = (retentionFactor: number) => {
    const pts: string[] = [];
    for (let day = 0; day <= 7; day++) {
      const x = 40 + (day / 7) * 320;
      const decay = Math.exp(-day * (0.42 - retentionFactor * 0.34));
      const boost = retentionFactor > 0.5 && day > 0 ? Math.min(0.22, (retentionFactor - 0.4) * 0.35 * (day / 7)) : 0;
      const value = Math.min(1, Math.max(0.12, (studyLevel / 100) * (decay + boost)));
      const y = 175 - value * 135;
      pts.push(`${day === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const baselinePath = buildCurvePath(0.1);
  const activePath = buildCurvePath((practiceLevel * 0.6 + reviewOldLevel * 0.4) / 100);

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="inline-flex items-center gap-1 rounded-lg bg-[#EEF1F5] p-1">
          <button
            type="button"
            onClick={() => setMode('order')}
            className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'order'
                ? 'bg-white text-[#182230] shadow-xs'
                : 'text-[#4B586B] hover:text-[#182230]'
            }`}
          >
            실험 1. 한문 풀이 순서 조립
          </button>
          <button
            type="button"
            onClick={() => setMode('curve')}
            className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'curve'
                ? 'bg-white text-[#182230] shadow-xs'
                : 'text-[#4B586B] hover:text-[#182230]'
            }`}
          >
            실험 2. 학·습·온고 숙달 모델
          </button>
        </div>

        <p className="text-xs text-[#5A677A]">
          {mode === 'order'
            ? '한문 어순과 우리말 풀이 순서의 차이를 직접 조립해 봅니다.'
            : '배움(學)·익힘(時習)·되새김(溫故) 비율에 따른 이해도 변화를 관찰합니다.'}
        </p>
      </div>

      {mode === 'order' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Stage */}
          <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5">
                {SENTENCE_PUZZLES.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPuzzle(idx)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      puzzleIdx === idx
                        ? 'bg-[#1E4D6B] text-white border-[#1E4D6B]'
                        : 'bg-white text-[#4B586B] border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    문장 {idx + 1}: {p.title.split(' ')[0]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleResetPuzzle}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4B586B] border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                초기화
              </button>
            </div>

            {/* Original Hanmun Order Reference */}
            <div className="space-y-2">
              <p className="text-xs text-[#5A677A]">원문 순서 (눌러서 우리말 풀이 순서대로 조립)</p>
              <div className="flex flex-wrap gap-2.5">
                {puzzle.chunks.map((chunk) => {
                  const chosenOrder = selectedIds.indexOf(chunk.id) + 1;
                  const isUsed = chosenOrder > 0;
                  return (
                    <button
                      key={chunk.id}
                      type="button"
                      onClick={() => handleChunkClick(chunk)}
                      disabled={isUsed}
                      className={`relative min-w-[74px] min-h-[76px] px-3.5 py-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                        isUsed
                          ? 'bg-[#EEF1F5] border-slate-200 text-slate-400 cursor-default'
                          : 'bg-white border-slate-300 text-[#182230] hover:border-[#1E4D6B] hover:-translate-y-0.5 active:scale-95'
                      }`}
                    >
                      {isUsed && (
                        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#1E4D6B] text-white text-xs font-bold tabular-nums inline-flex items-center justify-center">
                          {chosenOrder}
                        </span>
                      )}
                      <div className="font-hanja text-2xl font-bold leading-none">
                        {chunk.hanja}
                      </div>
                      <div className="text-xs mt-1.5 text-[#5A677A]">{chunk.reading}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Assembled Korean Order Track */}
            <div className="border-t border-slate-200/80 pt-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#5A677A]">
                <span>우리말 풀이 조립 결과</span>
                <span className="tabular-nums">
                  {selectedIds.length} / {puzzle.chunks.length} 어절
                </span>
              </div>
              <div className="min-h-[86px] rounded-xl bg-[#F6F8FA] border border-dashed border-slate-300 p-4 flex flex-wrap items-center gap-2">
                {selectedIds.length === 0 ? (
                  <span className="text-sm text-[#64748B]">
                    원문 한자 카드를 순서대로 누르면 여기에 우리말 풀이가 이어집니다.
                  </span>
                ) : (
                  selectedIds.map((id, idx) => {
                    const chunk = puzzle.chunks.find((c) => c.id === id)!;
                    return (
                      <div
                        key={id}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-3 py-2"
                      >
                        <span className="text-[11px] font-semibold text-[#1E4D6B] tabular-nums">
                          {idx + 1}
                        </span>
                        <span className="font-hanja text-base font-bold text-[#182230]">
                          {chunk.hanja}
                        </span>
                        <span className="text-sm font-medium text-[#334155]">
                          {chunk.korean}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right Guidance & Feedback Deck */}
          <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#182230]">
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-[#1F6E5C]" />
                ) : feedback.type === 'hint' ? (
                  <HelpCircle className="w-4 h-4 text-[#B83A2D]" />
                ) : (
                  <Sparkles className="w-4 h-4 text-[#1E4D6B]" />
                )}
                <span>
                  {isCompleted
                    ? '조립 완료'
                    : feedback.type === 'hint'
                      ? '풀이 순서 힌트'
                      : '실시간 풀이 안내'}
                </span>
              </div>
              <p
                className={`text-sm leading-relaxed rounded-lg p-4 ${
                  isCompleted
                    ? 'bg-[#ECFDF5] text-[#14532D]'
                    : feedback.type === 'hint'
                      ? 'bg-[#FEF2F2] text-[#7F1D1D]'
                      : 'bg-[#F4F7FA] text-[#334155]'
                }`}
              >
                {feedback.text}
              </p>
            </div>

            <div className="border-t border-slate-200/80 pt-4 space-y-2">
              <p className="text-xs font-semibold text-[#1E4D6B]">핵심 어순 원리</p>
              <p className="text-sm text-[#4B586B] leading-relaxed">{puzzle.tip}</p>
            </div>

            <div className="border-t border-slate-200/80 pt-4 space-y-2">
              <p className="text-xs font-semibold text-[#5A677A]">술목 도치 구조 한눈에 보기</p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-[#F8FAFC] p-3">
                  <div className="text-[#5A677A]">한문 어순</div>
                  <div className="font-hanja text-base font-bold text-[#182230] mt-1">
                    서술어 + 목적어
                  </div>
                  <div className="text-[#5A677A] mt-0.5">예: 習之 · 溫故 · 知新</div>
                </div>
                <div className="rounded-lg bg-[#F8FAFC] p-3">
                  <div className="text-[#5A677A]">우리말 풀이 순서</div>
                  <div className="text-base font-bold text-[#1E4D6B] mt-1">
                    목적어 → 서술어
                  </div>
                  <div className="text-[#5A677A] mt-0.5">예: 그것을 익히다</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Interactive Retention Chart */}
          <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-base font-bold text-[#182230]">
                  배움과 복습(時習·溫故)에 따른 기억·통달 곡선
                </h4>
                <p className="text-xs text-[#5A677A] mt-0.5">
                  점선: 배우기만 했을 때 · 실선: 현재 설정한 時習·溫故 적용 시
                </p>
              </div>
              <span className={`text-xs font-semibold ${masteryStage.tone}`}>
                {masteryStage.status}
              </span>
            </div>

            <svg
              viewBox="0 0 400 210"
              className="w-full h-auto rounded-lg bg-[#FAFBFD] border border-slate-200/80"
              role="img"
              aria-label="배움과 복습 비율에 따른 7일간 이해도 변화 그래프"
            >
              {/* Grid lines */}
              {[40, 85, 130, 175].map((y, idx) => (
                <g key={y}>
                  <line
                    x1="40"
                    y1={y}
                    x2="370"
                    y2={y}
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                  <text
                    x="32"
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="#64748B"
                  >
                    {100 - idx * 30}%
                  </text>
                </g>
              ))}
              {/* X-axis labels */}
              {['1일', '2일', '3일', '4일', '5일', '6일', '7일'].map((label, i) => (
                <text
                  key={label}
                  x={40 + ((i + 1) / 7) * 320}
                  y="196"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748B"
                >
                  {label}
                </text>
              ))}

              {/* Baseline forgetting curve */}
              <path
                d={baselinePath}
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              {/* Active curve */}
              <path
                d={activePath}
                fill="none"
                stroke="#1E4D6B"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <div className="grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-4">
              <div>
                <p className="text-xs text-[#5A677A]">배움의 기쁨 (說)</p>
                <p className="text-2xl font-bold text-[#182230] tabular-nums mt-1">
                  {joyIndex}점
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A677A]">새 깨달음 (知新)</p>
                <p className="text-2xl font-bold text-[#1E4D6B] tabular-nums mt-1">
                  {newInsightIndex}점
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A677A]">종합 숙달도</p>
                <p className="text-2xl font-bold text-[#182230] tabular-nums mt-1">
                  {masteryScore}점
                </p>
              </div>
            </div>
          </div>

          {/* Right Sliders & Live Diagnosis */}
          <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 space-y-6">
            <div className="flex items-center gap-2 text-sm font-bold text-[#182230]">
              <SlidersHorizontal className="w-4 h-4 text-[#1E4D6B]" />
              <span>학습 요소 조절</span>
            </div>

            <div className="space-y-5">
              <label className="block space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#182230]">새로운 배움 (學)</span>
                  <span className="font-semibold text-[#1E4D6B] tabular-nums">{studyLevel}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={studyLevel}
                  onChange={(e) => setStudyLevel(Number(e.target.value))}
                  className="w-full scholar-slider"
                />
              </label>

              <label className="block space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#182230]">때때로 익힘 (時習)</span>
                  <span className="font-semibold text-[#1E4D6B] tabular-nums">{practiceLevel}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={practiceLevel}
                  onChange={(e) => setPracticeLevel(Number(e.target.value))}
                  className="w-full scholar-slider"
                />
              </label>

              <label className="block space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#182230]">옛것 되새김 (溫故)</span>
                  <span className="font-semibold text-[#1E4D6B] tabular-nums">{reviewOldLevel}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={reviewOldLevel}
                  onChange={(e) => setReviewOldLevel(Number(e.target.value))}
                  className="w-full scholar-slider"
                />
              </label>
            </div>

            <div className="border-t border-slate-200/80 pt-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#182230]">
                  {masteryStage.label}
                </span>
                <span className={`text-xs font-semibold ${masteryStage.tone}`}>
                  {masteryStage.status}
                </span>
              </div>
              <p className="text-sm text-[#4B586B] leading-relaxed">
                {masteryStage.desc}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
