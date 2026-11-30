import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { RETEACH_TIPS } from '../data/questions';
import type {
  ChildQuestionRecord,
  MatchedTag,
  QuestionId,
} from '../types/models';

export interface TeacherClassMapScreenProps {
  records: readonly ChildQuestionRecord[];
  onBackToSetup: () => void;
  onDeleteAll: () => Promise<void> | void;
}

type QuestionFilter = 'ALL' | QuestionId;

const TAG_PRIORITY_ORDER: readonly MatchedTag[] = [
  'subtracted smaller from bigger',
  'forgot to carry',
  'read ones digit',
  'Unclear, needs teacher',
  'Expected',
];

const FILTER_PILLS: readonly { id: QuestionFilter; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'Q1', label: 'Q1 (42-17)' },
  { id: 'Q2', label: 'Q2 (38+15)' },
  { id: 'Q3', label: 'Q3 (Tens in 53)' },
];

function getTagTip(tag: MatchedTag): string {
  if (tag === 'Expected') {
    return 'Answered using expected place-value reasoning.';
  }
  return RETEACH_TIPS[tag];
}

function getTagAccent(tag: MatchedTag): {
  card: string;
  badge: string;
} {
  switch (tag) {
    case 'subtracted smaller from bigger':
    case 'forgot to carry':
    case 'read ones digit':
      return {
        card: 'border-amber-200 bg-white',
        badge: 'bg-amber-100 text-amber-900',
      };
    case 'Unclear, needs teacher':
      return {
        card: 'border-stone-300 bg-white',
        badge: 'bg-stone-200 text-stone-800',
      };
    case 'Expected':
      return {
        card: 'border-emerald-200 bg-white',
        badge: 'bg-emerald-100 text-emerald-900',
      };
  }
}

function BlobAudioPlayer({
  blob,
  label,
}: {
  blob: Blob | null;
  label: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !blob) {
      return;
    }

    const url = URL.createObjectURL(blob);
    el.src = url;

    return () => {
      el.pause();
      el.removeAttribute('src');
      el.load();
      URL.revokeObjectURL(url);
    };
  }, [blob]);

  if (!blob) {
    return (
      <p className="text-xs italic text-slate-500">
        Audio not captured on this device
      </p>
    );
  }

  return (
    <audio
      ref={audioRef}
      controls
      preload="metadata"
      aria-label={label}
      className="h-9 w-full"
    />
  );
}

/**
 * Teacher-only English dashboard grouping class observations by misconception priority
 * with reteach tips, neutral observation pills, and local audio playback.
 */
export function TeacherClassMapScreen({
  records,
  onBackToSetup,
  onDeleteAll,
}: TeacherClassMapScreenProps) {
  const [selectedFilter, setSelectedFilter] = useState<QuestionFilter>('ALL');
  const [expandedTags, setExpandedTags] = useState<ReadonlySet<MatchedTag>>(
    () => new Set(),
  );
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredRecords = useMemo(() => {
    if (selectedFilter === 'ALL') {
      return records;
    }
    return records.filter((record) => record.questionId === selectedFilter);
  }, [records, selectedFilter]);

  const groupedByTag = useMemo(() => {
    const groups = new Map<MatchedTag, ChildQuestionRecord[]>();
    for (const tag of TAG_PRIORITY_ORDER) {
      groups.set(tag, []);
    }

    for (const record of filteredRecords) {
      const bucket = groups.get(record.matchedTag);
      if (bucket) {
        bucket.push(record);
      }
    }

    return TAG_PRIORITY_ORDER.map((tag) => {
      const tagRecords = groups.get(tag) ?? [];
      const sortedRecords = [...tagRecords].sort((a, b) => {
        const rollDiff = Number(a.rollNumber) - Number(b.rollNumber);
        if (!Number.isNaN(rollDiff) && rollDiff !== 0) {
          return rollDiff;
        }
        return a.questionId.localeCompare(b.questionId);
      });
      const uniqueChildrenCount = new Set(
        sortedRecords.map((item) => item.rollNumber),
      ).size;

      return {
        tag,
        records: sortedRecords,
        uniqueChildrenCount,
      };
    });
  }, [filteredRecords]);

  const toggleExpand = (tag: MatchedTag) => {
    setExpandedTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) {
        next.delete(tag);
      } else {
        next.add(tag);
      }
      return next;
    });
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
    <main className="min-h-screen w-full bg-stone-50 text-slate-900 px-4 py-5 md:px-8 md:py-8">
      <div className="mx-auto w-full max-w-2xl md:max-w-4xl lg:max-w-5xl space-y-5">
        <header className="rounded-3xl border border-stone-200 bg-white p-4 md:p-6 shadow-sm space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900">
                Class Misconception Map
              </h1>
              <p className="text-xs md:text-sm font-semibold text-slate-600">
                {records.length} total check{records.length === 1 ? '' : 's'}
                {selectedFilter !== 'ALL'
                  ? ` · ${filteredRecords.length} shown for ${selectedFilter}`
                  : ''}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onBackToSetup}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs md:text-sm font-bold text-slate-800 hover:bg-stone-50"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Setup
              </button>

              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs md:text-sm font-bold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete All
              </button>
            </div>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter by question"
          >
            {FILTER_PILLS.map((pill) => {
              const active = selectedFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedFilter(pill.id)}
                  className={`min-h-[38px] rounded-full border px-4 py-1.5 text-xs md:text-sm font-bold transition-colors ${
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </header>

        {records.length === 0 && (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-6 md:p-8 text-center text-sm md:text-base text-slate-600">
            No checks stored locally yet. Return to Setup to start a child check
            or enable Demo Mode.
          </div>
        )}

        <section className="space-y-3" aria-label="Grouped misconception cards">
          {groupedByTag.map(({ tag, records: groupRecords, uniqueChildrenCount }) => {
            const isExpanded = expandedTags.has(tag);
            const hasItems = groupRecords.length > 0;
            const accent = getTagAccent(tag);

            return (
              <article
                key={tag}
                className={`rounded-3xl border shadow-sm overflow-hidden ${accent.card}`}
              >
                <button
                  type="button"
                  disabled={!hasItems}
                  aria-expanded={hasItems ? isExpanded : false}
                  onClick={() => toggleExpand(tag)}
                  className="flex w-full items-start justify-between gap-3 p-4 md:p-5 text-left transition-colors hover:bg-stone-50/70 disabled:cursor-default disabled:hover:bg-transparent"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base md:text-lg font-extrabold text-slate-900">
                        {tag}
                      </h2>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${accent.badge}`}
                      >
                        {uniqueChildrenCount}{' '}
                        {uniqueChildrenCount === 1 ? 'child' : 'children'}
                      </span>
                      {groupRecords.length > uniqueChildrenCount && (
                        <span className="text-xs font-medium text-slate-500">
                          ({groupRecords.length} responses)
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 leading-snug">
                      {getTagTip(tag)}
                    </p>
                  </div>

                  {hasItems && (
                    <span className="mt-1 shrink-0 text-slate-500">
                      {isExpanded ? (
                        <ChevronDown className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-5 w-5" aria-hidden="true" />
                      )}
                    </span>
                  )}
                </button>

                {isExpanded && hasItems && (
                  <div className="border-t border-stone-200 bg-stone-50/60 p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {groupRecords.map((record) => (
                      <div
                        key={record.id}
                        className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3 shadow-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                              Roll {record.rollNumber}
                            </span>
                            <span className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-800">
                              {record.language === 'mr' ? 'Marathi' : 'Hindi'}
                            </span>
                            <span className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700">
                              {record.questionId}
                            </span>
                            {record.isDemo && (
                              <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                Demo
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1.5 text-sm">
                          <p className="text-slate-800">
                            <span className="font-semibold text-slate-600">
                              Initial Transcript:{' '}
                            </span>
                            <span>
                              {record.initialTranscript.trim() || '—'}
                            </span>
                          </p>
                          {record.followUpTranscript.trim() !== '' && (
                            <p className="text-slate-800">
                              <span className="font-semibold text-slate-600">
                                Follow-up Transcript:{' '}
                              </span>
                              <span>{record.followUpTranscript}</span>
                            </p>
                          )}
                        </div>

                        {record.observations.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {record.observations.map((obs) => (
                              <span
                                key={obs}
                                className="rounded-full border border-stone-200 bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700"
                              >
                                {obs}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="grid gap-3 pt-1 sm:grid-cols-2">
                          <div className="rounded-2xl border border-stone-200 bg-white p-2.5 space-y-1.5">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                              <Volume2
                                className="h-3.5 w-3.5 text-indigo-600"
                                aria-hidden="true"
                              />
                              <span>Initial Audio</span>
                            </div>
                            <BlobAudioPlayer
                              blob={record.initialAudioBlob}
                              label={`Roll ${record.rollNumber} ${record.questionId} initial audio`}
                            />
                          </div>

                          {(record.followUpTranscript.trim() !== '' ||
                            record.followUpAudioBlob !== null) && (
                            <div className="rounded-2xl border border-stone-200 bg-white p-2.5 space-y-1.5">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                                <Volume2
                                  className="h-3.5 w-3.5 text-indigo-600"
                                  aria-hidden="true"
                                />
                                <span>Follow-up Audio</span>
                              </div>
                              <BlobAudioPlayer
                                blob={record.followUpAudioBlob}
                                label={`Roll ${record.rollNumber} ${record.questionId} follow-up audio`}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </div>

      {showDeleteConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="teacher-delete-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl">
            <h2
              id="teacher-delete-confirm-title"
              className="text-lg font-bold text-slate-900"
            >
              Delete All Local Data?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              This will permanently remove all saved child checks and demo
              records from IndexedDB on this device.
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
