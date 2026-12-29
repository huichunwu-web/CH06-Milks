export type SectionId =
  | 'composition'
  | 'products'
  | 'cheese'
  | 'foaming'
  | 'heating_prep';

export type TabId = 'overview' | 'flashcards' | 'quiz' | 'scenarios' | 'pdf';

export interface SectionInfo {
  id: SectionId;
  code: string;
  title: string;
  shortTitle: string;
  summary: string;
}

export interface Flashcard {
  id: string;
  section: SectionId;
  term: string;
  hint: string;
  answer: string;
  keyData: string;
}

export interface QuizQuestion {
  id: string;
  section: SectionId;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  sourceRef: string;
}

export interface ScenarioChoice {
  label: string;
  detail: string;
  isCorrect: boolean;
  feedback: string;
}

export interface ScenarioCase {
  id: string;
  section: SectionId;
  numberLabel: string;
  title: string;
  setting: string;
  situation: string;
  clues: string[];
  question: string;
  choices: ScenarioChoice[];
  diagnosis: string;
  sopSteps: string[];
  keyTakeaway: string;
}

export interface StudentProfile {
  studentId: string;
  name: string;
  className: string;
}

export interface QuizAttemptRecord {
  completedAt: string;
  questionIds: string[];
  answers: Record<string, number>;
  score: number;
  correctCount: number;
  totalCount: number;
  mode: 'instant' | 'exam';
}

export interface ScenarioResultRecord {
  selectedIndex: number;
  isCorrect: boolean;
  completedAt: string;
}

export interface PdfExportOptions {
  includeOverview: boolean;
  includeFlashcards: boolean;
  includeQuiz: boolean;
  includeScenarios: boolean;
  includeSignature: boolean;
}
