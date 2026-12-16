import { router } from 'expo-router';
import { useState } from 'react';
import { track } from '@/kit/analytics';
import { ArcadeEntry } from '@/kit/arcade/screens';
import { useCelebrate } from '@/kit/celebrate';
import { addDays, formatDay, startOfWeek, todayKey, type DayKey } from '@/kit/dates';
import { useFeedback } from '@/kit/feedback';
import { MoneyField } from '@/kit/inputs';
import { formatGBP, type Pence } from '@/kit/money';
import { PaywallSheet } from '@/kit/Paywall';
import { usePremium } from '@/kit/premium';
import { Body, Button, Card, H1, IconButton, ListRow, Muted, ProgressBar, Row, Screen, Segmented, Sheet, Stack, Strong } from '@/kit/ui';
import { copyForward, dinnersPlanned, entriesFor, FREE_WEEKS_AHEAD, MAX_WEEKS_AHEAD, SLOTS, weekCost, weekDays, weekName, weeksAhead, type Slot } from '@/domain/plan';
import { usePlan } from '@/state/plan';
import '@/arcade';

export default function Plan() {
  const p = usePlan();
  const { isPremium } = usePremium();
  const { toast } = useFeedback();
  const celebrate = useCelebrate();
  const today = todayKey();
  const [week, setWeek] = useState<DayKey>(startOfWeek(today));
  const [adding, setAdding] = useState<DayKey | null>(null);
  const [slot, setSlot] = useState<Slot>('dinner');
  const [paywall, setPaywall] = useState<string | null>(null);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [budget, setBudget] = useState<Pence | null>(p.budget);

  const entries = entriesFor(p.entries, week);
  const ahead = weeksAhead(week, today);
  const dinners = dinnersPlanned(p.entries, week);
  const cost = weekCost(p.entries, p.meals, week);
  const canCopy = copyForward(p.entries, week).length > 0;
  const showBudget = isPremium && p.budget != null;

  const next = () => {
    if (!isPremium && ahead >= FREE_WEEKS_AHEAD) return setPaywall('Free PlateWeek plans this week and next. Premium plans up to 8 weeks ahead.');
    setWeek(addDays(week, 7));
  };
  const add = (mealId: string) => {
    if (!adding) return;
    p.plan(adding, slot, mealId);
    track('core_action_completed', { what: 'meal_planned', slot });
    const after = dinnersPlanned(usePlan.getState().entries, week);
    setAdding(null);
    if (after === 7 && dinners < 7) celebrate({ scene: 'week-planned', emoji: '👨‍🍳', title: 'Seven dinners sorted', body: "Kaos gives a chef's kiss. Your shopping list is ready." });
    else toast('On the plan. Added to your shopping list.');
  };
  const remove = (id: string) => {
    const gone = p.unplan(id);
    toast('Taken off the plan.', { actionLabel: 'Undo', onAction: () => gone && usePlan.getState().restore(gone) });
  };

  return (
    <Screen testID="plan">
      <H1>PlateWeek</H1>
      <Row style={{ justifyContent: 'space-between' }}>
        <IconButton icon="chevron-back" label="Previous week" onPress={() => setWeek(addDays(week, -7))} testID="week-prev" />
        <Stack gap={0} style={{ alignItems: 'center' }}>
          <Strong testID="week-name">{weekName(week, today)}</Strong>
          <Muted>{`${formatDay(week)} to ${formatDay(addDays(week, 6))}`}</Muted>
        </Stack>
        {ahead < MAX_WEEKS_AHEAD ? <IconButton icon="chevron-forward" label="Next week" onPress={next} testID="week-next" /> : <Body> </Body>}
      </Row>

      <Card tone="alt" testID="week-summary">
        <Strong>{`${dinners} of 7 dinners planned`}</Strong>
        <ProgressBar value={dinners / 7} label="Dinners planned" />
        {cost.total > 0 ? <Muted testID="week-cost">{`About ${formatGBP(cost.total)}${cost.missing ? `, not counting ${cost.missing} ${cost.missing === 1 ? 'meal' : 'meals'} with no cost` : ''}`}</Muted> : null}
        {showBudget ? <Muted testID="week-budget">{cost.total <= p.budget! ? `${formatGBP(p.budget! - cost.total)} left of your ${formatGBP(p.budget!)} budget` : `${formatGBP(cost.total - p.budget!)} over your ${formatGBP(p.budget!)} budget. Swapping one meal might do it.`}</Muted> : null}
        <Row wrap gap={8}>
          <Button small title="Shopping list" icon="cart-outline" onPress={() => router.push('/shop')} testID="go-shop" />
          <Button small variant="secondary" title={showBudget ? 'Change budget' : 'Set a budget'} onPress={() => (isPremium ? setBudgetOpen(true) : setPaywall('Premium tracks your plan against a weekly food budget.'))} testID="budget-open" />
        </Row>
      </Card>
      {canCopy ? (
        <Button variant="secondary" title="Copy last week's plan" icon="copy-outline" testID="copy-week" onPress={() => { const n = p.copyLastWeek(week); toast(`Copied ${n} ${n === 1 ? 'meal' : 'meals'}.`); }} />
      ) : null}

      <Stack gap={10}>
        {weekDays(week).map((day) => (
          <Card key={day} testID={`day-${day}`} tone={day === today ? 'alt' : undefined}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Strong>{`${formatDay(day)}${day === today ? ' · today' : ''}`}</Strong>
              <Button small variant="ghost" title="Add meal" accessibilityLabel={`Add meal on ${formatDay(day, 'long')}`} icon="add" onPress={() => { setSlot('dinner'); setAdding(day); }} testID={`add-${day}`} />
            </Row>
            {entries.filter((e) => e.day === day).map((e) => {
              const meal = p.meals.find((m) => m.id === e.mealId);
              return meal ? (
                <Row key={e.id} style={{ justifyContent: 'space-between' }}>
                  <Stack gap={0} style={{ flex: 1 }}>
                    <Body testID={`planned-${day}-${e.slot}`}>{`${meal.emoji} ${meal.name}`}</Body>
                    <Muted>{SLOTS.find((s) => s.value === e.slot)!.label}</Muted>
                  </Stack>
                  <IconButton icon="close" label={`Remove ${meal.name} from ${formatDay(day, 'long')}`} onPress={() => remove(e.id)} testID={`remove-${day}-${e.slot}`} />
                </Row>
              ) : null;
            })}
          </Card>
        ))}
      </Stack>

      <Sheet visible={!!adding} onClose={() => setAdding(null)} title={adding ? formatDay(adding, 'long') : ''} testID="add-sheet">
        <Stack>
          <Segmented label="Which meal?" options={SLOTS} value={slot} onChange={setSlot} testID="slot" />
          {p.meals.map((m) => (
            <ListRow key={m.id} title={`${m.emoji} ${m.name}`} subtitle={m.cost != null ? `About ${formatGBP(m.cost)}` : undefined} onPress={() => add(m.id)} testID={`pick-${m.name}`} />
          ))}
          <Button variant="secondary" title="Add a new meal" icon="add" onPress={() => { setAdding(null); router.push('/meal/new'); }} />
        </Stack>
      </Sheet>
      <Sheet visible={budgetOpen} onClose={() => setBudgetOpen(false)} title="Weekly food budget">
        <Stack>
          <MoneyField label="Budget for the week" value={budget} onChange={setBudget} hint="Compared with the costs you put on your meals." testID="budget-input" />
          <Button title="Save budget" onPress={() => { p.setBudget(budget || null); setBudgetOpen(false); }} testID="budget-save" />
        </Stack>
      </Sheet>
      <PaywallSheet visible={!!paywall} onClose={() => setPaywall(null)} reason={paywall ?? undefined} />
      <ArcadeEntry />
    </Screen>
  );
}
