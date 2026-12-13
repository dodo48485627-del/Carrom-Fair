import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface Props {
  lang: string;
}

const LABELS: Record<string, string> = {
  bn: 'অফলাইন মোড — বট ও পাস-প্লে চালু আছে',
  en: 'Offline Mode — Bot & Pass-Play ready',
  hi: 'ऑफ़लाइन मोड — बॉट और पास-प्ले उपलब्ध',
  ar: 'وضع عدم الاتصال — البوت متاح',
};

export const OfflineIndicator: React.FC<Props> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-3 left-3 z-40 flex items-center gap-2 rounded-xl border border-amber-300/60 bg-amber-600/95 px-3 py-1.5 text-[11px] font-bold text-white shadow-lg">
      <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
      <span>{LABELS[lang] || LABELS.bn}</span>
    </div>
  );
};
