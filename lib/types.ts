import type { GameProgress } from './gamification';

export type Principle = 'reduce' | 'reuse' | 'recycle';

export interface Profile {
  points: number;
  reduceCount: number;
  reuseCount: number;
  recycleCount: number;
  co2Saved: number;
  streakDays: number;
  lastVisit?: string;
  badges: string[];
  game?: GameProgress;
}

export interface ActionRecord {
  id: string;
  type: Principle | 'game' | 'fact' | 'other';
  title: string;
  points: number;
  date: string;
}

export interface EcoAuditResult {
  reason: string;
  assumptions: string;
  personalNote: string;
  source: 'offline' | 'ollama';
  mainSource: string;
  co2: number;
  money: number;
  steps: string[];
}

export interface PurchaseAlternative {
  original: string;
  alternatives: string[];
}

export interface SortResult {
  material: string;
  bin: string;
  binColor: string;
  prep: string;
  afterlife: string;
  confident: boolean;
}

export interface DiyIdea {
  title: string;
  steps: string[];
  ecoEffect: string;
}

export interface ReuseDecision {
  verdict: 'gift' | 'repair' | 'sell';
  verdictText: string;
  reasoning: string;
  ecoEffect: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LeaderboardEntry {
  name: string;
  kind: 'user' | 'class';
  points: number;
}

export const LEVELS = [
  { name: 'Новичок', minPoints: 0 },
  { name: 'Сортировщик', minPoints: 100 },
  { name: 'Эко-активист', minPoints: 400 },
  { name: 'Эко-герой', minPoints: 1000 },
] as const;

export const BADGES = [
  {id:'theory_first',name:'Первый шаг',description:'Изучи первый блок теории'},
  {id:'theory_reduce',name:'Знаток Reduce',description:'Заверши теорию Reduce'},
  {id:'theory_reuse',name:'Знаток Reuse',description:'Заверши теорию Reuse'},
  {id:'theory_recycle',name:'Знаток Recycle',description:'Заверши теорию Recycle'},
  {id:'theory_master',name:'Теоретик',description:'Заверши все три модуля'},
  {id:'theory_perfect',name:'Без единой ошибки',description:'Заверши все квизы без ошибок'},
  {id:'edu_first',name:'Первый урок',description:'Пройди первый образовательный тест'},
  {id:'edu_master',name:'Эко-эксперт',description:'Пройди все три уровня обучения'},
  {id:'edu_games',name:'Практик',description:'Пройди обе учебные мини-игры'},
  {id:'garden_first',name:'Первый росток',description:'Посади первое растение'},
  {id:'garden_grown',name:'Заботливый садовник',description:'Вырасти первое взрослое растение'},
  {id:'garden_diverse',name:'Биоразнообразие',description:'Посади все 6 видов растений'},
  {id:'garden_full',name:'Зелёный оазис',description:'Заполни все 12 грядок'},
  { id: 'first_scan', name: 'Первый скан', description: 'Отсортируйте первую вещь' },
  { id: 'ten_scans', name: '10 сканов', description: 'Отсортируйте 10 вещей' },
  { id: 'quiz_passed', name: 'Знаток', description: 'Пройдите квиз без ошибок' },
  { id: 'audit_done', name: 'Аналитик', description: 'Завершите эко-аудит' },
  { id: 'diy_creator', name: 'Мастер DIY', description: 'Получите идеи для второй жизни' },
  { id: 'gifted_item', name: 'Даритель', description: 'Решите подарить вещь' },
  { id: 'thousand_points', name: '1000 баллов', description: 'Наберите 1000 баллов' },
  { id: 'three_principles', name: 'Три принципа', description: 'Используйте все три раздела' },
  { id: 'five_quests', name: 'Пять заданий', description: 'Получите награды за 5 заданий' },
  { id: 'twenty_quests', name: 'Эко-марафон', description: 'Получите награды за 20 заданий' },
  { id: 'first_reward', name: 'Первый трофей', description: 'Приобретите первый титул' },
  { id: 'streak_month', name: 'Месяц привычек', description: 'Заходите 30 дней подряд' },
  { id: 'streak_week', name: 'Неделя стрика', description: 'Заходите 7 дней подряд' },
] as const;

export function levelFor(points: number) {
  let current: (typeof LEVELS)[number] = LEVELS[0];
  for (const l of LEVELS) if (points >= l.minPoints) current = l;
  return current;
}

export function nextLevelFor(points: number) {
  for (const l of LEVELS) if (points < l.minPoints) return l;
  return null;
}
