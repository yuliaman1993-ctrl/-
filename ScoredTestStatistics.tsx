import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Users, AlertTriangle, Download, Loader2, BarChart3, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { phq9Severity, gad7Severity } from '@/lib/scoredTests';
import type { ScoredTestKind } from '@/components/ScoredTest';

interface ScoredResponse {
  id: string;
  created_at: string;
  gender: string;
  specialty: string;
  experience_years: string;
  work_setting: string;
  region: string;
  attempt: string;
  weekly_hours: string;
  total_score: number;
}

const TEST_META: Record<ScoredTestKind, { table: string; title: string; max: number; severity: (s: number) => { label: string; tone: string } }> = {
  phq9: { table: 'phq9_responses', title: 'PHQ-9 (депресія)', max: 27, severity: phq9Severity },
  gad7: { table: 'gad7_responses', title: 'GAD-7 (тривожність)', max: 21, severity: gad7Severity },
};

const TONE_TEXT: Record<string, string> = {
  low: 'text-emerald-600',
  medium: 'text-amber-600',
  high: 'text-red-600',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function exportScoredCsv(rows: ScoredResponse[]) {
  const header = 'date,gender,specialty,experience_years,work_setting,region,attempt,weekly_hours,total_score';
  const lines = rows.map((r) =>
    [
      new Date(r.created_at).toISOString(),
      `"${r.gender}","${r.specialty}","${r.experience_years}","${r.work_setting}","${r.region}","${r.attempt}","${r.weekly_hours}"`,
      r.total_score,
    ].join(','),
  );
  const blob = new Blob(['\ufeff' + [header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'scored-test-responses.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function GroupTableSmall({ title, rows, field }: { title: string; rows: ScoredResponse[]; field: 'gender' | 'specialty' | 'experience_years' | 'work_setting' | 'region' | 'attempt' | 'weekly_hours' }) {
  const groups = useMemo(() => {
    const map = new Map<string, ScoredResponse[]>();
    for (const r of rows) {
      const key = String(r[field] ?? 'Не вказано');
      const list = map.get(key) ?? [];
      list.push(r);
      map.set(key, list);
    }
    return [...map.entries()]
      .map(([key, list]) => ({
        key,
        count: list.length,
        avgScore: list.reduce((s, r) => s + r.total_score, 0) / list.length,
        severePct: Math.round(
          (list.filter((r) => r.total_score > 14).length / list.length) * 100,
        ),
      }))
      .sort((a, b) => b.count - a.count);
  }, [rows, field]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="pb-2 pr-3 font-medium">Група</th>
              <th className="pb-2 pr-3 font-medium">Кількість</th>
              <th className="pb-2 pr-3 font-medium">Середній бал</th>
              <th className="pb-2 font-medium">Виражені симптоми</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {groups.map((g) => (
              <tr key={g.key}>
                <td className="py-2.5 pr-3 font-medium text-slate-800">{g.key}</td>
                <td className="py-2.5 pr-3 text-slate-600">{g.count}</td>
                <td className="py-2.5 pr-3 text-slate-600">{g.avgScore.toFixed(1)}</td>
                <td className="py-2.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      g.severePct >= 40
                        ? 'bg-red-50 text-red-700'
                        : g.severePct >= 20
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {g.severePct}%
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

function ScoredResponsesTable({ rows }: { rows: ScoredResponse[] }) {
  const [showAll, setShowAll] = useState(false);
  const sorted = [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const visible = showAll ? sorted : sorted.slice(0, 20);
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h3 className="font-semibold text-slate-900">Всі проходження (за датою)</h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[620px] text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="pb-2 pr-3 font-medium">Дата</th>
              <th className="pb-2 pr-3 font-medium">Стать</th>
              <th className="pb-2 pr-3 font-medium">Спеціальність</th>
              <th className="pb-2 pr-3 font-medium">Область</th>
              <th className="pb-2 pr-3 font-medium">Раз</th>
              <th className="pb-2 font-medium">Бал</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {visible.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap py-2.5 pr-3 text-slate-700">{formatDate(r.created_at)}</td>
                <td className="py-2.5 pr-3 text-slate-600">{r.gender || '—'}</td>
                <td className="py-2.5 pr-3 text-slate-600">{r.specialty}</td>
                <td className="py-2.5 pr-3 text-slate-600">{r.region || '—'}</td>
                <td className="py-2.5 pr-3 text-slate-600">{r.attempt || '—'}</td>
                <td className="py-2.5 font-medium text-slate-900">{r.total_score}</td>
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

export function ScoredTestStatistics({ kind }: { kind: ScoredTestKind }) {
  const meta = TEST_META[kind];
  const [rows, setRows] = useState<ScoredResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from(meta.table)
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
  }, [kind]);

  const clearAll = async () => {
    if (!window.confirm(`Ви впевнені, що хочете видалити ВСІ відповіді тесту ${meta.title}? Цю дію неможливо скасувати.`)) {
      return;
    }
    setClearing(true);
    const { error: err } = await supabase.from(meta.table).delete().neq('id', '00000000-0000-0000-0000-000000000000');
    setClearing(false);
    if (err) {
      setError('Не вдалося очистити статистику. Спробуйте ще раз.');
      return;
    }
    setRows([]);
  };

  const stats = useMemo(() => {
    const n = rows.length;
    if (n === 0) return null;
    const sum = rows.reduce((s, r) => s + r.total_score, 0);
    const severe = rows.filter((r) => r.total_score > 14).length;
    return {
      count: n,
      avg: sum / n,
      severe,
      severePct: Math.round((severe / n) * 100),
    };
  }, [rows]);

  const monthly = useMemo(() => {
    const map = new Map<string, { count: number; severe: number }>();
    for (const r of rows) {
      const key = new Date(r.created_at).toISOString().slice(0, 7);
      const cur = map.get(key) ?? { count: 0, severe: 0 };
      cur.count += 1;
      if (r.total_score > 14) cur.severe += 1;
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
        <p className="mt-1 text-sm text-slate-500">Вона з’явиться після перших пройдених тестів.</p>
      </div>
    );
  }

  const avgTone = meta.severity(stats!.avg).tone;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">Статистика · {meta.title}</h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={load}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
            Оновити
          </button>
          <button
            onClick={() => exportScoredCsv(rows)}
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
            Очистити
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-slate-500">
            <Users className="h-4 w-4" />
            <p className="text-xs font-medium uppercase tracking-wide">Всього тестів</p>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{stats!.count}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Середній бал</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{stats!.avg.toFixed(1)}</p>
          <p className="mt-1 text-xs text-slate-500">з {meta.max} можливих</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-slate-500">
            <AlertTriangle className="h-4 w-4" />
            <p className="text-xs font-medium uppercase tracking-wide">Виражені симптоми</p>
          </div>
          <p className="mt-2 text-3xl font-bold text-red-600">
            {stats!.severePct}%
            <span className="ml-1 text-base font-normal text-slate-400">({stats!.severe})</span>
          </p>
          <p className={`mt-1 text-xs font-medium ${TONE_TEXT[avgTone]}`}>{meta.severity(stats!.avg).label}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="font-semibold text-slate-900">Розподіл за вираженістю</h3>
        <div className="mt-4 space-y-3">
          {[
            { label: 'Мінімальна / легка (0–9)', count: rows.filter((r) => r.total_score <= 9).length, color: 'bg-emerald-500' },
            { label: 'Помірна (10–14)', count: rows.filter((r) => r.total_score >= 10 && r.total_score <= 14).length, color: 'bg-amber-500' },
            { label: 'Виражена / тяжка (15+)', count: rows.filter((r) => r.total_score >= 15).length, color: 'bg-red-500' },
          ].map((b) => (
            <div key={b.label}>
              <div className="flex justify-between text-xs text-slate-500">
                <span>{b.label}</span>
                <span>{b.count} ({Math.round((b.count / rows.length) * 100)}%)</span>
              </div>
              <div className="mt-1 h-2.5 w-full rounded-full bg-slate-100">
                <div className={`h-2.5 rounded-full ${b.color}`} style={{ width: `${(b.count / rows.length) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="font-semibold text-slate-900">Тести за місяцями</h3>
        <div className="mt-4 flex h-32 items-end gap-3">
          {monthly.map(([month, m]) => (
            <div key={month} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-xs font-medium text-slate-600">{m.count}</span>
              <div className="w-full max-w-14 bg-teal-500 rounded-t-lg" style={{ height: `${(m.count / maxMonthly) * 90}px` }} />
              <span className="text-[10px] text-slate-400">{month.slice(5)}/{month.slice(2, 4)}</span>
            </div>
          ))}
        </div>
      </div>

      <GroupTableSmall title="За статтю" rows={rows} field="gender" />
      <GroupTableSmall title="За спеціальністю" rows={rows} field="specialty" />
      <GroupTableSmall title="За стажем роботи" rows={rows} field="experience_years" />
      <GroupTableSmall title="За областю" rows={rows} field="region" />
      <GroupTableSmall title="За типом проходження" rows={rows} field="attempt" />
      <ScoredResponsesTable rows={rows} />
    </div>
  );
}
