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
  ChevronDown,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { AvatarThumb } from './AvatarThumb';

export type NavTab =
  | 'home'
  | 'approvals'
  | 'properties'
  | 'residents'
  | 'maintenance'
  | 'financials';

interface TopNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  waitingCount: number;
  onOpenSearch: () => void;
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

export function TopNav({
  activeTab,
  onSelectTab,
  waitingCount,
  onOpenSearch,
  unreadNotifications,
  onToggleNotifications,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F2F4F7]/90 backdrop-blur-md border-b border-slate-200/60">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-7 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
        >
          <span className="w-8 h-8 rounded-full bg-[#2563EB] flex items-center justify-center shadow-sm shadow-blue-600/25 group-hover:scale-105 transition-transform">
            <span className="text-white font-bold text-[17px] leading-none tracking-tight -mt-0.5">
              b
            </span>
          </span>
          <span className="font-semibold text-[18px] tracking-[-0.02em] text-[#0F172A]">
            Bosun
          </span>
        </button>

        {/* Center Floating Pill Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center bg-white/95 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] rounded-full p-1 gap-0.5"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`relative px-3.5 py-1.5 rounded-full text-[13px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isActive ? 'text-[#0F172A]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    className="absolute inset-0 bg-[#F1F5F9] rounded-full border border-slate-200/70"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 stroke-[1.9]" />
                  <span>{item.label}</span>
                  {item.id === 'approvals' && waitingCount > 0 && (
                    <motion.span
                      key={waitingCount}
                      initial={{ scale: 0.75 }}
                      animate={{ scale: 1 }}
                      className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2563EB] text-white text-[11px] font-semibold inline-flex items-center justify-center tabular-nums"
                    >
                      {waitingCount}
                    </motion.span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right Utility Bar */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onOpenSearch}
            className="hidden sm:flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-full px-3.5 py-1.5 text-[13px] text-slate-400 transition-colors w-48 xl:w-56 justify-between shadow-[0_1px_2px_rgba(15,23,42,0.03)] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span>Search anything</span>
            </span>
            <kbd className="text-[11px] font-medium text-slate-400 bg-slate-100 border border-slate-200/80 rounded px-1.5 py-0.5 leading-none">
              /
            </kbd>
          </button>

          <button
            onClick={() => onSelectTab('approvals')}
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

          <button
            className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-white hover:bg-slate-50 border border-slate-200/80 transition-colors cursor-pointer"
            title="Marcus Halden — Halden Property Group"
          >
            <AvatarThumb
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
              alt="Marcus"
              fallback="MH"
              fallbackBg="#DBEAFE"
              className="w-7 h-7"
            />
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="flex lg:hidden items-center gap-1 overflow-x-auto px-4 pb-2.5">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap flex items-center gap-1.5 ${
                isActive
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {item.label}
              {item.id === 'approvals' && waitingCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#2563EB] text-white text-[10px]">
                  {waitingCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
}
