import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { ApprovalItem } from '../data/bosunData';
import { AvatarThumb } from './AvatarThumb';
import { AnimatedNumber } from './AnimatedNumber';

interface BatchApprovalModalProps {
  open: boolean;
  items: ApprovalItem[];
  onClose: () => void;
  onConfirm: () => void;
}

export function BatchApprovalModal({
  open,
  items,
  onClose,
  onConfirm,
}: BatchApprovalModalProps) {
  const [phase, setPhase] = useState<'idle' | 'submitting' | 'confirmed'>('idle');
  const total = items.reduce((sum, i) => sum + (i.cost ?? 0), 0);

  const handleConfirm = () => {
    if (phase !== 'idle') return;
    setPhase('submitting');
    window.setTimeout(() => {
      setPhase('confirmed');
      window.setTimeout(() => {
        setPhase('idle');
        onConfirm();
      }, 360);
    }, 580);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => phase === 'idle' && onClose()}
            className="absolute inset-0 bg-slate-900/35 backdrop-blur-[6px]"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative z-10 w-full max-w-[460px] bg-white rounded-[30px] p-6 sm:p-7 shadow-[0_24px_60px_rgba(15,23,42,0.22)] border border-slate-200/70"
          >
            {/* Top Icon */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.05, type: 'spring', stiffness: 450, damping: 22 }}
              className="w-10 h-10 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center mb-4"
            >
              <CheckCircle2 className="w-5 h-5" />
            </motion.div>

            <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[#0F172A]">
              Approve {items.length} routine {items.length === 1 ? 'item' : 'items'}?
            </h2>
            <p className="text-[13.5px] text-slate-500 mt-1">
              Each one is within its owner&apos;s limit.
            </p>

            {/* Routine Items List */}
            <div className="mt-5 space-y-2.5">
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + idx * 0.06, type: 'spring', stiffness: 360, damping: 28 }}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#F8FAFC] border border-slate-100"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarThumb
                      src={item.thumbnailUrl}
                      alt={item.title}
                      fallback={item.thumbnailFallback}
                      fallbackBg={item.thumbnailBg}
                      className="w-10 h-10"
                      rounded="xl"
                    />
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#0F172A] truncate">
                        {item.id === 'heat-repair-rr-b-112'
                          ? 'Restore heat, RR-B-112'
                          : item.title}
                      </div>
                      <div className="text-[12px] text-slate-400 truncate">
                        {item.vendorOrPerson}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[13.5px] font-semibold text-[#0F172A] tabular-nums">
                      ${(item.cost ?? 0).toFixed(2)}
                    </div>
                    {item.ownerLimitLabel && (
                      <div className="text-[11px] text-slate-400 tabular-nums">
                        {item.ownerLimitLabel}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Total Row */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-baseline justify-between">
              <span className="text-[13.5px] font-medium text-slate-500">Total</span>
              <span className="text-[24px] font-semibold tracking-[-0.02em] text-[#0F172A] tabular-nums">
                <AnimatedNumber
                  value={total}
                  prefix="$"
                  decimals={2}
                  duration={650}
                  startRatio={0.92}
                />
              </span>
            </div>

            {/* Safety Note */}
            <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-[#F4F6F9] flex items-center gap-2 text-[12px] text-slate-500">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>You can undo any of these for 15 minutes from Activity.</span>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onClose}
                disabled={phase !== 'idle'}
                className="py-2.5 px-4 rounded-full bg-[#F1F5F9] hover:bg-slate-200/80 text-[13.5px] font-semibold text-[#0F172A] transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={phase === 'idle' ? { scale: 1.02 } : undefined}
                whileTap={phase === 'idle' ? { scale: 0.97 } : undefined}
                onClick={handleConfirm}
                disabled={phase !== 'idle'}
                className={`py-2.5 px-4 rounded-full text-white text-[13.5px] font-semibold shadow-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  phase === 'confirmed'
                    ? 'bg-emerald-600 shadow-emerald-600/25'
                    : 'bg-[#2563EB] hover:bg-[#1D4ED8] shadow-blue-600/25'
                }`}
              >
                {phase === 'submitting' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Approving…</span>
                  </>
                ) : phase === 'confirmed' ? (
                  <motion.span
                    initial={{ scale: 0.7 }}
                    animate={{ scale: 1 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Approved!</span>
                  </motion.span>
                ) : (
                  <span>Approve all {items.length}</span>
                )}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
