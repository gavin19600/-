import { useState } from 'react';
import { CheckCircle2, RotateCcw, Users } from 'lucide-react';

interface CompanionCase {
  id: string;
  actor: string;
  behavior: string;
  kind: 'good' | 'bad'; // 善者 vs 不善者
  correctAction: string;
  wrongAction: string;
  insight: string;
}

const CASES: CompanionCase[] = [
  {
    id: 'c1',
    actor: '모둠원 민수',
    behavior: '발표 자료의 출처를 하나하나 확인하고 친구들의 의견도 꼼꼼히 정리한다.',
    kind: 'good',
    correctAction: '擇其善者而從之 — 나도 자료를 검증하고 경청하는 습관을 본받아 따른다.',
    wrongAction: '혼자 잘난 척한다며 무시하고 내 방식만 고집한다.',
    insight: '어진 이의 장점(善者)을 보고 같아지려 힘쓰는 것이 견현사제(見賢思齊)입니다.',
  },
  {
    id: 'c2',
    actor: '동아리 선배',
    behavior: '실수가 생기자 상황을 살피지 않고 먼저 후배 탓부터 하며 목소리를 높인다.',
    kind: 'bad',
    correctAction: '其不善者而改之 — 나 역시 곤란할 때 남 탓을 한 적이 없는지 스스로 돌아보고 고친다.',
    wrongAction: '뒤에서 흉만 보고 정작 내 비슷한 태도는 점검하지 않는다.',
    insight: '타인의 부족함(不善者)을 비난에 그치지 않고 내자성(內自省)의 거울로 삼을 때 스승이 됩니다.',
  },
  {
    id: 'c3',
    actor: '도서관 옆자리 학생',
    behavior: '공부를 마치고 의자를 조용히 정리한 뒤 다음 사람을 위해 책상을 닦고 나간다.',
    kind: 'good',
    correctAction: '見賢思齊 — 작은 공공 예절을 지키는 태도를 나도 오늘부터 실천한다.',
    wrongAction: '굳이 저렇게까지 할 필요 없다며 지나친다.',
    insight: '일상의 사소한 선행에서도 배울 점을 찾는 눈이 열린 배움의 자세입니다.',
  },
  {
    id: 'c4',
    actor: '짝꿍 지우',
    behavior: '친구가 말하고 있는데 끝까지 듣지 않고 매번 중간에 말을 자르며 자기 이야기를 한다.',
    kind: 'bad',
    correctAction: '內自省也 — 나도 대화할 때 상대방의 말을 끊은 적이 없는지 반성하고 고친다.',
    wrongAction: '똑같이 말을 끊어서 기분을 상하게 돌려준다.',
    insight: '불편하게 느낀 타인의 행동은 곧 내가 경계해야 할 살아 있는 교훈입니다.',
  },
  {
    id: 'c5',
    actor: '체육 시간 주장',
    behavior: '경기에서 진 뒤에도 실수한 팀원을 격려하며 다음 전략을 차분히 논의한다.',
    kind: 'good',
    correctAction: '擇其善者而從之 — 결과보다 팀을 배려하는 성숙한 리더십을 본받는다.',
    wrongAction: '그냥 성격이 좋은 사람이라고 넘기고 배우려 하지 않는다.',
    insight: '훌륭한 태도를 발견했을 때 구체적으로 닮으려 마음먹는 것이 진정한 본받기입니다.',
  },
  {
    id: 'c6',
    actor: '조별 과제 동료',
    behavior: '마감 시간을 지키지 못했는데도 미리 알리지 않고 변명만 늘어놓는다.',
    kind: 'bad',
    correctAction: '其不善者而改之 — 나도 약속에 늦을 것 같을 때 미리 공유하고 책임지는 습관을 다진다.',
    wrongAction: '화가 나서 앞으로는 모둠 활동을 아예 하지 않겠다고 결심한다.',
    insight: '세 사람이 걸어가면 반드시 나의 스승이 있다는 말은 좋은 점과 아쉬운 점 모두를 포함합니다.',
  },
];

interface ResolvedCase {
  kindCorrect: boolean;
  actionCorrect: boolean;
}

export function Lesson3Sim() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [stepKind, setStepKind] = useState<'good' | 'bad' | null>(null);
  const [resolved, setResolved] = useState<Record<string, ResolvedCase>>({});
  const [message, setMessage] = useState<string>(
    '동행하는 6명의 모습을 살펴보고, 선한 점(善者)과 선하지 않은 점(不善者)을 가려 성찰 태도를 선택해 보세요.'
  );

  const activeCase = CASES[selectedIdx];
  const isCurrentResolved = Boolean(resolved[activeCase.id]);

  const goodSolved = CASES.filter((c) => c.kind === 'good' && resolved[c.id]).length;
  const badSolved = CASES.filter((c) => c.kind === 'bad' && resolved[c.id]).length;
  const totalSolved = Object.keys(resolved).length;

  const handleSelectCase = (idx: number) => {
    setSelectedIdx(idx);
    setStepKind(null);
  };

  const handleClassify = (chosen: 'good' | 'bad') => {
    if (chosen === activeCase.kind) {
      setStepKind(chosen);
      setMessage(
        chosen === 'good'
          ? '정확합니다! 본받아야 할 선한 점(善者)입니다. 이제 어떤 태도를 취할지 골라 보세요.'
          : '정확합니다! 스스로 돌아보아야 할 선하지 않은 점(不善者)입니다. 이제 성찰 태도를 골라 보세요.'
      );
    } else {
      setMessage(
        chosen === 'good'
          ? '다시 살펴보세요. 이 행동은 본받기보다 나의 태도를 점검하는 거울로 삼아야 할 점(不善者)입니다.'
          : '다시 살펴보세요. 이 행동은 배워서 따를 만한 훌륭한 점(善者)입니다.'
      );
    }
  };

  const handleChooseAction = (isRight: boolean) => {
    if (isRight) {
      setResolved((prev) => ({
        ...prev,
        [activeCase.id]: { kindCorrect: true, actionCorrect: true },
      }));
      setMessage(`스승으로 삼기 완료! ${activeCase.insight}`);
    } else {
      setMessage(
        '공자의 가르침은 남을 시기하거나 비난하는 것이 아니라, 나를 성장시키는 거울로 삼는 것입니다. 다시 선택해 보세요.'
      );
    }
  };

  const handleReset = () => {
    setResolved({});
    setSelectedIdx(0);
    setStepKind(null);
    setMessage('처음부터 다시 동행자 6명의 모습을 관찰해 보세요.');
  };

  // Determine stable option order per case so correct option isn't always first
  const showCorrectFirst = selectedIdx % 2 === 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Mirror Stage */}
      <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[#182230]">
            <Users className="w-4 h-4 text-[#1E4D6B]" />
            <span>삼인행(三人行) 성찰 거울</span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4B586B] border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            초기화
          </button>
        </div>

        {/* SVG Reflection Diagram */}
        <svg
          viewBox="0 0 360 190"
          className="w-full h-auto rounded-lg bg-[#FAFBFD] border border-slate-200/80"
          role="img"
          aria-label="선한 점 본받기와 선하지 않은 점 반성을 시각화한 삼인행 거울"
        >
          {/* Connecting arcs */}
          <path
            d="M 88 95 Q 134 55 180 95"
            fill="none"
            stroke={goodSolved > 0 ? '#1F6E5C' : '#CBD5E1'}
            strokeWidth={1.5 + goodSolved}
          />
          <path
            d="M 272 95 Q 226 55 180 95"
            fill="none"
            stroke={badSolved > 0 ? '#1E4D6B' : '#CBD5E1'}
            strokeWidth={1.5 + badSolved}
          />

          {/* Left node: 善者 */}
          <circle
            cx="82"
            cy="95"
            r={30 + goodSolved * 4}
            fill="#ECFDF5"
            stroke="#1F6E5C"
            strokeWidth="2"
          />
          <text x="82" y="92" textAnchor="middle" fontSize="14" fontWeight="700" fill="#14532D">
            善者從之
          </text>
          <text x="82" y="110" textAnchor="middle" fontSize="11" fill="#166534">
            본받기 {goodSolved}/3
          </text>

          {/* Center node: 我 (Self) */}
          <circle
            cx="180"
            cy="95"
            r="34"
            fill={totalSolved === CASES.length ? '#1E4D6B' : '#FFFFFF'}
            stroke="#1E4D6B"
            strokeWidth="2.5"
          />
          <text
            x="180"
            y="92"
            textAnchor="middle"
            fontSize="16"
            fontWeight="700"
            fill={totalSolved === CASES.length ? '#FFFFFF' : '#182230'}
          >
            我師
          </text>
          <text
            x="180"
            y="110"
            textAnchor="middle"
            fontSize="10"
            fill={totalSolved === CASES.length ? '#E2E8F0' : '#5A677A'}
          >
            {totalSolved} / {CASES.length} 달성
          </text>

          {/* Right node: 不善者 */}
          <circle
            cx="278"
            cy="95"
            r={30 + badSolved * 4}
            fill="#EFF6FF"
            stroke="#1E4D6B"
            strokeWidth="2"
          />
          <text x="278" y="92" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E3A5F">
            不善改之
          </text>
          <text x="278" y="110" textAnchor="middle" fontSize="11" fill="#1E4D6B">
            자성하기 {badSolved}/3
          </text>

          <text x="180" y="170" textAnchor="middle" fontSize="11" fill="#5A677A">
            {totalSolved === CASES.length
              ? '必有我師焉 — 모든 만남을 나의 스승으로 삼았습니다!'
              : '장점은 따르고(從之), 단점은 나를 돌아보는 거울(內自省)로 삼아 보세요.'}
          </text>
        </svg>

        {/* Companion selector grid */}
        <div className="space-y-2">
          <p className="text-xs text-[#5A677A]">관찰할 주변 인물 선택</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {CASES.map((c, idx) => {
              const done = Boolean(resolved[c.id]);
              const active = idx === selectedIdx;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectCase(idx)}
                  className={`min-h-[46px] px-3 py-2 rounded-lg border text-left text-xs font-medium transition-colors cursor-pointer flex items-center justify-between gap-1.5 ${
                    active
                      ? 'bg-[#1E4D6B] text-white border-[#1E4D6B]'
                      : done
                        ? 'bg-[#F0FDF4] text-[#14532D] border-[#BBF7D0]'
                        : 'bg-white text-[#182230] border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <span className="truncate">{c.actor}</span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Interactive Decision Deck */}
      <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
        <div className="space-y-1.5 border-b border-slate-200/80 pb-4">
          <p className="text-xs text-[#5A677A] tabular-nums">
            사례 0{selectedIdx + 1} · {activeCase.actor}
          </p>
          <p className="text-base sm:text-lg font-semibold text-[#182230] leading-relaxed">
            “{activeCase.behavior}”
          </p>
        </div>

        {isCurrentResolved ? (
          <div className="rounded-lg bg-[#ECFDF5] p-4 space-y-2 text-[#14532D]">
            <div className="flex items-center gap-1.5 text-sm font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {activeCase.kind === 'good'
                  ? '善者(선한 점) — 본받아 따르기 완료'
                  : '不善者(선하지 않은 점) — 내자성 완료'}
              </span>
            </div>
            <p className="text-sm leading-relaxed">{activeCase.insight}</p>
          </div>
        ) : stepKind === null ? (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-[#182230]">
              1단계. 이 모습은 어떤 점에 해당하나요?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleClassify('good')}
                className="min-h-[54px] px-4 py-3 rounded-xl border border-slate-300 bg-white text-left hover:border-[#1F6E5C] hover:bg-[#F0FDF4]/50 transition-colors cursor-pointer"
              >
                <div className="font-hanja text-base font-bold text-[#14532D]">
                  善者 (선한 점)
                </div>
                <div className="text-xs text-[#4B586B] mt-0.5">
                  가려내어 본받아 따를 점
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleClassify('bad')}
                className="min-h-[54px] px-4 py-3 rounded-xl border border-slate-300 bg-white text-left hover:border-[#1E4D6B] hover:bg-[#F0F7FF]/60 transition-colors cursor-pointer"
              >
                <div className="font-hanja text-base font-bold text-[#1E4D6B]">
                  不善者 (선하지 않은 점)
                </div>
                <div className="text-xs text-[#4B586B] mt-0.5">
                  거울삼아 스스로 돌아볼 점
                </div>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-[#182230]">
              2단계. 나는 어떤 성찰 태도를 선택해야 할까요?
            </p>
            <div className="space-y-2.5">
              {(showCorrectFirst
                ? [
                    { text: activeCase.correctAction, ok: true },
                    { text: activeCase.wrongAction, ok: false },
                  ]
                : [
                    { text: activeCase.wrongAction, ok: false },
                    { text: activeCase.correctAction, ok: true },
                  ]
              ).map((opt) => (
                <button
                  key={opt.text}
                  type="button"
                  onClick={() => handleChooseAction(opt.ok)}
                  className="w-full min-h-[52px] px-4 py-3 rounded-xl border border-slate-300 bg-white text-left text-sm text-[#182230] hover:border-[#1E4D6B] hover:bg-[#F6F8FA] transition-colors cursor-pointer leading-relaxed"
                >
                  {opt.text}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-lg bg-[#F4F7FA] px-4 py-3.5 text-sm text-[#334155] leading-relaxed">
          {message}
        </div>
      </div>
    </div>
  );
}
