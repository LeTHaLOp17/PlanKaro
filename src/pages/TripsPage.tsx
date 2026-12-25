import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  Check,
  Luggage,
  MapPin,
  Plus,
  ShoppingBag,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import type { PackingCategory, PurchaseItem, Trip } from '../types';

interface AccountOption {
  id: string;
  name: string;
  balance: number;
  color: string;
}

function loadSavedAccounts(): AccountOption[] {
  try {
    const raw = localStorage.getItem('plankaro_accounts_v1');
    if (raw) {
      const parsed = JSON.parse(raw) as AccountOption[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return [
    { id: 'acc-1', name: 'Primary Savings', balance: 15000, color: '#3451e8' },
    { id: 'acc-2', name: 'UPI / Everyday', balance: 5000, color: '#0e9f6e' },
    { id: 'acc-3', name: 'Emergency Savings', balance: 25000, color: '#7c5cff' },
  ];
}

function daysUntilTrip(dateIso: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(`${dateIso}T00:00:00`).getTime();
  return Math.max(0, Math.round((target - today) / 86_400_000));
}

interface TripsPageProps {
  trips: Trip[];
  purchases: PurchaseItem[];
  onAddTrip: (trip: Omit<Trip, 'id' | 'packing'>) => void;
  onTogglePacking: (tripId: string, itemId: string) => void;
  onAddPackingItem: (tripId: string, label: string, category: PackingCategory) => void;
  onAddPurchase: (item: Omit<PurchaseItem, 'id' | 'bought'>) => void;
  onTogglePurchaseBought: (
    id: string,
    logAsSpend: boolean,
    actualPriceInr?: number,
    accountId?: string,
  ) => void;
  onDeletePurchase: (id: string) => void;
}

export function TripsPage({
  trips,
  purchases,
  onAddTrip,
  onTogglePacking,
  onAddPackingItem,
  onAddPurchase,
  onTogglePurchaseBought,
  onDeletePurchase,
}: TripsPageProps) {
  const [tripName, setTripName] = useState('');
  const [dest, setDest] = useState('');
  const [startDate, setStartDate] = useState('');
  const [budget, setBudget] = useState('5000');
  const [packText, setPackText] = useState<Record<string, string>>({});

  const [buyTitle, setBuyTitle] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [buyPriority, setBuyPriority] = useState<'need' | 'want'>('need');

  // Inline "Which account paid?" confirmation state when clicking Bought
  const [buyingItemId, setBuyingItemId] = useState<string | null>(null);
  const [actualPrice, setActualPrice] = useState('');
  const [accounts, setAccounts] = useState<AccountOption[]>(loadSavedAccounts);
  const [chosenAccId, setChosenAccId] = useState<string>(() => loadSavedAccounts()[0]?.id ?? 'acc-1');
  const [statusToast, setStatusToast] = useState<string>('');

  const handleOpenBuyPicker = (item: PurchaseItem) => {
    const fresh = loadSavedAccounts();
    setAccounts(fresh);
    setChosenAccId(fresh[0]?.id ?? 'acc-1');
    setActualPrice(String(item.estimatedPriceInr || ''));
    setBuyingItemId(buyingItemId === item.id ? null : item.id);
  };

  const handleConfirmBuy = (item: PurchaseItem, logAsSpend: boolean) => {
    const parsedAmt = Number.parseInt(actualPrice, 10);
    const finalAmt = Number.isFinite(parsedAmt) && parsedAmt >= 0 ? parsedAmt : item.estimatedPriceInr;
    onTogglePurchaseBought(item.id, logAsSpend, finalAmt, logAsSpend ? chosenAccId : undefined);
    if (logAsSpend && finalAmt > 0) {
      const accName = accounts.find((a) => a.id === chosenAccId)?.name ?? 'Account';
      setStatusToast(`Logged ₹${finalAmt.toLocaleString('en-IN')} from ${accName} into Money!`);
      window.setTimeout(() => setStatusToast(''), 4000);
    }
    setBuyingItemId(null);
  };

  const handleCreateTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tripName.trim() || !dest.trim()) return;
    const start = startDate || new Date().toISOString().slice(0, 10);
    onAddTrip({
      name: tripName.trim(),
      destination: dest.trim(),
      startDate: start,
      endDate: start,
      budgetInr: Number.parseInt(budget, 10) || 0,
    });
    setTripName('');
    setDest('');
    setStartDate('');
  };

  const handleCreatePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyTitle.trim()) return;
    onAddPurchase({
      title: buyTitle.trim(),
      category: 'General',
      estimatedPriceInr: Number.parseInt(buyPrice, 10) || 0,
      priority: buyPriority,
    });
    setBuyTitle('');
    setBuyPrice('');
  };

  const pendingBuyTotal = purchases
    .filter((p) => !p.bought)
    .reduce((sum, p) => sum + p.estimatedPriceInr, 0);
  const totalPackItems = trips.reduce((s, t) => s + t.packing.length, 0);
  const totalPacked = trips.reduce((s, t) => s + t.packing.filter((p) => p.packed).length, 0);

  return (
    <div className="animate-page-in space-y-6 pb-8">
      <PageHeroBanner
        theme="trips"
        tall
        eyebrow="Travel & Shopping"
        title="Trips, Packing & Purchases"
        subtitle="Plan trips, check off packing essentials, and mark items bought — straight into your account & monthly spend."
        milestones={[
          { label: 'Trips', value: `${trips.length}`, pct: Math.min(100, trips.length * 50) },
          {
            label: 'Packing done',
            value: `${totalPacked}/${totalPackItems}`,
            pct: totalPackItems ? Math.round((totalPacked / totalPackItems) * 100) : 0,
          },
          {
            label: 'To buy',
            value: `₹${pendingBuyTotal.toLocaleString('en-IN')}`,
            pct: pendingBuyTotal > 0 ? 45 : 100,
          },
        ]}
      />

      <AnimatePresence>
        {statusToast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl border border-[#a7f3d0] bg-[#ecfdf5] px-4 py-2.5 text-xs font-bold text-[#0e9f6e] shadow-sm"
          >
            ✓ {statusToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Trip */}
      <form onSubmit={handleCreateTrip} className="dl-card space-y-3 bg-gradient-to-br from-[#f0f9ff] via-[var(--dl-surface)] to-[#e0f2fe]/60 p-5 dark:from-[#12263d] dark:via-[#141a2e] dark:to-[#102136]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e3f1ff] text-[#1d8fe1]">
            <Luggage className="h-4 w-4" />
          </span>
          <h2 className="font-serif-display text-[22px] leading-none">New Trip</h2>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Trip name (e.g. Goa Trip)"
            value={tripName}
            onChange={(e) => setTripName(e.target.value)}
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#1d8fe1]"
          />
          <input
            type="text"
            required
            placeholder="Destination"
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#1d8fe1]"
          />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#1d8fe1]"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              placeholder="Budget ₹"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="h-10 w-full rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs tabular-nums outline-none focus:border-[#1d8fe1]"
            />
            <button
              type="submit"
              className="h-10 shrink-0 rounded-full bg-[#3451e8] px-4 text-xs font-semibold text-white hover:bg-[#2238c2]"
            >
              Add
            </button>
          </div>
        </div>
      </form>

      {/* Trips & Packing Lists with Circular Readiness Ring */}
      <div className="grid gap-5 lg:grid-cols-2">
        {trips.map((trip) => {
          const packedCount = trip.packing.filter((i) => i.packed).length;
          const pct = Math.round((packedCount / Math.max(1, trip.packing.length)) * 100);
          const daysLeft = daysUntilTrip(trip.startDate);
          const r = 18;
          const circ = 2 * Math.PI * r;
          return (
            <section key={trip.id} className="dl-card space-y-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
                    <svg className="h-11 w-11 -rotate-90" viewBox="0 0 44 44">
                      <circle cx="22" cy="22" r={r} fill="none" stroke="var(--dl-surface-2)" strokeWidth="4" />
                      <motion.circle
                        cx="22"
                        cy="22"
                        r={r}
                        fill="none"
                        stroke="#1d8fe1"
                        strokeWidth="4"
                        strokeDasharray={circ}
                        initial={{ strokeDashoffset: circ }}
                        animate={{ strokeDashoffset: circ * (1 - pct / 100) }}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-[10px] font-bold tabular-nums">{pct}%</span>
                  </div>
                  <div>
                    <h3 className="font-serif-display text-[24px] leading-none">{trip.name}</h3>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs pk-text-muted">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#1d8fe1]" />
                        {trip.destination}
                      </span>
                      <span>· {trip.startDate}</span>
                      {trip.budgetInr > 0 && <span>· ₹{trip.budgetInr.toLocaleString('en-IN')}</span>}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#e3f1ff] px-2.5 py-1 text-[11px] font-bold text-[#1d8fe1]">
                  {daysLeft === 0 ? 'Today!' : `${daysLeft}d left`}
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--dl-line)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  className="h-full rounded-full bg-[#1d8fe1]"
                />
              </div>

              <div className="space-y-1.5">
                {trip.packing.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTogglePacking(trip.id, item.id)}
                    className="flex w-full items-center justify-between rounded-xl bg-[var(--dl-surface-2)]/70 px-3 py-2 text-left text-sm transition-colors hover:bg-[#e3f1ff]/50"
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                          item.packed
                            ? 'border-[#0e9f6e] bg-[#0e9f6e] text-white'
                            : 'border-[#cfd5e6] bg-[var(--dl-surface)]'
                        }`}
                      >
                        {item.packed && <Check className="h-3.5 w-3.5 stroke-[2.8]" />}
                      </span>
                      <span className={item.packed ? 'line-through opacity-55' : 'font-medium'}>
                        {item.label}
                      </span>
                    </span>
                    <span className="text-[10px] font-bold uppercase pk-text-muted">
                      {item.category}
                    </span>
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = (packText[trip.id] ?? '').trim();
                  if (!val) return;
                  onAddPackingItem(trip.id, val, 'essentials');
                  setPackText((p) => ({ ...p, [trip.id]: '' }));
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Add packing item..."
                  value={packText[trip.id] ?? ''}
                  onChange={(e) => setPackText((p) => ({ ...p, [trip.id]: e.target.value }))}
                  className="h-9 flex-1 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3.5 text-xs outline-none focus:border-[#1d8fe1]"
                />
                <button
                  type="submit"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1d8fe1] text-white hover:bg-[#1778bf]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
            </section>
          );
        })}
      </div>

      {/* Purchases / Shopping List — Connected directly to your 3 Savings Accounts & Monthly Spend! */}
      <section className="dl-card space-y-4 bg-gradient-to-br from-[#fff5fa] via-[var(--dl-surface)] to-[#f5f3ff] p-5 sm:p-6 dark:from-[#2a1728] dark:via-[#141a2e] dark:to-[#1e1b38]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#efeaff] text-[#7c5cff]">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-[24px] leading-none">
                Purchases &amp; Shopping List
              </h2>
              <p className="mt-1 text-xs pk-text-muted">
                Click <strong>Bought</strong> to pick which account paid &amp; add it to this month&apos;s spending.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#ffe8ee] px-3 py-1 text-xs font-bold text-[#e5486a] tabular-nums">
            To buy: ₹{pendingBuyTotal.toLocaleString('en-IN')}
          </span>
        </div>

        <form onSubmit={handleCreatePurchase} className="grid gap-2.5 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Item to buy..."
            value={buyTitle}
            onChange={(e) => setBuyTitle(e.target.value)}
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#7c5cff] sm:col-span-2"
          />
          <input
            type="number"
            min="0"
            placeholder="Est. price ₹"
            value={buyPrice}
            onChange={(e) => setBuyPrice(e.target.value)}
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none focus:border-[#7c5cff]"
          />
          <div className="flex gap-2">
            <select
              value={buyPriority}
              onChange={(e) => setBuyPriority(e.target.value as 'need' | 'want')}
              className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 text-xs font-semibold outline-none"
            >
              <option value="need">Need</option>
              <option value="want">Want</option>
            </select>
            <button
              type="submit"
              className="h-10 flex-1 rounded-full bg-[#7c5cff] text-xs font-semibold text-white hover:bg-[#6646e5]"
            >
              + Add
            </button>
          </div>
        </form>

        <div className="grid gap-3 md:grid-cols-2">
          {purchases.map((item) => {
            const isPicking = buyingItemId === item.id;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface)] p-4 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          item.priority === 'need'
                            ? 'bg-[#ffe8ee] text-[#e5486a]'
                            : 'bg-[#fff3d1] text-[#b87600]'
                        }`}
                      >
                        {item.priority}
                      </span>
                      <span className="text-xs font-bold pk-text-muted tabular-nums">
                        ₹{item.estimatedPriceInr.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p
                      className={`mt-1 truncate text-sm font-semibold ${
                        item.bought ? 'line-through opacity-55' : ''
                      }`}
                    >
                      {item.title}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {!item.bought ? (
                      <button
                        type="button"
                        onClick={() => handleOpenBuyPicker(item)}
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[#3451e8] px-3 text-[11px] font-semibold text-white hover:bg-[#2238c2]"
                      >
                        <Wallet className="h-3 w-3" />
                        Bought
                      </button>
                    ) : (
                      <span className="rounded-full bg-[#e0f6ec] px-2.5 py-1 text-[11px] font-bold text-[#0e9f6e]">
                        Done ✓
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeletePurchase(item.id)}
                      aria-label="Delete purchase"
                      className="rounded-lg p-1.5 text-[var(--dl-ink-3)] hover:text-[#e5486a]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Inline "Which account paid?" picker! */}
                <AnimatePresence>
                  {isPicking && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-2.5 overflow-hidden rounded-xl border border-[#c7d2fe] bg-[#f4f6ff] p-3 dark:border-[#3451e8]/40 dark:bg-[#192244]"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1 font-bold text-[#3451e8]">
                          <Building2 className="h-3.5 w-3.5" />
                          Which account paid?
                        </span>
                        <button
                          type="button"
                          onClick={() => setBuyingItemId(null)}
                          className="text-[var(--dl-ink-3)] hover:text-[var(--dl-ink)]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          type="number"
                          min="0"
                          value={actualPrice}
                          onChange={(e) => setActualPrice(e.target.value)}
                          placeholder="Actual ₹ paid"
                          className="h-9 rounded-lg border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none focus:border-[#3451e8]"
                        />
                        <select
                          value={chosenAccId}
                          onChange={(e) => setChosenAccId(e.target.value)}
                          className="h-9 rounded-lg border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 text-xs font-semibold outline-none focus:border-[#3451e8]"
                        >
                          {accounts.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name} (₹{a.balance.toLocaleString('en-IN')})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleConfirmBuy(item, true)}
                          className="h-8 flex-1 rounded-full bg-[#0e9f6e] px-3 text-[11px] font-bold text-white hover:bg-[#0b855c]"
                        >
                          Pay &amp; add to Money
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConfirmBuy(item, false)}
                          className="h-8 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-[11px] font-semibold text-[var(--dl-ink-2)]"
                        >
                          Just mark bought
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
