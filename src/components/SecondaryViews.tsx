import { motion } from 'framer-motion';
import { ChevronRight, Building2, Users, Wrench, CircleDollarSign, ArrowUpRight } from 'lucide-react';
import { ApprovalItem, PROPERTIES } from '../data/bosunData';
import { NavTab } from './TopNav';

interface SecondaryViewProps {
  tab: Exclude<NavTab, 'home' | 'approvals'>;
  items: ApprovalItem[];
  onOpenApprovalItem: (id: string) => void;
}

export function SecondaryViews({ tab, items, onOpenApprovalItem }: SecondaryViewProps) {
  const titleMap = {
    properties: 'Properties',
    residents: 'Residents',
    maintenance: 'Maintenance',
    financials: 'Financials',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22 }}
      className="space-y-5"
    >
      <div>
        <div className="flex items-center gap-1.5 text-[12px] text-slate-400 font-medium mb-1">
          <span>Halden Property Group</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-slate-600">{titleMap[tab]}</span>
        </div>
        <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-[#0F172A]">
          {titleMap[tab]}
        </h1>
      </div>

      {tab === 'properties' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PROPERTIES.map((prop) => (
            <div
              key={prop.id}
              className="bg-white rounded-[26px] border border-slate-200/70 overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
            >
              <div className="relative h-48">
                <img
                  src={prop.imageUrl}
                  alt={prop.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" />
                <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-white/95 text-[12px] font-semibold text-slate-800">
                  {prop.occupancy}% occupied
                </span>
                <div className="absolute bottom-3.5 left-4 text-white">
                  <div className="text-[19px] font-semibold">{prop.name}</div>
                  <div className="text-[12.5px] text-white/80">
                    {prop.units} units · {prop.neighborhood} · {prop.owner}
                  </div>
                </div>
              </div>
              <div className="p-5 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl bg-[#F8FAFC] p-3">
                  <div className="text-[11px] text-slate-400">Rent collected</div>
                  <div className="text-[15px] font-semibold text-[#0F172A] mt-0.5 tabular-nums">
                    ${(prop.rentCollected / 1000).toFixed(1)}k
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F8FAFC] p-3">
                  <div className="text-[11px] text-slate-400">Active requests</div>
                  <div className="text-[15px] font-semibold text-[#2563EB] mt-0.5 tabular-nums">
                    {prop.watchingRequests}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F8FAFC] p-3">
                  <div className="text-[11px] text-slate-400">Renewals (60d)</div>
                  <div className="text-[15px] font-semibold text-[#0F172A] mt-0.5 tabular-nums">
                    {prop.renewalsNext60d}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'residents' && (
        <div className="bg-white rounded-[26px] border border-slate-200/70 divide-y divide-slate-100 overflow-hidden">
          {[
            {
              name: 'Keisha Morgan',
              unit: 'RR-B-112 · Riverside Residences',
              note: 'Rent reminder held due to open furnace igniter ticket',
              itemId: 'late-rent-keisha',
              badge: 'Held',
            },
            {
              name: 'Daniel Reyes',
              unit: 'PH-C-401 · Parkline Heights',
              note: 'Follow-up SMS drafted after 1:52 a.m. plumbing shutoff',
              itemId: 'reply-daniel-reyes',
              badge: 'Draft reply',
            },
            {
              name: 'Elena Rostova & Nair Household',
              unit: 'PH-A-204 & PH-B-310 · Parkline Heights',
              note: '2 pre-screened applications awaiting manager sign-off',
              itemId: 'applications-parkline',
              badge: 'Review',
            },
          ].map((r) => (
            <div
              key={r.name}
              className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[14px] font-semibold text-[#0F172A]">{r.name}</div>
                  <div className="text-[12px] text-slate-400">{r.unit}</div>
                  <div className="text-[12.5px] text-slate-600 mt-0.5">{r.note}</div>
                </div>
              </div>
              <button
                onClick={() => onOpenApprovalItem(r.itemId)}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white hover:bg-blue-50 border border-slate-200 text-[12px] font-semibold text-[#2563EB] shrink-0 cursor-pointer"
              >
                <span>{r.badge}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'maintenance' && (
        <div className="bg-white rounded-[26px] border border-slate-200/70 divide-y divide-slate-100 overflow-hidden">
          {items
            .filter((i) => i.agent === 'Maintenance agent')
            .map((wo) => (
              <div
                key={wo.id}
                className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Wrench className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#0F172A] truncate">
                      {wo.title}
                    </div>
                    <div className="text-[12px] text-slate-400">
                      {wo.docRef} · {wo.vendorOrPerson} · {wo.costLabel}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onOpenApprovalItem(wo.id)}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[12px] font-semibold shrink-0 cursor-pointer"
                >
                  <span>{wo.status === 'approved' ? 'View approved' : 'Review'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
        </div>
      )}

      {tab === 'financials' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-[24px] border border-slate-200/70 p-5">
            <div className="w-9 h-9 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center mb-3">
              <CircleDollarSign className="w-4 h-4" />
            </div>
            <div className="text-[12px] text-slate-400">Rent collected (Nov)</div>
            <div className="text-[28px] font-semibold text-[#0F172A] tabular-nums mt-0.5">
              $514,860
            </div>
            <div className="text-[12px] text-emerald-600 font-medium mt-1">
              94.0% collected · +2.4% vs Oct
            </div>
          </div>
          <div className="bg-white rounded-[24px] border border-slate-200/70 p-5">
            <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center mb-3">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="text-[12px] text-slate-400">Remaining balance</div>
            <div className="text-[28px] font-semibold text-[#0F172A] tabular-nums mt-0.5">
              $32,860
            </div>
            <div className="text-[12px] text-slate-500 mt-1">
              Across 21 units · 1 habitability grace hold
            </div>
          </div>
          <div className="bg-[#0A1120] text-white rounded-[24px] p-5">
            <div className="text-[12px] text-slate-400">Pending routine spend</div>
            <div className="text-[28px] font-semibold tabular-nums mt-1">$1,140.00</div>
            <div className="text-[12px] text-blue-300 mt-1">
              100% within owner spending limits
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
