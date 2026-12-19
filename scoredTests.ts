export interface ScoredQuestion {
  id: number;
  text: string;
}

const PHQ9_ITEMS = [
  'Інтерес або задоволення від справ зникли або значно зменшилися.',
  'Ви почувалися пригніченою(-им), в депресії або у відчаї.',
  'Вам було важко заснути, ви прокидалися серед ночі або прокидалися раніше, ніж хотілося б.',
  'Ви почувалися втомленою(-им) або без енергії.',
  'У вас був поганий апетит або ви переїдали.',
  'Ви були незадоволені собою або відчували, що підводите себе чи сім’ю.',
  'Вам було важко зосередитися на чомусь, наприклад читанні чи перегляді телевізора.',
  'Ви рухалися або говорили настільки повільно, що це помічали інші — або, навпаки, були неспокійною(-им) і метушилися більше, ніж зазвичай.',
  'Вам приходили до голови думки, що краще було б померти або якось заподіяти собі шкоду.',
];

const GAD7_ITEMS = [
  'Ви почувалися нервовою(-им), тривожною(-им) або на межі.',
  'Ви не могли зупинити чи стримати своє хвилювання.',
  'Ви надміру хвилювалися через різні речі.',
  'Вам було важко розслабитися.',
  'Ви були настільки неспокійною(-им), що вам важко було всидіти на місці.',
  'Ви легко дратувалися або втрачали самовладання.',
  'Ви боялися, що може статися щось жахливе.',
];

export const PHQ9_QUESTIONS: ScoredQuestion[] = PHQ9_ITEMS.map((text, i) => ({ id: i + 1, text }));
export const GAD7_QUESTIONS: ScoredQuestion[] = GAD7_ITEMS.map((text, i) => ({ id: i + 1, text }));

// Same 0-3 frequency scale as the validated originals.
export const SCORED_OPTIONS = [
  { value: 0, label: 'Зовсім ні' },
  { value: 1, label: 'Кілька днів' },
  { value: 2, label: 'Більше половини днів' },
  { value: 3, label: 'Майже щодня' },
];

export const PHQ9_MAX = 27;
export const GAD7_MAX = 21;

export function phq9Severity(score: number): { label: string; tone: 'low' | 'medium' | 'high' } {
  if (score <= 4) return { label: 'Мінімальна вираженість симптомів депресії', tone: 'low' };
  if (score <= 9) return { label: 'Легка вираженість симптомів депресії', tone: 'low' };
  if (score <= 14) return { label: 'Помірна вираженість симптомів депресії', tone: 'medium' };
  if (score <= 19) return { label: 'Виражені симптоми депресії', tone: 'high' };
  return { label: 'Тяжкі симптоми депресії', tone: 'high' };
}

export function gad7Severity(score: number): { label: string; tone: 'low' | 'medium' | 'high' } {
  if (score <= 4) return { label: 'Мінімальна вираженість симптомів тривоги', tone: 'low' };
  if (score <= 9) return { label: 'Легка вираженість симптомів тривоги', tone: 'low' };
  if (score <= 14) return { label: 'Помірна вираженість симптомів тривоги', tone: 'medium' };
  return { label: 'Тяжкі симптоми тривоги', tone: 'high' };
}

export function totalScore(answers: Record<number, number>): number {
  return Object.values(answers).reduce((s, v) => s + v, 0);
}
