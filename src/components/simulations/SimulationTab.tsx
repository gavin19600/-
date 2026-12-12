import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LessonData } from '../../types/lesson';
import { Lesson1Sim } from './Lesson1Sim';
import { Lesson2Sim } from './Lesson2Sim';
import { Lesson3Sim } from './Lesson3Sim';
import { Lesson4Sim } from './Lesson4Sim';

interface SimulationTabProps {
  lesson: LessonData;
  onPrevTab: () => void;
  onNextTab: () => void;
}

export function SimulationTab({ lesson, onPrevTab, onNextTab }: SimulationTabProps) {
  return (
    <div className="space-y-8">
      <div>
        {lesson.id === 1 && <Lesson1Sim />}
        {lesson.id === 2 && <Lesson2Sim />}
        {lesson.id === 3 && <Lesson3Sim />}
        {lesson.id === 4 && <Lesson4Sim />}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        <button
          type="button"
          onClick={onPrevTab}
          className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-[#182230] text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          개념 설명
        </button>

        <button
          type="button"
          onClick={onNextTab}
          className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E4D6B] text-white text-sm font-semibold hover:bg-[#163B52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          확인 퀴즈 (5문항) 풀기
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
