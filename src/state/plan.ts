import type { DayKey } from '@/kit/dates';
import type { Pence } from '@/kit/money';
import { persisted, uid } from '@/kit/store';
import { STARTERS } from '@/content/starters';
import { copyForward, type Entry, type Extra, type Meal, type Slot } from '@/domain/plan';

type PlanState = {
  meals: Meal[];
  entries: Entry[];
  extras: Extra[];
  /** week → item key → the amount when it was ticked. If the amount changes, the tick clears. */
  ticked: Record<DayKey, Record<string, string>>;
  budget: Pence | null;
  saveMeal: (m: Omit<Meal, 'id'>, id?: string) => string;
  removeMeal: (id: string) => void;
  plan: (day: DayKey, slot: Slot, mealId: string) => void;
  unplan: (id: string) => Entry | undefined;
  restore: (e: Entry) => void;
  copyLastWeek: (week: DayKey) => number;
  addExtra: (week: DayKey, name: string) => void;
  removeExtra: (id: string) => void;
  tick: (week: DayKey, key: string, amount: string | null) => void;
  setBudget: (p: Pence | null) => void;
};

export const usePlan = persisted<PlanState>('plateweek.plan', 1, (set, get) => ({
  meals: STARTERS,
  entries: [],
  extras: [],
  ticked: {},
  budget: null,
  saveMeal: (m, id) => {
    const mealId = id ?? uid('m');
    set((s) => ({ meals: id ? s.meals.map((x) => (x.id === id ? { ...m, id } : x)) : [...s.meals, { ...m, id: mealId }] }));
    return mealId;
  },
  removeMeal: (id) => set((s) => ({ meals: s.meals.filter((m) => m.id !== id), entries: s.entries.filter((e) => e.mealId !== id) })),
  plan: (day, slot, mealId) => set((s) => ({ entries: [...s.entries.filter((e) => e.day !== day || e.slot !== slot), { id: uid('e'), day, slot, mealId }] })),
  unplan: (id) => {
    const gone = get().entries.find((e) => e.id === id);
    set((s) => ({ entries: s.entries.filter((e) => e.id !== id) }));
    return gone;
  },
  restore: (e) => set((s) => ({ entries: [...s.entries.filter((x) => x.day !== e.day || x.slot !== e.slot), e] })),
  copyLastWeek: (week) => {
    const add = copyForward(get().entries, week).map((e) => ({ ...e, id: uid('e') }));
    set((s) => ({ entries: [...s.entries, ...add] }));
    return add.length;
  },
  addExtra: (week, name) => set((s) => ({ extras: [...s.extras, { id: uid('x'), week, name }] })),
  removeExtra: (id) => set((s) => ({ extras: s.extras.filter((x) => x.id !== id) })),
  tick: (week, key, amount) =>
    set((s) => {
      const mine = { ...s.ticked[week] };
      if (amount == null) delete mine[key];
      else mine[key] = amount;
      return { ticked: { ...s.ticked, [week]: mine } };
    }),
  setBudget: (budget) => set({ budget }),
}));
