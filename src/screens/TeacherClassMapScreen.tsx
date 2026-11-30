import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  Languages,
  Mic,
  Trash2,
  Users,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getLanguageConfig } from '../data/languages';
import { QUESTION_BY_ID, RETEACH_TIPS } from '../data/questions';
import {
  computeChildReports,
  computeClassOverviewStats,
  formatDurationMinutesSeconds,
  formatSecondsTenths,
  getSafeDeliveryMetrics,
  sortRollNumbers,
} from '../engine/teacherAnalytics';
import type {
  ChildQuestionRecord,
  DeliverySummary,
  MatchedTag,
  QuestionId,
} from '../types/models';

export type TeacherDashboardTab = 'overview' | 'reports';

export interface TeacherClassMapScreenProps {
  records: readonly ChildQuestionRecord[];
  initialTab?: TeacherDashboardTab;
  initialSelectedRoll?: string | null;
  onBackToSetup: () => void;
  onDeleteAll: () => Promise<void> | void;
}

type QuestionFilter = 'ALL' | QuestionId;

const QUESTION_IDS: readonly QuestionId[] = ['Q1', 'Q2', 'Q3'];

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

const QUESTION_TITLES: Record<QuestionId, string> = {
  Q1: `Q1 (${QUESTION_BY_ID.Q1.displayText})`,
  Q2: `Q2 (${QUESTION_BY_ID.Q2.displayText})`,
  Q3: `Q3 (Tens in ${QUESTION_BY_ID.Q3.displayText})`,
};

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

function getDeliveryBadgeClass(summary: DeliverySummary): string {
  if (summary === 'Steady delivery') {
    return 'border border-emerald-200 bg-emerald-50 text-emerald-800';
  }
  if (summary === 'Hesitant / needed extra time') {
    return 'border border-amber-200 bg-amber-50 text-amber-900';
  }
  return 'border border-stone-300 bg-stone-100 text-stone-700';
}

function formatCheckTimestamp(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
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

function RecordDetailsBody({ record }: { record: ChildQuestionRecord }) {
  return (
    <>
      <div className="space-y-1.5 text-sm">
        <p className="text-slate-800">
          <span className="font-semibold text-slate-600">
            Initial Transcript:{' '}
          </span>
          <span>{record.initialTranscript.trim() || '—'}</span>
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
            <Volume2 className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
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
    </>
  );
}

/**
 * Two-tab English Teacher Dashboard surfacing class-level overview statistics,
 * misconception grouping with reteach tips, and individual per-roll speech delivery reports.
 */
export function TeacherClassMapScreen({
  records,
  initialTab = 'overview',
  initialSelectedRoll = null,
  onBackToSetup,
  onDeleteAll,
}: TeacherClassMapScreenProps) {
  const [activeTab, setActiveTab] = useState<TeacherDashboardTab>(initialTab);
  const [selectedRoll, setSelectedRoll] = useState<string | null>(
    initialSelectedRoll,
  );
  const [selectedFilter, setSelectedFilter] = useState<QuestionFilter>('ALL');
  const [expandedTags, setExpandedTags] = useState<ReadonlySet<MatchedTag>>(
    () => new Set(),
  );
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const childReports = useMemo(() => computeChildReports(records), [records]);
  const overviewStats = useMemo(
    () => computeClassOverviewStats(records, childReports),
    [records, childReports],
  );

  const effectiveSelectedRoll = useMemo(() => {
    if (childReports.length === 0) {
      return null;
    }
    if (
      selectedRoll &&
      childReports.some((report) => report.rollNumber === selectedRoll)
    ) {
      return selectedRoll;
    }
    if (
      initialSelectedRoll &&
      childReports.some((report) => report.rollNumber === initialSelectedRoll)
    ) {
      return initialSelectedRoll;
    }
    return childReports[0].rollNumber;
  }, [childReports, selectedRoll, initialSelectedRoll]);

  const selectedChildReport = useMemo(
    () =>
      childReports.find((item) => item.rollNumber === effectiveSelectedRoll) ??
      null,
    [childReports, effectiveSelectedRoll],
  );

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
        const rollDiff = sortRollNumbers(a.rollNumber, b.rollNumber);
        if (rollDiff !== 0) {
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

  const handleViewFullChildReport = (rollNumber: string) => {
    setSelectedRoll(rollNumber);
    setActiveTab('reports');
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await onDeleteAll();
      setSelectedRoll(null);
      setShowDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-stone-50 text-slate-900 px-4 py-5 md:px-8 md:py-8">
      <div className="mx-auto w-full max-w-2xl md:max-w-5xl lg:max-w-6xl space-y-5">
        <header className="rounded-3xl border border-stone-200 bg-white p-4 md:p-6 shadow-sm space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900">
                Teacher Dashboard
              </h1>
              <p className="text-xs md:text-sm font-semibold text-slate-600">
                {overviewStats.childrenChecked} child
                {overviewStats.childrenChecked === 1 ? '' : 'ren'} checked ·{' '}
                {overviewStats.totalQuestions} question
                {overviewStats.totalQuestions === 1 ? '' : 's'} recorded locally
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
            className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-2xl bg-stone-100 p-1.5"
            role="tablist"
            aria-label="Teacher dashboard views"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-colors ${
                activeTab === 'overview'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              Class Overview &amp; Map
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reports'}
              onClick={() => setActiveTab('reports')}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-colors ${
                activeTab === 'reports'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Child Reports (by Roll No.)
            </button>
          </div>
        </header>

        {activeTab === 'overview' && (
          <div className="space-y-5" role="tabpanel" aria-label="Class Overview & Map">
            <section
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
              aria-label="Overall class statistics"
            >
              <div className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm space-y-1">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-500">
                  <span>Children Checked</span>
                  <Users className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                </div>
                <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                  {overviewStats.childrenChecked}
                </p>
                <p className="text-xs text-slate-600">
                  {overviewStats.totalQuestions} question
                  {overviewStats.totalQuestions === 1 ? '' : 's'} recorded
                </p>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm space-y-1">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-500">
                  <span>Usable Voice Capture</span>
                  <Mic className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                </div>
                <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                  {overviewStats.usableVoiceCapturePct}%
                </p>
                <p className="text-xs text-slate-600">
                  {overviewStats.usableVoiceCaptureCount} of{' '}
                  {overviewStats.totalQuestions} initial answers had recognized
                  numbers
                </p>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm space-y-1">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-500">
                  <span>Avg Check Time</span>
                  <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
                </div>
                <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                  {formatDurationMinutesSeconds(overviewStats.avgCheckTimeMs)}
                </p>
                <p className="text-xs text-slate-600">
                  Estimated duration per child
                </p>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm space-y-1.5">
                <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                  Speech Delivery Cues
                </span>
                <div className="space-y-1 text-xs font-semibold">
                  <div className="flex items-center justify-between text-emerald-800">
                    <span>Steady delivery</span>
                    <span className="tabular-nums font-bold">
                      {overviewStats.deliveryCounts['Steady delivery']}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-amber-900">
                    <span>Hesitant / needed extra time</span>
                    <span className="tabular-nums font-bold">
                      {
                        overviewStats.deliveryCounts[
                          'Hesitant / needed extra time'
                        ]
                      }
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-stone-700">
                    <span>Noisy or unclear audio</span>
                    <span className="tabular-nums font-bold">
                      {overviewStats.deliveryCounts['Noisy or unclear audio']}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {overviewStats.languageBreakdown.length > 0 && (
              <section
                className="flex flex-wrap items-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm"
                aria-label="Language breakdown"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 mr-1">
                  <Languages className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                  Languages:
                </span>
                {overviewStats.languageBreakdown.map((item) => (
                  <span
                    key={item.language}
                    className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-900"
                  >
                    {item.label}: {item.childCount}
                  </span>
                ))}
              </section>
            )}

            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter misconception map by question"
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
                        : 'border-stone-200 bg-white text-slate-700 hover:bg-stone-100'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            {records.length === 0 && (
              <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-6 md:p-8 text-center text-sm md:text-base text-slate-600">
                No checks stored locally yet. Return to Setup to start a child
                check or enable Demo Mode.
              </div>
            )}

            <section
              className="space-y-3"
              aria-label="Grouped misconception cards"
            >
              {groupedByTag.map(
                ({ tag, records: groupRecords, uniqueChildrenCount }) => {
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
                              <ChevronDown
                                className="h-5 w-5"
                                aria-hidden="true"
                              />
                            ) : (
                              <ChevronRight
                                className="h-5 w-5"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                        )}
                      </button>

                      {isExpanded && hasItems && (
                        <div className="border-t border-stone-200 bg-stone-50/60 p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                          {groupRecords.map((record) => {
                            const metrics = getSafeDeliveryMetrics(record);
                            return (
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
                                      {getLanguageConfig(record.language).label}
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
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getDeliveryBadgeClass(
                                      metrics.deliverySummary,
                                    )}`}
                                  >
                                    {metrics.deliverySummary}
                                  </span>
                                </div>

                                <RecordDetailsBody record={record} />

                                <div className="pt-1 flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleViewFullChildReport(record.rollNumber)
                                    }
                                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100"
                                  >
                                    View Full Child Report
                                    <ArrowRight
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </article>
                  );
                },
              )}
            </section>
          </div>
        )}

        {activeTab === 'reports' && (
          <div
            className="space-y-4"
            role="tabpanel"
            aria-label="Child Reports by Roll Number"
          >
            {childReports.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-6 md:p-8 text-center text-sm md:text-base text-slate-600">
                No checks stored locally yet. Return to Setup to start a child
                check or enable Demo Mode.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <aside
                  className="lg:col-span-4 rounded-3xl border border-stone-200 bg-white p-3.5 shadow-sm space-y-2"
                  aria-label="Checked children roll numbers"
                >
                  <p className="px-2 pt-1 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Select Roll No. ({childReports.length})
                  </p>
                  <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0">
                    {childReports.map((child) => {
                      const active =
                        child.rollNumber === selectedChildReport?.rollNumber;
                      return (
                        <button
                          key={child.rollNumber}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedRoll(child.rollNumber)}
                          className={`min-w-[210px] lg:min-w-0 w-full rounded-2xl border p-3 text-left transition-colors space-y-2 ${
                            active
                              ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                              : 'border-stone-200 bg-stone-50/60 hover:bg-stone-100'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-extrabold text-slate-900">
                              Roll No. {child.rollNumber}
                            </span>
                            <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 border border-stone-200 tabular-nums">
                              {child.questionCount}/3 Qs
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-800">
                              {getLanguageConfig(child.language).label}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${getDeliveryBadgeClass(
                                child.overallDeliverySummary,
                              )}`}
                            >
                              {child.overallDeliverySummary}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </aside>

                {selectedChildReport && (
                  <section
                    className="lg:col-span-8 space-y-4"
                    aria-label={`Detailed report for Roll No. ${selectedChildReport.rollNumber}`}
                  >
                    <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-xl font-extrabold text-slate-900">
                              Roll No. {selectedChildReport.rollNumber}
                            </h2>
                            <span className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                              {
                                getLanguageConfig(selectedChildReport.language)
                                  .label
                              }
                            </span>
                          </div>
                          <p className="text-xs font-medium text-slate-500">
                            Last check:{' '}
                            {formatCheckTimestamp(
                              selectedChildReport.lastTimestamp,
                            )}{' '}
                            · Total time:{' '}
                            <span className="font-bold text-slate-700 tabular-nums">
                              {formatDurationMinutesSeconds(
                                selectedChildReport.totalDurationMs,
                              )}
                            </span>
                          </p>
                        </div>

                        <span
                          className={`self-start rounded-full px-3 py-1 text-xs font-bold ${getDeliveryBadgeClass(
                            selectedChildReport.overallDeliverySummary,
                          )}`}
                        >
                          {selectedChildReport.overallDeliverySummary}
                        </span>
                      </div>

                      <div
                        className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 rounded-2xl border border-stone-200 bg-stone-50/70 p-3"
                        aria-label="Speech delivery parameter summary"
                      >
                        <div>
                          <span className="block text-[11px] font-semibold text-slate-500">
                            Avg Latency
                          </span>
                          <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                            {formatSecondsTenths(
                              selectedChildReport.avgLatencyMs,
                            )}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11px] font-semibold text-slate-500">
                            Mid Pauses
                          </span>
                          <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                            {selectedChildReport.totalMidPauses}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11px] font-semibold text-slate-500">
                            Total Retries
                          </span>
                          <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                            {selectedChildReport.totalRetries}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11px] font-semibold text-slate-500">
                            Self-Corrections
                          </span>
                          <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                            {selectedChildReport.selfCorrectionCount}
                          </span>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <span className="block text-[11px] font-semibold text-slate-500">
                            Audio Quality
                          </span>
                          <span className="text-xs font-bold text-slate-800">
                            {selectedChildReport.audioQualitySummary}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 italic">
                        Observable speech cues only — not a stress or emotional
                        diagnosis. Teacher interprets.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {QUESTION_IDS.map((qId) => {
                        const record =
                          selectedChildReport.recordsByQuestion[qId];
                        if (!record) {
                          return (
                            <div
                              key={`${selectedChildReport.rollNumber}-${qId}`}
                              className="rounded-3xl border border-dashed border-stone-300 bg-white/70 p-4 flex items-center justify-between"
                            >
                              <span className="text-sm font-bold text-slate-700">
                                {QUESTION_TITLES[qId]}
                              </span>
                              <span className="text-xs font-medium text-slate-500">
                                Not recorded yet
                              </span>
                            </div>
                          );
                        }

                        const metrics = getSafeDeliveryMetrics(record);
                        const accent = getTagAccent(record.matchedTag);

                        return (
                          <article
                            key={record.id}
                            className={`rounded-3xl border p-4 md:p-5 shadow-sm space-y-3.5 ${accent.card}`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="text-base font-extrabold text-slate-900">
                                {QUESTION_TITLES[qId]}
                              </h3>
                              <span
                                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${accent.badge}`}
                              >
                                {record.matchedTag}
                              </span>
                            </div>

                            {record.matchedTag !== 'Expected' && (
                              <p className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs md:text-sm font-medium text-amber-950">
                                Reteach tip: {RETEACH_TIPS[record.matchedTag]}
                              </p>
                            )}

                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 rounded-2xl border border-stone-200 bg-stone-50/70 px-3 py-2.5 text-xs">
                              <div>
                                <span className="block text-[11px] font-semibold text-slate-500">
                                  Latency
                                </span>
                                <span className="font-bold text-slate-900 tabular-nums">
                                  {formatSecondsTenths(metrics.onsetLatencyMs)}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[11px] font-semibold text-slate-500">
                                  Duration
                                </span>
                                <span className="font-bold text-slate-900 tabular-nums">
                                  {formatSecondsTenths(
                                    metrics.speakingDurationMs,
                                  )}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[11px] font-semibold text-slate-500">
                                  Pauses
                                </span>
                                <span className="font-bold text-slate-900 tabular-nums">
                                  {metrics.midPauseCount}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[11px] font-semibold text-slate-500">
                                  Retries
                                </span>
                                <span className="font-bold text-slate-900 tabular-nums">
                                  {metrics.retryCount}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[11px] font-semibold text-slate-500">
                                  Audio Quality
                                </span>
                                <span className="font-bold text-slate-900">
                                  {metrics.audioQuality}
                                </span>
                              </div>
                            </div>

                            <RecordDetailsBody record={record} />
                          </article>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        )}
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
