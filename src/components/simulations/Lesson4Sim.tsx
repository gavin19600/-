import { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, ShieldAlert } from 'lucide-react';

interface EmpathyDilemma {
  id: string;
  title: string;
  selfView: string;
  otherView: string;
  action: string;
  seoAlternative: string;
}

const DILEMMAS: EmpathyDilemma[] = [
  {
    id: 'd1',
    title: '단체 채팅방 사진 공유',
    selfView: '장난삼아 친구의 웃긴 실수 사진을 반 단체방에 올리면 다 같이 웃을 것 같다.',
    otherView: '내 동의 없이 부끄러운 사진이 여러 사람에게 퍼지면 매우 당황스럽고 상처받는다.',
    action: '동의 없이 친구의 실수 사진 공유하기',
    seoAlternative: '먼저 당사자의 입장을 헤아려 올리지 않거나 반드시 동의를 구한다.',
  },
  {
    id: 'd2',
    title: '모둠 과제 역할 분담',
    selfView: '자료 조사와 발표 준비가 귀찮으니 어려운 부분만 다른 친구에게 미루고 싶다.',
    otherView: '혼자 과중한 분량을 떠안으면 불공정하게 느껴지고 모둠에 대한 신뢰가 무너진다.',
    action: '어려운 역할만 남에게 떠넘기기',
    seoAlternative: '내가 맡기 싫은 일은 남도 부담스러우므로 공정하게 나누어 함께 책임진다.',
  },
  {
    id: 'd3',
    title: '수업·자습 시간 잡담',
    selfView: '지금 당장 궁금한 이야기가 있어서 옆자리 친구에게 계속 말을 걸고 싶다.',
    otherView: '집중해서 공부해야 할 때 자꾸 말을 걸면 흐름이 끊겨 스트레스를 받는다.',
    action: '집중하는 친구의 자습 방해하기',
    seoAlternative: '쉬는 시간까지 기다렸다가 서로 여유가 있을 때 이야기를 나눈다.',
  },
];

interface MistakeChoice {
  label: string;
  trustDelta: number;
  summary: string;
  isConfucian: boolean;
}

const MISTAKE_CHOICES: MistakeChoice[] = [
  {
    label: '체면이 상하므로 모른 척 넘어가거나 변명한다',
    trustDelta: -25,
    summary: '잘못을 고치기를 꺼리면(憚改) 작은 실수가 신뢰 하락으로 이어집니다.',
    isConfucian: false,
  },
  {
    label: '過則勿憚改 — 실수를 즉시 인정하고 사과한 뒤 바로 고친다',
    trustDelta: +25,
    summary: '잘못을 숨기지 않고 기꺼이 고치는 용기가 오히려 더 깊은 신뢰를 쌓습니다.',
    isConfucian: true,
  },
];

export function Lesson4Sim() {
  const [mode, setMode] = useState<'empathy' | 'correct'>('empathy');
  const [dilemmaIdx, setDilemmaIdx] = useState(0);
  const [perspective, setPerspective] = useState<'self' | 'other'>('self');
  const [desireRating, setDesireRating] = useState(15); // 0 = 매우 원하지 않음 (不欲), 100 = 원함 (欲)

  // Mode B state
  const [trustScore, setTrustScore] = useState(65);
  const [mistakeFeedback, setMistakeFeedback] = useState(
    '실수를 저질렀을 때의 대응을 선택해 신뢰도 변화를 확인해 보세요.'
  );
  const [lastWasConfucian, setLastWasConfucian] = useState<boolean | null>(null);

  const dilemma = DILEMMAS[dilemmaIdx];
  const isUnwanted = desireRating < 50;

  const handleSelectDilemma = (idx: number) => {
    setDilemmaIdx(idx);
    setPerspective('self');
    setDesireRating(15);
  };

  const handleMistakeChoice = (choice: MistakeChoice) => {
    setTrustScore((prev) => Math.max(10, Math.min(100, prev + choice.trustDelta)));
    setMistakeFeedback(choice.summary);
    setLastWasConfucian(choice.isConfucian);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="inline-flex items-center gap-1 rounded-lg bg-[#EEF1F5] p-1">
          <button
            type="button"
            onClick={() => setMode('empathy')}
            className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'empathy'
                ? 'bg-white text-[#182230] shadow-xs'
                : 'text-[#4B586B] hover:text-[#182230]'
            }`}
          >
            실험 1. 서(恕) 역지사지 관점 전환
          </button>
          <button
            type="button"
            onClick={() => setMode('correct')}
            className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'correct'
                ? 'bg-white text-[#182230] shadow-xs'
                : 'text-[#4B586B] hover:text-[#182230]'
            }`}
          >
            실험 2. 문장 구조 & 과즉물탄개
          </button>
        </div>

        <p className="text-xs text-[#5A677A]">
          {mode === 'empathy'
            ? '나(己)와 남(人)의 처지를 바꾸어 보며 「己所不欲 勿施於人」을 판단합니다.'
            : '어조사 所·勿·於의 결합 원리와 실수 대처에 따른 신뢰 변화를 체험합니다.'}
        </p>
      </div>

      {mode === 'empathy' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Interactive Empathy Mirror */}
          <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {DILEMMAS.map((d, idx) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handleSelectDilemma(idx)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    dilemmaIdx === idx
                      ? 'bg-[#1E4D6B] text-white border-[#1E4D6B]'
                      : 'bg-white text-[#4B586B] border-slate-200 hover:border-slate-300'
                  }`}
                >
                  상황 {idx + 1}: {d.title}
                </button>
              ))}
            </div>

            {/* Perspective Switcher */}
            <div className="rounded-xl bg-[#F6F8FA] border border-slate-200/80 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1E4D6B]">
                  현재 시점: {perspective === 'self' ? '나 (己)의 입장' : '상대방 (人)의 입장'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPerspective((p) => (p === 'self' ? 'other' : 'self'))
                  }
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1E4D6B] text-white text-xs font-semibold hover:bg-[#163B52] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  역지사지 관점 전환 ({perspective === 'self' ? '人으로 보기' : '己로 보기'})
                </button>
              </div>

              <p className="text-base font-semibold text-[#182230] leading-relaxed">
                “{perspective === 'self' ? dilemma.selfView : dilemma.otherView}”
              </p>

              {/* SVG Mirror Ripples */}
              <svg
                viewBox="0 0 380 110"
                className="w-full h-auto"
                role="img"
                aria-label="나와 남의 마음 거울 도식"
              >
                <circle
                  cx="85"
                  cy="55"
                  r="34"
                  fill={perspective === 'self' ? '#1E4D6B' : '#FFFFFF'}
                  stroke="#1E4D6B"
                  strokeWidth="2"
                />
                <text
                  x="85"
                  y="52"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="700"
                  fill={perspective === 'self' ? '#FFFFFF' : '#182230'}
                >
                  己 (나)
                </text>
                <text
                  x="85"
                  y="70"
                  textAnchor="middle"
                  fontSize="10"
                  fill={perspective === 'self' ? '#E2E8F0' : '#5A677A'}
                >
                  행동하는 쪽
                </text>

                {/* Center character 恕 */}
                <line
                  x1="125"
                  y1="55"
                  x2="255"
                  y2="55"
                  stroke={isUnwanted ? '#B83A2D' : '#1F6E5C'}
                  strokeWidth="2"
                  strokeDasharray={isUnwanted ? '5 4' : 'none'}
                />
                <circle
                  cx="190"
                  cy="55"
                  r="24"
                  fill="#FFFFFF"
                  stroke={isUnwanted ? '#B83A2D' : '#1F6E5C'}
                  strokeWidth="2"
                />
                <text
                  x="190"
                  y="60"
                  textAnchor="middle"
                  fontSize="18"
                  fontWeight="700"
                  fill={isUnwanted ? '#B83A2D' : '#1F6E5C'}
                >
                  恕
                </text>

                <circle
                  cx="295"
                  cy="55"
                  r="34"
                  fill={perspective === 'other' ? '#1E4D6B' : '#FFFFFF'}
                  stroke="#1E4D6B"
                  strokeWidth="2"
                />
                <text
                  x="295"
                  y="52"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="700"
                  fill={perspective === 'other' ? '#FFFFFF' : '#182230'}
                >
                  人 (남)
                </text>
                <text
                  x="295"
                  y="70"
                  textAnchor="middle"
                  fontSize="10"
                  fill={perspective === 'other' ? '#E2E8F0' : '#5A677A'}
                >
                  겪는 쪽
                </text>
              </svg>
            </div>
          </div>

          {/* Right Decision Judge */}
          <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
            <div className="space-y-1">
              <p className="text-xs text-[#5A677A]">검토할 행동</p>
              <p className="text-base font-bold text-[#182230]">{dilemma.action}</p>
            </div>

            <label className="block space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#182230]">
                  내가 반대로 겪는다면 원하는가?
                </span>
                <span className="font-semibold text-[#1E4D6B] tabular-nums">
                  {desireRating}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={desireRating}
                onChange={(e) => setDesireRating(Number(e.target.value))}
                className="w-full scholar-slider"
              />
              <div className="flex justify-between text-[11px] text-[#5A677A]">
                <span>원하지 않음 (己所不欲)</span>
                <span>기꺼이 원함 (己所欲)</span>
              </div>
            </label>

            <div
              className={`rounded-xl p-4 space-y-2 ${
                isUnwanted
                  ? 'bg-[#FEF2F2] text-[#7F1D1D]'
                  : 'bg-[#ECFDF5] text-[#14532D]'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                {isUnwanted ? (
                  <>
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>勿施於人 — 남에게 행하지 말라</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>상대방도 존중할 수 있는지 다시 확인하세요</span>
                  </>
                )}
              </div>
              <p className="text-xs leading-relaxed">
                {isUnwanted
                  ? `내가 당하기 싫은 일(己所不欲)이므로 남에게 베풀어서는 안 됩니다. 대안: ${dilemma.seoAlternative}`
                  : '관점 전환 버튼을 눌러 상대방(人)의 처지에서도 정말 기꺼이 받아들일 일인지 점검해 보세요.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Sentence Structure Diagram of 己所不欲 勿施於人 */}
          <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
            <h4 className="text-base font-bold text-[#182230]">
              「己所不欲 勿施於人」 문장 구조 분해
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-[#F6F8FA] p-4 space-y-1">
                <div className="font-hanja text-2xl font-bold text-[#182230]">己</div>
                <div className="text-xs font-semibold text-[#1E4D6B]">주어 (자기가)</div>
                <p className="text-xs text-[#4B586B]">왼쪽이 열린 「몸 기」</p>
              </div>
              <div className="rounded-lg bg-[#F6F8FA] p-4 space-y-1">
                <div className="font-hanja text-2xl font-bold text-[#182230]">所不欲</div>
                <div className="text-xs font-semibold text-[#1E4D6B]">
                  所 + 동사 (원하지 않는 바를)
                </div>
                <p className="text-xs text-[#4B586B]">所가 뒤의 동사를 명사화</p>
              </div>
              <div className="rounded-lg bg-[#F6F8FA] p-4 space-y-1">
                <div className="font-hanja text-2xl font-bold text-[#182230]">於人</div>
                <div className="text-xs font-semibold text-[#1E4D6B]">
                  전치사구 (남에게)
                </div>
                <p className="text-xs text-[#4B586B]">於(~에게) + 人(남)</p>
              </div>
              <div className="rounded-lg bg-[#F6F8FA] p-4 space-y-1">
                <div className="font-hanja text-2xl font-bold text-[#182230]">勿施</div>
                <div className="text-xs font-semibold text-[#1E4D6B]">
                  금지 + 서술어 (베풀지 말라)
                </div>
                <p className="text-xs text-[#4B586B]">勿(~하지 말라)이 끝으로 이동</p>
              </div>
            </div>
          </div>

          {/* Right: 過則勿憚改 Trust Simulator */}
          <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-[#182230]">
                「過則勿憚改」 실수 대응 실험
              </h4>
              <span className="text-sm font-bold text-[#1E4D6B] tabular-nums">
                신뢰 지수 {trustScore}점
              </span>
            </div>

            <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  trustScore >= 60 ? 'bg-[#1F6E5C]' : 'bg-[#B83A2D]'
                }`}
                style={{ width: `${trustScore}%` }}
              />
            </div>

            <p className="text-sm text-[#4B586B]">
              상황: 모둠 발표 도중 내가 잘못된 통계를 적어 넣은 실수(過)를 뒤늦게 발견했습니다. 어떻게 대응할까요?
            </p>

            <div className="space-y-2.5">
              {MISTAKE_CHOICES.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => handleMistakeChoice(c)}
                  className="w-full min-h-[50px] px-4 py-3 rounded-xl border border-slate-300 bg-white text-left text-sm font-medium text-[#182230] hover:border-[#1E4D6B] hover:bg-[#F6F8FA] transition-colors cursor-pointer"
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div
              className={`rounded-lg p-3.5 text-sm leading-relaxed ${
                lastWasConfucian === true
                  ? 'bg-[#ECFDF5] text-[#14532D]'
                  : lastWasConfucian === false
                    ? 'bg-[#FEF2F2] text-[#7F1D1D]'
                    : 'bg-[#F4F7FA] text-[#334155]'
              }`}
            >
              {mistakeFeedback}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
