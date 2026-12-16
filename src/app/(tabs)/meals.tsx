import { router } from 'expo-router';
import { useState } from 'react';
import { AdBanner } from '@/kit/ads';
import { formatGBP } from '@/kit/money';
import { PaywallSheet } from '@/kit/Paywall';
import { usePremium } from '@/kit/premium';
import { spoken } from '@/kit/spoken';
import { Button, Card, EmptyState, Field, H1, Muted, Screen, Stack, Strong } from '@/kit/ui';
import { FREE_MEALS } from '@/domain/plan';
import { usePlan } from '@/state/plan';

export default function Meals() {
  const meals = usePlan((s) => s.meals);
  const { isPremium } = usePremium();
  const [q, setQ] = useState('');
  const [paywall, setPaywall] = useState(false);
  const list = meals.filter((m) => m.name.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <Screen testID="meals" banner={<AdBanner placement="meals_banner" />}>
      <H1>Meals</H1>
      <Muted testID="meal-count">{isPremium ? `${meals.length} meals` : `${meals.length} of ${FREE_MEALS} free meals`}</Muted>
      <Button title="Add a meal" icon="add" onPress={() => (!isPremium && meals.length >= FREE_MEALS ? setPaywall(true) : router.push('/meal/new'))} testID="meal-add" />
      {meals.length > 5 ? <Field label="Search" value={q} onChangeText={setQ} placeholder="Find a meal" testID="meal-search" /> : null}
      {list.length === 0 ? <EmptyState icon="restaurant-outline" title={meals.length ? 'No meals match that' : 'No meals yet'} body="Add the things you already cook. Five is plenty to start." /> : null}
      <Stack gap={8}>
        {list.map((m) => {
          const line = `${m.ingredients.length} ${m.ingredients.length === 1 ? 'ingredient' : 'ingredients'}${m.cost != null ? ` · about ${formatGBP(m.cost)}` : ''}`;
          return (
            <Card key={m.id} onPress={() => router.push(`/meal/${m.id}`)} accessibilityLabel={spoken(m.name, line)} testID={`meal-${m.name}`}>
              <Strong>{`${m.emoji} ${m.name}`}</Strong>
              <Muted>{line}</Muted>
            </Card>
          );
        })}
      </Stack>
      <PaywallSheet visible={paywall} onClose={() => setPaywall(false)} reason={`Free PlateWeek holds ${FREE_MEALS} meals. Premium has no limit.`} />
    </Screen>
  );
}
