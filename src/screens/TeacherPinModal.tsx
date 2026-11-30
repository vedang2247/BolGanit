import { Delete, Lock, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface TeacherPinModalProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const KEYPAD_KEYS = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  'clear',
  '0',
  'back',
] as const;

function getExpectedPin(): string {
  const configured = import.meta.env.VITE_DEFAULT_TEACHER_PIN;
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured.trim();
  }
  return '1234';
}

/**
 * 4-digit Teacher PIN modal protecting access to the Teacher Class Misconception Map.
 */
export function TeacherPinModal({ onSuccess, onCancel }: TeacherPinModalProps) {
  const [pin, setPin] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const pinRef = useRef('');
  const expectedPin = getExpectedPin();

  const submitDigit = useCallback(
    (digit: string) => {
      if (pinRef.current.length >= 4) {
        return;
      }
      const next = `${pinRef.current}${digit}`;
      if (next.length < 4) {
        pinRef.current = next;
        setErrorText(null);
        setPin(next);
        return;
      }
      pinRef.current = '';
      setPin('');
      if (next === expectedPin) {
        setErrorText(null);
        onSuccess();
      } else {
        setErrorText('Incorrect PIN. Try again.');
      }
    },
    [expectedPin, onSuccess],
  );

  const handleBackspace = useCallback(() => {
    const next = pinRef.current.slice(0, -1);
    pinRef.current = next;
    setErrorText(null);
    setPin(next);
  }, []);

  const handleClear = useCallback(() => {
    pinRef.current = '';
    setErrorText(null);
    setPin('');
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key >= '0' && event.key <= '9') {
        event.preventDefault();
        submitDigit(event.key);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        handleBackspace();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        onCancel();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [submitDigit, handleBackspace, onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-pin-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 py-6"
    >
      <div className="w-full max-w-xs rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2
              id="teacher-pin-title"
              className="text-lg font-bold text-slate-900"
            >
              Teacher PIN
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close PIN modal"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:bg-stone-100 hover:text-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-xs font-medium text-slate-500">
          Enter 4-digit PIN (Default prototype PIN: 1234)
        </p>

        <div
          className="mt-5 flex justify-center gap-3"
          aria-label={`${pin.length} of 4 digits entered`}
        >
          {[0, 1, 2, 3].map((slot) => {
            const filled = slot < pin.length;
            return (
              <div
                key={slot}
                className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 transition-colors ${
                  filled
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-stone-200 bg-stone-50'
                }`}
              >
                <span
                  className={`h-3 w-3 rounded-full ${
                    filled ? 'bg-indigo-600' : 'bg-stone-300'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <div className="mt-3 min-h-[20px] text-center">
          {errorText && (
            <p role="alert" className="text-xs font-semibold text-rose-600">
              {errorText}
            </p>
          )}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {KEYPAD_KEYS.map((key) => {
            if (key === 'clear') {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={handleClear}
                  className="min-h-[54px] rounded-2xl border border-stone-200 bg-stone-50 text-xs font-bold text-slate-600 hover:bg-stone-100 active:bg-stone-200"
                >
                  Clear
                </button>
              );
            }

            if (key === 'back') {
              return (
                <button
                  key={key}
                  type="button"
                  aria-label="Backspace"
                  onClick={handleBackspace}
                  className="flex min-h-[54px] items-center justify-center rounded-2xl border border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100 active:bg-stone-200"
                >
                  <Delete className="h-5 w-5" aria-hidden="true" />
                </button>
              );
            }

            return (
              <button
                key={key}
                type="button"
                onClick={() => submitDigit(key)}
                className="min-h-[54px] rounded-2xl border border-stone-200 bg-white text-xl font-bold text-slate-900 shadow-sm hover:bg-indigo-50 active:bg-indigo-100"
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
