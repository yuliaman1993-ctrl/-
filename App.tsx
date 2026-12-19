import { useState } from 'react';
import { Stethoscope, BarChart3, ClipboardList, LogOut, Loader2, Brain, HeartPulse } from 'lucide-react';
import { ScreeningForm } from '@/components/ScreeningForm';
import { StatisticsDashboard } from '@/components/StatisticsDashboard';
import { ScoredTest } from '@/components/ScoredTest';
import { ScoredTestStatistics } from '@/components/ScoredTestStatistics';
import { LoginScreen } from '@/components/LoginScreen';
import { AuthProvider, useAuth } from '@/lib/auth';

type Tab = 'screening' | 'phq9' | 'gad7' | 'statistics';

function Header({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const { session, isAdmin, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
    setTab('screening');
  };

  const tabs: Array<{ id: Tab; label: string; icon: typeof ClipboardList }> = [
    { id: 'screening', label: 'Вигорання', icon: ClipboardList },
    { id: 'phq9', label: 'Депресія PHQ-9', icon: Brain },
    { id: 'gad7', label: 'Тривога GAD-7', icon: HeartPulse },
    { id: 'statistics', label: 'Статистика', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600">
            <Stethoscope className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Скринінг психічного здоров'я лікарів</p>
            <p className="text-xs text-slate-500">Вигорання (MBI) · Депресія (PHQ-9) · Тривожність (GAD-7)</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <nav className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  tab === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </button>
            ))}
          </nav>
          {session && isAdmin && (
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              title="Вийти"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              {signingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
              <span className="hidden sm:inline">Вийти</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function Shell() {
  const { session, isAdmin } = useAuth();
  const [tab, setTab] = useState<Tab>('screening');

  const statsUnlocked = !!session && isAdmin === true;

  return (
    <div className="min-h-screen bg-slate-50">
      <Header tab={tab} setTab={setTab} />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        {tab === 'screening' && <ScreeningForm onOpenTest={(t) => setTab(t)} />}
        {tab === 'phq9' && <ScoredTest kind="phq9" />}
        {tab === 'gad7' && <ScoredTest kind="gad7" />}
        {tab === 'statistics' && (
          statsUnlocked ? (
            <div className="space-y-10">
              <StatisticsDashboard />
              <div className="border-t border-slate-200 pt-8">
                <ScoredTestStatistics kind="phq9" />
              </div>
              <div className="border-t border-slate-200 pt-8">
                <ScoredTestStatistics kind="gad7" />
              </div>
            </div>
          ) : (
            <LoginScreen />
          )
        )}
      </main>
      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        Дані збираються анонімно · Інструмент скринінгу, не діагностика
      </footer>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}

export default App;
