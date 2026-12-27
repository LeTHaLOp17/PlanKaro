export interface IndianFestival {
  name: string;
  date: string; // YYYY-MM-DD
  kind: 'Festival' | 'National' | 'Holiday';
  emoji?: string;
  vibe?: string;
  gradient?: string;
  accent?: string;
}

export const INDIAN_FESTIVALS_2026_2027: IndianFestival[] = [
  {
    name: 'Christmas',
    date: '2026-12-25',
    kind: 'Holiday',
    emoji: '🎄',
    vibe: 'Cake, lights & cozy vibes!',
    gradient: 'from-[#fee2e2] via-[#fff7ed] to-[#dcfce7] dark:from-[#3d1b20] dark:via-[#261f1e] dark:to-[#133326]',
    accent: '#dc2626',
  },
  {
    name: 'New Year',
    date: '2027-01-01',
    kind: 'Holiday',
    emoji: '🎆',
    vibe: 'Countdown, sparkles & fresh goals!',
    gradient: 'from-[#e0e7ff] via-[#f5f3ff] to-[#fef3c7] dark:from-[#1e224b] dark:via-[#241b45] dark:to-[#382b18]',
    accent: '#4f46e5',
  },
  {
    name: 'Makar Sankranti / Pongal',
    date: '2027-01-15',
    kind: 'Festival',
    emoji: '🪁',
    vibe: 'Kites, til-gud & harvest feasts!',
    gradient: 'from-[#fef3c7] via-[#ffedd5] to-[#e0f2fe] dark:from-[#3b2e16] dark:via-[#3a2518] dark:to-[#132b42]',
    accent: '#d97706',
  },
  {
    name: 'Republic Day',
    date: '2027-01-26',
    kind: 'National',
    emoji: '🏵️',
    vibe: 'Parade morning & tricolor pride!',
    gradient: 'from-[#ffedd5] via-[#ffffff] to-[#dcfce7] dark:from-[#3a2618] dark:via-[#1b2239] dark:to-[#133326]',
    accent: '#ea580c',
  },
  {
    name: 'Maha Shivratri',
    date: '2027-03-06',
    kind: 'Festival',
    emoji: '🔱',
    vibe: 'Night prayers & peaceful chants.',
    gradient: 'from-[#ede9fe] via-[#e0e7ff] to-[#f1f5f9] dark:from-[#261b47] dark:via-[#1d2247] dark:to-[#1a2234]',
    accent: '#6d28d9',
  },
  {
    name: 'Eid ul-Fitr (approx.)',
    date: '2027-03-10',
    kind: 'Festival',
    emoji: '🌙',
    vibe: 'Sheer khurma, hugs & moonlit joy!',
    gradient: 'from-[#d1fae5] via-[#ecfdf5] to-[#fef3c7] dark:from-[#12382c] dark:via-[#143028] dark:to-[#382e18]',
    accent: '#059669',
  },
  {
    name: 'Holi',
    date: '2027-03-22',
    kind: 'Festival',
    emoji: '🎨',
    vibe: 'Gulal blasts, pichkaris & gujiya!',
    gradient: 'from-[#fce7f3] via-[#fef9c3] to-[#cffafe] dark:from-[#3d1c35] dark:via-[#362f18] dark:to-[#13323b]',
    accent: '#db2777',
  },
  {
    name: 'Gudi Padwa / Ugadi',
    date: '2027-04-07',
    kind: 'Festival',
    emoji: '🌼',
    vibe: 'Marigold garlands & sweet new beginnings!',
    gradient: 'from-[#fef3c7] via-[#fde68a]/50 to-[#dcfce7] dark:from-[#3b2f16] dark:via-[#332712] dark:to-[#133326]',
    accent: '#ca8a04',
  },
  {
    name: 'Ram Navami',
    date: '2027-04-15',
    kind: 'Festival',
    emoji: '🙏',
    vibe: 'Prasad, flowers & family gatherings.',
    gradient: 'from-[#ffedd5] via-[#fef3c7] to-[#fee2e2] dark:from-[#3b2416] dark:via-[#362c18] dark:to-[#3a1d21]',
    accent: '#c2410c',
  },
  {
    name: 'Eid ul-Adha (approx.)',
    date: '2027-05-17',
    kind: 'Festival',
    emoji: '✨',
    vibe: 'Feasts, sharing & warm family time.',
    gradient: 'from-[#dcfce7] via-[#e0f2fe] to-[#fef3c7] dark:from-[#12382c] dark:via-[#122b40] dark:to-[#382e18]',
    accent: '#0d9488',
  },
  {
    name: 'Independence Day',
    date: '2027-08-15',
    kind: 'National',
    emoji: '🪁',
    vibe: 'Flag hoisting & kite skies!',
    gradient: 'from-[#ffedd5] via-[#f8fafc] to-[#dcfce7] dark:from-[#3a2618] dark:via-[#1b2239] dark:to-[#133326]',
    accent: '#15803d',
  },
  {
    name: 'Raksha Bandhan',
    date: '2027-08-17',
    kind: 'Festival',
    emoji: '🧵',
    vibe: 'Rakhis, mithai & sibling banter!',
    gradient: 'from-[#fce7f3] via-[#ede9fe] to-[#fef3c7] dark:from-[#3a1c30] dark:via-[#261c45] dark:to-[#362c18]',
    accent: '#be185d',
  },
  {
    name: 'Janmashtami',
    date: '2027-08-25',
    kind: 'Festival',
    emoji: '🦚',
    vibe: 'Dahi handi cheers & flute melodies!',
    gradient: 'from-[#dbeafe] via-[#e0e7ff] to-[#fef3c7] dark:from-[#15284c] dark:via-[#1f224b] dark:to-[#382c18]',
    accent: '#2563eb',
  },
  {
    name: 'Ganesh Chaturthi',
    date: '2027-09-04',
    kind: 'Festival',
    emoji: '🐘',
    vibe: 'Modaks, dhol beats & Ganpati Bappa!',
    gradient: 'from-[#ffedd5] via-[#ffe4e6] to-[#fef3c7] dark:from-[#3d2316] dark:via-[#3a1c28] dark:to-[#382d18]',
    accent: '#ea580c',
  },
  {
    name: 'Sharad Navratri Begins',
    date: '2027-09-30',
    kind: 'Festival',
    emoji: '💃',
    vibe: '9 nights of garba, dandiya & energy!',
    gradient: 'from-[#fce7f3] via-[#ffe4e6] to-[#ede9fe] dark:from-[#3b1c32] dark:via-[#3a1c24] dark:to-[#271d47]',
    accent: '#e11d48',
  },
  {
    name: 'Gandhi Jayanti',
    date: '2027-10-02',
    kind: 'National',
    emoji: '🕊️',
    vibe: 'Peace, reflection & simple living.',
    gradient: 'from-[#f1f5f9] via-[#ffffff] to-[#e0f2fe] dark:from-[#1e2638] dark:via-[#182034] dark:to-[#122b42]',
    accent: '#475569',
  },
  {
    name: 'Dussehra',
    date: '2027-10-09',
    kind: 'Festival',
    emoji: '🏹',
    vibe: 'Victory bonfires & festive sweets!',
    gradient: 'from-[#fef3c7] via-[#ffedd5] to-[#fee2e2] dark:from-[#3b2f16] dark:via-[#3a2518] dark:to-[#3b1c20]',
    accent: '#b45309',
  },
  {
    name: 'Dhanteras',
    date: '2027-10-27',
    kind: 'Festival',
    emoji: '🪙',
    vibe: 'Shine bright — Diwali countdown starts!',
    gradient: 'from-[#fef9c3] via-[#fde68a]/60 to-[#ffedd5] dark:from-[#382f15] dark:via-[#382b14] dark:to-[#382218]',
    accent: '#a16207',
  },
  {
    name: 'Diwali',
    date: '2027-10-29',
    kind: 'Festival',
    emoji: '🪔',
    vibe: 'Diyas, rangoli, mithai & fireworks!',
    gradient: 'from-[#fef08a] via-[#fed7aa] to-[#fecdd3] dark:from-[#403216] dark:via-[#3d2518] dark:to-[#3d1c2b]',
    accent: '#c2410c',
  },
  {
    name: 'Bhai Dooj',
    date: '2027-10-31',
    kind: 'Festival',
    emoji: '🎁',
    vibe: 'Tilak, treats & sibling love!',
    gradient: 'from-[#ede9fe] via-[#fce7f3] to-[#fef3c7] dark:from-[#261b47] dark:via-[#3b1c32] dark:to-[#382c18]',
    accent: '#7c3aed',
  },
];

export function daysUntilMmDd(mmdd: string): number {
  const [m, d] = mmdd.split('-').map(Number);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let next = new Date(now.getFullYear(), m - 1, d);
  if (next < today) next = new Date(now.getFullYear() + 1, m - 1, d);
  return Math.round((next.getTime() - today.getTime()) / 86_400_000);
}
