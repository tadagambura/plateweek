import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { track } from '@/kit/analytics';
import { useFeedback } from '@/kit/feedback';
import { MoneyField } from '@/kit/inputs';
import type { Pence } from '@/kit/money';
import { usePremium } from '@/kit/premium';
import { Button, Chip, Field, Muted, Note, Row, Screen, Section } from '@/kit/ui';
import { formatIngredient, parseIngredients } from '@/domain/ingredients';
import { mealError } from '@/domain/plan';
import { usePlan } from '@/state/plan';

const EMOJI = ['🍽️', '🍝', '🍛', '🍗', '🥗', '🍲', '🌮', '🍕', '🐟', '🥪', '🥣', '🍳'];

export default function MealScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { meals, saveMeal, removeMeal } = usePlan();
  const { isPremium } = usePremium();
  const { confirm, toast } = useFeedback();
  const meal = meals.find((m) => m.id === id);
  const [name, setName] = useState(meal?.name ?? '');
  const [emoji, setEmoji] = useState(meal?.emoji ?? EMOJI[0]);
  const [text, setText] = useState(meal?.ingredients.map(formatIngredient).join('\n') ?? '');
  const [cost, setCost] = useState<Pence | null>(meal?.cost ?? null);
  const [error, setError] = useState<string | null>(null);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/meals'));

  if (!meal && id !== 'new') return <Screen edges={[]}><Muted>This meal has been deleted.</Muted><Button title="Back to meals" onPress={() => router.replace('/meals')} /></Screen>;

  const save = () => {
    const err = mealError(name, meals, isPremium, meal?.id);
    if (err) return setError(err);
    saveMeal({ name: name.trim(), emoji, cost, ingredients: parseIngredients(text) }, meal?.id);
    track('core_action_completed', { what: meal ? 'meal_edited' : 'meal_added' });
    back();
    toast('Meal saved.');
  };
  const remove = async () => {
    if (!meal || !(await confirm({ title: `Delete ${meal.name}?`, body: 'It comes off every day you planned it.', confirmLabel: 'Delete', destructive: true }))) return;
    removeMeal(meal.id);
    back();
  };

  return (
    <Screen edges={['bottom']} testID="meal-edit" footer={<Button title="Save meal" onPress={save} testID="meal-save" />}>
      <Field label="Name" value={name} onChangeText={(t) => { setName(t); setError(null); }} error={error} maxLength={40} placeholder="e.g. Fish pie" testID="meal-name" />
      <Section title="Picture">
        <Row wrap gap={6}>
          {EMOJI.map((e) => <Chip key={e} label={e} selected={e === emoji} onPress={() => setEmoji(e)} />)}
        </Row>
      </Section>
      <Field label="Ingredients, one per line" value={text} onChangeText={setText} multiline placeholder={'500g beef mince\n2 onions\n1 tbsp olive oil'} style={{ minHeight: 160, textAlignVertical: 'top' }} testID="meal-ingredients" />
      <Note>Start each line with the amount. PlateWeek adds up the same ingredient across meals.</Note>
      <MoneyField label="Rough cost (optional)" value={cost} onChange={setCost} hint="For the whole meal. Used for your weekly total." testID="meal-cost" />
      {meal ? <Button variant="danger" title="Delete meal" onPress={remove} testID="meal-delete" /> : null}
    </Screen>
  );
}
