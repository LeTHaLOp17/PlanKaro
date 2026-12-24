import { useState } from 'react';
import {
  Check,
  Luggage,
  MapPin,
  Plus,
  ShoppingBag,
  Trash2,
  Wallet,
} from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import type { PackingCategory, PurchaseItem, Trip } from '../types';

interface TripsPageProps {
  trips: Trip[];
  purchases: PurchaseItem[];
  onAddTrip: (trip: Omit<Trip, 'id' | 'packing'>) => void;
  onTogglePacking: (tripId: string, itemId: string) => void;
  onAddPackingItem: (tripId: string, label: string, category: PackingCategory) => void;
  onAddPurchase: (item: Omit<PurchaseItem, 'id' | 'bought'>) => void;
  onTogglePurchaseBought: (id: string, logAsSpend: boolean) => void;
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

  return (
    <div className="animate-page-in space-y-6">
      <PageHeroBanner
        theme="trips"
        eyebrow="Travel & Shopping"
        title="Trips, Packing & Purchases"
        subtitle="Plan trips, check off packing essentials, and log purchases directly into Money."
        milestones={[
          { label: 'Trips', value: `${trips.length}`, pct: Math.min(100, trips.length * 50) },
          { label: 'Packing done', value: `${trips.reduce((s, t) => s + t.packing.filter((p) => p.packed).length, 0)}/${trips.reduce((s, t) => s + t.packing.length, 0)}`, pct: trips.reduce((s, t) => s + t.packing.length, 0) ? Math.round((trips.reduce((s, t) => s + t.packing.filter((p) => p.packed).length, 0) / trips.reduce((s, t) => s + t.packing.length, 0)) * 100) : 0 },
          { label: 'To buy', value: `₹${pendingBuyTotal.toLocaleString('en-IN')}`, pct: pendingBuyTotal > 0 ? 45 : 100 },
        ]}
      />

      {/* Add Trip */}
      <form onSubmit={handleCreateTrip} className="pk-card space-y-3 p-5">
        <div className="flex items-center gap-2">
          <Luggage className="h-4 w-4 text-[#007AFF] dark:text-[#0A84FF]" />
          <h2 className="font-display text-base font-bold">New Trip</h2>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Trip name (e.g. Goa Trip)"
            value={tripName}
            onChange={(e) => setTripName(e.target.value)}
            className="h-11 rounded-[10px] border px-3 text-sm outline-none" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-canvas)' }}
          />
          <input
            type="text"
            required
            placeholder="Destination"
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            className="h-11 rounded-[10px] border px-3 text-sm outline-none" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-canvas)' }}
          />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-11 rounded-xl border border-purple-200/70 bg-white/60 px-3 text-sm outline-none dark:border-purple-800/60 dark:bg-slate-900/60"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              placeholder="Budget ₹"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="h-11 w-full rounded-xl border border-purple-200/70 bg-white/60 px-3 text-sm outline-none dark:border-purple-800/60 dark:bg-slate-900/60"
            />
            <button
              type="submit"
              className="h-11 shrink-0 rounded-[10px] bg-[#007AFF] px-4 text-xs font-semibold text-white hover:bg-[#0066D6] dark:bg-[#0A84FF]"
            >
              Add
            </button>
          </div>
        </div>
      </form>

      {/* Trips & Packing Lists */}
      <div className="grid gap-5 lg:grid-cols-2">
        {trips.map((trip) => {
          const packedCount = trip.packing.filter((i) => i.packed).length;
          const pct = Math.round((packedCount / Math.max(1, trip.packing.length)) * 100);
          return (
            <section key={trip.id} className="pk-card space-y-4 p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-lg font-extrabold">{trip.name}</h3>
                  <p className="mt-0.5 flex items-center gap-2 text-xs pk-text-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {trip.destination}
                    </span>
                    <span>· {trip.startDate}</span>
                    {trip.budgetInr > 0 && (
                      <span>· ₹{trip.budgetInr.toLocaleString('en-IN')}</span>
                    )}
                  </p>
                </div>
                <span className="rounded-full bg-black/[0.06] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#3C3C43] dark:bg-white/10 dark:text-[#EBEBF5]">
                  {packedCount}/{trip.packing.length} packed
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-[#007AFF] transition-all dark:bg-[#0A84FF]"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="space-y-1.5">
                {trip.packing.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTogglePacking(trip.id, item.id)}
                    className="flex w-full items-center justify-between rounded-xl bg-white/50 px-3 py-2 text-left text-sm transition-colors hover:bg-purple-50 dark:bg-purple-950/20 dark:hover:bg-purple-900/30"
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                          item.packed
                            ? 'border-[#007AFF] bg-[#007AFF] text-white dark:border-[#0A84FF] dark:bg-[#0A84FF]'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {item.packed && <Check className="h-3.5 w-3.5 stroke-[2.6]" />}
                      </span>
                      <span className={item.packed ? 'line-through opacity-60' : 'font-medium'}>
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
                  className="h-10 flex-1 rounded-xl border border-purple-200/70 bg-white/60 px-3 text-xs outline-none dark:border-purple-800/60 dark:bg-slate-900/60"
                />
                <button
                  type="submit"
                  className="pk-subtle h-10 px-3 text-xs font-bold text-purple-700 dark:text-purple-300"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
            </section>
          );
        })}
      </div>

      {/* Purchases / Shopping List */}
      <section className="pk-card space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#007AFF] dark:text-[#0A84FF]" />
            <div>
              <h2 className="font-display text-base font-bold">Purchases &amp; Shopping List</h2>
              <p className="text-xs pk-text-muted">
                Mark bought &amp; optionally log directly into Money Tracker.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-black/[0.06] px-3 py-1 text-xs font-semibold tabular-nums text-[#3C3C43] dark:bg-white/10 dark:text-[#EBEBF5]">
            Est. pending: ₹{pendingBuyTotal.toLocaleString('en-IN')}
          </span>
        </div>

        <form onSubmit={handleCreatePurchase} className="grid gap-2.5 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Item to buy..."
            value={buyTitle}
            onChange={(e) => setBuyTitle(e.target.value)}
            className="h-11 rounded-xl border border-purple-200/70 bg-white/60 px-3 text-sm outline-none dark:border-purple-800/60 dark:bg-slate-900/60 sm:col-span-2"
          />
          <input
            type="number"
            min="0"
            placeholder="Est. price ₹"
            value={buyPrice}
            onChange={(e) => setBuyPrice(e.target.value)}
            className="h-11 rounded-xl border border-purple-200/70 bg-white/60 px-3 text-sm outline-none dark:border-purple-800/60 dark:bg-slate-900/60"
          />
          <div className="flex gap-2">
            <select
              value={buyPriority}
              onChange={(e) => setBuyPriority(e.target.value as 'need' | 'want')}
              className="h-11 rounded-xl border border-purple-200/70 bg-white/60 px-2.5 text-xs font-semibold outline-none dark:border-purple-800/60 dark:bg-slate-900/60"
            >
              <option value="need">Need</option>
              <option value="want">Want</option>
            </select>
            <button
              type="submit"
              className="h-11 flex-1 rounded-[10px] bg-[#007AFF] text-xs font-semibold text-white hover:bg-[#0066D6] dark:bg-[#0A84FF]"
            >
              Add
            </button>
          </div>
        </form>

        <div className="grid gap-2.5 md:grid-cols-2">
          {purchases.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-2xl border border-purple-200/60 bg-white/50 p-3.5 dark:border-purple-800/50 dark:bg-purple-950/20"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      item.priority === 'need'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {item.priority}
                  </span>
                  <span className="text-xs font-bold pk-text-muted">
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
                    onClick={() => onTogglePurchaseBought(item.id, true)}
                    className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-[#007AFF] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0066D6] dark:bg-[#0A84FF]"
                    title="Mark bought & log expense"
                  >
                    <Wallet className="h-3 w-3" />
                    Bought
                  </button>
                ) : (
                  <span className="rounded-lg bg-emerald-100 px-2 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    Done
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onDeletePurchase(item.id)}
                  aria-label="Delete purchase"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
