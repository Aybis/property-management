import {
  Home,
  CheckCircle2,
  Building2,
  Users,
  Wrench,
  CircleDollarSign,
  Search,
  Mail,
  Bell,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Cpu,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AvatarThumb } from './AvatarThumb';
import type { NavTab } from './TopNav';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  waitingCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenAskBosun: () => void;
}

interface TopUtilityBarProps {
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onOpenApprovals: () => void;
  unreadNotifications: number;
  onToggleNotifications: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'approvals', label: 'Approvals', icon: CheckCircle2 },
  { id: 'properties', label: 'Properties', icon: Building2 },
  { id: 'residents', label: 'Residents', icon: Users },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  { id: 'financials', label: 'Financials', icon: CircleDollarSign },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  waitingCount,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenAskBosun,
}: SidebarProps) {
  const renderSidebarContent = (isMobile: boolean) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div className="flex flex-col h-full bg-white border-r border-slate-200/80 select-none">
        {/* Brand Header */}
        <div
          className={`h-16 px-4 flex items-center border-b border-slate-100 ${
            isCompact ? 'justify-center' : 'justify-between'
          }`}
        >
          <button
            onClick={() => {
              onSelectTab('home');
              if (isMobile) onCloseMobile();
            }}
            className="flex items-center gap-2.5 group focus:outline-none cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[#2563EB] flex items-center justify-center shadow-sm shadow-blue-600/25 group-hover:scale-105 transition-transform shrink-0">
              <span className="text-white font-bold text-[17px] leading-none tracking-tight -mt-0.5">
                b
              </span>
            </span>
            {!isCompact && (
              <span className="font-semibold text-[18px] tracking-[-0.02em] text-[#0F172A]">
                Bosun
              </span>
            )}
          </button>

          {isMobile ? (
            <button
              onClick={onCloseMobile}
              className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            !isCompact && (
              <button
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Workspace Pill */}
        {!isCompact && (
          <div className="px-3.5 pt-4 pb-2">
            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 px-3 py-2.5">
              <div className="text-[12.5px] font-semibold text-[#0F172A] truncate">
                Halden Property Group
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>44 units · 5 agents live</span>
              </div>
            </div>
          </div>
        )}

        {/* Primary Menu */}
        <nav
          aria-label="Sidebar navigation"
          className="flex-1 px-3 py-3 space-y-1 overflow-y-auto"
        >
          {!isCompact && (
            <div className="px-2.5 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              Menu
            </div>
          )}

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  if (isMobile) onCloseMobile();
                }}
                title={isCompact ? item.label : undefined}
                className={`relative w-full flex items-center rounded-xl text-[13.5px] font-medium transition-colors cursor-pointer ${
                  isCompact ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
                } ${
                  isActive
                    ? 'text-[#0F172A]'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/80'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={isMobile ? 'activeMobileSidebarPill' : 'activeSidebarPill'}
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 bg-[#EFF4FF] border border-blue-200/60 rounded-xl"
                  />
                )}

                <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-[18px] h-[18px] stroke-[1.9] shrink-0 ${
                      isActive ? 'text-[#2563EB]' : ''
                    }`}
                  />
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </span>

                {item.id === 'approvals' && waitingCount > 0 && (
                  <motion.span
                    key={waitingCount}
                    initial={{ scale: 0.75 }}
                    animate={{ scale: 1 }}
                    className={`relative z-10 min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#2563EB] text-white text-[11px] font-semibold inline-flex items-center justify-center tabular-nums ${
                      isCompact ? 'absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] text-[10px] px-1' : ''
                    }`}
                  >
                    {waitingCount}
                  </motion.span>
                )}
              </button>
            );
          })}

          {isCompact && (
            <div className="pt-2 flex justify-center">
              <button
                onClick={onToggleCollapse}
                title="Expand sidebar"
                className="w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            </div>
          )}
        </nav>

        {/* Bottom Crew Card + User Profile */}
        <div className="p-3 border-t border-slate-100 space-y-2.5">
          {!isCompact ? (
            <button
              onClick={() => {
                onOpenAskBosun();
                if (isMobile) onCloseMobile();
              }}
              className="w-full rounded-2xl bg-[#0A1120] hover:bg-slate-800 text-white p-3 text-left transition-colors group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-[#60A5FA]" />
                  Ask Bosun
                </span>
                <span className="text-[10.5px] text-blue-300 font-medium">Live</span>
              </div>
              <div className="mt-1 text-[11px] text-slate-400 flex items-center gap-1.5">
                <Cpu className="w-3 h-3 text-slate-400" />
                <span>14 overnight actions done</span>
              </div>
            </button>
          ) : (
            <button
              onClick={onOpenAskBosun}
              title="Ask Bosun"
              className="w-10 h-10 mx-auto rounded-xl bg-[#0A1120] hover:bg-slate-800 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#60A5FA]" />
            </button>
          )}

          <div
            className={`flex items-center gap-2.5 px-1.5 py-1.5 rounded-xl hover:bg-slate-50 transition-colors ${
              isCompact ? 'justify-center' : ''
            }`}
          >
            <AvatarThumb
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
              alt="Marcus"
              fallback="MH"
              fallbackBg="#DBEAFE"
              className="w-8 h-8"
            />
            {!isCompact && (
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-semibold text-[#0F172A] truncate">
                  Marcus Halden
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  Portfolio Manager
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 244 }}
        transition={{ type: 'spring', stiffness: 360, damping: 34 }}
        className="hidden lg:block shrink-0 sticky top-0 h-screen z-30"
      >
        {renderSidebarContent(false)}
      </motion.aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="absolute inset-0 bg-slate-900/35 backdrop-blur-[3px]"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="relative z-10 w-[264px] max-w-[82vw] h-full shadow-2xl"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export function TopUtilityBar({
  onOpenMobileMenu,
  onOpenSearch,
  onOpenApprovals,
  unreadNotifications,
  onToggleNotifications,
}: TopUtilityBarProps) {
  return (
    <header className="sticky top-0 z-20 h-16 bg-[#F2F4F7]/90 backdrop-blur-md border-b border-slate-200/60 px-4 sm:px-7 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden w-9 h-9 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 shrink-0 cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-full px-3.5 py-1.5 text-[13px] text-slate-400 transition-colors w-full max-w-[300px] justify-between shadow-[0_1px_2px_rgba(15,23,42,0.03)] cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">Search anything</span>
          </span>
          <kbd className="text-[11px] font-medium text-slate-400 bg-slate-100 border border-slate-200/80 rounded px-1.5 py-0.5 leading-none shrink-0">
            /
          </kbd>
        </button>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenApprovals}
          title="Inbox & drafts"
          className="w-9 h-9 rounded-full bg-white hover:bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
        >
          <Mail className="w-4 h-4 stroke-[1.8]" />
        </button>

        <button
          onClick={onToggleNotifications}
          title="Notifications"
          className="relative w-9 h-9 rounded-full bg-white hover:bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4 stroke-[1.8]" />
          {unreadNotifications > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#2563EB] ring-2 ring-white" />
          )}
        </button>
      </div>
    </header>
  );
}
