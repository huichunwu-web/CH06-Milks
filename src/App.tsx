import { useEffect, useState } from 'react';
import TopBar from './components/TopBar';
import StudentBar from './components/StudentBar';
import OverviewTab from './components/OverviewTab';
import FlashcardsTab from './components/FlashcardsTab';
import QuizTab from './components/QuizTab';
import ScenariosTab from './components/ScenariosTab';
import PdfExportTab from './components/PdfExportTab';
import {
  QuizAttemptRecord,
  ScenarioResultRecord,
  SectionId,
  StudentProfile,
  TabId,
} from './types';
import {
  playCompleteSound,
  playCorrectSound,
  playFlipSound,
  playTapSound,
  playWrongSound,
} from './utils/sound';

const STORAGE_KEYS = {
  student: 'dairy_ch06_student_v1',
  mastered: 'dairy_ch06_mastered_v1',
  quiz: 'dairy_ch06_latest_quiz_v1',
  scenarios: 'dairy_ch06_scenarios_v1',
  sound: 'dairy_ch06_sound_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [flashcardSection, setFlashcardSection] = useState<SectionId | 'all'>(
    'all'
  );

  const [student, setStudent] = useState<StudentProfile>(() =>
    readStorage<StudentProfile>(STORAGE_KEYS.student, {
      studentId: '',
      name: '',
      className: '',
    })
  );

  const [masteredIds, setMasteredIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.mastered, [])
  );

  const [latestQuiz, setLatestQuiz] = useState<QuizAttemptRecord | null>(() =>
    readStorage<QuizAttemptRecord | null>(STORAGE_KEYS.quiz, null)
  );

  const [scenarioResults, setScenarioResults] = useState<
    Record<string, ScenarioResultRecord>
  >(() => readStorage<Record<string, ScenarioResultRecord>>(STORAGE_KEYS.scenarios, {}));

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.sound, true)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.student, JSON.stringify(student));
    } catch {
      // Ignore storage quota errors
    }
  }, [student]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.mastered,
        JSON.stringify(masteredIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [masteredIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.quiz, JSON.stringify(latestQuiz));
    } catch {
      // Ignore storage quota errors
    }
  }, [latestQuiz]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.scenarios,
        JSON.stringify(scenarioResults)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [scenarioResults]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.sound,
        JSON.stringify(soundEnabled)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [soundEnabled]);

  const handleTabChange = (tab: TabId, sectionFilter?: SectionId | 'all') => {
    playTapSound(soundEnabled);
    if (tab === 'flashcards' && sectionFilter) {
      setFlashcardSection(sectionFilter);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMastered = (id: string, mastered: boolean) => {
    setMasteredIds((prev) => {
      if (mastered) {
        return prev.includes(id) ? prev : [...prev, id];
      }
      return prev.filter((item) => item !== id);
    });
  };

  const handleRecordScenario = (
    caseId: string,
    selectedIndex: number,
    isCorrect: boolean
  ) => {
    setScenarioResults((prev) => ({
      ...prev,
      [caseId]: {
        selectedIndex,
        isCorrect,
        completedAt: new Date().toISOString(),
      },
    }));
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-slate-900 flex flex-col">
      <TopBar activeTab={activeTab} onTabChange={handleTabChange} />

      <StudentBar
        student={student}
        onStudentChange={setStudent}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((v) => !v)}
        onTestSound={() => playCorrectSound(soundEnabled)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {activeTab === 'overview' && (
          <OverviewTab
            student={student}
            masteredIds={masteredIds}
            latestQuiz={latestQuiz}
            scenarioResults={scenarioResults}
            onNavigate={handleTabChange}
            onTap={() => playTapSound(soundEnabled)}
          />
        )}

        {activeTab === 'flashcards' && (
          <FlashcardsTab
            initialSection={flashcardSection}
            masteredIds={masteredIds}
            onToggleMastered={handleToggleMastered}
            onResetMastered={() => setMasteredIds([])}
            onFlipSound={() => playFlipSound(soundEnabled)}
            onCorrectSound={() => playCorrectSound(soundEnabled)}
            onTapSound={() => playTapSound(soundEnabled)}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizTab
            latestQuiz={latestQuiz}
            onSaveQuizAttempt={setLatestQuiz}
            onGoToPdf={() => handleTabChange('pdf')}
            onCorrectSound={() => playCorrectSound(soundEnabled)}
            onWrongSound={() => playWrongSound(soundEnabled)}
            onCompleteSound={() => playCompleteSound(soundEnabled)}
            onTapSound={() => playTapSound(soundEnabled)}
          />
        )}

        {activeTab === 'scenarios' && (
          <ScenariosTab
            results={scenarioResults}
            onRecordScenario={handleRecordScenario}
            onResetScenarios={() => setScenarioResults({})}
            onCorrectSound={() => playCorrectSound(soundEnabled)}
            onWrongSound={() => playWrongSound(soundEnabled)}
            onTapSound={() => playTapSound(soundEnabled)}
          />
        )}

        {activeTab === 'pdf' && (
          <PdfExportTab
            student={student}
            masteredIds={masteredIds}
            latestQuiz={latestQuiz}
            scenarioResults={scenarioResults}
            onTapSound={() => playTapSound(soundEnabled)}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6">
          <span>第六章 乳類學習評量系統 · 內容整理自課程講義</span>
          <span>學習紀錄與學生資訊僅儲存於本機瀏覽器</span>
        </div>
      </footer>
    </div>
  );
}
