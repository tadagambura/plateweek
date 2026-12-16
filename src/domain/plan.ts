// PlateWeek: meals go on days, and the week's shopping list adds itself up.
import { addDays, diffDays, range, startOfWeek, type DayKey } from '@/kit/dates';
import type { Pence } from '@/kit/money';
import { AISLES, aisleFor, formatAmount, itemKey, type Aisle, type Dimension, type Ingredient } from './ingredients';

export type Slot = 'breakfast' | 'lunch' | 'dinner';
export const SLOTS: { value: Slot; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
];
export type Meal = { id: string; name: string; emoji: string; ingredients: Ingredient[]; cost: Pence | null };
export type Entry = { id: string; day: DayKey; slot: Slot; mealId: string };
export type Extra = { id: string; week: DayKey; name: string };

export const FREE_MEALS = 20;
export const FREE_WEEKS_AHEAD = 1;
export const MAX_WEEKS_AHEAD = 8;

export const weekDays = (week: DayKey): DayKey[] => range(week, addDays(week, 6));
export const weeksAhead = (week: DayKey, today: DayKey): number => Math.round(diffDays(startOfWeek(today), week) / 7);

export function weekName(week: DayKey, today: DayKey): string {
  const n = weeksAhead(week, today);
  return n === 0 ? 'This week' : n === 1 ? 'Next week' : n === -1 ? 'Last week' : n > 0 ? `In ${n} weeks` : `${-n} weeks ago`;
}

export function entriesFor(entries: Entry[], week: DayKey): Entry[] {
  const order = SLOTS.map((s) => s.value);
  return entries
    .filter((e) => { const d = diffDays(week, e.day); return d >= 0 && d < 7; })
    .sort((a, b) => diffDays(b.day, a.day) || order.indexOf(a.slot) - order.indexOf(b.slot));
}

/** Last week's meals moved on seven days, leaving anything already planned alone. */
export function copyForward(entries: Entry[], week: DayKey): Omit<Entry, 'id'>[] {
  const taken = new Set(entriesFor(entries, week).map((e) => `${e.day}|${e.slot}`));
  return entriesFor(entries, addDays(week, -7))
    .map((e) => ({ day: addDays(e.day, 7), slot: e.slot, mealId: e.mealId }))
    .filter((e) => !taken.has(`${e.day}|${e.slot}`));
}

export type ShopItem = { key: string; name: string; amount: string; aisle: Aisle; meals: string[] };

/** Adds up the week's ingredients. Weights, volumes and counts of one thing share a line: "2 + 100g". */
export function shoppingList(entries: Entry[], meals: Meal[], week: DayKey): ShopItem[] {
  const byId = new Map(meals.map((m) => [m.id, m]));
  const items = new Map<string, { name: string; totals: Partial<Record<Dimension, number>>; meals: Set<string> }>();
  for (const e of entriesFor(entries, week)) {
    const meal = byId.get(e.mealId);
    for (const i of meal?.ingredients ?? []) {
      const key = itemKey(i.name);
      const it = items.get(key) ?? { name: i.name, totals: {}, meals: new Set<string>() };
      it.totals[i.dim] = (it.totals[i.dim] ?? 0) + i.qty;
      it.meals.add(meal!.name);
      items.set(key, it);
    }
  }
  return [...items]
    .map(([key, it]) => ({
      key,
      name: it.name,
      amount: (['count', 'g', 'ml'] as const).filter((d) => it.totals[d]).map((d) => formatAmount(it.totals[d]!, d)).join(' + '),
      aisle: aisleFor(it.name),
      meals: [...it.meals],
    }))
    .sort((a, b) => AISLES.indexOf(a.aisle) - AISLES.indexOf(b.aisle) || a.name.localeCompare(b.name));
}

/** What the week should cost, from the costs people typed in. `missing` meals have no cost yet. */
export function weekCost(entries: Entry[], meals: Meal[], week: DayKey): { total: Pence; missing: number } {
  const byId = new Map(meals.map((m) => [m.id, m]));
  return entriesFor(entries, week).reduce(
    (sum, e) => {
      const cost = byId.get(e.mealId)?.cost;
      return cost == null ? { ...sum, missing: sum.missing + 1 } : { ...sum, total: sum.total + cost };
    },
    { total: 0, missing: 0 },
  );
}

export const dinnersPlanned = (entries: Entry[], week: DayKey): number => new Set(entriesFor(entries, week).filter((e) => e.slot === 'dinner').map((e) => e.day)).size;

export function mealError(name: string, meals: Meal[], premium: boolean, editing?: string): string | null {
  if (!name.trim()) return 'Give the meal a name.';
  if (!editing && !premium && meals.length >= FREE_MEALS) return `Free PlateWeek holds ${FREE_MEALS} meals.`;
  if (meals.some((m) => m.id !== editing && m.name.toLowerCase() === name.trim().toLowerCase())) return 'You already have a meal with that name.';
  return null;
}
