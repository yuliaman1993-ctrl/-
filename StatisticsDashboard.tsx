import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Users, AlertTriangle, Download, Loader2, BarChart3, Trash2 } from 'lucide-react';
import { supabase, type ScreeningResponse } from '@/lib/supabase';
import { dpLevel, eeLevel, paLevel } from '@/lib/questionnaire';
import { scoreLevel } from '@/components/ScreeningForm';

interface Aggregates {
  count: number;
  avgEe: number;
  avgDp: number;
  avgPa: number;
  highEe: number;
  highDp: number;
  lowPa: number;
  highRisk: number;
}

function aggregate(rows: ScreeningResponse[]): Aggregates {
  const n = rows.length;
  if (n === 0) {
    return { count: 0, avgEe: 0, avgDp: 0, avgPa: 0, highEe: 0, highDp: 0, lowPa: 0, highRisk: 0 };
  }
  let ee = 0, dp = 0, pa = 0, highEe = 0, highDp = 0, lowPa = 0, highRisk = 0;
  for (const r of rows) {
    ee += r.emotional_exhaustion;
    dp += r.depersonalization;
    pa += r.personal_accomplishment;
    const eeTone = eeLevel(r.emotional_exhaustion).tone;
    const dpTone = dpLevel(r.depersonalization).tone;
    const paTone = paLevel(r.personal_accomplishment).tone;
    if (eeTone === 'high') highEe += 1;
    if (dpTone === 'high') highDp += 1;
    if (paTone === 'high') lowPa += 1;
    const highs = [eeTone, dpTone, paTone].filter((t) => t === 'high').length;
    if (highs >= 2) highRisk += 1;
  }
  return {
    count: n,
    avgEe: ee / n,
    avgDp: dp / n,
    avgPa: pa / n,
    highEe,
    highDp,
    lowPa,
    highRisk,
  };
}

function groupBy(rows: ScreeningResponse[], field: keyof ScreeningResponse) {
  const map = new Map<string, ScreeningResponse[]>();
  for (const r of rows) {
    const key = String(r[field] ?? 'Не вказано');
    const list = map.get(key) ?? [];
    list.push(r);
    map.set(key, list);
  }
  return map;
}

function DistributionBar({ parts }: { parts: Array<{ count: number; color: string; label: string }> }) {
  const total = parts.reduce((s, p) => s + p.count, 0) || 1;
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
        {parts.map((p, i) => (
          <div
            key={i}
            className={p.color}
            style={{ width: `${(p.count / total) * 100}%` }}
            title={`${p.label}: ${p.count}`}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
        {parts.map((p, i) => (
          <span key={i} className="inline-flex items-center gap-1.5">
            <span className={`inline-block h-2 w-2 rounded-full ${p.color}`} />
            {p.label}: {p.count} ({Math.round((p.count / total) * 100)}%)
          </span>
        ))}
      </div>
    </div>
  );
}

function GroupTable({ title, rows, field }: { title: string; rows: ScreeningResponse[]; field: 'gender' | 'specialty' | 'experience_years' | 'work_setting' | 'region' | 'attempt' | 'weekly_hours' }) {
  const groups = useMemo(() => {
    const map = groupBy(rows, field);
    return [...map.entries()]
      .map(([key, list]) => ({
        key,
        count: list.length,
        avgEe: list.reduce((s, r) => s + r.emotional_exhaustion, 0) / list.length,
        avgDp: list.reduce((s, r) => s + r.depersonalization, 0) / list.length,
        avgPa: list.reduce((s, r) => s + r.personal_accomplishment, 0) / list.length,
        highRiskPct: Math.round(
          (list.filter((r) => {
            const tones = [eeLevel(r.emotional_exhaustion).tone, dpLevel(r.depersonalization).tone, paLevel(r.personal_accomplishment).tone];
            return tones.filter((t) => t === 'high').length >= 2;
          }).length / list.length) * 100,
        ),
      }))
      .sort((a, b) => b.count - a.count);
  }, [rows, field]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="pb-2 pr-3 font-medium">Група</th>
              <th className="pb-2 pr-3 font-medium">Лікарів</th>
              <th className="pb-2 pr-3 font-medium">Виснаження (сер.)</th>
              <th className="pb-2 pr-3 font-medium">Деперсонал. (сер.)</th>
              <th className="pb-2 pr-3 font-medium">Досягнення (сер.)</th>
              <th className="pb-2 font-medium">Високий ризик</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {groups.map((g) => (
              <tr key={g.key}>
                <td className="py-2.5 pr-3 font-medium text-slate-800">{g.key}</td>
                <td className="py-2.5 pr-3 text-slate-600">{g.count}</td>
                <td className="py-2.5 pr-3 text-slate-600">{g.avgEe.toFixed(1)}</td>
                <td className="py-2.5 pr-3 text-slate-600">{g.avgDp.toFixed(1)}</td>
                <td className="py-2.5 pr-3 text-slate-600">{g.avgPa.toFixed(1)}</td>
                <td className="py-2.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      g.highRiskPct >= 40
                        ? 'bg-red-50 text-red-700'
                        : g.highRiskPct >= 20
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {g.highRiskPct}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function exportCsv(rows: ScreeningResponse[]) {
  const header = 'date,gender,specialty,experience_years,work_setting,region,attempt,weekly_hours,emotional_exhaustion,depersonalization,personal_accomplishment';
  const lines = rows.map((r) =>
    [
      new Date(r.created_at).toISOString(),
      `"${r.gender.replace(/"/g, '""')}"`,
      `"${r.specialty.replace(/"/g, '""')}"`,
      `"${r.experience_years.replace(/"/g, '""')}"`,
      `"${r.work_setting.replace(/"/g, '""')}"`,
      `"${r.region.replace(/"/g, '""')}"`,
      `"${r.attempt.replace(/"/g, '""')}"`,
      `"${r.weekly_hours.replace(/"/g, '""')}"`,
      r.emotional_exhaustion,
      r.depersonalization,
      r.personal_accomplishment,
    ].join(','),
  );
  const blob = new Blob(['\ufeff' + [header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'burnout-screening-responses.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function ResponsesTable({ rows }: { rows: ScreeningResponse[] }) {
  const [showAll, setShowAll] = useState(false);
  const sorted = [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const visible = showAll ? sorted : sorted.slice(0, 20);
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h3 className="font-semibold text-slate-900">Всі проходження (за датою)</h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="pb-2 pr-3 font-medium">Дата</th>
              <th className="pb-2 pr-3 font-medium">Стать</th>
              <th className="pb-2 pr-3 font-medium">Спеціальність</th>
              <th className="pb-2 pr-3 font-medium">Стаж</th>
              <th className="pb-2 pr-3 font-medium">Область</th>
              <th className="pb-2 pr-3 font-medium">Раз</th>
              <th className="pb-2 pr-3 font-medium">Виснаж.</th>
              <th className="pb-2 pr-3 font-medium">Деперс.</th>
              <th className="pb-2 font-medium">Досягн.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {visible.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap py-2.5 pr-3 text-slate-700">{formatDate(r.created_at)}</td>
                <td className="py-2.5 pr-3 text-slate-600">{r.gender || '—'}</td>
                <td className="py-2.5 pr-3 text-slate-600">{r.specialty}</td>
                <td className="whitespace-nowrap py-2.5 pr-3 text-slate-600">{r.experience_years}</td>
                <td className="py-2.5 pr-3 text-slate-600">{r.region || '—'}</td>
                <td className="py-2.5 pr-3 text-slate-600">{r.attempt || '—'}</td>
                <td className="py-2.5 pr-3 text-slate-600">{r.emotional_exhaustion}</td>
                <td className="py-2.5 pr-3 text-slate-600">{r.depersonalization}</td>
                <td className="py-2.5 text-slate-600">{r.personal_accomplishment}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sorted.length > 20 && !showAll && (
        <button
          onClick={() => setShowAll(true)}
          className="mt-3 text-sm font-medium text-teal-700 transition hover:text-teal-800"
        >
          Показати всі ({sorted.length})
        </button>
      )}
    </div>
  );
}

export function StatisticsDashboard() {
  const [rows, setRows] = useState<ScreeningResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('screening_responses')
      .select('*')
      .order('created_at', { ascending: true });
    setLoading(false);
    if (err) {
      setError('Не вдалося завантажити статистику. Спробуйте оновити сторінку.');
      return;
    }
    setRows(data ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const clearAll = async () => {
    if (!window.confirm('Ви впевнені, що хочете видалити ВСІ відповіді? Цю дію неможливо скасувати.')) {
      return;
    }
    setClearing(true);
    const { error: err } = await supabase.from('screening_responses').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    setClearing(false);
    if (err) {
      setError('Не вдалося очистити статистику. Спробуйте ще раз.');
      return;
    }
    setRows([]);
  };

  const agg = aggregate(rows);
  const monthly = useMemo(() => {
    const map = new Map<string, { count: number; highRisk: number }>();
    for (const r of rows) {
      const key = new Date(r.created_at).toISOString().slice(0, 7);
      const cur = map.get(key) ?? { count: 0, highRisk: 0 };
      cur.count += 1;
      const tones = [eeLevel(r.emotional_exhaustion).tone, dpLevel(r.depersonalization).tone, paLevel(r.personal_accomplishment).tone];
      if (tones.filter((t) => t === 'high').length >= 2) cur.highRisk += 1;
      map.set(key, cur);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-6);
  }, [rows]);
  const maxMonthly = Math.max(1, ...monthly.map(([, m]) => m.count));

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-16 shadow-sm">
        <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
        <span className="ml-3 text-sm text-slate-500">Завантаження статистики…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">{error}</div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <BarChart3 className="mx-auto h-8 w-8 text-slate-300" />
        <p className="mt-3 font-medium text-slate-700">Статистики ще немає</p>
        <p className="mt-1 text-sm text-slate-500">Вона з’явиться після перших пройдених опитувань.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">Статистика скринінгу</h2>
        <div className="flex gap-2">
          <button
            onClick={load}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
            Оновити
          </button>
          <button
            onClick={() => exportCsv(rows)}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-700"
          >
            <Download className="h-4 w-4" />
            Завантажити CSV
          </button>
          <button
            onClick={clearAll}
            disabled={clearing}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            {clearing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            Очистити статистику
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-slate-500">
            <Users className="h-4 w-4" />
            <p className="text-xs font-medium uppercase tracking-wide">Всього опитувань</p>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{agg.count}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-slate-500">
            <AlertTriangle className="h-4 w-4" />
            <p className="text-xs font-medium uppercase tracking-wide">Високий ризик</p>
          </div>
          <p className="mt-2 text-3xl font-bold text-red-600">
            {Math.round((agg.highRisk / agg.count) * 100)}%
            <span className="ml-1 text-base font-normal text-slate-400">({agg.highRisk})</span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Емоційне виснаження (сер.)</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{agg.avgEe.toFixed(1)}</p>
          <p className={`mt-1 text-xs font-medium ${
            scoreLevel(agg.avgEe, 54) === 'high' ? 'text-red-600' : scoreLevel(agg.avgEe, 54) === 'medium' ? 'text-amber-600' : 'text-emerald-600'
          }`}>
            {eeLevel(agg.avgEe).label} рівень
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Деперсоналізація (сер.)</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{agg.avgDp.toFixed(1)}</p>
          <p className={`mt-1 text-xs font-medium ${
            scoreLevel(agg.avgDp, 30) === 'high' ? 'text-red-600' : scoreLevel(agg.avgDp, 30) === 'medium' ? 'text-amber-600' : 'text-emerald-600'
          }`}>
            {dpLevel(agg.avgDp).label} рівень
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="font-semibold text-slate-900">Розподіл за шкалами</h3>
          <div className="mt-4 space-y-5">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Емоційне виснаження (0–54)</p>
              <DistributionBar
                parts={[
                  { count: rows.filter((r) => scoreLevel(r.emotional_exhaustion, 54) === 'low').length, color: 'bg-emerald-500', label: 'Низький' },
                  { count: rows.filter((r) => scoreLevel(r.emotional_exhaustion, 54) === 'medium').length, color: 'bg-amber-500', label: 'Середній' },
                  { count: rows.filter((r) => scoreLevel(r.emotional_exhaustion, 54) === 'high').length, color: 'bg-red-500', label: 'Високий' },
                ]}
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Деперсоналізація (0–30)</p>
              <DistributionBar
                parts={[
                  { count: rows.filter((r) => scoreLevel(r.depersonalization, 30) === 'low').length, color: 'bg-emerald-500', label: 'Низький' },
                  { count: rows.filter((r) => scoreLevel(r.depersonalization, 30) === 'medium').length, color: 'bg-amber-500', label: 'Середній' },
                  { count: rows.filter((r) => scoreLevel(r.depersonalization, 30) === 'high').length, color: 'bg-red-500', label: 'Високий' },
                ]}
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Редукція персональних досягнень (0–48)</p>
              <DistributionBar
                parts={[
                  { count: rows.filter((r) => scoreLevel(r.personal_accomplishment, 48, true) === 'low').length, color: 'bg-red-500', label: 'Низькі досягнення' },
                  { count: rows.filter((r) => scoreLevel(r.personal_accomplishment, 48, true) === 'medium').length, color: 'bg-amber-500', label: 'Середні' },
                  { count: rows.filter((r) => scoreLevel(r.personal_accomplishment, 48, true) === 'high').length, color: 'bg-emerald-500', label: 'Високі досягнення' },
                ]}
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="font-semibold text-slate-900">Опитування за місяцями</h3>
          <div className="mt-4 flex h-40 items-end gap-3">
            {monthly.map(([month, m]) => (
              <div key={month} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs font-medium text-slate-600">{m.count}</span>
                <div className="flex w-full max-w-14 flex-col justify-end" style={{ height: '120px' }}>
                  <div
                    className="w-full rounded-t-lg bg-teal-500"
                    style={{ height: `${(m.count / maxMonthly) * 100}%` }}
                    title={`Високий ризик: ${m.highRisk}`}
                  />
                  <div
                    className="w-full rounded-b-lg bg-red-400"
                    style={{ height: `${(m.highRisk / maxMonthly) * 100}%` }}
                    title={`Високий ризик: ${m.highRisk}`}
                  />
                </div>
                <span className="text-[10px] text-slate-400">{month.slice(5)}/{month.slice(2, 4)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-teal-500" />
              Усі опитування
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-red-400" />
              З високим ризиком
            </span>
          </div>
        </div>
      </div>

      <GroupTable title="За областю" rows={rows} field="region" />
      <GroupTable title="За статтю" rows={rows} field="gender" />
      <GroupTable title="За типом проходження" rows={rows} field="attempt" />
      <GroupTable title="За спеціальністю" rows={rows} field="specialty" />
      <GroupTable title="За стажем роботи" rows={rows} field="experience_years" />
      <GroupTable title="За навантаженням" rows={rows} field="weekly_hours" />
      <ResponsesTable rows={rows} />
    </div>
  );
}
