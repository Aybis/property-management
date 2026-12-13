export type ApprovalStatus = 'awaiting' | 'held' | 'draft' | 'review' | 'approved' | 'sent_back';

export interface AgentCheck {
  id: string;
  text: string;
  source: string;
  highlight?: boolean;
}

export interface DetailField {
  label: string;
  value: string;
  icon: 'vendor' | 'estimate' | 'limit' | 'window' | 'unit' | 'resident' | 'policy' | 'owner';
}

export interface LinkedContext {
  title: string;
  subtitle: string;
  avatarUrl: string;
  avatarFallback: string;
  targetItemId: string;
}

export interface ApprovalItem {
  id: string;
  shortTitle: string;
  shortSubtitle: string;
  title: string;
  docRef: string;
  time: string;
  agent: string;
  unitOrProperty: string;
  vendorOrPerson: string;
  cost: number | null;
  costLabel: string;
  ownerLimit: number | null;
  ownerLimitLabel?: string;
  status: ApprovalStatus;
  statusPillHome: string;
  statusPillQueue: string;
  isRoutineWithinLimit: boolean;
  routineLabel?: string;
  thumbnailUrl: string;
  thumbnailFallback: string;
  thumbnailBg: string;
  proposal: string;
  fields: DetailField[];
  checks: AgentCheck[];
  linkedContext?: LinkedContext;
  consequences: string[];
  approveCtaLabel: string;
  approvedAt?: string;
}

export interface OvernightAction {
  id: string;
  time: string;
  summary: string;
  unit: string;
  agent: string;
  category: 'crew' | 'needed' | 'emergency';
  col: number; // 0..15 across timeline
  row: number; // 0..2
}

export interface CrewPolicy {
  id: string;
  agentName: string;
  role: string;
  autoLimit: string;
  ownerEscalation: string;
  completedOvernight: number;
  heldForReview: number;
  active: boolean;
}

export interface PropertySummary {
  id: string;
  code: string;
  name: string;
  units: number;
  neighborhood: string;
  occupancy: number;
  watchingRequests: number;
  renewalsNext60d: number;
  rentCollected: number;
  rentTarget: number;
  imageUrl: string;
  owner: string;
}

export const PROPERTIES: PropertySummary[] = [
  {
    id: 'riverside',
    code: 'RR',
    name: 'Riverside Residences',
    units: 16,
    neighborhood: 'NoDa, Charlotte',
    occupancy: 96,
    watchingRequests: 3,
    renewalsNext60d: 4,
    rentCollected: 198420,
    rentTarget: 206500,
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80',
    owner: 'Mendez Family Trust',
  },
  {
    id: 'parkline',
    code: 'PH',
    name: 'Parkline Heights',
    units: 28,
    neighborhood: 'South End, Charlotte',
    occupancy: 94,
    watchingRequests: 4,
    renewalsNext60d: 7,
    rentCollected: 316440,
    rentTarget: 341220,
    imageUrl: 'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=900&q=80',
    owner: 'Harwell Capital Partners',
  },
];

export const INITIAL_APPROVAL_ITEMS: ApprovalItem[] = [
  {
    id: 'late-rent-keisha',
    shortTitle: 'Keisha Morgan',
    shortSubtitle: 'Rent reminder held',
    title: 'Late-rent reminder',
    docRef: 'Billing hold FIN-26-01184',
    time: '7:58 a.m.',
    agent: 'Finance agent',
    unitOrProperty: 'Keisha Morgan, RR-B-112',
    vendorOrPerson: 'Keisha Morgan',
    cost: 75,
    costLabel: '$75.00',
    ownerLimit: null,
    status: 'held',
    statusPillHome: 'Held',
    statusPillQueue: 'Held',
    isRoutineWithinLimit: false,
    thumbnailUrl: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=80',
    thumbnailFallback: 'KM',
    thumbnailBg: '#FDE68A',
    proposal:
      'Hold the automated $75 late fee and pause the 5-day rent reminder for Keisha Morgan until furnace heat is restored at RR-B-112 today.',
    fields: [
      { label: 'Resident', value: 'Keisha Morgan', icon: 'resident' },
      { label: 'Fee held', value: '$75.00', icon: 'estimate' },
      { label: 'Unit', value: 'RR-B-112', icon: 'unit' },
      { label: 'Policy', value: 'Habitability grace', icon: 'policy' },
    ],
    checks: [
      {
        id: 'k1',
        text: 'Rent of $1,840 is 4 days past grace period (due Nov 5)',
        source: 'Ledger LGR-26-4410',
      },
      {
        id: 'k2',
        text: 'Keisha has 18 consecutive on-time payments with Halden',
        source: 'Resident payment history',
      },
      {
        id: 'k3',
        text: 'Open priority-1 maintenance ticket: no heat since Nov 4',
        source: 'Request MNT-26-08391',
      },
      {
        id: 'k4',
        text: 'Halden policy pauses automated late notices during open habitability issues until resolved',
        source: 'Resident Comms Playbook §4.2',
        highlight: true,
      },
    ],
    linkedContext: {
      title: 'Same unit: heat repair waiting for approval',
      subtitle: 'Once Bluegate is confirmed for 2 p.m., Bosun can draft a fair check-in.',
      avatarUrl: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=200&q=80',
      avatarFallback: 'HR',
      targetItemId: 'heat-repair-rr-b-112',
    },
    consequences: [
      'Late fee waived for 48h',
      'Fair check-in drafted for Keisha',
      'Ledger flagged for Nov 12',
    ],
    approveCtaLabel: 'Confirm hold',
  },
  {
    id: 'heat-repair-rr-b-112',
    shortTitle: 'Heat repair, $420',
    shortSubtitle: 'Bluegate, RR-B-112',
    title: 'Restore heat at RR-B-112 today',
    docRef: 'Work order draft WO-26-03342',
    time: '8:02 a.m.',
    agent: 'Maintenance agent',
    unitOrProperty: 'RR-B-112',
    vendorOrPerson: 'Bluegate Heating & Air',
    cost: 420,
    costLabel: '$420.00',
    ownerLimit: 500,
    ownerLimitLabel: 'Limit $500',
    status: 'awaiting',
    statusPillHome: 'Approve',
    statusPillQueue: 'Awaiting you',
    isRoutineWithinLimit: true,
    routineLabel: 'Heat repair',
    thumbnailUrl: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=200&q=80',
    thumbnailFallback: 'BH',
    thumbnailBg: '#CBD5E1',
    proposal:
      "Bring in Bluegate Heating & Air to replace the furnace igniter today, 2 to 4 p.m., instead of waiting for the current vendor's part on Nov 14.",
    fields: [
      { label: 'Vendor', value: 'Bluegate Heating & Air', icon: 'vendor' },
      { label: 'Estimate', value: '$420.00', icon: 'estimate' },
      { label: 'Owner limit', value: '$500.00', icon: 'limit' },
      { label: 'Window', value: 'Today, 2 to 4 p.m.', icon: 'window' },
    ],
    checks: [
      {
        id: 'h1',
        text: 'No heat at RR-B-112 since Nov 4',
        source: 'Request MNT-26-08391',
      },
      {
        id: 'h2',
        text: "Current vendor's igniter arrives Nov 14, four more days without heat",
        source: 'Vendor update, Nov 9',
      },
      {
        id: 'h3',
        text: 'Bluegate has the part in stock and 37 completed jobs with Halden',
        source: 'Vendor records',
      },
      {
        id: 'h4',
        text: '$420.00 is under the $500 owner limit but above the $300 auto limit, so it needs you',
        source: 'Mendez Family Trust agreement',
        highlight: true,
      },
    ],
    linkedContext: {
      title: 'Same unit: late-rent reminder held by Bosun',
      subtitle: 'Approving the repair lets you send Keisha a fairer message today.',
      avatarUrl: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=80',
      avatarFallback: 'KM',
      targetItemId: 'late-rent-keisha',
    },
    consequences: [
      'Bluegate confirms 2 p.m.',
      'Keisha gets a text',
      'Fee hold re-checked',
    ],
    approveCtaLabel: 'Approve $420.00',
  },
  {
    id: 'reply-daniel-reyes',
    shortTitle: 'Daniel Reyes',
    shortSubtitle: 'Reply drafted',
    title: 'Reply to Daniel Reyes',
    docRef: 'Message draft MSG-26-09214',
    time: '7:41 a.m.',
    agent: 'Resident comms agent',
    unitOrProperty: 'PH-C-401',
    vendorOrPerson: 'Daniel Reyes',
    cost: null,
    costLabel: 'No cost',
    ownerLimit: null,
    status: 'draft',
    statusPillHome: 'Draft',
    statusPillQueue: 'Draft',
    isRoutineWithinLimit: false,
    thumbnailUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
    thumbnailFallback: 'DR',
    thumbnailBg: '#E2E8F0',
    proposal:
      'Send follow-up SMS and email to Daniel Reyes confirming the overnight plumbing shutoff succeeded and offering two drywall patch windows tomorrow.',
    fields: [
      { label: 'Resident', value: 'Daniel Reyes', icon: 'resident' },
      { label: 'Cost', value: 'No cost', icon: 'estimate' },
      { label: 'Unit', value: 'PH-C-401', icon: 'unit' },
      { label: 'Channel', value: 'SMS + Email', icon: 'window' },
    ],
    checks: [
      {
        id: 'd1',
        text: 'Emergency plumber completed pipe clamp at 2:38 a.m. with photo verification',
        source: 'Dispatch log DSP-26-1092',
      },
      {
        id: 'd2',
        text: 'Daniel asked at 6:15 a.m. whether the hallway ceiling will be patched before Friday',
        source: 'Inbound SMS, 6:15 a.m.',
      },
      {
        id: 'd3',
        text: 'Drafted message stays warm, avoids liability admissions, and offers Wed 10 a.m. or Thu 1 p.m.',
        source: 'Comms QA check',
        highlight: true,
      },
    ],
    linkedContext: {
      title: 'Same unit: drywall repair queued ($380.00)',
      subtitle: 'Ironwood Plumbing & Drain can patch and repaint tomorrow morning.',
      avatarUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=200&q=80',
      avatarFallback: 'DW',
      targetItemId: 'drywall-ph-c-401',
    },
    consequences: [
      'SMS sent to Daniel',
      'Portal thread updated',
      'Window synced with Ironwood',
    ],
    approveCtaLabel: 'Send reply',
  },
  {
    id: 'drywall-ph-c-401',
    shortTitle: 'Drywall, $380',
    shortSubtitle: 'Ironwood, PH-C-401',
    title: 'Drywall repair, PH-C-401',
    docRef: 'Work order draft WO-26-03345',
    time: '7:24 a.m.',
    agent: 'Maintenance agent',
    unitOrProperty: 'Ironwood Plumbing & Drain',
    vendorOrPerson: 'Ironwood Plumbing & Drain',
    cost: 380,
    costLabel: '$380.00',
    ownerLimit: 1500,
    ownerLimitLabel: 'Limit $1,500',
    status: 'awaiting',
    statusPillHome: 'Approve',
    statusPillQueue: 'Awaiting you',
    isRoutineWithinLimit: true,
    routineLabel: 'Drywall',
    thumbnailUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=200&q=80',
    thumbnailFallback: 'IP',
    thumbnailBg: '#E2E8F0',
    proposal:
      'Approve $380.00 drywall cut-out, moisture-resistant patch, and ceiling paint at PH-C-401 following the 1:52 a.m. supply line leak.',
    fields: [
      { label: 'Vendor', value: 'Ironwood Plumbing & Drain', icon: 'vendor' },
      { label: 'Estimate', value: '$380.00', icon: 'estimate' },
      { label: 'Owner limit', value: '$1,500.00', icon: 'limit' },
      { label: 'Window', value: 'Wed, 10 a.m. to 12 p.m.', icon: 'window' },
    ],
    checks: [
      {
        id: 'dw1',
        text: 'Moisture meter reading dropped below 12% after overnight blower run',
        source: 'Tech log, 6:04 a.m.',
      },
      {
        id: 'dw2',
        text: 'Ironwood bid is 14% below Charlotte median for 2x2 ceiling access patch',
        source: 'Halden vendor benchmark',
      },
      {
        id: 'dw3',
        text: '$380.00 is well within the $1,500 owner limit, above the $300 auto-approval cap',
        source: 'Harwell Capital management agreement',
        highlight: true,
      },
    ],
    linkedContext: {
      title: 'Same unit: reply to Daniel Reyes drafted',
      subtitle: 'Resident will be notified of tomorrow’s repair slot automatically.',
      avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
      avatarFallback: 'DR',
      targetItemId: 'reply-daniel-reyes',
    },
    consequences: [
      'Ironwood booked for Wed 10 a.m.',
      'Daniel receives calendar link',
      'Logged to Harwell CapEx',
    ],
    approveCtaLabel: 'Approve $380.00',
  },
  {
    id: 'pest-control-quarterly',
    shortTitle: 'Pest control, $340',
    shortSubtitle: 'Greenline, Parkline',
    title: 'Quarterly pest treatment',
    docRef: 'Recurring WO-26-03338',
    time: '6:55 a.m.',
    agent: 'Maintenance agent',
    unitOrProperty: 'Greenline Pest Control',
    vendorOrPerson: 'Greenline Pest Control',
    cost: 340,
    costLabel: '$340.00',
    ownerLimit: 1500,
    ownerLimitLabel: 'Limit $1,500',
    status: 'awaiting',
    statusPillHome: 'Approve',
    statusPillQueue: 'Awaiting you',
    isRoutineWithinLimit: true,
    routineLabel: 'Pest control',
    thumbnailUrl: 'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=200&q=80',
    thumbnailFallback: 'GP',
    thumbnailBg: '#DCFCE7',
    proposal:
      'Authorize Q4 exterior perimeter and common-area preventive pest treatment for Parkline Heights with Greenline Pest Control.',
    fields: [
      { label: 'Vendor', value: 'Greenline Pest Control', icon: 'vendor' },
      { label: 'Estimate', value: '$340.00', icon: 'estimate' },
      { label: 'Owner limit', value: '$1,500.00', icon: 'limit' },
      { label: 'Window', value: 'Thu, 8 to 11 a.m.', icon: 'window' },
    ],
    checks: [
      {
        id: 'p1',
        text: 'Last preventive treatment completed Aug 11 (90-day cycle due)',
        source: 'Preventive schedule PM-104',
      },
      {
        id: 'p2',
        text: 'Price matches contracted annual rate ($340/quarter, 0% increase)',
        source: 'Greenline MSA 2026',
      },
      {
        id: 'p3',
        text: '$340.00 is within the $1,500 owner limit but above the $300 auto-dispatch threshold',
        source: 'Harwell Capital management agreement',
        highlight: true,
      },
    ],
    consequences: [
      'Greenline dispatched Thu 8 a.m.',
      '24h notice posted to lobby',
      'Q4 compliance marked complete',
    ],
    approveCtaLabel: 'Approve $340.00',
  },
  {
    id: 'applications-parkline',
    shortTitle: '2 applications',
    shortSubtitle: 'Parkline Heights',
    title: '2 applications ready',
    docRef: 'Leasing packet LSE-26-0419',
    time: '6:48 a.m.',
    agent: 'Leasing agent',
    unitOrProperty: 'Parkline Heights',
    vendorOrPerson: 'Parkline Heights',
    cost: null,
    costLabel: '2 units',
    ownerLimit: null,
    status: 'review',
    statusPillHome: 'Review',
    statusPillQueue: 'Review',
    isRoutineWithinLimit: false,
    thumbnailUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=200&q=80',
    thumbnailFallback: 'PH',
    thumbnailBg: '#DBEAFE',
    proposal:
      'Approve two pre-screened lease applications for Parkline Heights (PH-A-204 & PH-B-310). Both applicants passed income (3.4x+), credit, and landlord verification.',
    fields: [
      { label: 'Property', value: 'Parkline Heights', icon: 'unit' },
      { label: 'Monthly rent', value: '$4,280 combined', icon: 'estimate' },
      { label: 'Screening', value: 'All checks passed', icon: 'policy' },
      { label: 'Move-in', value: 'Dec 1, 2026', icon: 'window' },
    ],
    checks: [
      {
        id: 'a1',
        text: 'PH-A-204 (Elena Rostova): 3.8x verified income, 762 credit score, zero evictions',
        source: 'TransUnion SmartMove',
      },
      {
        id: 'a2',
        text: 'PH-B-310 (Marcus & Priya Nair): 3.5x verified income, 748 credit score, prior landlord confirmed',
        source: 'Payroll & reference check',
      },
      {
        id: 'a3',
        text: 'Fair-housing audit passed; lease execution requires property manager sign-off',
        source: 'Leasing compliance policy',
        highlight: true,
      },
    ],
    consequences: [
      'Digital leases sent via DocuSign',
      'Units marked Pending Move-in',
      'Deposit links generated',
    ],
    approveCtaLabel: 'Approve both leases',
  },
  {
    id: 'owner-update-harwell',
    shortTitle: 'Owner update',
    shortSubtitle: 'Harwell · Draft',
    title: 'Owner update to Harwell',
    docRef: 'Portfolio brief PRT-26-1110',
    time: '6:40 a.m.',
    agent: 'Portfolio agent',
    unitOrProperty: 'Parkline Heights',
    vendorOrPerson: 'Harwell Capital',
    cost: null,
    costLabel: 'Monthly',
    ownerLimit: null,
    status: 'draft',
    statusPillHome: 'Draft',
    statusPillQueue: 'Draft',
    isRoutineWithinLimit: false,
    thumbnailUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
    thumbnailFallback: 'HC',
    thumbnailBg: '#E0E7FF',
    proposal:
      'Send mid-month owner summary to Harwell Capital covering 94% rent collection, the overnight PH-C-401 pipe clamp containment, and 2 ready lease signings.',
    fields: [
      { label: 'Owner', value: 'Harwell Capital', icon: 'owner' },
      { label: 'Property', value: 'Parkline Heights', icon: 'unit' },
      { label: 'NOI variance', value: '+2.1% vs budget', icon: 'estimate' },
      { label: 'Delivery', value: 'Email PDF brief', icon: 'window' },
    ],
    checks: [
      {
        id: 'o1',
        text: 'November rent collected at Parkline Heights reached $316,440 (92.7% of target)',
        source: 'Accounting sync, 6:00 a.m.',
      },
      {
        id: 'o2',
        text: 'Overnight emergency plumber dispatch stayed under $285 auto-limit; drywall quote pending',
        source: 'Maintenance ledger',
      },
      {
        id: 'o3',
        text: 'Owner-facing communications always hold for Marcus’s final review before sending',
        source: 'Portfolio agent policy',
        highlight: true,
      },
    ],
    consequences: [
      'Brief emailed to Harwell partners',
      'PDF archived to Owner Portal',
      'Next update scheduled Nov 24',
    ],
    approveCtaLabel: 'Send owner update',
  },
];

export const OVERNIGHT_CREW_ACTIONS: OvernightAction[] = [
  { id: 'ov-1', time: '10:14 p.m.', summary: 'Auto-replied to parking permit question at RR-A-104', unit: 'RR-A-104', agent: 'Resident comms agent', category: 'crew', col: 0, row: 2 },
  { id: 'ov-2', time: '10:32 p.m.', summary: 'Verified rent ACH settlement ($18,420 across 10 units)', unit: 'Portfolio', agent: 'Finance agent', category: 'crew', col: 1, row: 1 },
  { id: 'ov-3', time: '10:48 p.m.', summary: 'Issued smart-lock vendor code for morning HVAC inspection', unit: 'RR-B-201', agent: 'Maintenance agent', category: 'crew', col: 1, row: 2 },
  { id: 'ov-4', time: '11:15 p.m.', summary: 'Synced 4 Zillow leads into Parkline tour calendar', unit: 'Parkline', agent: 'Leasing agent', category: 'crew', col: 3, row: 2 },
  { id: 'ov-5', time: '11:42 p.m.', summary: 'Cleared false smoke-sensor battery alert at PH-A-102', unit: 'PH-A-102', agent: 'Maintenance agent', category: 'crew', col: 4, row: 1 },
  { id: 'ov-6', time: '12:08 a.m.', summary: 'Reconciled utility billback invoices for Riverside', unit: 'Riverside', agent: 'Finance agent', category: 'crew', col: 5, row: 2 },
  { id: 'ov-7', time: '12:41 a.m.', summary: 'Sent renewal reminder packet to 3 expiring tenants', unit: 'Parkline', agent: 'Leasing agent', category: 'crew', col: 6, row: 2 },
  { id: 'ov-8', time: '1:52 a.m.', summary: 'Leak at PH-C-401, plumber sent', unit: 'PH-C-401', agent: 'Maintenance agent', category: 'emergency', col: 8, row: 1 },
  { id: 'ov-9', time: '2:18 a.m.', summary: 'Confirmed emergency shutoff and notified upstairs unit', unit: 'PH-C-401', agent: 'Resident comms agent', category: 'crew', col: 9, row: 2 },
  { id: 'ov-10', time: '3:05 a.m.', summary: 'Held Keisha Morgan late-rent reminder due to open heat ticket', unit: 'RR-B-112', agent: 'Finance agent', category: 'needed', col: 10, row: 2 },
  { id: 'ov-11', time: '4:12 a.m.', summary: 'Booked backup igniter quote with Bluegate Heating & Air', unit: 'RR-B-112', agent: 'Maintenance agent', category: 'needed', col: 12, row: 1 },
  { id: 'ov-12', time: '5:20 a.m.', summary: 'Completed credit & payroll verification for 2 Parkline applicants', unit: 'Parkline', agent: 'Leasing agent', category: 'crew', col: 13, row: 2 },
  { id: 'ov-13', time: '6:10 a.m.', summary: 'Compiled morning rent ledger and delinquency forecast', unit: 'Portfolio', agent: 'Portfolio agent', category: 'crew', col: 14, row: 2 },
  { id: 'ov-14', time: '6:40 a.m.', summary: 'Drafted Harwell Capital mid-month owner briefing', unit: 'Parkline', agent: 'Portfolio agent', category: 'needed', col: 15, row: 1 },
];

export const CREW_POLICIES: CrewPolicy[] = [
  {
    id: 'pol-maint',
    agentName: 'Maintenance agent',
    role: 'Triage, vendor dispatch & work order quoting',
    autoLimit: 'Up to $300 per work order',
    ownerEscalation: 'Mendez Trust $500 · Harwell $1,500',
    completedOvernight: 5,
    heldForReview: 3,
    active: true,
  },
  {
    id: 'pol-finance',
    agentName: 'Finance agent',
    role: 'Rent ledger sync, late fee rules & utility billbacks',
    autoLimit: 'Routine ACH & notices (no habitability hold)',
    ownerEscalation: 'Always hold fee waivers & habitability overlaps',
    completedOvernight: 3,
    heldForReview: 1,
    active: true,
  },
  {
    id: 'pol-comms',
    agentName: 'Resident comms agent',
    role: '24/7 resident SMS/email triage & repair updates',
    autoLimit: 'FAQ, tour links & status confirmations',
    ownerEscalation: 'Draft for review on incidents & lease terms',
    completedOvernight: 2,
    heldForReview: 1,
    active: true,
  },
  {
    id: 'pol-leasing',
    agentName: 'Leasing agent',
    role: 'Lead follow-up, screening & renewal packets',
    autoLimit: 'Tour scheduling & automated screening',
    ownerEscalation: 'Final lease execution requires human sign-off',
    completedOvernight: 3,
    heldForReview: 1,
    active: true,
  },
  {
    id: 'pol-portfolio',
    agentName: 'Portfolio agent',
    role: 'Owner reporting, NOI tracking & capex alerts',
    autoLimit: 'Internal dashboards & ledger reconciliation',
    ownerEscalation: 'All external owner reports require review',
    completedOvernight: 1,
    heldForReview: 1,
    active: true,
  },
];

export const RENT_SERIES = [
  { day: 'Nov 1', pct: 34, amount: 186200 },
  { day: 'Nov 2', pct: 48, amount: 262800 },
  { day: 'Nov 3', pct: 64, amount: 350400 },
  { day: 'Nov 4', pct: 74, amount: 405200 },
  { day: 'Nov 5', pct: 83, amount: 454400 },
  { day: 'Nov 6', pct: 87, amount: 476300 },
  { day: 'Nov 7', pct: 91, amount: 498100 },
  { day: 'Nov 8', pct: 94, amount: 506900 },
  { day: 'Nov 9', pct: 95, amount: 511400 },
  { day: 'Nov 10', pct: 96, amount: 514860 },
];

export const LEASE_RENEWAL_LOLLIPOPS = [
  { id: 'lr1', label: 'Nov 15', status: 'sent' as const, height: 26 },
  { id: 'lr2', label: 'Nov 19', status: 'sent' as const, height: 34 },
  { id: 'lr3', label: 'Nov 24', status: 'sent' as const, height: 42 },
  { id: 'lr4', label: 'Nov 29', status: 'sent' as const, height: 30 },
  { id: 'lr5', label: 'Dec 4', status: 'sent' as const, height: 46 },
  { id: 'lr6', label: 'Dec 11', status: 'sent' as const, height: 36 },
  { id: 'lr7', label: 'Dec 16', status: 'prepare' as const, height: 50 },
  { id: 'lr8', label: 'Dec 21', status: 'sent' as const, height: 32 },
  { id: 'lr9', label: 'Dec 28', status: 'prepare' as const, height: 54 },
  { id: 'lr10', label: 'Jan 3', status: 'prepare' as const, height: 42 },
  { id: 'lr11', label: 'Jan 8', status: 'prepare' as const, height: 38 },
];
