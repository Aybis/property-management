import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import {
  ApprovalItem,
  CREW_POLICIES,
  CrewPolicy,
  INITIAL_APPROVAL_ITEMS,
} from './data/bosunData';
import type { NavTab } from './components/TopNav';
import { Sidebar, TopUtilityBar } from './components/Sidebar';
import { HomeDashboard } from './components/HomeDashboard';
import { ApprovalsWorkspace } from './components/ApprovalsWorkspace';
import { BatchApprovalModal } from './components/BatchApprovalModal';
import { AskBosunDrawer, SearchModal } from './components/AskBosunDrawer';
import { SecondaryViews } from './components/SecondaryViews';

interface ToastState {
  message: string;
  undoIds: string[];
  previousStatuses: Record<string, ApprovalItem['status']>;
}

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [items, setItems] = useState<ApprovalItem[]>(INITIAL_APPROVAL_ITEMS);
  const [selectedItemId, setSelectedItemId] = useState<string>('heat-repair-rr-b-112');
  const [policies, setPolicies] = useState<CrewPolicy[]>(CREW_POLICIES);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchApprovedJustNow, setBatchApprovedJustNow] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [askPrompt, setAskPrompt] = useState<string | undefined>(undefined);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(2);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Keyboard shortcuts: `/` opens search, `Escape` closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === '/' && !isInput) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setAskOpen(false);
        setBatchModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const waitingItems = items.filter(
    (i) => i.status !== 'approved' && i.status !== 'sent_back'
  );
  const pendingRoutineItems = items.filter(
    (i) => i.isRoutineWithinLimit && i.status !== 'approved'
  );

  const openApprovals = (itemId?: string) => {
    if (itemId) {
      setSelectedItemId(itemId);
    } else if (!items.some((i) => i.id === selectedItemId && i.status !== 'approved')) {
      const firstWaiting = waitingItems[0];
      if (firstWaiting) setSelectedItemId(firstWaiting.id);
    }
    setActiveTab('approvals');
  };

  const showToast = (nextToast: ToastState) => {
    setToast(nextToast);
  };

  const handleApproveItem = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const prevStatus = target.status;

    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'approved', approvedAt: 'just now' } : item
      )
    );

    const amountPart = target.cost ? ` · $${target.cost.toFixed(2)}` : '';
    showToast({
      message: `1 approved${amountPart}`,
      undoIds: [id],
      previousStatuses: { [id]: prevStatus },
    });
  };

  const handleSendBackItem = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const prevStatus = target.status;

    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'sent_back' } : item))
    );

    showToast({
      message: `Sent back to ${target.agent.toLowerCase()}`,
      undoIds: [id],
      previousStatuses: { [id]: prevStatus },
    });
  };

  const handleUpdateProposal = (id: string, proposal: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, proposal } : item))
    );
  };

  const handleBatchApproveConfirm = () => {
    const toApprove = pendingRoutineItems;
    if (toApprove.length === 0) {
      setBatchModalOpen(false);
      return;
    }

    const prevMap: Record<string, ApprovalItem['status']> = {};
    toApprove.forEach((i) => {
      prevMap[i.id] = i.status;
    });
    const ids = toApprove.map((i) => i.id);
    const total = toApprove.reduce((sum, i) => sum + (i.cost ?? 0), 0);

    setItems((prev) =>
      prev.map((item) =>
        ids.includes(item.id)
          ? { ...item, status: 'approved', approvedAt: 'just now' }
          : item
      )
    );
    setBatchApprovedJustNow(true);
    setBatchModalOpen(false);

    showToast({
      message: `${ids.length} approved · $${total.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      undoIds: ids,
      previousStatuses: prevMap,
    });
  };

  const handleUndoToast = () => {
    if (!toast) return;
    setItems((prev) =>
      prev.map((item) =>
        toast.undoIds.includes(item.id)
          ? {
              ...item,
              status: toast.previousStatuses[item.id] ?? 'awaiting',
              approvedAt: undefined,
            }
          : item
      )
    );
    if (toast.undoIds.length > 1) {
      setBatchApprovedJustNow(false);
    }
    setToast(null);
  };

  const handleUndoSingle = (id: string) => {
    const initial = INITIAL_APPROVAL_ITEMS.find((i) => i.id === id);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: initial?.status ?? 'awaiting', approvedAt: undefined }
          : item
      )
    );
    if (initial?.isRoutineWithinLimit) {
      setBatchApprovedJustNow(false);
    }
  };

  const handleTogglePolicy = (id: string) => {
    setPolicies((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
  };

  return (
    <div className="min-h-screen bg-[#F2F4F7] text-[#0F172A] flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        waitingCount={waitingItems.length}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenAskBosun={() => {
          setAskPrompt(undefined);
          setAskOpen(true);
        }}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopUtilityBar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenApprovals={() => openApprovals()}
          unreadNotifications={unreadNotifications}
          onToggleNotifications={() => {
            setUnreadNotifications(0);
            setActiveTab('approvals');
          }}
        />

        <main className="flex-1 max-w-[1400px] w-full mx-auto px-5 sm:px-7 py-6 pb-20">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <HomeDashboard
                key="home"
                items={items}
                onOpenApprovals={openApprovals}
                onOpenBatchModal={() => setBatchModalOpen(true)}
                onOpenAskBosun={(prompt) => {
                  setAskPrompt(prompt);
                  setAskOpen(true);
                }}
                onNavigateTab={(t) => setActiveTab(t)}
                batchApprovedJustNow={batchApprovedJustNow}
              />
            )}

            {activeTab === 'approvals' && (
              <ApprovalsWorkspace
                key="approvals"
                items={items}
                selectedItemId={selectedItemId}
                onSelectItem={setSelectedItemId}
                onApproveItem={handleApproveItem}
                onSendBackItem={handleSendBackItem}
                onUpdateItemProposal={handleUpdateProposal}
                onUndoItem={handleUndoSingle}
                onOpenBatchModal={() => setBatchModalOpen(true)}
                policies={policies}
                onTogglePolicy={handleTogglePolicy}
              />
            )}

            {activeTab !== 'home' && activeTab !== 'approvals' && (
              <SecondaryViews
                key={activeTab}
                tab={activeTab}
                items={items}
                onOpenApprovalItem={(id) => openApprovals(id)}
              />
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Batch Approval Modal */}
      <BatchApprovalModal
        open={batchModalOpen}
        items={pendingRoutineItems}
        onClose={() => setBatchModalOpen(false)}
        onConfirm={handleBatchApproveConfirm}
      />

      {/* Ask Bosun Slide-Over */}
      <AskBosunDrawer
        open={askOpen}
        initialPrompt={askPrompt}
        onClose={() => {
          setAskOpen(false);
          setAskPrompt(undefined);
        }}
        onOpenApprovalItem={(id) => openApprovals(id)}
        items={items}
      />

      {/* Quick Search Modal (/) */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        items={items}
        onSelectItem={(id) => openApprovals(id)}
      />

      {/* Floating Dark Confirmation Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.message}
            initial={{ opacity: 0, y: 28, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40"
          >
            <div className="relative overflow-hidden inline-flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#0A1120] text-white text-[13px] font-medium shadow-[0_12px_32px_rgba(10,17,32,0.35)] border border-white/10">
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.08, type: 'spring', stiffness: 500, damping: 20 }}
              >
                <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" />
              </motion.span>
              <span className="tabular-nums">{toast.message}</span>
              <span className="w-px h-3.5 bg-white/15" />
              <button
                onClick={handleUndoToast}
                className="text-blue-300 hover:text-white font-semibold transition-colors cursor-pointer"
              >
                Undo
              </button>
              <button
                onClick={() => setToast(null)}
                className="text-slate-400 hover:text-white text-[11px] ml-0.5 cursor-pointer"
                aria-label="Dismiss toast"
              >
                ✕
              </button>
              <motion.span
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 12, ease: 'linear' }}
                style={{ transformOrigin: 'left' }}
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#2563EB]/80"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
