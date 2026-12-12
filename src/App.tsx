import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, ClipboardCheck, Layers, Sliders } from 'lucide-react';
import { LESSONS } from './data/lessons';
import { StoredProgress, StudyTabId } from './types/lesson';
import {
  clearAllProgress,
  loadProgress,
  markTabVisited,
  recordQuizResult,
  saveReflectionNote,
  toggleLessonCompleted,
} from './utils/storage';
import { ConceptTab } from './components/ConceptTab';
import { SimulationTab } from './components/simulations/SimulationTab';
import { QuizTab } from './components/QuizTab';
import { SummaryTab } from './components/SummaryTab';
import { ProgressModal } from './components/ProgressModal';

const STUDY_TABS: { id: StudyTabId; step: string; label: string; icon: typeof BookOpen }[] = [
  { id: 'concept', step: '1', label: '개념 설명', icon: BookOpen },
  { id: 'simulation', step: '2', label: '시뮬레이션', icon: Sliders },
  { id: 'quiz', step: '3', label: '확인 퀴즈 (5문항)', icon: ClipboardCheck },
  { id: 'summary', step: '4', label: '정리', icon: Layers },
];

export default function App() {
  const [activeLessonId, setActiveLessonId] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<StudyTabId>('concept');
  const [progress, setProgress] = useState<StoredProgress>(() => loadProgress());
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [imgErrorIds, setImgErrorIds] = useState<Record<number, boolean>>({});

  const activeLesson =
    LESSONS.find((l) => l.id === activeLessonId) ?? LESSONS[0];
  const savedQuizRecord = progress.quizRecords[activeLesson.id];
  const visitedTabs = progress.visitedTabs[activeLesson.id] ?? [];
  const isLessonCompleted = progress.completedLessons.includes(activeLesson.id);

  useEffect(() => {
    setProgress((prev) => markTabVisited(prev, activeLessonId, activeTab));
  }, [activeLessonId, activeTab]);

  const handleSelectLesson = (lessonId: number) => {
    setActiveLessonId(lessonId);
    setActiveTab('concept');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveQuizResult = (
    score: number,
    total: number,
    answers: number[]
  ) => {
    setProgress((prev) =>
      recordQuizResult(prev, activeLesson.id, score, total, answers)
    );
  };

  const handleSaveReflection = (text: string) => {
    setProgress((prev) => saveReflectionNote(prev, activeLesson.id, text));
  };

  const handleToggleCompleted = (completed: boolean) => {
    setProgress((prev) =>
      toggleLessonCompleted(prev, activeLesson.id, completed)
    );
  };

  const handleResetAll = () => {
    setProgress(clearAllProgress());
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-[#182230]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200/90">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => handleSelectLesson(1)}
            className="font-hanja text-xl font-bold tracking-tight text-[#182230] whitespace-nowrap shrink-0 cursor-pointer"
          >
            논어 명구
          </button>

          {/* Zone 2: 4 single-line lesson navigation links */}
          <nav
            aria-label="차시 선택"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {LESSONS.map((lesson) => {
              const isActive = lesson.id === activeLessonId;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => handleSelectLesson(lesson.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-[#1E4D6B] text-[#182230] font-semibold'
                      : 'border-transparent text-[#5A677A] hover:text-[#182230]'
                  }`}
                >
                  {lesson.shortNavTitle}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setProgressModalOpen(true)}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#1E4D6B] text-white text-sm font-semibold hover:bg-[#163B52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              학습 현황
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container (Tablet & Desktop optimized) */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Compact Lesson Switcher for Narrow / Portrait Tablets */}
        <div
          className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1"
          role="navigation"
          aria-label="모바일 및 세로 태블릿 차시 선택"
        >
          {LESSONS.map((lesson) => {
            const isActive = lesson.id === activeLessonId;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleSelectLesson(lesson.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[#1E4D6B] text-white'
                    : 'bg-white border border-slate-200 text-[#4B586B]'
                }`}
              >
                {lesson.shortNavTitle}
              </button>
            );
          })}
        </div>

        {/* Lesson Editorial Hero Split */}
        <section className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A677A] tabular-nums">
                  <span className="font-semibold text-[#1E4D6B]">
                    {activeLesson.id}차시 / {LESSONS.length}차시
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeLesson.chapterSources}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {savedQuizRecord
                      ? `퀴즈 최고 ${savedQuizRecord.bestScore}/${savedQuizRecord.totalQuestions}점`
                      : '퀴즈 미응시'}
                  </span>
                  {isLessonCompleted && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1F6E5C]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        완료
                      </span>
                    </>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold text-[#182230] tracking-tight leading-snug text-balance">
                  {activeLesson.title}
                </h1>

                <p className="text-sm sm:text-[15px] text-[#4B586B] leading-relaxed max-w-2xl">
                  {activeLesson.learningGoal}
                </p>
              </div>
            </div>

            <div className="md:col-span-5 relative min-h-[170px] sm:min-h-[200px] bg-[#EEF1F5] overflow-hidden">
              {!imgErrorIds[activeLesson.id] ? (
                <img
                  src={activeLesson.bannerImage}
                  alt={activeLesson.bannerAlt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgErrorIds((prev) => ({ ...prev, [activeLesson.id]: true }))
                  }
                  className="w-full h-full object-cover scale-110"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EEF1F5] to-[#E2E8F0]">
                  <span className="font-hanja text-3xl font-bold text-[#1E4D6B]">
                    論語
                  </span>
                  <span className="text-xs text-[#5A677A] mt-1">
                    {activeLesson.title}
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4-Step Sequential Study Tab Bar */}
        <div
          role="tablist"
          aria-label="차시 학습 단계"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#EEF1F5] p-1.5 rounded-xl"
        >
          {STUDY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isVisited = visitedTabs.includes(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[50px] px-3.5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#182230] shadow-xs'
                    : 'text-[#4B586B] hover:text-[#182230]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#1E4D6B]' : 'text-[#64748B]'
                  }`}
                />
                <span className="truncate">
                  {tab.step}. {tab.label}
                </span>
                {isVisited && !isActive && (
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-[#1F6E5C] shrink-0"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Study Tab Workspace */}
        <div role="tabpanel" aria-label={activeTab}>
          {activeTab === 'concept' && (
            <ConceptTab
              lesson={activeLesson}
              onNextTab={() => setActiveTab('simulation')}
            />
          )}

          {activeTab === 'simulation' && (
            <SimulationTab
              lesson={activeLesson}
              onPrevTab={() => setActiveTab('concept')}
              onNextTab={() => setActiveTab('quiz')}
            />
          )}

          {activeTab === 'quiz' && (
            <QuizTab
              lesson={activeLesson}
              savedRecord={savedQuizRecord}
              onSaveResult={handleSaveQuizResult}
              onPrevTab={() => setActiveTab('simulation')}
              onNextTab={() => setActiveTab('summary')}
            />
          )}

          {activeTab === 'summary' && (
            <SummaryTab
              lesson={activeLesson}
              hasNextLesson={activeLesson.id < LESSONS.length}
              quizRecord={savedQuizRecord}
              savedReflection={progress.reflections[activeLesson.id] ?? ''}
              isCompleted={isLessonCompleted}
              onSaveReflection={handleSaveReflection}
              onToggleCompleted={handleToggleCompleted}
              onPrevTab={() => setActiveTab('quiz')}
              onNextLesson={() => handleSelectLesson(activeLesson.id + 1)}
              onOpenProgress={() => setProgressModalOpen(true)}
            />
          )}
        </div>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200/80 bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5A677A]">
          <span>한문 「논어 명구」 단원 학습 · 4차시 자습 과정</span>
          <span>퀴즈 점수 및 메모는 현재 기기의 브라우저에만 저장됩니다.</span>
        </div>
      </footer>

      <ProgressModal
        open={progressModalOpen}
        lessons={LESSONS}
        progress={progress}
        onClose={() => setProgressModalOpen(false)}
        onJumpToLesson={handleSelectLesson}
        onResetAll={handleResetAll}
      />
    </div>
  );
}
