import { useMemo, useState } from 'react';
import { Stethoscope, FileText, CheckCircle2, AlertCircle, Loader2, ArrowRight, ArrowLeft, Instagram, Share2 } from 'lucide-react';
import { ShareDialog } from '@/components/ShareDialog';
import {
  SPECIALTIES,
  EXPERIENCE_OPTIONS,
  WORK_SETTINGS,
  WEEKLY_HOURS,
  GENDERS,
  REGIONS,
  ATTEMPTS,
  type Demographics,
} from '@/lib/questionnaire';
import {
  SCORED_OPTIONS,
  phq9Severity,
  gad7Severity,
  totalScore,
  PHQ9_QUESTIONS,
  GAD7_QUESTIONS,
  PHQ9_MAX,
  GAD7_MAX,
  type ScoredQuestion,
} from '@/lib/scoredTests';
import { supabase } from '@/lib/supabase';
const TONE_STYLES: Record<'low' | 'medium' | 'high', string> = {
  low: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  medium: 'bg-amber-50 text-amber-800 border-amber-200',
  high: 'bg-red-50 text-red-800 border-red-200',
};

const PSYCHIATRIST_INSTAGRAM_URL = 'https://www.instagram.com/dr._yuliia_skliaruk?knvt=MW95eG1yZDRqODBveQ==';

export type ScoredTestKind = 'phq9' | 'gad7';

interface ScoredTestProps {
  kind: ScoredTestKind;
}

const TEST_CONFIG: Record<ScoredTestKind, {
  title: string;
  subtitle: string;
  questions: ScoredQuestion[];
  max: number;
  severity: (score: number) => { label: string; tone: 'low' | 'medium' | 'high' };
  table: string;
  consultText: string;
}> = {
  phq9: {
    title: 'Тест на депресію PHQ-9',
    subtitle: '9 питань · 2–3 хвилини',
    questions: PHQ9_QUESTIONS,
    max: PHQ9_MAX,
    severity: phq9Severity,
    table: 'phq9_responses',
    consultText: 'Помітили у себе ознаки депресії? На консультацію до психіатра онлайн можна записатися тут:',
  },
  gad7: {
    title: 'Тест на тривожність GAD-7',
    subtitle: '7 питань · 2–3 хвилини',
    questions: GAD7_QUESTIONS,
    max: GAD7_MAX,
    severity: gad7Severity,
    table: 'gad7_responses',
    consultText: 'Помітили у себе ознаки тривожності? На консультацію до психіатра онлайн можна записатися тут:',
  },
};

export function ScoredTest({ kind }: ScoredTestProps) {
  const config = TEST_CONFIG[kind];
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
  const [resultScore, setResultScore] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const totalQuestions = config.questions.length;
  const answeredCount = config.questions.filter((q) => answers[q.id] !== undefined).length;
  const allAnswered = answeredCount === totalQuestions;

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
    const computed = totalScore(answers);
    setSubmitting(true);
    setSubmitError(null);
    const { error } = await supabase.from(config.table).insert({
      gender: demographics.gender,
      specialty: demographics.specialty,
      experience_years: demographics.experience_years,
      work_setting: demographics.work_setting.join(', '),
      region: demographics.region.join(', '),
      attempt: demographics.attempt,
      weekly_hours: demographics.weekly_hours,
      answers: Object.fromEntries(Object.entries(answers).map(([k, v]) => [k, v])),
      total_score: computed,
    });
    setSubmitting(false);
    if (error) {
      setSubmitError('Не вдалося зберегти відповідь. Перевірте з’єднання та спробуйте ще раз.');
      return;
    }
    setResultScore(computed);
    setStep('results');
  };

  const intro = useMemo(() => (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50">
          <Stethoscope className="h-6 w-6 text-teal-600" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{config.title}</h1>
          <p className="text-sm text-slate-500">{config.subtitle}</p>
        </div>
      </div>

      <div className="mt-6 space-y-3 text-sm leading-relaxed text-slate-600">
        <p>
          Оцініть, як часто протягом останніх 2 тижнів вас турбували перелічені стани.
          Опитування повністю анонімне, результат ви побачите одразу після відповідей.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          onClick={() => setStep('demographics')}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-teal-700"
        >
          Почати опитування
          <ArrowRight className="h-4 w-4" />
        </button>
        <button
          onClick={() => setShareOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition hover:border-teal-300 hover:bg-teal-50"
        >
          <Share2 className="h-4 w-4 text-teal-600" />
          Поділитися
        </button>
      </div>
    </div>
  ), [config.title, config.subtitle]);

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
            <h2 className="text-lg font-semibold text-slate-900">{config.title}</h2>
            <span className="text-sm font-medium text-slate-500">{answeredCount} / {totalQuestions}</span>
          </div>
          <div className="mt-3 h-2 rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full bg-teal-600 transition-all"
              style={{ width: `${Math.round((answeredCount / totalQuestions) * 100)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="divide-y divide-slate-100">
            {config.questions.map((q, idx) => (
              <div key={q.id} className="py-4">
                <p className="text-sm text-slate-800">
                  <span className="mr-2 font-semibold text-slate-400">{idx + 1}.</span>
                  {q.text}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SCORED_OPTIONS.map((opt) => {
                    const selected = answers[q.id] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.value }))}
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
            ))}
          </div>
        </div>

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

  const score = resultScore!;
  const severity = config.severity(score);
  const pct = Math.round((score / config.max) * 100);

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

      <div className="rounded-2xl border p-6 sm:p-8">
        <div className={`rounded-2xl border p-6 sm:p-8 ${TONE_STYLES[severity.tone]}`}>
          <p className="text-sm font-medium uppercase tracking-wide opacity-80">Ваш результат</p>
          <p className="mt-1 text-2xl font-semibold">{severity.label}</p>
          <p className="mt-2 text-lg font-medium opacity-90">{score} з {config.max} балів</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>Вираженість симптомів</span>
          <span className="font-medium text-slate-900">{pct}%</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-slate-100">
          <div
            className={`h-2 rounded-full transition-all ${severity.tone === 'high' ? 'bg-red-500' : severity.tone === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        <div className="flex items-start gap-2">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Цей тест не є діагнозом. Якщо результат викликає у вас занепокоєння, зверніться
            до психіатра, психотерапевта або психолога.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-teal-200 bg-teal-50 p-5 text-sm text-teal-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>{config.consultText}</p>
          <a
            href={PSYCHIATRIST_INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700"
          >
            <Instagram className="h-4 w-4" />
            Записатися онлайн
          </a>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => {
            setAnswers({});
            setDemographics({ gender: '', specialty: '', experience_years: '', work_setting: [], region: [], attempt: '', weekly_hours: '' });
            setResultScore(null);
            setStep('intro');
          }}
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Пройти знову
        </button>
      </div>
    </div>
  );
}
