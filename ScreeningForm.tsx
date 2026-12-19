import { useState } from 'react';
import { Stethoscope, FileText, AlertCircle, CheckCircle2, Loader2, ArrowRight, ArrowLeft, Share2, Instagram } from 'lucide-react';
import { ShareDialog } from '@/components/ShareDialog';
import { useAuth } from '@/lib/auth';
import {
  QUESTIONS,
  ANSWER_OPTIONS,
  SPECIALTIES,
  EXPERIENCE_OPTIONS,
  WORK_SETTINGS,
  WEEKLY_HOURS,
  GENDERS,
  REGIONS,
  ATTEMPTS,
  computeScores,
  overallLevel,
  type Demographics,
  type Scores,
} from '@/lib/questionnaire';
import { supabase } from '@/lib/supabase';

const TONE_STYLES: Record<'low' | 'medium' | 'high', string> = {
  low: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  medium: 'bg-amber-50 text-amber-800 border-amber-200',
  high: 'bg-red-50 text-red-800 border-red-200',
};

const SCALE_GROUPS = [
  {
    key: 'ee' as const,
    title: 'Емоційне виснаження',
    description: 'Відчуття спустошеності та перевтоми від роботи',
    ids: QUESTIONS.filter((q) => q.subscale === 'ee').map((q) => q.id),
  },
  {
    key: 'dp' as const,
    title: 'Деперсоналізація',
    description: 'Ставлення до пацієнтів як до безособових об’єктів',
    ids: QUESTIONS.filter((q) => q.subscale === 'dp').map((q) => q.id),
  },
  {
    key: 'pa' as const,
    title: 'Редукція персональних досягнень',
    description: 'Відчуття ефективності та цінності своєї роботи',
    ids: QUESTIONS.filter((q) => q.subscale === 'pa').map((q) => q.id),
  },
];

const SUBSCALE_MAX: Record<'ee' | 'dp' | 'pa', number> = { ee: 54, dp: 30, pa: 48 };

const PSYCHIATRIST_INSTAGRAM_URL = 'https://www.instagram.com/dr._yuliia_skliaruk?knvt=MW95eG1yZDRqODBveQ==';

export function scoreLevel(score: number, max: number, reverse = false): 'low' | 'medium' | 'high' {
  const third = max / 3;
  const band = score <= third ? 0 : score <= third * 2 ? 1 : 2;
  const tone = reverse ? 2 - band : band;
  return tone === 0 ? 'low' : tone === 1 ? 'medium' : 'high';
}

interface ResultsViewProps {
  scores: Scores;
  demographics: Demographics;
  onRestart: () => void;
  onOpenTest: (test: 'phq9' | 'gad7') => void;
}

function ResultsView({ scores, demographics, onRestart, onOpenTest }: ResultsViewProps) {
  const overall = overallLevel(scores);
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-6 w-6 text-teal-600" />
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Дякуємо за участь!</h2>
            <p className="text-sm text-slate-500">
              Ваша відповідь анонімно збережена та врахована в загальній статистиці.
            </p>
          </div>
        </div>
      </div>

      <div className={`rounded-2xl border p-6 sm:p-8 ${TONE_STYLES[overall.tone]}`}>
        <p className="text-sm font-medium uppercase tracking-wide opacity-80">Ваш результат</p>
        <p className="mt-1 text-2xl font-semibold">{overall.label}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {SCALE_GROUPS.map((g) => {
          const score = g.key === 'ee' ? scores.emotionalExhaustion : g.key === 'dp' ? scores.depersonalization : scores.personalAccomplishment;
          const level = scoreLevel(score, SUBSCALE_MAX[g.key], g.key === 'pa');
          const pct = Math.round((score / SUBSCALE_MAX[g.key]) * 100);
          const barColor = level === 'high' ? 'bg-red-500' : level === 'medium' ? 'bg-amber-500' : 'bg-emerald-500';
          return (
            <div key={g.key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-900">{g.title}</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">
                {score}
                <span className="text-base font-normal text-slate-400"> / {SUBSCALE_MAX[g.key]}</span>
              </p>
              <div className="mt-3 h-2 rounded-full bg-slate-100">
                <div className={`h-2 rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
              </div>
              <p className={`mt-2 inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${TONE_STYLES[level]}`}>
                {level === 'high' ? 'Високий показник' : level === 'medium' ? 'Середній показник' : 'Низький показник'}
              </p>
              <p className="mt-2 text-xs text-slate-500">{g.description}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        <div className="flex items-start gap-2">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-3">
            <p>
              Цей скринінг не є діагностичним інструментом. Якщо результат викликає у вас занепокоєння,
              зверніться по допомогу — її надають не тільки психологи та психотерапевти, а й психіатри.
            </p>
            <p>
              Шкала емоційного виснаження має високу кореляцію з симптомами клінічної депресії та
              тривожних розладів. Тому при середньому чи високому ризику вигорання необхідно
              обов’язково проконсультуватися із психіатром.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={() => onOpenTest('phq9')}
                className="rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-xs font-medium text-amber-900 transition hover:bg-amber-100"
              >
                Пройти тест на депресію (PHQ-9)
              </button>
              <button
                onClick={() => onOpenTest('gad7')}
                className="rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-xs font-medium text-amber-900 transition hover:bg-amber-100"
              >
                Пройти тест на тривожність (GAD-7)
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-teal-200 bg-teal-50 p-5 text-sm text-teal-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Бажаєте отримати фахову консультацію психіатра? Можна записатися на прийом онлайн —
            подробиці на сторінці автора опитування.
          </p>
          <a
            href={PSYCHIATRIST_INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700"
          >
            <Instagram className="h-4 w-4" />
            Записатися на консультацію
          </a>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={onRestart}
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Пройти знову
        </button>
      </div>
      {demographics.specialty && (
        <p className="text-xs text-slate-400">Записано анонімно: спеціальність «{demographics.specialty}»</p>
      )}
    </div>
  );
}

export function ScreeningForm({ onOpenTest }: { onOpenTest?: (test: 'phq9' | 'gad7') => void }) {
  const [step, setStep] = useState<'intro' | 'demographics' | 'questions' | 'results'>('intro');
  const [shareOpen, setShareOpen] = useState(false);
  const [demographics, setDemographics] = useState<Demographics>({
    gender: '',
    specialty: '',
    experience_years: '',
    work_setting: [],
    region: [],
    attempt: '',
    weekly_hours: '',
  });
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [scores, setScores] = useState<Scores | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const totalQuestions = QUESTIONS.length;
  const answeredCount = QUESTIONS.filter((q) => answers[q.id] !== undefined).length;
  const allAnswered = answeredCount === totalQuestions;

  const setAnswer = (id: number, value: number) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const demographicsValid = demographics.attempt && demographics.gender && demographics.specialty && demographics.experience_years && demographics.work_setting.length > 0 && demographics.region.length > 0 && demographics.weekly_hours;

  const toggleMulti = (field: 'work_setting' | 'region', option: string) => {
    setDemographics((d) => {
      const current = d[field];
      return {
        ...d,
        [field]: current.includes(option)
          ? current.filter((v) => v !== option)
          : [...current, option],
      };
    });
  };

  const handleSubmit = async () => {
    const computed = computeScores(answers);
    setSubmitting(true);
    setSubmitError(null);
    const { error } = await supabase.from('screening_responses').insert({
      gender: demographics.gender,
      specialty: demographics.specialty,
      experience_years: demographics.experience_years,
      work_setting: demographics.work_setting.join(', '),
      region: demographics.region.join(', '),
      attempt: demographics.attempt,
      weekly_hours: demographics.weekly_hours,
      answers: Object.fromEntries(Object.entries(answers).map(([k, v]) => [k, v])),
      emotional_exhaustion: computed.emotionalExhaustion,
      depersonalization: computed.depersonalization,
      personal_accomplishment: computed.personalAccomplishment,
    });
    setSubmitting(false);
    if (error) {
      setSubmitError('Не вдалося зберегти відповідь. Перевірте з’єднання та спробуйте ще раз.');
      return;
    }
    setScores(computed);
    setStep('results');
  };

function IntroStep({ onStart, onShare }: { onStart: () => void; onShare: () => void }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50">
            <Stethoscope className="h-6 w-6 text-teal-600" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Скринінг професійного вигорання</h1>
            <p className="text-sm text-slate-500">Опитувальник Маслач (MBI) для лікарів · 22 питання · 5–7 хвилин</p>
          </div>
        </div>

        <div className="mt-6 space-y-3 text-sm leading-relaxed text-slate-600">
          <p>
            Опитування спрямоване на оцінку ознак професійного вигорання серед лікарів.
            Воно складається з трьох шкал: емоційне виснаження, деперсоналізація та персональні досягнення.
          </p>
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-start gap-2 text-slate-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
              <span>Опитування повністю анонімне — не вказуйте ім’я чи назву лікарні.</span>
            </div>
            <div className="mt-2 flex items-start gap-2 text-slate-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
              <span>Для кожного твердження оберіть, як часто ви його відчуваєте.</span>
            </div>
            <div className="mt-2 flex items-start gap-2 text-slate-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
              <span>Відповідайте, спираючись на власний досвід, без довгих роздумів.</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={onStart}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-teal-700"
          >
            Почати опитування
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={onShare}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition hover:border-teal-300 hover:bg-teal-50"
          >
            <Share2 className="h-4 w-4 text-teal-600" />
            Поділитися анкетою
          </button>
        </div>
      </div>
  );
}

  const intro = <IntroStep onStart={() => setStep('demographics')} onShare={() => setShareOpen(true)} />;

  if (shareOpen) {
    return (
      <>
        {intro}
        <ShareDialog onClose={() => setShareOpen(false)} />
      </>
    );
  }

  if (step === 'intro') {
    return intro;
  }

  if (step === 'demographics') {
    const selects: Array<{ label: string; field: 'attempt' | 'gender' | 'specialty' | 'experience_years' | 'weekly_hours'; options: string[] }> = [
      { label: 'Який раз проходите опитувальник?', field: 'attempt', options: ATTEMPTS },
      { label: 'Стать', field: 'gender', options: GENDERS },
      { label: 'Медична спеціальність', field: 'specialty', options: SPECIALTIES },
      { label: 'Стаж роботи', field: 'experience_years', options: EXPERIENCE_OPTIONS },
      { label: 'Навантаження (годин на тиждень)', field: 'weekly_hours', options: WEEKLY_HOURS },
    ];
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-semibold text-slate-900">Загальна інформація</h2>
        <p className="mt-1 text-sm text-slate-500">
          Ці дані використовуються лише в агрегованій статистиці та не ідентифікують вас.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {selects.map((s) => (
            <label key={s.field} className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">{s.label}</span>
              <select
                value={demographics[s.field]}
                onChange={(e) => setDemographics((d) => ({ ...d, [s.field]: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              >
                <option value="">Оберіть…</option>
                {s.options.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="mt-4">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Місце роботи</span>
          <p className="mb-2 text-xs text-slate-400">Можна обрати кілька варіантів.</p>
          <div className="flex flex-wrap gap-2">
            {WORK_SETTINGS.map((option) => {
              const selected = demographics.work_setting.includes(option);
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => toggleMulti('work_setting', option)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    selected
                      ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:bg-teal-50'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-4">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Область, у якій проживаєте/працюєте</span>
          <p className="mb-2 text-xs text-slate-400">Можна обрати кілька варіантів.</p>
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((option) => {
              const selected = demographics.region.includes(option);
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => toggleMulti('region', option)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    selected
                      ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:bg-teal-50'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <button
            onClick={() => setStep('intro')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Назад
          </button>
          <button
            disabled={!demographicsValid}
            onClick={() => setStep('questions')}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            До питань
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  if (step === 'questions') {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Опитувальник Маслач (MBI)</h2>
            <span className="text-sm font-medium text-slate-500">{answeredCount} / {totalQuestions}</span>
          </div>
          <div className="mt-3 h-2 rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full bg-teal-600 transition-all"
              style={{ width: `${Math.round((answeredCount / totalQuestions) * 100)}%` }}
            />
          </div>
        </div>

        {SCALE_GROUPS.map((group) => (
          <div key={group.key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h3 className="font-semibold text-slate-900">{group.title}</h3>
            <p className="text-xs text-slate-500">{group.description}</p>
            <div className="mt-4 divide-y divide-slate-100">
              {group.ids.map((qid, idx) => {
                const q = QUESTIONS.find((x) => x.id === qid)!;
                return (
                  <div key={qid} className="py-4">
                    <p className="text-sm text-slate-800">
                      <span className="mr-2 font-semibold text-slate-400">{idx + 1}.</span>
                      {q.text}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {ANSWER_OPTIONS.map((opt) => {
                        const selected = answers[qid] === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setAnswer(qid, opt.value)}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                              selected
                                ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:bg-teal-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {submitError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {submitError}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setStep('demographics')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Назад
          </button>
          <button
            disabled={!allAnswered || submitting}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Зберігаємо…
              </>
            ) : (
              <>
                <FileText className="h-4 w-4" />
                Завершити та отримати результат
              </>
            )}
          </button>
          {!allAnswered && (
            <span className="text-xs text-slate-400">Дайте відповідь на всі {totalQuestions} питань, щоб продовжити.</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <ResultsView
      scores={scores!}
      demographics={demographics}
      onOpenTest={(test) => onOpenTest?.(test)}
      onRestart={() => {
        setAnswers({});
        setDemographics({ gender: '', specialty: '', experience_years: '', work_setting: [], region: [], attempt: '', weekly_hours: '' });
        setScores(null);
        setStep('intro');
      }}
    />
  );
}
