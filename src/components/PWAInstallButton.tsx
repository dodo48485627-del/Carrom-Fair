import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';

interface Props {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  inMatch: boolean;
  lang: string;
  showIOSGuideExternal?: boolean;
  onCloseIOSGuideExternal?: () => void;
  onInstall: () => Promise<boolean>;
}

const LABELS: Record<string, { btn: string; iosBtn: string; iosTitle: string; iosStep1: string; iosStep2: string; close: string }> = {
  bn: {
    btn: 'অ্যাপ ইনস্টল করুন',
    iosBtn: 'আইফোনে ইনস্টল',
    iosTitle: 'iPhone / iPad-এ ইনস্টল করুন',
    iosStep1: '১. Safari ব্রাউজারের নিচের Share বাটনে চাপ দিন।',
    iosStep2: '২. নিচে স্ক্রল করে "Add to Home Screen"-এ ট্যাপ করুন।',
    close: 'বন্ধ করুন',
  },
  en: {
    btn: 'Install App',
    iosBtn: 'Install on iOS',
    iosTitle: 'Install on iPhone / iPad',
    iosStep1: '1. Tap the Share button in your Safari toolbar.',
    iosStep2: '2. Scroll down and tap Add to Home Screen.',
    close: 'Close',
  },
  hi: {
    btn: 'ऐप इंस्टॉल करें',
    iosBtn: 'iOS पर इंस्टॉल करें',
    iosTitle: 'iPhone / iPad पर इंस्टॉल करें',
    iosStep1: '1. Safari में नीचे Share बटन पर टैप करें।',
    iosStep2: '2. नीचे स्क्रॉल करके "Add to Home Screen" चुनें।',
    close: 'बंद करें',
  },
  ar: {
    btn: 'تثبيت التطبيق',
    iosBtn: 'تثبيت على iOS',
    iosTitle: 'التثبيت على iPhone / iPad',
    iosStep1: '1. اضغط على زر المشاركة في متصفح Safari.',
    iosStep2: '2. مرر للأسفل واضغط على "إضافة إلى الشاشة الرئيسية".',
    close: 'إغلاق',
  },
};

export const PWAInstallButton: React.FC<Props> = ({
  isInstallable,
  isInstalled,
  isIOS,
  inMatch,
  lang,
  showIOSGuideExternal = false,
  onCloseIOSGuideExternal,
  onInstall,
}) => {
  const [dismissed, setDismissed] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const t = LABELS[lang] || LABELS.bn;

  if (isInstalled) {
    return null;
  }

  const iosModalOpen = showIOSGuide || showIOSGuideExternal;
  const closeIosModal = () => {
    setShowIOSGuide(false);
    if (onCloseIOSGuideExternal) onCloseIOSGuideExternal();
  };

  return (
    <>
      {!inMatch && !dismissed && isInstallable && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 rounded-2xl border-2 border-amber-300/90 bg-gradient-to-b from-[#490d7a] to-[#230445] p-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.65)]">
          <button
            type="button"
            onClick={() => void onInstall()}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 px-4 py-2 text-xs font-extrabold text-[#2a0745] shadow-sm active:scale-95 transition cursor-pointer"
          >
            <Download className="w-4 h-4 stroke-[2.5]" />
            <span>{t.btn}</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={t.close}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-purple-200/80 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!inMatch && !dismissed && !isInstallable && isIOS && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 rounded-2xl border-2 border-purple-300/70 bg-gradient-to-b from-[#490d7a] to-[#230445] p-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.65)]">
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="flex items-center gap-2 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25 transition cursor-pointer"
          >
            <Share className="w-4 h-4 text-amber-300" />
            <span>{t.iosBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={t.close}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-purple-200/80 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {iosModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border-2 border-purple-400/70 bg-gradient-to-b from-[#490d7a] to-[#210442] p-5 text-white shadow-2xl">
            <h3 className="text-base font-extrabold text-amber-200">{t.iosTitle}</h3>
            <div className="mt-3 space-y-2 text-sm text-purple-100 leading-relaxed">
              <p>{t.iosStep1}</p>
              <p>{t.iosStep2}</p>
            </div>
            <button
              type="button"
              onClick={closeIosModal}
              className="mt-4 w-full rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 py-2.5 text-sm font-extrabold text-[#2a0745] cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
