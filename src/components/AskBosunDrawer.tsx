import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, ArrowUpRight, Search } from 'lucide-react';
import { ApprovalItem } from '../data/bosunData';

interface AskBosunDrawerProps {
  open: boolean;
  initialPrompt?: string;
  onClose: () => void;
  onOpenApprovalItem: (id: string) => void;
  items: ApprovalItem[];
}

interface ChatMsg {
  id: string;
  role: 'user' | 'bosun';
  text: string;
  actionItemId?: string;
  actionLabel?: string;
}

const SUGGESTIONS = [
  'Why is Keisha Morgan’s rent reminder held?',
  'Summarize the 3 routine approvals ($1,140)',
  'What happened overnight at PH-C-401?',
];

export function AskBosunDrawer({
  open,
  initialPrompt,
  onClose,
  onOpenApprovalItem,
  items,
}: AskBosunDrawerProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'bosun',
      text: 'Good morning, Marcus. Your crew completed 14 overnight actions and held 7 items for review. Three routine maintenance items ($1,140.00) are within owner limits and ready for one-click approval.',
    },
  ]);

  const replyTo = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const lower = trimmed.toLowerCase();
    let replyText =
      'I checked your Halden Property Group ledger and active crew logs. Everything across Riverside Residences and Parkline Heights is within owner policy limits.';
    let actionItemId: string | undefined;
    let actionLabel: string | undefined;

    if (lower.includes('keisha') || lower.includes('rent') || lower.includes('held')) {
      replyText =
        'Finance agent paused Keisha Morgan’s $75 late fee because unit RR-B-112 has had no heat since Nov 4 (MNT-26-08391). Approving Bluegate’s $420 igniter repair lets you send Keisha a fairer update today.';
      actionItemId = 'late-rent-keisha';
      actionLabel = 'Open Keisha Morgan hold';
    } else if (lower.includes('routine') || lower.includes('1,140') || lower.includes('3')) {
      replyText =
        'Three items sit above the $300 auto-limit but under owner caps: Restore heat at RR-B-112 ($420 / $500 limit), Drywall repair at PH-C-401 ($380 / $1,500 limit), and Quarterly pest treatment ($340 / $1,500 limit). Total: $1,140.00.';
      actionItemId = 'heat-repair-rr-b-112';
      actionLabel = 'Inspect heat repair';
    } else if (lower.includes('ph-c-401') || lower.includes('leak') || lower.includes('overnight')) {
      replyText =
        'At 1:52 a.m., Maintenance agent detected a supply line leak at PH-C-401, dispatched an emergency plumber (shutoff verified at 2:38 a.m.), queued a $380 drywall patch with Ironwood, and drafted a morning SMS to Daniel Reyes.';
      actionItemId = 'drywall-ph-c-401';
      actionLabel = 'Open PH-C-401 drywall';
    } else if (lower.includes('renewal') || lower.includes('offer')) {
      replyText =
        'Leasing agent prepared market comps for the 4 remaining renewals (2 at Riverside, 2 at Parkline) at an average +3.2% rent lift. Ready to queue them in Approvals whenever you’d like.';
    }

    const botMsg: ChatMsg = {
      id: `b-${Date.now() + 1}`,
      role: 'bosun',
      text: replyText,
      actionItemId,
      actionLabel,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  useEffect(() => {
    if (open && initialPrompt) {
      replyTo(initialPrompt);
    }
  }, [open, initialPrompt]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/25 backdrop-blur-[3px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className="relative z-10 w-full max-w-[420px] bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-[15px] font-semibold text-[#0F172A]">Ask Bosun</div>
                  <div className="text-[11.5px] text-slate-400">
                    Halden Property Group · 5 agents online
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F8FAFC] border border-slate-200/70 text-[#0F172A]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.actionItemId && (
                    <button
                      onClick={() => {
                        onOpenApprovalItem(msg.actionItemId!);
                        onClose();
                      }}
                      className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      <span>{msg.actionLabel || 'Open in Approvals'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-100 space-y-3 bg-[#F8FAFC]">
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => replyTo(s)}
                    className="px-2.5 py-1 rounded-full bg-white hover:bg-blue-50 border border-slate-200 text-[11.5px] text-slate-600 hover:text-[#2563EB] transition-colors cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  replyTo(input);
                }}
                className="flex items-center gap-2 bg-white border border-slate-200 rounded-full px-3.5 py-1.5 focus-within:border-[#2563EB]"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Ask about ${items.length} approvals, units, or policies…`}
                  className="flex-1 text-[13px] bg-transparent focus:outline-none text-[#0F172A]"
                />
                <button
                  type="submit"
                  className="w-7 h-7 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  items: ApprovalItem[];
  onSelectItem: (id: string) => void;
}

export function SearchModal({ open, onClose, items, onSelectItem }: SearchModalProps) {
  const [query, setQuery] = useState('');

  const matches = items.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.unitOrProperty.toLowerCase().includes(q) ||
      item.vendorOrPerson.toLowerCase().includes(q) ||
      item.agent.toLowerCase().includes(q)
    );
  });

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-[4px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            className="relative z-10 w-full max-w-[520px] bg-white rounded-[24px] shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div className="px-4 py-3.5 border-b border-slate-100 flex items-center gap-2.5">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search approvals, units (RR-B-112), vendors, or residents…"
                className="flex-1 text-[14px] text-[#0F172A] focus:outline-none"
              />
              <kbd className="text-[11px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                ESC
              </kbd>
            </div>
            <div className="max-h-[340px] overflow-y-auto divide-y divide-slate-100">
              {matches.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectItem(item.id);
                    onClose();
                  }}
                  className="w-full px-4 py-3 hover:bg-slate-50 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold text-[#0F172A] truncate">
                      {item.title}
                    </div>
                    <div className="text-[12px] text-slate-400 truncate">
                      {item.unitOrProperty} · {item.agent}
                    </div>
                  </div>
                  <span className="text-[12.5px] font-semibold text-[#2563EB] tabular-nums shrink-0">
                    {item.costLabel}
                  </span>
                </button>
              ))}
              {matches.length === 0 && (
                <div className="py-10 text-center text-[13px] text-slate-400">
                  No matching items found.
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
