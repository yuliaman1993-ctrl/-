import { useEffect, useState } from 'react';
import { Copy, Check, Share2, X, Link2, Mail, MessageCircle, Send } from 'lucide-react';

const SHARE_TEXT = 'Пройдіть анонімний скринінг професійного вигорання для лікарів (опитувальник Маслач, 5–7 хвилин).';

export function ShareDialog({ onClose }: { onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState('');

  useEffect(() => {
    setUrl(`${window.location.origin}${window.location.pathname}`);
  }, []);

  const fullText = `${SHARE_TEXT} ${url}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const el = document.createElement('textarea');
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Скринінг професійного вигорання', text: SHARE_TEXT, url });
        return;
      } catch {
        // user cancelled — fall back to the buttons below
      }
    }
  };

  const canNativeShare = typeof navigator !== 'undefined' && !!navigator.share;

  const targets = [
    {
      label: 'Telegram',
      icon: Send,
      href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(SHARE_TEXT)}`,
    },
    {
      label: 'WhatsApp',
      icon: MessageCircle,
      href: `https://wa.me/?text=${encodeURIComponent(fullText)}`,
    },
    {
      label: 'Facebook',
      icon: Share2,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
      label: 'Email',
      icon: Mail,
      href: `mailto:?subject=${encodeURIComponent('Скринінг професійного вигорання для лікарів')}&body=${encodeURIComponent(fullText)}`,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Поділитися анкетою</h3>
            <p className="text-sm text-slate-500">Надішліть посилання колегам або опублікуйте в соцмережах.</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Закрити"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Посилання на анкету</span>
          <div className="flex gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
              <Link2 className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate text-sm text-slate-700">{url || '…'}</span>
            </div>
            <button
              onClick={copyLink}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                copied ? 'bg-emerald-600 text-white' : 'bg-teal-600 text-white hover:bg-teal-700'
              }`}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Скопійовано' : 'Копіювати'}
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          {targets.map((t) => (
            <a
              key={t.label}
              href={t.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-teal-300 hover:bg-teal-50"
            >
              <t.icon className="h-4 w-4 text-teal-600" />
              {t.label}
            </a>
          ))}
        </div>

        {canNativeShare && (
          <button
            onClick={nativeShare}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Share2 className="h-4 w-4 text-teal-600" />
            Інші застосунки на пристрої
          </button>
        )}
      </div>
    </div>
  );
}
