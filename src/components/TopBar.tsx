import React from 'react';
import {
  BookOpen,
  IndianRupee,
  Mic,
  Package,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface TopBarProps {
  todayCash: number;
  todayUpi: number;
  totalPendingCredit: number;
  soundboxMuted: boolean;
  onToggleSoundboxMute: () => void;
  onOpenLedger: () => void;
  onOpenInventory: () => void;
  onResetDemo: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  todayCash,
  todayUpi,
  totalPendingCredit,
  soundboxMuted,
  onToggleSoundboxMute,
  onOpenLedger,
  onOpenInventory,
  onResetDemo,
}) => {
  const todayGalla = todayCash + todayUpi;

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand & Generic Merchant Counter Info */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/20">
            <Mic className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight text-stone-900 sm:text-xl">
                HisaabFlow
              </h1>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                Wispr Voice Counter
              </span>
            </div>
            <p className="text-xs font-medium text-stone-500">
              Merchant Counter · Voice POS &amp; Udhar Khata
            </p>
          </div>
        </div>

        {/* Live Counter Telemetry */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                Today Galla
              </div>
              <div className="flex items-center font-mono text-sm font-bold text-emerald-700">
                <IndianRupee className="h-3.5 w-3.5" />
                {todayGalla.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="h-6 w-px bg-stone-200" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                Total Udhar
              </div>
              <div className="flex items-center font-mono text-sm font-bold text-orange-600">
                <IndianRupee className="h-3.5 w-3.5" />
                {totalPendingCredit.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <button
            onClick={onOpenLedger}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:border-amber-300 hover:bg-amber-50"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-600" />
            <span>Udhar Khata</span>
          </button>

          <button
            onClick={onOpenInventory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:border-amber-300 hover:bg-amber-50"
          >
            <Package className="h-3.5 w-3.5 text-stone-600" />
            <span>Stock</span>
          </button>

          <button
            onClick={onToggleSoundboxMute}
            title={soundboxMuted ? 'Unmute Soundbox Audio' : 'Mute Soundbox Audio'}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              soundboxMuted
                ? 'border-stone-200 bg-stone-100 text-stone-500'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            {soundboxMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{soundboxMuted ? 'Muted' : 'Soundbox On'}</span>
          </button>

          <button
            onClick={onResetDemo}
            title="Clear All Data & Start Fresh"
            className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white p-2 text-xs font-semibold text-stone-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
