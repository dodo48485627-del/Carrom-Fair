import React from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';

interface Props {
  visible: boolean;
  isUpdating: boolean;
  lang: string;
  onUpdate: () => void;
}

const COPY: Record<string, { title: string; desc: string; now: string; updating: string }> = {
  bn: {
    title: 'নতুন আপডেট এসেছে!',
    desc: 'গেমটিতে নতুন পরিবর্তন ও উন্নতি যোগ করা হয়েছে। খেলা চালিয়ে যেতে এখনই আপডেট করুন।',
    now: 'আপডেট নাও',
    updating: 'আপডেট হচ্ছে...',
  },
  en: {
    title: 'New Update Available!',
    desc: 'New changes and improvements are ready. Update now to continue playing.',
    now: 'Update Now',
    updating: 'Updating...',
  },
  hi: {
    title: 'नया अपडेट आया है!',
    desc: 'गेम में नए बदलाव और सुधार जोड़े गए हैं। खेलने के लिए अभी अपडेट करें।',
    now: 'अभी अपडेट करें',
    updating: 'अपडेट हो रहा है...',
  },
  ar: {
    title: 'يتوفر تحديث جديد!',
    desc: 'تمت إضافة تحديثات وتحسينات جديدة للعبة. حدّث الآن لمتابعة اللعب.',
    now: 'تحديث الآن',
    updating: 'جاري التحديث...',
  },
};

export const PWAUpdateBanner: React.FC<Props> = ({
  visible,
  isUpdating,
  lang,
  onUpdate,
}) => {
  if (!visible) return null;
  const t = COPY[lang] || COPY.bn;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-update-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#090314]/90 backdrop-blur-md p-5 select-none"
    >
      <div className="w-full max-w-sm rounded-3xl border-2 border-amber-300/90 bg-gradient-to-b from-[#551190] via-[#34085e] to-[#1d0338] p-6 text-center text-white shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#2a0745] shadow-[0_6px_20px_rgba(251,191,36,0.45)]">
          <Sparkles className="h-9 w-9" />
        </div>

        <h2
          id="pwa-update-title"
          className="mt-4 text-xl font-extrabold tracking-tight text-amber-200"
        >
          {t.title}
        </h2>

        <p className="mt-2.5 text-sm font-medium leading-relaxed text-purple-100/90">
          {t.desc}
        </p>

        <button
          type="button"
          onClick={onUpdate}
          disabled={isUpdating}
          className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 px-5 py-3.5 text-base font-extrabold text-white shadow-[0_4px_0_#065f46] active:translate-y-0.5 disabled:opacity-75 transition cursor-pointer"
        >
          <RefreshCw className={`h-5 w-5 ${isUpdating ? 'animate-spin' : ''}`} />
          <span>{isUpdating ? t.updating : t.now}</span>
        </button>
      </div>
    </div>
  );
};
