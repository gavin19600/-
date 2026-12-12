import { useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, Scale } from 'lucide-react';

interface MetaStatement {
  id: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

const META_STATEMENTS: MetaStatement[] = [
  {
    id: 'm1',
    statement: '「不知爲不知」에서 「不知」는 "불지"가 아니라 "부지"로 읽는다.',
    isTrue: true,
    explanation: '맞습니다. 「不」 뒤에 ㄷ·ㅈ 소리가 오면 "부"로 읽습니다.',
  },
  {
    id: 'm2',
    statement: '「學而不思則罔」의 「而」는 "배우고 그리고"처럼 순접으로 쓰였다.',
    isTrue: false,
    explanation: '틀립니다. 여기서는 앞뒤가 대조되는 역접("배우기만 하고[그러나] 생각하지 않으면")입니다.',
  },
  {
    id: 'm3',
    statement: '「思而不學則殆」에서 「殆」는 "어둡다"가 아니라 "위태롭다"는 뜻이다.',
    isTrue: true,
    explanation: '맞습니다. 어둡다는 뜻은 「罔(망)」, 위태롭다는 뜻은 「殆(태)」입니다.',
  },
  {
    id: 'm4',
    statement: '「是知也」에서 「是」는 "옳다"라는 서술어로 쓰였다.',
    isTrue: false,
    explanation: '틀립니다. 여기서는 앞 절 전체를 가리키는 지시대명사 "이것"으로 쓰였습니다.',
  },
];

type MetaStepState =
  | { stage: 'choose' }
  | { stage: 'verify' }
  | { stage: 'done'; outcome: 'honest_unknown' | 'true_know' | 'overconfident'; userGuess?: boolean };

export function Lesson2Sim() {
  const [mode, setMode] = useState<'balance' | 'meta'>('balance');
  const [hak, setHak] = useState(50);
  const [sa, setSa] = useState(50);

  const [metaStates, setMetaStates] = useState<Record<string, MetaStepState>>(() =>
    Object.fromEntries(META_STATEMENTS.map((s) => [s.id, { stage: 'choose' }]))
  );

  // Determine balance diagnosis
  const diff = hak - sa; // positive = heavy 學, negative = heavy 思
  const tiltDeg = Math.max(-18, Math.min(18, -diff * 0.22));

  let diagnosis = {
    hanja: '通達',
    title: '학사병진 (學思竝進) — 균형 잡힌 배움',
    status: '● 균형 양호',
    tone: 'text-[#1F6E5C]',
    detail:
      '배움(學)으로 탄탄한 지식을 쌓고 생각(思)으로 스스로 원리를 탐구하고 있습니다. 공자가 강조한 이상적인 학습 상태입니다.',
  };

  if (hak < 40 && sa < 40) {
    diagnosis = {
      hanja: '未熟',
      title: '배움과 생각이 모두 부족한 상태',
      status: '▲ 보완 필요',
      tone: 'text-[#B83A2D]',
      detail:
        '기초 자료 학습(學)과 스스로 질문하기(思)를 모두 늘려야 배움이 시작됩니다.',
    };
  } else if (hak >= 55 && sa < 45) {
    diagnosis = {
      hanja: '罔',
      title: '학이불사즉망 (學而不思則罔) — 어둡고 얻는 것이 없음',
      status: '▲ 사색 부족',
      tone: 'text-[#B83A2D]',
      detail:
        '지식을 많이 암기하지만 "왜 그럴까?"를 스스로 따져 보지 않아 응용 문제나 낯선 상황 앞에서 막히게 됩니다.',
    };
  } else if (sa >= 55 && hak < 45) {
    diagnosis = {
      hanja: '殆',
      title: '사이불학즉태 (思而不學則殆) — 독단에 빠져 위태로움',
      status: '▲ 배움 부족',
      tone: 'text-[#B83A2D]',
      detail:
        '근거가 되는 개념이나 사실 학습 없이 자기 추측만 앞세워 잘못된 결론에 빠질 위험이 큽니다.',
    };
  } else if (Math.abs(diff) > 25) {
    diagnosis = {
      hanja: '偏重',
      title: diff > 0 ? '배움(學) 쪽으로 다소 치우침' : '생각(思) 쪽으로 다소 치우침',
      status: '◆ 균형 조정 권장',
      tone: 'text-[#1E4D6B]',
      detail:
        diff > 0
          ? '익힌 내용을 자기 말로 요약하고 질문을 만들어 보며 생각(思)의 비중을 높여 보세요.'
          : '떠올린 생각이 맞는지 교과서와 근거 자료로 확인하며 배움(學)을 보강해 보세요.',
    };
  }

  // Coordinate for 2D quadrant SVG (x: hak 0..100 -> 45..335, y: sa 0..100 -> 215..35)
  const dotX = 45 + (hak / 100) * 290;
  const dotY = 215 - (sa / 100) * 180;

  const handleMetaChoice = (id: string, knows: boolean) => {
    setMetaStates((prev) => ({
      ...prev,
      [id]: knows ? { stage: 'verify' } : { stage: 'done', outcome: 'honest_unknown' },
    }));
  };

  const handleMetaVerify = (stmt: MetaStatement, guess: boolean) => {
    const isCorrect = guess === stmt.isTrue;
    setMetaStates((prev) => ({
      ...prev,
      [stmt.id]: {
        stage: 'done',
        outcome: isCorrect ? 'true_know' : 'overconfident',
        userGuess: guess,
      },
    }));
  };

  const handleResetMeta = () => {
    setMetaStates(
      Object.fromEntries(META_STATEMENTS.map((s) => [s.id, { stage: 'choose' }]))
    );
  };

  const completedCount = Object.values(metaStates).filter((s) => s.stage === 'done').length;
  const honestCount = Object.values(metaStates).filter(
    (s) => s.stage === 'done' && (s.outcome === 'true_know' || s.outcome === 'honest_unknown')
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="inline-flex items-center gap-1 rounded-lg bg-[#EEF1F5] p-1">
          <button
            type="button"
            onClick={() => setMode('balance')}
            className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'balance'
                ? 'bg-white text-[#182230] shadow-xs'
                : 'text-[#4B586B] hover:text-[#182230]'
            }`}
          >
            실험 1. 학(學)·사(思) 균형 저울
          </button>
          <button
            type="button"
            onClick={() => setMode('meta')}
            className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'meta'
                ? 'bg-white text-[#182230] shadow-xs'
                : 'text-[#4B586B] hover:text-[#182230]'
            }`}
          >
            실험 2. 지지위지지 메타인지 판별
          </button>
        </div>

        <p className="text-xs text-[#5A677A]">
          {mode === 'balance'
            ? '배움(學)과 생각(思)의 비율을 움직여 罔·殆·通達의 변화를 확인합니다.'
            : '안다고 생각한 것이 진짜 앎인지 스스로 점검해 봅니다.'}
        </p>
      </div>

      {mode === 'balance' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Interactive Stage: 2D Quadrant + Balance Scale */}
          <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#182230]">
                <Scale className="w-4 h-4 text-[#1E4D6B]" />
                <span>학(學) · 사(思) 사분면 진단판</span>
              </div>
              <span className={`text-xs font-semibold ${diagnosis.tone}`}>
                {diagnosis.status}
              </span>
            </div>

            <svg
              viewBox="0 0 380 250"
              className="w-full h-auto rounded-lg bg-[#FAFBFD] border border-slate-200/80"
              role="img"
              aria-label="배움과 생각의 균형을 보여 주는 4분면 좌표판"
            >
              {/* Quadrant backgrounds */}
              <rect x="45" y="35" width="145" height="90" fill="#FEF2F2" opacity="0.65" />
              <rect x="190" y="35" width="145" height="90" fill="#ECFDF5" opacity="0.7" />
              <rect x="45" y="125" width="145" height="90" fill="#F1F5F9" opacity="0.7" />
              <rect x="190" y="125" width="145" height="90" fill="#FEF2F2" opacity="0.65" />

              {/* Axes */}
              <line x1="190" y1="35" x2="190" y2="215" stroke="#CBD5E1" strokeDasharray="4 4" />
              <line x1="45" y1="125" x2="335" y2="125" stroke="#CBD5E1" strokeDasharray="4 4" />
              <rect x="45" y="35" width="290" height="180" fill="none" stroke="#94A3B8" strokeWidth="1.2" />

              {/* Zone Labels */}
              <text x="117" y="76" textAnchor="middle" fontSize="15" fontWeight="700" fill="#991B1B">
                殆 (위태로움)
              </text>
              <text x="117" y="94" textAnchor="middle" fontSize="10" fill="#7F1D1D">
                생각만 높고 배움 부족
              </text>

              <text x="262" y="76" textAnchor="middle" fontSize="15" fontWeight="700" fill="#166534">
                通達 (학사병진)
              </text>
              <text x="262" y="94" textAnchor="middle" fontSize="10" fill="#166534">
                배움과 생각의 조화
              </text>

              <text x="117" y="168" textAnchor="middle" fontSize="13" fontWeight="600" fill="#475569">
                기초 탐구
              </text>
              <text x="117" y="185" textAnchor="middle" fontSize="10" fill="#64748B">
                학·사 모두 보완 필요
              </text>

              <text x="262" y="168" textAnchor="middle" fontSize="15" fontWeight="700" fill="#991B1B">
                罔 (어두움)
              </text>
              <text x="262" y="185" textAnchor="middle" fontSize="10" fill="#7F1D1D">
                배움만 높고 생각 부족
              </text>

              {/* Axis Titles */}
              <text x="190" y="238" textAnchor="middle" fontSize="11" fontWeight="600" fill="#182230">
                배움 (學) →
              </text>
              <text
                x="18"
                y="125"
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#182230"
                transform="rotate(-90 18 125)"
              >
                생각 (思) →
              </text>

              {/* Dynamic Point */}
              <circle cx={dotX} cy={dotY} r="13" fill="#1E4D6B" opacity="0.16" />
              <circle cx={dotX} cy={dotY} r="6.5" fill="#1E4D6B" stroke="#FFFFFF" strokeWidth="2" />
            </svg>

            {/* Balance Beam Indicator */}
            <div className="flex items-center justify-between gap-4 border-t border-slate-200/80 pt-4">
              <div className="text-xs text-[#5A677A]">
                저울 기울기 ·{' '}
                <span className="font-semibold text-[#182230] tabular-nums">
                  學 {hak} : 思 {sa}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-hanja text-sm font-bold text-[#1E4D6B]">學</span>
                <div className="w-28 h-2 bg-slate-200 rounded-full relative overflow-visible">
                  <div
                    className="absolute inset-x-0 top-0 h-2 bg-[#1E4D6B] rounded-full transition-transform duration-150"
                    style={{ transform: `rotate(${tiltDeg}deg)` }}
                  />
                </div>
                <span className="font-hanja text-sm font-bold text-[#1E4D6B]">思</span>
              </div>
            </div>
          </div>

          {/* Right Controls & Diagnosis */}
          <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 space-y-6">
            <div className="space-y-2">
              <p className="text-xs text-[#5A677A]">사례 빠르게 불러오기</p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setHak(85);
                    setSa(20);
                  }}
                  className="min-h-[42px] px-2.5 py-2 text-xs font-medium rounded-lg border border-slate-200 hover:border-[#1E4D6B] text-[#182230] cursor-pointer whitespace-nowrap"
                >
                  암기만 (罔)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHak(20);
                    setSa(85);
                  }}
                  className="min-h-[42px] px-2.5 py-2 text-xs font-medium rounded-lg border border-slate-200 hover:border-[#1E4D6B] text-[#182230] cursor-pointer whitespace-nowrap"
                >
                  추측만 (殆)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHak(80);
                    setSa(80);
                  }}
                  className="min-h-[42px] px-2.5 py-2 text-xs font-medium rounded-lg border border-slate-200 hover:border-[#1E4D6B] text-[#182230] cursor-pointer whitespace-nowrap"
                >
                  조화 (通達)
                </button>
              </div>
            </div>

            <div className="space-y-5">
              <label className="block space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#182230]">배움의 양 (學)</span>
                  <span className="font-semibold text-[#1E4D6B] tabular-nums">{hak}점</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={hak}
                  onChange={(e) => setHak(Number(e.target.value))}
                  className="w-full scholar-slider"
                />
              </label>

              <label className="block space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#182230]">생각의 깊이 (思)</span>
                  <span className="font-semibold text-[#1E4D6B] tabular-nums">{sa}점</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sa}
                  onChange={(e) => setSa(Number(e.target.value))}
                  className="w-full scholar-slider"
                />
              </label>
            </div>

            <div className="border-t border-slate-200/80 pt-5 space-y-2">
              <div className="flex items-baseline gap-2.5">
                <span className="font-hanja text-2xl font-bold text-[#1E4D6B]">
                  {diagnosis.hanja}
                </span>
                <span className="text-sm font-bold text-[#182230]">
                  {diagnosis.title}
                </span>
              </div>
              <p className="text-sm text-[#4B586B] leading-relaxed">
                {diagnosis.detail}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200/90 rounded-xl px-5 py-4">
            <div className="text-sm text-[#334155]">
              먼저 <strong>“확실히 안다(知)”</strong>인지 <strong>“모른다(不知)”</strong>인지 솔직하게 판단해 보세요. 안다고 답하면 바로 O/X 검증이 이어집니다.
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-semibold text-[#1E4D6B] tabular-nums">
                정직한 앎(是知也): {honestCount} / {completedCount}건
              </span>
              <button
                type="button"
                onClick={handleResetMeta}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4B586B] border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                다시 점검
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {META_STATEMENTS.map((item, idx) => {
              const st = metaStates[item.id];
              return (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <span className="text-xs text-[#5A677A] tabular-nums">
                      문장 점검 0{idx + 1}
                    </span>
                    <p className="text-base font-semibold text-[#182230] leading-relaxed">
                      {item.statement}
                    </p>
                  </div>

                  {st.stage === 'choose' && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleMetaChoice(item.id, true)}
                        className="min-h-[46px] px-3 py-2 rounded-lg bg-[#1E4D6B] text-white text-sm font-medium hover:bg-[#163B52] cursor-pointer"
                      >
                        확실히 안다 (知)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMetaChoice(item.id, false)}
                        className="min-h-[46px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-[#182230] text-sm font-medium hover:bg-slate-50 cursor-pointer"
                      >
                        잘 모른다 (不知)
                      </button>
                    </div>
                  )}

                  {st.stage === 'verify' && (
                    <div className="space-y-2.5 rounded-lg bg-[#F6F8FA] p-3.5">
                      <p className="text-xs font-semibold text-[#1E4D6B]">
                        안다고 선택했습니다! 이 설명은 맞을까요(O), 틀릴까요(X)?
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleMetaVerify(item, true)}
                          className="min-h-[44px] rounded-lg border border-slate-300 bg-white font-bold text-[#182230] hover:border-[#1E4D6B] cursor-pointer"
                        >
                          O (맞다)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMetaVerify(item, false)}
                          className="min-h-[44px] rounded-lg border border-slate-300 bg-white font-bold text-[#182230] hover:border-[#1E4D6B] cursor-pointer"
                        >
                          X (틀리다)
                        </button>
                      </div>
                    </div>
                  )}

                  {st.stage === 'done' && (
                    <div
                      className={`rounded-lg p-3.5 text-sm space-y-1.5 ${
                        st.outcome === 'overconfident'
                          ? 'bg-[#FEF2F2] text-[#7F1D1D]'
                          : 'bg-[#ECFDF5] text-[#14532D]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-semibold">
                        {st.outcome === 'overconfident' ? (
                          <>
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>안다고 착각함 (재점검 필요)</span>
                          </>
                        ) : st.outcome === 'honest_unknown' ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>不知爲不知 — 모르는 것을 솔직히 인정함 (是知也)</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>知之爲知之 — 정확히 알고 있음 (是知也)</span>
                          </>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed opacity-90">
                        {item.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
