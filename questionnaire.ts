export interface Question {
  id: number;
  text: string;
  subscale: 'ee' | 'dp' | 'pa';
  reverse?: boolean;
}

// Maslach Burnout Inventory (MBI-HSS), 22 items.
// EE = emotional exhaustion (0-54), DP = depersonalization (0-30),
// PA = personal accomplishment (0-48). PA is reverse-scored: higher total = better.
export const QUESTIONS: Question[] = [
  { id: 1, text: 'Я почуваюся емоційно спустошеною(-им) роботою.', subscale: 'ee' },
  { id: 2, text: 'Я почуваюся виснаженою(-им) наприкінці робочого дня.', subscale: 'ee' },
  { id: 3, text: 'Я почуваюся втомленою(-им), коли прокидаюся і маю йти на роботу.', subscale: 'ee' },
  { id: 4, text: 'Робота з людьми весь день вимагає від мене великих емоційних затрат.', subscale: 'ee' },
  { id: 5, text: 'Я почуваюся вигорілою(-им) від своєї роботи.', subscale: 'ee' },
  { id: 6, text: 'Від початку роботи я почуваюся більш напруженою(-им) у спілкуванні з пацієнтами.', subscale: 'ee' },
  { id: 7, text: 'Я бачу, що моя робота розчаровує мене.', subscale: 'ee' },
  { id: 8, text: 'Я почуваюся виснаженою(-им) від роботи з великою кількістю пацієнтів.', subscale: 'ee' },
  { id: 9, text: 'Я почуваюся, ніби працюю на межі своїх можливостей.', subscale: 'ee' },
  { id: 10, text: 'Я відчуваю, що емоційно «вигоріла»(-ів) з роботи.', subscale: 'ee' },
  { id: 11, text: 'Я бачу, що робота з пацієнтами викликає у мене розчарування.', subscale: 'ee' },
  { id: 12, text: 'Я почуваюся використаною(-им) наприкінці робочого тижня.', subscale: 'ee' },
  { id: 13, text: 'Я поводжуся з пацієнтами так, ніби вони — безособові об’єкти.', subscale: 'dp' },
  { id: 14, text: 'Я ставлюся до пацієнтів більш формально, ніж на початку кар’єри.', subscale: 'dp' },
  { id: 15, text: 'Я боюся, що ця робота робить мене більш чорствою(-им) до людей.', subscale: 'dp' },
  { id: 16, text: 'Мене не хвилює, що відбувається з деякими пацієнтами.', subscale: 'dp' },
  { id: 17, text: 'Я відчуваю, що пацієнти самі винні в багатьох своїх проблемах.', subscale: 'dp' },
  { id: 18, text: 'Я легко розумію почуття пацієнтів.', subscale: 'pa', reverse: true },
  { id: 19, text: 'Я добре впораюся з проблемами пацієнтів.', subscale: 'pa', reverse: true },
  { id: 20, text: 'Я позитивно впливаю на життя людей через свою роботу.', subscale: 'pa', reverse: true },
  { id: 21, text: 'Я відчуваю себе бадьоро(-ю) та енергійно(-им).', subscale: 'pa', reverse: true },
  { id: 22, text: 'У своїй роботі я мала(-в) багато цікавих справ.', subscale: 'pa', reverse: true },
];

export const ANSWER_OPTIONS = [
  { value: 0, label: 'Ніколи' },
  { value: 1, label: 'Дуже рідко' },
  { value: 2, label: 'Рідко (кілька разів на рік)' },
  { value: 3, label: 'Іноді (кілька разів на місяць)' },
  { value: 4, label: 'Часто (кілька разів на тиждень)' },
  { value: 5, label: 'Дуже часто' },
  { value: 6, label: 'Щодня' },
];

export const SPECIALTIES = [
  'Терапія / сімейна медицина',
  'Хірургія',
  'Травматологія',
  'Педіатрія',
  'Анестезіологія та реаніматологія',
  'Акушерство і гінекологія',
  'Психіатрія',
  'Неврологія',
  'Офтальмологія',
  'Кардіологія',
  'Інфекційні хвороби',
  'Онкологія',
  'ФРМ',
  'Медична лабораторія / діагностика',
  'Інше',
];

export const EXPERIENCE_OPTIONS = [
  'До 5 років',
  '5–10 років',
  '11–20 років',
  'Понад 20 років',
];

export const WORK_SETTINGS = [
  'Лікарня (стаціонар)',
  'Поліклініка / амбулаторія',
  'Приватна клініка',
  'Медицина невідкладної допомоги',
  'Інше',
];

export const WEEKLY_HOURS = [
  'До 40 годин',
  '40–50 годин',
  '51–60 годин',
  'Понад 60 годин',
];

export const GENDERS = ['Жінка', 'Чоловік'];

export const ATTEMPTS = ['Вперше', 'Повторно'];

// Administered regions of Ukraine per current constitution ( Crimea and Sevastopol included ),
// plus Kyiv city as a separate statistical unit.
export const REGIONS = [
  'м. Київ',
  'Вінницька область',
  'Волинська область',
  'Дніпропетровська область',
  'Донецька область',
  'Житомирська область',
  'Закарпатська область',
  'Запорізька область',
  'Івано-Франківська область',
  'Київська область',
  'Кіровоградська область',
  'Луганська область',
  'Львівська область',
  'Миколаївська область',
  'Одеська область',
  'Полтавська область',
  'Рівненська область',
  'Севастополь',
  'Сумська область',
  'Тернопільська область',
  'Харківська область',
  'Херсонська область',
  'Хмельницька область',
  'Черкаська область',
  'Чернівецька область',
  'Чернігівська область',
];

export interface Scores {
  emotionalExhaustion: number;
  depersonalization: number;
  personalAccomplishment: number;
}

export interface Demographics {
  gender: string;
  specialty: string;
  experience_years: string;
  work_setting: string[];
  region: string[];
  attempt: string;
  weekly_hours: string;
}

export function computeScores(answers: Record<number, number>): Scores {
  let ee = 0;
  let dp = 0;
  let pa = 0;
  for (const q of QUESTIONS) {
    const raw = answers[q.id];
    if (raw === undefined) continue;
    if (q.subscale === 'ee') ee += raw;
    else if (q.subscale === 'dp') dp += raw;
    else pa += raw;
  }
  return { emotionalExhaustion: ee, depersonalization: dp, personalAccomplishment: pa };
}

export interface LevelInfo {
  label: string;
  tone: 'low' | 'medium' | 'high';
}

const HIGH = 'високий';
const MEDIUM = 'середній';
const LOW = 'низький';

export function eeLevel(score: number): LevelInfo {
  if (score <= 18) return { label: LOW, tone: 'low' };
  if (score <= 29) return { label: MEDIUM, tone: 'medium' };
  return { label: HIGH, tone: 'high' };
}

export function dpLevel(score: number): LevelInfo {
  if (score <= 5) return { label: LOW, tone: 'low' };
  if (score <= 9) return { label: MEDIUM, tone: 'medium' };
  return { label: HIGH, tone: 'high' };
}

// Higher PA is good, so "high" score means low burnout risk.
export function paLevel(score: number): LevelInfo {
  if (score <= 33) return { label: HIGH, tone: 'high' };
  if (score <= 39) return { label: MEDIUM, tone: 'medium' };
  return { label: LOW, tone: 'low' };
}

export function overallLevel(s: Scores): LevelInfo {
  const levels = [eeLevel(s.emotionalExhaustion).tone, dpLevel(s.depersonalization).tone, paLevel(s.personalAccomplishment).tone];
  const highCount = levels.filter((l) => l === 'high').length;
  if (highCount >= 2) return { label: 'Високий ризик вигорання', tone: 'high' };
  if (highCount === 1 || levels.filter((l) => l === 'medium').length >= 2) {
    return { label: 'Помірний ризик вигорання', tone: 'medium' };
  }
  return { label: 'Низький ризик вигорання', tone: 'low' };
}
