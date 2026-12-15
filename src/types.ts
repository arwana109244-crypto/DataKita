export type UserRole = 'student' | 'admin';

export type SpecializationTrack = 'none' | 'backend' | 'dba' | 'data-engineer';

export type VisualizerType =
  | 'none'
  | 'binary-sql'
  | 'erd-norm'
  | 'setup-wizard'
  | 'sql-sandbox'
  | 'acid-btree'
  | 'api-flow'
  | 'career-tracks';

export interface LessonSection {
  id: string;
  title: string;
  content: string;
  analogy: string;
  keyTakeaway: string;
  codeExample?: string;
  codeLanguage?: 'sql' | 'json' | 'bash' | 'typescript' | 'python';
}

export interface QuizQuestion {
  id: string;
  category: 'konsep' | 'studi-kasus' | 'debug-sql' | 'produksi';
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChapterData {
  id: string;
  order: number;
  title: string;
  weekLabel: string;
  target: string;
  summary: string;
  visualizerType: VisualizerType;
  isPublished: boolean;
  lessons: LessonSection[];
  exerciseTitle: string;
  exerciseDescription: string;
  exerciseChecklist: string[];
  quizQuestions: QuizQuestion[];
  updatedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VideoTimestamp {
  label: string;
  seconds: number;
}

export interface VideoResource {
  id: string;
  chapterId: string;
  youtubeId: string;
  title: string;
  channelName: string;
  durationLabel: string;
  description: string;
  timestamps: VideoTimestamp[];
  order: number;
  isPublished: boolean;
  updatedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  photoURL?: string;
  selectedTrack: SpecializationTrack;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudentProgress {
  userId: string;
  chapterId: string;
  completedLessonIds: string[];
  completedChecklistIndices: number[];
  notes: string;
  savedSql: string;
  sqlChallengeSolved: boolean;
  quizBestScore: number;
  quizLastScore: number;
  quizAttempts: number;
  quizPassed: boolean;
  updatedAt?: unknown;
}

export type AppView = 'home' | 'learn' | 'sql-lab' | 'visual-map' | 'progress' | 'login' | 'admin';

export type WorkspaceTab = 'materi' | 'visualisasi' | 'sql' | 'video' | 'kuis';

export const SCHEMA_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  YOUTUBE_ID_PATTERN: /^[a-zA-Z0-9_-]{11}$/,
  TITLE_MAX: 160,
  WEEK_LABEL_MAX: 60,
  TARGET_MAX: 500,
  SUMMARY_MAX: 600,
  EXERCISE_TITLE_MAX: 200,
  EXERCISE_DESC_MAX: 1500,
  VIDEO_TITLE_MAX: 180,
  CHANNEL_MAX: 100,
  DURATION_MAX: 30,
  VIDEO_DESC_MAX: 600,
  NOTES_MAX: 5000,
  SQL_MAX: 8000,
  MAX_LESSONS: 15,
  MAX_CHECKLIST: 10,
  MAX_QUIZ_QUESTIONS: 20,
  MAX_TIMESTAMPS: 25,
} as const;

export const PRIMARY_ADMIN_EMAIL = 'arwana109244@gmail.com';
