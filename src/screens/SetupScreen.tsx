import {
  AlertTriangle,
  Lock,
  Play,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { checkVoiceSupport } from '../speech/ttsWrapper';
import type { Language } from '../types/models';

export interface SetupScreenProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  rollNumber: string;
  onRollNumberChange: (roll: string) => void;
  demoEnabled: boolean;
  isDemoLoading?: boolean;
  onToggleDemo: (enabled: boolean) => Promise<void> | void;
  onStartCheck: () => void;
  onOpenTeacherMap: () => void;
  onDeleteAll: () => Promise<void> | void;
  recordCount?: number;
}

/**
 * Teacher-facing setup screen for selecting roll number, language, Demo Mode,
 * or opening the Teacher Map behind PIN protection.
 */
export function SetupScreen({
  language,
  onLanguageChange,
  rollNumber,
  onRollNumberChange,
  demoEnabled,
  isDemoLoading = false,
  onToggleDemo,
  onStartCheck,
  onOpenTeacherMap,
  onDeleteAll,
  recordCount = 0,
}: SetupScreenProps) {
  const [hasNativeVoice, setHasNativeVoice] = useState<boolean>(
    () => checkVoiceSupport(language).hasNativeVoice,
  );
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const syncVoiceSupport = () => {
      setHasNativeVoice(checkVoiceSupport(language).hasNativeVoice);
    };

    syncVoiceSupport();

    if (
      typeof window === 'undefined' ||
      typeof window.speechSynthesis === 'undefined'
    ) {
      return;
    }

    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', syncVoiceSupport);
      return () => {
        synth.removeEventListener('voiceschanged', syncVoiceSupport);
      };
    }

    return undefined;
  }, [language]);

  const trimmedRoll = rollNumber.trim();
  const canStart = trimmedRoll.length > 0;

  const handleRollChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '');
    onRollNumberChange(digitsOnly);
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await onDeleteAll();
      setShowDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-amber-50/50 text-slate-900 flex flex-col items-center px-4 py-6">
      <div className="w-full max-w-md space-y-5">
        <header className="text-center pt-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            BolGanit
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-600">
            Voice-first early-maths check
          </p>
        </header>

        {!hasNativeVoice && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-950 shadow-sm"
          >
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <p className="leading-snug">
              No Marathi/Hindi voice detected on this device — using en-IN
              fallback. Install language voice pack in Android settings for best
              speech.
            </p>
          </div>
        )}

        <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm space-y-5">
          <div>
            <label
              htmlFor="roll-number-input"
              className="block text-sm font-semibold text-slate-800"
            >
              Child Roll Number — no names stored
            </label>
            <input
              id="roll-number-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              value={rollNumber}
              onChange={(e) => handleRollChange(e.target.value)}
              placeholder="e.g. 14"
              className="mt-2 w-full rounded-2xl border-2 border-stone-200 bg-stone-50 px-4 py-3.5 text-xl font-bold tracking-wide text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-800">
              Interview Language
            </span>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={language === 'mr'}
                onClick={() => onLanguageChange('mr')}
                className={`min-h-[54px] rounded-full border-2 px-4 py-3 text-base font-bold transition-colors ${
                  language === 'mr'
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                    : 'border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100'
                }`}
              >
                Marathi / मराठी
              </button>
              <button
                type="button"
                aria-pressed={language === 'hi'}
                onClick={() => onLanguageChange('hi')}
                className={`min-h-[54px] rounded-full border-2 px-4 py-3 text-base font-bold transition-colors ${
                  language === 'hi'
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                    : 'border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100'
                }`}
              >
                Hindi / हिंदी
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={!canStart}
            onClick={onStartCheck}
            className="flex min-h-[58px] w-full items-center justify-center gap-2.5 rounded-2xl bg-emerald-600 px-5 py-4 text-lg font-bold text-white shadow-md transition-colors hover:bg-emerald-700 active:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500 disabled:shadow-none"
          >
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            Start Child Check
          </button>
        </section>

        <section className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Demo Mode (6 sample children)
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {isDemoLoading
                    ? 'Updating sample records…'
                    : demoEnabled
                      ? 'Preloaded Marathi & Hindi samples active in Teacher Map.'
                      : 'Preload 18 Marathi & Hindi samples to explore without a mic.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={demoEnabled}
              aria-label="Demo Mode (6 sample children)"
              disabled={isDemoLoading}
              onClick={() => void onToggleDemo(!demoEnabled)}
              className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 ${
                demoEnabled ? 'bg-indigo-600' : 'bg-stone-300'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                  demoEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onOpenTeacherMap}
            className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm font-bold text-slate-800 shadow-sm transition-colors hover:bg-stone-50 active:bg-stone-100"
          >
            <Lock className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            Teacher Map (PIN)
          </button>

          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-white px-4 py-3 text-sm font-bold text-rose-700 shadow-sm transition-colors hover:bg-rose-50 active:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete All Data
          </button>
        </section>

        {recordCount > 0 && (
          <p className="text-center text-xs text-slate-500">
            {recordCount} local response{recordCount === 1 ? '' : 's'} stored on
            this device
          </p>
        )}
      </div>

      {showDeleteConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl">
            <h2
              id="delete-confirm-title"
              className="text-lg font-bold text-slate-900"
            >
              Delete All Data?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              This will permanently erase all saved child responses and demo
              records stored in this browser.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setShowDeleteConfirm(false)}
                className="min-h-[46px] flex-1 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
                className="min-h-[46px] flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {isDeleting ? 'Deleting…' : 'Delete All'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
