import React from 'react';
import { RefreshCw, Sparkles, X } from 'lucide-react';

interface Props {
  visible: boolean;
  isUpdating: boolean;
  lang: string;
  onUpdate: () => void;
  onDismiss: () => void;
}

const COPY: Record<string, { title: string; desc: string; now: string; updating: string; later: string }> = {
  bn: {
    title: 'নতুন আপডেট এসেছে!',
    desc: 'গেমটিতে নতুন ফিচার ও উন্নতি যোগ করা হয়েছে। আপডেট দিলেই নতুন সবকিছু চালু হয়ে যাবে।',
    now: 'এখনই আপডেট করুন',
    updating: 'আপডেট হচ্ছে...',
    later: 'পরে',
  },
  en: {
    title: 'New Update Available!',
    desc: 'New improvements and features are ready. Update now to load the latest version.',
    now: 'Update Now',
    updating: 'Updating...',
    later: 'Later',
  },
  hi: {
    title: 'नया अपडेट आया है!',
    desc: 'गेम में नए फीचर्स और सुधार जोड़े गए हैं। अभी अपडेट करें।',
    now: 'अभी अपडेट करें',
    updating: 'अपडेट हो रहा है...',
    later: 'बाद में',
  },
  ar: {
    title: 'يتوفر تحديث جديد!',
    desc: 'تمت إضافة ميزات وتحسينات جديدة للعبة. حدّث الآن للحصول عليها.',
    now: 'تحديث الآن',
    updating: 'جاري التحديث...',
    later: 'لاحقاً',
  },
};

export const PWAUpdateBanner: React.FC<Props> = ({
  visible,
  isUpdating,
  lang,
  onUpdate,
  onDismiss,
}) => {
  if (!visible) return null;
  const t = COPY[lang] || COPY.bn;

  return (
    <div className="fixed inset-x-0 top-3 z-50 flex justify-center px-3 pointer-events-none">
      <div className="pointer-events-auto w-full max-w-sm rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-[#4f1085] via-[#34085e] to-[#20033d] p-4 text-white shadow-[0_14px_36px_rgba(0,0,0,0.72)]">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#2a0745] shadow">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-amber-200 leading-tight">{t.title}</h3>
              <p className="mt-1 text-xs text-purple-100/90 leading-snug">{t.desc}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            disabled={isUpdating}
            aria-label={t.later}
            className="rounded-lg p-1 text-purple-200/75 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={onUpdate}
            disabled={isUpdating}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#065f46] active:translate-y-0.5 disabled:opacity-70 transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isUpdating ? 'animate-spin' : ''}`} />
            <span>{isUpdating ? t.updating : t.now}</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            disabled={isUpdating}
            className="rounded-xl border border-purple-300/40 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-purple-100 hover:bg-white/20 transition cursor-pointer"
          >
            {t.later}
          </button>
        </div>
      </div>
    </div>
  );
};
