import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  CheckCircle2,
  Sparkles,
  Wrench,
  DollarSign,
  ShieldCheck,
  Calendar,
  Home,
  User,
  FileCheck2,
  Building2,
  Check,
  ChevronDown,
  RotateCcw,
  Shield,
  Clock,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ApprovalItem,
  CREW_POLICIES,
  CrewPolicy,
  DetailField,
  OVERNIGHT_CREW_ACTIONS,
} from '../data/bosunData';
import { AvatarThumb } from './AvatarThumb';

type SubTab = 'queue' | 'activity' | 'crew';
type QueueFilter = 'all' | 'needs_you' | 'held' | 'done_today';

interface ApprovalsWorkspaceProps {
  items: ApprovalItem[];
  selectedItemId: string;
  onSelectItem: (id: string) => void;
  onApproveItem: (id: string) => void;
  onSendBackItem: (id: string) => void;
  onUpdateItemProposal: (id: string, proposal: string) => void;
  onUndoItem: (id: string) => void;
  onOpenBatchModal: () => void;
  policies: CrewPolicy[];
  onTogglePolicy: (id: string) => void;
}

function FieldIcon({ icon }: { icon: DetailField['icon'] }) {
  const cls = 'w-3.5 h-3.5 text-slate-500';
  switch (icon) {
    case 'vendor':
      return <Wrench className={cls} />;
    case 'estimate':
      return <DollarSign className={cls} />;
    case 'limit':
      return <ShieldCheck className={cls} />;
    case 'window':
      return <Calendar className={cls} />;
    case 'unit':
      return <Home className={cls} />;
    case 'resident':
      return <User className={cls} />;
    case 'policy':
      return <FileCheck2 className={cls} />;
    case 'owner':
      return <Building2 className={cls} />;
  }
}

export function ApprovalsWorkspace({
  items,
  selectedItemId,
  onSelectItem,
  onApproveItem,
  onSendBackItem,
  onUpdateItemProposal,
  onUndoItem,
  onOpenBatchModal,
  policies,
  onTogglePolicy,
}: ApprovalsWorkspaceProps) {
  const [subTab, setSubTab] = useState<SubTab>('queue');
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'highest'>('newest');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [revealedChecks, setRevealedChecks] = useState<number>(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editDraft, setEditDraft] = useState('');

  const waitingItems = useMemo(
    () => items.filter((i) => i.status !== 'approved' && i.status !== 'sent_back'),
    [items]
  );
  const needsYouItems = useMemo(
    () => waitingItems.filter((i) => i.status !== 'held'),
    [waitingItems]
  );
  const heldItems = useMemo(
    () => waitingItems.filter((i) => i.status === 'held'),
    [waitingItems]
  );
  const approvedTodayItems = useMemo(
    () => items.filter((i) => i.status === 'approved'),
    [items]
  );
  const doneTodayCount = OVERNIGHT_CREW_ACTIONS.length + approvedTodayItems.length;

  const pendingRoutineItems = useMemo(
    () => items.filter((i) => i.isRoutineWithinLimit && i.status !== 'approved'),
    [items]
  );
  const pendingRoutineTotal = pendingRoutineItems.reduce((s, i) => s + (i.cost ?? 0), 0);

  const filteredList = useMemo(() => {
    let base: ApprovalItem[] = [];
    if (filter === 'all') base = waitingItems;
    else if (filter === 'needs_you') base = needsYouItems;
    else if (filter === 'held') base = heldItems;
    else base = approvedTodayItems;

    if (sortOrder === 'highest') {
      return [...base].sort((a, b) => (b.cost ?? 0) - (a.cost ?? 0));
    }
    return base;
  }, [filter, waitingItems, needsYouItems, heldItems, approvedTodayItems, sortOrder]);

  const selectedItem =
    items.find((i) => i.id === selectedItemId) || filteredList[0] || items[0];

  // Sequential AI check reveal animation whenever selectedItem changes
  useEffect(() => {
    setIsEditing(false);
    setEditDraft(selectedItem?.proposal ?? '');
    if (!selectedItem) return;
    setRevealedChecks(0);
    const total = selectedItem.checks.length;
    const timers: number[] = [];
    for (let idx = 1; idx <= total; idx++) {
      const t = window.setTimeout(() => {
        setRevealedChecks(idx);
      }, 180 + idx * 210);
      timers.push(t);
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [selectedItem?.id]);

  const allSelected =
    filteredList.length > 0 && filteredList.every((i) => checkedIds.includes(i.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setCheckedIds([]);
    } else {
      setCheckedIds(filteredList.map((i) => i.id));
    }
  };

  const toggleRowCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-[12px] text-slate-400 font-medium mb-1">
            <span>Halden Property Group</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-600">Approvals</span>
          </div>
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-[#0F172A] leading-tight">
              Approvals
            </h1>
            <p className="text-[13px] text-slate-500 font-medium tabular-nums">
              {waitingItems.length} waiting · {OVERNIGHT_CREW_ACTIONS.length} handled by the crew overnight
            </p>
          </div>
        </div>

        {/* Sub-tabs + Batch CTA */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center bg-white border border-slate-200/80 rounded-full p-1 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <button
              onClick={() => setSubTab('queue')}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                subTab === 'queue'
                  ? 'bg-[#F1F5F9] text-[#0F172A]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>Queue</span>
              <span className="text-[11.5px] text-slate-400 tabular-nums">
                {waitingItems.length}
              </span>
            </button>
            <button
              onClick={() => setSubTab('activity')}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                subTab === 'activity'
                  ? 'bg-[#F1F5F9] text-[#0F172A]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Activity
            </button>
            <button
              onClick={() => setSubTab('crew')}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                subTab === 'crew'
                  ? 'bg-[#F1F5F9] text-[#0F172A]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Crew and policies
            </button>
          </div>

          {pendingRoutineItems.length > 0 && (
            <button
              onClick={onOpenBatchModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-medium shadow-sm shadow-blue-600/25 transition-all active:scale-[0.98] cursor-pointer tabular-nums"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                Approve {pendingRoutineItems.length} routine, $
                {pendingRoutineTotal.toLocaleString('en-US')}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* QUEUE VIEW */}
      {subTab === 'queue' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT QUEUE PANE (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-[26px] border border-slate-200/70 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden flex flex-col">
            {/* Filter Tabs */}
            <div className="px-4 pt-4 pb-3 border-b border-slate-100 flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All', count: waitingItems.length },
                  { id: 'needs_you', label: 'Needs you', count: needsYouItems.length },
                  { id: 'held', label: 'Held', count: heldItems.length },
                  { id: 'done_today', label: 'Done today', count: doneTodayCount },
                ] as const
              ).map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#F1F5F9] text-[#0F172A] font-semibold'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Select All + Sort Row */}
            <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between text-[12px] text-slate-500">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleSelectAll}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>Select all</span>
              </label>

              <button
                onClick={() =>
                  setSortOrder((s) => (s === 'newest' ? 'highest' : 'newest'))
                }
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
              >
                <span>{sortOrder === 'newest' ? 'Newest first' : 'Highest cost'}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Queue List */}
            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              <AnimatePresence initial={false}>
                {filteredList.map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  const isBluePill =
                    item.status === 'awaiting' || item.status === 'review';
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0 }}
                      transition={{ duration: 0.22 }}
                      onClick={() => onSelectItem(item.id)}
                      className="relative px-4 py-3.5 flex items-center gap-3 cursor-pointer transition-colors overflow-hidden hover:bg-slate-50/70"
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="activeQueueHighlight"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 bg-[#F4F7FC] border-l-[3px] border-[#2563EB] pointer-events-none"
                        />
                      )}
                      <input
                        type="checkbox"
                        checked={checkedIds.includes(item.id)}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => toggleRowCheck(item.id)}
                        className="relative z-10 w-3.5 h-3.5 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] shrink-0"
                      />

                      <div className="relative z-10 shrink-0">
                        <AvatarThumb
                          src={item.thumbnailUrl}
                          alt={item.title}
                          fallback={item.thumbnailFallback}
                          fallbackBg={item.thumbnailBg}
                          className="w-10 h-10"
                          rounded="xl"
                        />
                      </div>

                      <div className="relative z-10 min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13.5px] font-semibold text-[#0F172A] truncate">
                            {item.title}
                          </span>
                          <span className="text-[12.5px] font-semibold text-[#0F172A] tabular-nums shrink-0">
                            {item.costLabel}
                          </span>
                        </div>

                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <span className="text-[11.5px] text-slate-400 truncate">
                            {item.unitOrProperty} · {item.agent}
                          </span>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[11px] text-slate-400 tabular-nums hidden sm:inline">
                              {item.time}
                            </span>
                            {item.status === 'approved' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-medium">
                                <Check className="w-3 h-3" />
                                Approved
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                                  isBluePill
                                    ? 'bg-blue-50/80 border-blue-100 text-[#1D4ED8]'
                                    : 'bg-slate-50 border-slate-200/80 text-slate-600'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    isBluePill ? 'bg-[#2563EB]' : 'bg-slate-400'
                                  }`}
                                />
                                {item.statusPillQueue}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {filteredList.length === 0 && (
                <div className="py-12 px-6 text-center">
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto mb-2.5">
                    <Check className="w-5 h-5" />
                  </div>
                  <div className="text-[14px] font-semibold text-[#0F172A]">
                    No items in this view
                  </div>
                  <div className="text-[12px] text-slate-400 mt-1">
                    Switch filters or check Activity to review completed crew work.
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-3 bg-[#F8FAFC] border-t border-slate-100 flex items-center justify-between text-[12px]">
              <span className="inline-flex items-center gap-2 text-slate-500">
                <span className="w-2 h-2 rounded-full bg-[#93C5FD]" />
                {OVERNIGHT_CREW_ACTIONS.length} more done by the crew today
              </span>
              <button
                onClick={() => setSubTab('activity')}
                className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>
          </div>

          {/* RIGHT DETAIL PANE (7 cols) */}
          {selectedItem && (
            <motion.div
              key={selectedItem.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:col-span-7 bg-white rounded-[26px] border border-slate-200/70 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5 sm:p-6 space-y-5"
            >
              {/* Item Title Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <AvatarThumb
                    src={selectedItem.thumbnailUrl}
                    alt={selectedItem.title}
                    fallback={selectedItem.thumbnailFallback}
                    fallbackBg={selectedItem.thumbnailBg}
                    className="w-12 h-12"
                    rounded="xl"
                  />
                  <div className="min-w-0">
                    <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0F172A] leading-snug">
                      {selectedItem.title}
                    </h2>
                    <div className="text-[12.5px] text-slate-400 mt-0.5">
                      {selectedItem.docRef} · {selectedItem.time} ·{' '}
                      <span className="lowercase">{selectedItem.agent}</span>
                    </div>
                  </div>
                </div>

                {selectedItem.status === 'approved' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[12px] font-semibold">
                    <Check className="w-3.5 h-3.5" />
                    Approved {selectedItem.approvedAt || 'just now'}
                  </span>
                ) : selectedItem.status === 'sent_back' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[12px] font-semibold">
                    Sent back to crew
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50/80 border border-blue-100 text-[#1D4ED8] text-[12px] font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                    {selectedItem.statusPillQueue}
                  </span>
                )}
              </div>

              {/* What Bosun Proposes */}
              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/60 p-4 space-y-4">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#2563EB]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>What Bosun proposes</span>
                </div>

                {isEditing ? (
                  <div className="space-y-2.5">
                    <textarea
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      rows={3}
                      className="w-full rounded-xl bg-white border border-blue-300 px-3 py-2 text-[14px] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setEditDraft(selectedItem.proposal);
                        }}
                        className="px-3 py-1.5 rounded-full text-[12px] font-medium text-slate-600 hover:bg-slate-200/70 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          onUpdateItemProposal(selectedItem.id, editDraft);
                          setIsEditing(false);
                        }}
                        className="px-3.5 py-1.5 rounded-full bg-[#2563EB] text-white text-[12px] font-medium hover:bg-[#1D4ED8] cursor-pointer"
                      >
                        Save edit
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-[14.5px] leading-relaxed text-[#0F172A]">
                    {selectedItem.proposal}
                  </p>
                )}

                {/* 4 Structured Metadata Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {selectedItem.fields.map((field, idx) => (
                    <motion.div
                      key={field.label}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 + idx * 0.05, type: 'spring', stiffness: 360, damping: 28 }}
                      className="bg-white rounded-xl border border-slate-200/70 px-3 py-2.5 flex items-start gap-2"
                    >
                      <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                        <FieldIcon icon={field.icon} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-400 font-medium">
                          {field.label}
                        </div>
                        <div className="text-[12px] font-semibold text-[#0F172A] leading-snug tabular-nums">
                          {field.value}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Why the agent suggests this */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-semibold text-[#0F172A]">
                    Why the agent suggests this
                  </h3>
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-400 tabular-nums">
                    {revealedChecks < selectedItem.checks.length && (
                      <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-ping" />
                    )}
                    {revealedChecks < selectedItem.checks.length
                      ? revealedChecks === 0
                        ? 'Checking…'
                        : `${revealedChecks} ${revealedChecks === 1 ? 'check' : 'checks'}`
                      : `${selectedItem.checks.length} checks`}
                  </span>
                </div>

                <div className="space-y-2">
                  {selectedItem.checks.map((chk, idx) => {
                    const isVisible = idx < revealedChecks;
                    return (
                      <motion.div
                        key={chk.id}
                        initial={{ opacity: 0, y: 10, scale: 0.985 }}
                        animate={
                          isVisible
                            ? { opacity: 1, y: 0, scale: 1 }
                            : { opacity: 0.35, y: 0, scale: 0.99 }
                        }
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className={`rounded-2xl px-3.5 py-3 flex items-start gap-3 transition-colors ${
                          !isVisible
                            ? 'bg-slate-50/80 border border-slate-100'
                            : chk.highlight
                            ? 'bg-[#EEF4FF] border border-blue-200/80 shadow-[0_2px_10px_rgba(37,99,235,0.08)]'
                            : 'bg-white border border-slate-100'
                        }`}
                      >
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={isVisible ? { scale: 1 } : { scale: 0.6 }}
                          transition={{ type: 'spring', stiffness: 480, damping: 22 }}
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            !isVisible
                              ? 'bg-slate-200 text-transparent animate-pulse'
                              : chk.highlight
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-blue-50 text-[#2563EB]'
                          }`}
                        >
                          {chk.highlight ? (
                            <Shield className="w-3 h-3" />
                          ) : (
                            <Check className="w-3 h-3 stroke-[2.6]" />
                          )}
                        </motion.div>
                        <div className="min-w-0 flex-1">
                          {isVisible ? (
                            <>
                              <div className="text-[13.5px] font-medium text-[#0F172A] leading-snug">
                                {chk.text}
                              </div>
                              <div className="text-[11.5px] text-slate-400 mt-0.5">
                                Source: {chk.source}
                              </div>
                            </>
                          ) : (
                            <div className="space-y-1.5 py-0.5">
                              <div className="h-3.5 w-3/4 rounded-full bg-slate-200/80 animate-pulse" />
                              <div className="h-2.5 w-1/3 rounded-full bg-slate-100 animate-pulse" />
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Linked Context Banner */}
              {selectedItem.linkedContext && (
                <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarThumb
                      src={selectedItem.linkedContext.avatarUrl}
                      alt={selectedItem.linkedContext.title}
                      fallback={selectedItem.linkedContext.avatarFallback}
                      className="w-9 h-9"
                      rounded="full"
                    />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#0F172A] truncate">
                        {selectedItem.linkedContext.title}
                      </div>
                      <div className="text-[12px] text-slate-500 truncate">
                        {selectedItem.linkedContext.subtitle}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      onSelectItem(selectedItem.linkedContext!.targetItemId)
                    }
                    className="px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-[12px] font-semibold text-[#0F172A] shrink-0 transition-colors cursor-pointer"
                  >
                    Open
                  </button>
                </div>
              )}

              {/* Consequences + Footer Action Bar */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px]">
                  <span className="font-semibold text-[#2563EB]">If you approve</span>
                  {selectedItem.consequences.map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1 text-slate-500"
                    >
                      <Check className="w-3.5 h-3.5 text-slate-400" />
                      {c}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  {selectedItem.status === 'approved' ||
                  selectedItem.status === 'sent_back' ? (
                    <button
                      onClick={() => onUndoItem(selectedItem.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-[13px] font-medium transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Undo decision
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => onSendBackItem(selectedItem.id)}
                        className="px-4 py-2 rounded-full text-[13px] font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        Send back
                      </button>
                      <button
                        onClick={() => setIsEditing((e) => !e)}
                        className="px-4 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-[13px] font-medium text-[#0F172A] transition-colors cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => onApproveItem(selectedItem.id)}
                        className="px-5 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold shadow-sm shadow-blue-600/25 transition-all active:scale-[0.98] cursor-pointer"
                      >
                        {selectedItem.approveCtaLabel}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* ACTIVITY SUB-TAB */}
      {subTab === 'activity' && (
        <div className="bg-white rounded-[26px] border border-slate-200/70 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Today&apos;s Activity Log
              </h2>
              <p className="text-[12.5px] text-slate-400">
                {approvedTodayItems.length} approved by Marcus ·{' '}
                {OVERNIGHT_CREW_ACTIONS.length} completed autonomously overnight
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[12px] text-slate-500 bg-slate-50 border border-slate-200/70 px-3 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              15-minute undo window active
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {approvedTodayItems.map((item) => (
              <div
                key={item.id}
                className="px-6 py-4 flex items-center justify-between gap-4 bg-blue-50/25"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold text-[#0F172A] truncate">
                      {item.title}
                    </div>
                    <div className="text-[12px] text-slate-500">
                      Approved by Marcus · {item.vendorOrPerson} · {item.costLabel}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onUndoItem(item.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-[12px] font-medium text-slate-700 shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Undo
                </button>
              </div>
            ))}

            {OVERNIGHT_CREW_ACTIONS.map((act) => (
              <div
                key={act.id}
                className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      act.category === 'emergency'
                        ? 'bg-[#0A1120] ring-2 ring-[#2563EB]'
                        : act.category === 'needed'
                        ? 'bg-[#2563EB]'
                        : 'bg-[#93C5FD]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-[#0F172A] truncate">
                      {act.summary}
                    </div>
                    <div className="text-[12px] text-slate-400">
                      {act.agent} · {act.unit}
                    </div>
                  </div>
                </div>
                <span className="text-[12px] text-slate-400 tabular-nums shrink-0">
                  {act.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CREW AND POLICIES SUB-TAB */}
      {subTab === 'crew' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {policies.map((pol) => (
            <div
              key={pol.id}
              className="bg-white rounded-[24px] border border-slate-200/70 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-[15.5px] font-semibold text-[#0F172A]">
                      {pol.agentName}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        pol.active
                          ? 'bg-blue-50 text-[#2563EB]'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {pol.active ? 'Autonomous' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-slate-500 mt-0.5">{pol.role}</p>
                </div>

                <button
                  onClick={() => onTogglePolicy(pol.id)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                    pol.active ? 'bg-[#2563EB]' : 'bg-slate-200'
                  }`}
                  aria-label={`Toggle ${pol.agentName}`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      pol.active ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#F8FAFC] border border-slate-100 p-3">
                  <div className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                    <SlidersHorizontal className="w-3 h-3" />
                    Auto-approval limit
                  </div>
                  <div className="text-[12.5px] font-semibold text-[#0F172A] mt-1">
                    {pol.autoLimit}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-slate-100 p-3">
                  <div className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Escalation rule
                  </div>
                  <div className="text-[12.5px] font-semibold text-[#0F172A] mt-1">
                    {pol.ownerEscalation}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[12px] text-slate-500 tabular-nums">
                <span>{pol.completedOvernight} finished overnight</span>
                <span>{pol.heldForReview} held for review</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
