import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Users,
  FileText,
  Check,
  ListChecks,
  Cpu,
  RotateCw,
} from 'lucide-react';
import {
  ApprovalItem,
  LEASE_RENEWAL_LOLLIPOPS,
  OVERNIGHT_CREW_ACTIONS,
  OvernightAction,
  PROPERTIES,
  RENT_SERIES,
} from '../data/bosunData';
import { AnimatedNumber } from './AnimatedNumber';
import { AvatarThumb } from './AvatarThumb';

interface HomeDashboardProps {
  items: ApprovalItem[];
  onOpenApprovals: (itemId?: string) => void;
  onOpenBatchModal: () => void;
  onOpenAskBosun: (initialPrompt?: string) => void;
  onNavigateTab: (tab: 'properties' | 'maintenance' | 'financials') => void;
  batchApprovedJustNow: boolean;
}

const cardVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.985 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay,
      type: 'spring' as const,
      stiffness: 320,
      damping: 28,
      mass: 0.85,
    },
  }),
};

export function HomeDashboard({
  items,
  onOpenApprovals,
  onOpenBatchModal,
  onOpenAskBosun,
  onNavigateTab,
  batchApprovedJustNow,
}: HomeDashboardProps) {
  const [propertyIdx, setPropertyIdx] = useState(0);
  const [hoveredRentIdx, setHoveredRentIdx] = useState<number>(7); // default Nov 8 · 94%
  const [activeOvernight, setActiveOvernight] = useState<OvernightAction>(
    OVERNIGHT_CREW_ACTIONS.find((a) => a.id === 'ov-8') || OVERNIGHT_CREW_ACTIONS[0]
  );
  const [replayKey, setReplayKey] = useState(0);

  const activeProperty = PROPERTIES[propertyIdx];
  const waitingItems = items.filter((i) => i.status !== 'approved' && i.status !== 'sent_back');
  const routineItems = items.filter((i) => i.isRoutineWithinLimit);
  const pendingRoutineItems = routineItems.filter((i) => i.status !== 'approved');
  const routineTotal = routineItems.reduce((sum, i) => sum + (i.cost ?? 0), 0);

  // Build SVG path for rent area chart
  const chartW = 240;
  const chartH = 74;
  const rentPoints = RENT_SERIES.map((pt, idx) => {
    const x = (idx / (RENT_SERIES.length - 1)) * chartW;
    const y = chartH - ((pt.pct - 20) / 85) * (chartH - 12) - 4;
    return { ...pt, x, y };
  });
  const linePath = rentPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${chartW} ${chartH} L 0 ${chartH} Z`;
  const activeRentPt = rentPoints[hoveredRentIdx] ?? rentPoints[7];
  const tooltipLeftPct = Math.min(72, Math.max(0, (activeRentPt.x / chartW) * 100 - 18));

  // Build overnight dot matrix lookup
  const dotMap = new Map<string, OvernightAction>();
  OVERNIGHT_CREW_ACTIONS.forEach((act) => {
    dotMap.set(`${act.col}-${act.row}`, act);
  });

  const visibleNeedsYou = waitingItems.slice(0, 5);

  return (
    <motion.div
      key={`home-view-${replayKey}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* Subheader */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-1.5 text-[12px] text-slate-400 font-medium mb-1">
            <span>Halden Property Group</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-600">Home</span>
          </div>
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-[#0F172A] leading-tight">
            Good morning, Marcus
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setReplayKey((k) => k + 1)}
            title="Replay entrance animations"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 text-[12.5px] font-medium text-slate-500 hover:text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Replay</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onOpenAskBosun()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 text-[13px] font-medium text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Ask Bosun</span>
          </motion.button>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200/90 text-[13px] font-medium text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Tue, Nov 10</span>
          </div>

          <motion.button
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onOpenApprovals()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-medium shadow-sm shadow-blue-600/25 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {waitingItems.length > 0
                ? `Review ${waitingItems.length} items`
                : 'View Approvals'}
            </span>
          </motion.button>
        </div>
      </motion.div>

      {/* Main 3-Column Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT COLUMN (3 cols) */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          {/* Property Spotlight Card */}
          <motion.div
            custom={0.05}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            whileHover={{ y: -2 }}
            className="relative rounded-[26px] overflow-hidden bg-slate-900 min-h-[290px] flex-1 flex flex-col justify-between p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.06)] group"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={activeProperty.id}
                src={activeProperty.imageUrl}
                alt={activeProperty.name}
                initial={{ opacity: 0.4, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.4, scale: 1.04 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-slate-950/20" />

            {/* Top Pill */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/92 backdrop-blur-md text-[12px] font-semibold text-slate-800 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                {activeProperty.occupancy}% occupied
              </span>
              <span className="text-[11px] font-medium text-white/85 bg-black/30 backdrop-blur-md px-2.5 py-1 rounded-full tabular-nums">
                {propertyIdx + 1}/{PROPERTIES.length}
              </span>
            </div>

            {/* Bottom Floating Overlay */}
            <div className="relative z-10 space-y-2 mt-auto">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0A1120]/75 backdrop-blur-md text-white text-[12px] font-medium border border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-[#60A5FA] animate-pulse" />
                Bosun is watching {activeProperty.watchingRequests} requests
              </div>

              <div className="bg-white rounded-2xl px-3.5 py-2.5 flex items-center justify-between shadow-lg">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProperty.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 6 }}
                    transition={{ duration: 0.2 }}
                    className="min-w-0"
                  >
                    <div className="text-[14px] font-semibold text-[#0F172A] truncate">
                      {activeProperty.name}
                    </div>
                    <div className="text-[11.5px] text-slate-500 truncate">
                      {activeProperty.units} units · {activeProperty.neighborhood}
                    </div>
                  </motion.div>
                </AnimatePresence>
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setPropertyIdx((i) => (i + 1) % PROPERTIES.length)}
                  title="Next property"
                  className="w-8 h-8 rounded-full bg-[#0A1120] hover:bg-slate-800 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Rent Collected Card */}
          <motion.div
            custom={0.14}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            whileHover={{ y: -2 }}
            className="bg-white rounded-[26px] p-5 border border-slate-200/70 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between"
          >
            <div>
              <div className="text-[12px] font-medium text-slate-400">
                Rent collected this month
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <div className="text-[28px] font-semibold tracking-[-0.03em] text-[#0F172A]">
                  <AnimatedNumber
                    value={514860}
                    prefix="$"
                    duration={1250}
                    startRatio={0.72}
                    replayKey={replayKey}
                  />
                </div>
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.35, type: 'spring' }}
                  className="px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB] text-[11.5px] font-semibold"
                >
                  +2.4%
                </motion.span>
              </div>
            </div>

            {/* Area Chart */}
            <div className="relative mt-4 mb-2">
              {/* Gliding Floating Tooltip */}
              <div className="relative h-7 mb-1">
                <motion.div
                  animate={{ left: `${tooltipLeftPct}%` }}
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute top-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0A1120] text-white text-[11px] font-medium shadow-md whitespace-nowrap"
                >
                  <span className="text-slate-300">{activeRentPt.day}</span>
                  <span>·</span>
                  <span className="tabular-nums">{activeRentPt.pct}% collected</span>
                </motion.div>
              </div>

              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-[78px] overflow-visible"
              >
                <defs>
                  <linearGradient id="rentAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity="0.26" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                <motion.path
                  d={areaPath}
                  fill="url(#rentAreaGrad)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.9, delay: 0.25 }}
                />
                <motion.path
                  d={linePath}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.15, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                />
                {rentPoints.map((pt, idx) => (
                  <g
                    key={pt.day}
                    onMouseEnter={() => setHoveredRentIdx(idx)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={pt.x - 12}
                      y={0}
                      width={24}
                      height={chartH}
                      fill="transparent"
                    />
                    {idx === hoveredRentIdx && (
                      <>
                        <line
                          x1={pt.x}
                          y1={pt.y}
                          x2={pt.x}
                          y2={chartH}
                          stroke="#2563EB"
                          strokeOpacity="0.28"
                          strokeDasharray="3 3"
                        />
                        <motion.circle
                          layoutId="rentDot"
                          cx={pt.x}
                          cy={pt.y}
                          r="4.5"
                          fill="#2563EB"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                      </>
                    )}
                  </g>
                ))}
              </svg>

              <div className="flex items-center justify-between text-[10.5px] text-slate-400 mt-1">
                <span>Nov 1</span>
                <span>Nov 5</span>
                <span>Nov 10</span>
              </div>
            </div>

            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[12px] text-slate-500">
              <span>$32,860 left across 21 units</span>
              <button
                onClick={() => onNavigateTab('financials')}
                className="text-[#2563EB] hover:underline font-medium cursor-pointer"
              >
                Ledger
              </button>
            </div>
          </motion.div>
        </div>

        {/* MIDDLE COLUMN (6 cols) */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {/* Top Row: Overnight Crew + Autonomy Split */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            {/* Overnight Crew Activity (8 cols) */}
            <motion.div
              custom={0.1}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              whileHover={{ y: -2 }}
              className="sm:col-span-8 bg-white rounded-[26px] p-5 border border-slate-200/70 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <span className="text-[32px] font-semibold tracking-[-0.03em] text-[#0F172A] leading-none">
                    <AnimatedNumber
                      value={14}
                      duration={950}
                      startRatio={0.3}
                      replayKey={replayKey}
                    />
                  </span>
                  <motion.span
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] text-[11.5px] font-semibold"
                  >
                    +3 vs Monday
                  </motion.span>
                </div>
                <p className="mt-1.5 text-[13px] text-slate-500">
                  actions finished by your crew overnight
                </p>
              </div>

              {/* Animated Callout Pill */}
              <div className="mt-4 h-8 flex items-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeOvernight.id}
                    initial={{ opacity: 0, y: 5, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0A1120] text-white text-[11.5px] font-medium shadow-md max-w-full"
                  >
                    <span className="text-slate-400 tabular-nums shrink-0">
                      {activeOvernight.time}
                    </span>
                    <span className="truncate">{activeOvernight.summary}</span>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Dot Matrix Timeline with Wave Entrance */}
              <div className="mt-3">
                <div className="grid grid-cols-16 gap-y-2 gap-x-1.5 items-center py-1">
                  {[0, 1, 2].map((row) =>
                    Array.from({ length: 16 }).map((_, col) => {
                      const act = dotMap.get(`${col}-${row}`);
                      const isSelected = act?.id === activeOvernight.id;
                      const waveDelay = 0.15 + col * 0.028 + row * 0.02;

                      if (!act) {
                        return (
                          <motion.span
                            key={`${col}-${row}`}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: waveDelay, duration: 0.2 }}
                            className="w-2.5 h-2.5 rounded-full bg-slate-100 mx-auto"
                          />
                        );
                      }
                      const colorClass =
                        act.category === 'emergency'
                          ? 'bg-[#0A1120] ring-2 ring-[#2563EB]'
                          : act.category === 'needed'
                          ? 'bg-[#2563EB]'
                          : 'bg-[#93C5FD]';
                      return (
                        <div key={act.id} className="relative flex items-center justify-center">
                          {act.category === 'emergency' && (
                            <span className="absolute w-4 h-4 rounded-full bg-blue-500/25 animate-ping pointer-events-none" />
                          )}
                          <motion.button
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: isSelected ? 1.25 : 1, opacity: 1 }}
                            transition={{
                              delay: waveDelay,
                              type: 'spring',
                              stiffness: 450,
                              damping: 20,
                            }}
                            whileHover={{ scale: 1.4 }}
                            onMouseEnter={() => setActiveOvernight(act)}
                            onClick={() => setActiveOvernight(act)}
                            title={`${act.time} — ${act.summary}`}
                            className={`relative z-10 w-2.5 h-2.5 rounded-full mx-auto cursor-pointer ${colorClass} ${
                              isSelected ? 'ring-2 ring-offset-2 ring-[#2563EB]' : ''
                            }`}
                          />
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="flex items-center justify-between text-[10.5px] text-slate-400 mt-1.5">
                  <span>10 p.m.</span>
                  <span>12 a.m.</span>
                  <span>3 a.m.</span>
                  <span>Now</span>
                </div>
              </div>

              {/* Legend */}
              <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#93C5FD]" />
                  Done by the crew
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                  Needed you
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0A1120]" />
                  Emergency
                </span>
              </div>
            </motion.div>

            {/* Autonomy Split Card (4 cols) */}
            <motion.div
              custom={0.16}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              whileHover={{ y: -2 }}
              className="sm:col-span-4 rounded-[26px] bg-[#2563EB] p-3.5 text-white flex flex-col justify-between shadow-sm shadow-blue-600/20"
            >
              <div className="px-1 pt-0.5">
                <div className="flex items-center justify-between">
                  <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
                    <Cpu className="w-3.5 h-3.5 text-white" />
                  </div>
                  <motion.span
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4, type: 'spring' }}
                    className="px-2 py-0.5 rounded-full bg-white text-[#2563EB] text-[11px] font-semibold"
                  >
                    +5%
                  </motion.span>
                </div>
                <div className="mt-3 text-[34px] font-semibold tracking-[-0.03em] leading-none">
                  <AnimatedNumber
                    value={64}
                    suffix="%"
                    duration={1150}
                    startRatio={0.62}
                    replayKey={replayKey}
                  />
                </div>
                <div className="mt-1 text-[12px] text-blue-100">handled by the crew</div>
              </div>

              {/* Nested White Card */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28, type: 'spring', stiffness: 320, damping: 26 }}
                className="mt-4 bg-white rounded-[20px] p-3.5 text-[#0F172A]"
              >
                <div className="flex items-center justify-between">
                  <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                    <Users className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                    8 of 22
                  </span>
                </div>
                <div className="mt-2.5 text-[28px] font-semibold tracking-[-0.03em] leading-none">
                  <AnimatedNumber
                    value={36}
                    suffix="%"
                    duration={1150}
                    startRatio={0.55}
                    replayKey={replayKey}
                  />
                </div>
                <div className="mt-1 text-[11.5px] text-slate-500">needed a person</div>
              </motion.div>
            </motion.div>
          </div>

          {/* Bottom Row: Request Clock + Lease Renewals */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            {/* Request Clock Card */}
            <motion.div
              custom={0.22}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              whileHover={{ y: -2 }}
              className="bg-white rounded-[26px] p-5 border border-slate-200/70 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11.5px] font-medium text-slate-400">
                    This week, 34 requests
                  </div>
                  <div className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.01em]">
                    Request clock
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => onNavigateTab('maintenance')}
                  className="w-7 h-7 rounded-full border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </motion.button>
              </div>

              {/* Radial 24h Clock */}
              <div className="relative my-3 flex items-center justify-center">
                <div className="relative w-[208px] h-[156px] flex items-center justify-center">
                  <span className="absolute -top-1 text-[10px] text-slate-400 font-medium">
                    12 a.m.
                  </span>
                  <span className="absolute right-0 text-[10px] text-slate-400 font-medium">
                    6 a.m.
                  </span>
                  <span className="absolute -bottom-1 text-[10px] text-slate-400 font-medium">
                    12 p.m.
                  </span>
                  <span className="absolute left-0 text-[10px] text-slate-400 font-medium">
                    6 p.m.
                  </span>

                  <svg viewBox="0 0 140 140" className="w-[122px] h-[122px]">
                    {/* Base dotted ring */}
                    <circle
                      cx="70"
                      cy="70"
                      r="52"
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="8"
                      strokeDasharray="3 5"
                    />
                    {/* After-hours arc (6pm to 6am = 53% of 326.7 circumference = 173) */}
                    <motion.circle
                      cx="70"
                      cy="70"
                      r="52"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="8.5"
                      strokeLinecap="round"
                      strokeDasharray="327"
                      transform="rotate(175 70 70)"
                      initial={{ strokeDashoffset: 327 }}
                      animate={{ strokeDashoffset: 154 }}
                      transition={{ duration: 1.25, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    />
                    {/* Inner subtle ring */}
                    <circle cx="70" cy="70" r="38" fill="#F8FAFC" />
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[24px] font-semibold tracking-[-0.03em] text-[#0F172A] leading-none">
                      <AnimatedNumber
                        value={53}
                        suffix="%"
                        duration={1200}
                        startRatio={0.26}
                        replayKey={replayKey}
                      />
                    </span>
                    <span className="text-[10.5px] text-slate-400 mt-1">after hours</span>
                  </div>
                </div>
              </div>

              {/* Breakdown */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-slate-600">
                    <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                    After hours, 6 p.m. to 6 a.m.
                  </span>
                  <span className="font-semibold text-[#0F172A] tabular-nums">18</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-slate-600">
                    <span className="w-2 h-2 rounded-full bg-slate-300" />
                    Daytime
                  </span>
                  <span className="font-semibold text-[#0F172A] tabular-nums">16</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-slate-600">
                    <span className="w-2 h-2 rounded-full bg-[#0A1120]" />
                    Emergency
                  </span>
                  <span className="font-semibold text-[#0F172A] tabular-nums">1</span>
                </div>
              </div>
            </motion.div>

            {/* Lease Renewals Card */}
            <motion.div
              custom={0.28}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              whileHover={{ y: -2 }}
              className="bg-white rounded-[26px] p-5 border border-slate-200/70 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11.5px] font-medium text-slate-400">Next 60 days</div>
                  <div className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.01em]">
                    Lease renewals
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => onNavigateTab('properties')}
                  className="w-7 h-7 rounded-full border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </motion.button>
              </div>

              {/* 3 Tiles */}
              <div className="grid grid-cols-3 gap-2 my-3">
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onNavigateTab('properties')}
                  className="relative h-[74px] rounded-2xl overflow-hidden group cursor-pointer"
                >
                  <img
                    src={PROPERTIES[0].imageUrl}
                    alt="Riverside"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/20" />
                  <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white/95 text-[10.5px] font-semibold text-[#0F172A]">
                    RR · 4
                  </span>
                </motion.button>

                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onNavigateTab('properties')}
                  className="relative h-[74px] rounded-2xl overflow-hidden group cursor-pointer"
                >
                  <img
                    src={PROPERTIES[1].imageUrl}
                    alt="Parkline"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/20" />
                  <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white/95 text-[10.5px] font-semibold text-[#0F172A]">
                    PH · 7
                  </span>
                </motion.button>

                <motion.button
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() =>
                    onOpenAskBosun('Draft the 4 remaining lease renewal offers for Parkline & Riverside')
                  }
                  className="h-[74px] rounded-2xl bg-[#0A1120] hover:bg-slate-800 text-white flex flex-col items-center justify-center gap-1 p-2 transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-blue-400" />
                  <span className="text-[10.5px] font-medium leading-tight text-center">
                    Draft offers
                  </span>
                </motion.button>
              </div>

              {/* Counts */}
              <div className="flex items-center justify-between text-[12px] mb-2">
                <span className="font-semibold text-[#0F172A]">7 offers sent</span>
                <span className="text-slate-400">4 to prepare</span>
              </div>

              {/* Lollipop Timeline */}
              <div>
                <div className="h-[62px] flex items-end justify-between px-1 gap-1 border-b border-slate-100 pb-1">
                  {LEASE_RENEWAL_LOLLIPOPS.map((item, idx) => (
                    <div
                      key={item.id}
                      title={`${item.label} — ${
                        item.status === 'sent' ? 'Offer sent' : 'To prepare'
                      }`}
                      className="flex flex-col items-center justify-end h-full flex-1 group"
                    >
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: item.height, opacity: 1 }}
                        transition={{
                          delay: 0.3 + idx * 0.045,
                          type: 'spring',
                          stiffness: 320,
                          damping: 20,
                        }}
                        className="flex flex-col items-center justify-start"
                      >
                        <motion.span
                          whileHover={{ scale: 1.4 }}
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            item.status === 'sent' ? 'bg-[#93C5FD]' : 'bg-[#2563EB]'
                          }`}
                        />
                        <span
                          className={`w-[2px] flex-1 ${
                            item.status === 'sent' ? 'bg-blue-100' : 'bg-blue-200'
                          }`}
                        />
                      </motion.div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5">
                  <span>Today</span>
                  <span>30d</span>
                  <span>60d</span>
                </div>
                <div className="flex items-center gap-3.5 mt-2 text-[10.5px] text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#93C5FD]" />
                    Offer sent
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                    To prepare
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* RIGHT COLUMN (3 cols) — Needs You + Routine Batch Card */}
        <motion.div
          custom={0.2}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-3 bg-white rounded-[26px] p-4 border border-slate-200/70 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-4"
        >
          {/* Needs You List */}
          <div>
            <div className="flex items-start justify-between px-1 mb-3">
              <div>
                <div className="text-[11.5px] font-medium text-slate-400">Waiting on you</div>
                <div className="text-[18px] font-semibold text-[#0F172A] tracking-[-0.02em]">
                  Needs you
                </div>
              </div>
              <motion.span
                key={waitingItems.length}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-[11.5px] font-semibold text-slate-700 tabular-nums"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                {waitingItems.length} {waitingItems.length === 1 ? 'item' : 'items'}
              </motion.span>
            </div>

            <div className="space-y-1">
              <AnimatePresence initial={false}>
                {visibleNeedsYou.map((item, idx) => {
                  const isBlueDot =
                    item.status === 'awaiting' || item.status === 'review';
                  return (
                    <motion.button
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, overflow: 'hidden' }}
                      transition={{ delay: idx * 0.04, duration: 0.24 }}
                      whileHover={{ x: 2 }}
                      onClick={() => onOpenApprovals(item.id)}
                      className="w-full flex items-center justify-between gap-2.5 p-2 rounded-2xl hover:bg-slate-50 transition-colors text-left group cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AvatarThumb
                          src={item.thumbnailUrl}
                          alt={item.shortTitle}
                          fallback={item.thumbnailFallback}
                          fallbackBg={item.thumbnailBg}
                          className="w-9 h-9"
                          rounded="full"
                        />
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[#0F172A] truncate group-hover:text-[#2563EB] transition-colors">
                            {item.shortTitle}
                          </div>
                          <div className="text-[11.5px] text-slate-400 truncate">
                            {item.shortSubtitle}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                          isBlueDot
                            ? 'bg-blue-50/70 border-blue-100 text-[#1D4ED8]'
                            : 'bg-slate-50 border-slate-200/70 text-slate-600'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isBlueDot ? 'bg-[#2563EB]' : 'bg-slate-400'
                          }`}
                        />
                        {item.statusPillHome}
                      </span>
                    </motion.button>
                  );
                })}
              </AnimatePresence>

              {waitingItems.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-8 text-center"
                >
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto mb-2">
                    <Check className="w-5 h-5" />
                  </div>
                  <div className="text-[13px] font-semibold text-[#0F172A]">
                    Morning review cleared
                  </div>
                  <div className="text-[11.5px] text-slate-400 mt-0.5">
                    Your crew is monitoring all 44 units.
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Dark Batch Routine Card */}
          <motion.div
            layout
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.34, type: 'spring', stiffness: 300, damping: 28 }}
            className="rounded-[22px] bg-[#0A1120] p-4 text-white shadow-lg"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={pendingRoutineItems.length === 0 && batchApprovedJustNow ? 'done' : 'pending'}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="text-[11.5px] font-medium text-slate-400 mb-3"
              >
                {pendingRoutineItems.length === 0 && batchApprovedJustNow
                  ? 'Approved just now'
                  : 'Routine, within owner limits'}
              </motion.div>
            </AnimatePresence>

            <div className="space-y-2">
              {routineItems.map((item, idx) => {
                const isDone = item.status === 'approved';
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.38 + idx * 0.06, type: 'spring', stiffness: 360, damping: 28 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() =>
                      pendingRoutineItems.length > 0
                        ? onOpenBatchModal()
                        : onOpenApprovals(item.id)
                    }
                    className={`flex items-center justify-between px-3.5 py-2 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer ${
                      isDone
                        ? 'bg-white/10 text-slate-200'
                        : idx === 0
                        ? 'bg-[#2563EB] text-white shadow-sm shadow-blue-600/30'
                        : 'bg-white text-[#0F172A] hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {isDone && (
                        <motion.span
                          initial={{ scale: 0, rotate: -45 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                          className="w-4 h-4 rounded-full bg-[#2563EB] text-white flex items-center justify-center shrink-0"
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </motion.span>
                      )}
                      <span className="truncate">{item.routineLabel || item.shortTitle}</span>
                    </span>
                    <span className="tabular-nums font-semibold ml-2">
                      ${item.cost}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => onOpenApprovals()}
                  title="Inspect routine items"
                  className="w-8 h-8 rounded-full bg-white text-[#0A1120] hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ListChecks className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() =>
                    pendingRoutineItems.length > 0 ? onOpenBatchModal() : onOpenApprovals()
                  }
                  title={
                    pendingRoutineItems.length > 0
                      ? 'Approve all routine items'
                      : 'Approved'
                  }
                  className="w-8 h-8 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                </motion.button>
              </div>

              <button
                onClick={() =>
                  pendingRoutineItems.length > 0 ? onOpenBatchModal() : onOpenApprovals()
                }
                className="text-right group cursor-pointer"
              >
                <div className="text-[11px] text-slate-400 group-hover:text-blue-300 transition-colors">
                  {pendingRoutineItems.length === 0
                    ? `Approved ${routineItems.length}`
                    : `Approve all ${pendingRoutineItems.length}`}
                </div>
                <div className="text-[18px] font-semibold tracking-[-0.02em] tabular-nums leading-tight">
                  <AnimatedNumber
                    value={routineTotal}
                    prefix="$"
                    decimals={2}
                    duration={1000}
                    startRatio={0.985}
                    replayKey={replayKey}
                  />
                </div>
              </button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
