import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { useCelebrate } from '@/kit/celebrate';
import { addDays, startOfWeek, todayKey } from '@/kit/dates';
import { useFeedback } from '@/kit/feedback';
import { shareText } from '@/kit/share';
import { spoken } from '@/kit/spoken';
import { useTheme } from '@/kit/theme';
import { Button, EmptyState, Field, H1, IconButton, Muted, Row, Screen, Section, Segmented, Stack } from '@/kit/ui';
import { AISLES } from '@/domain/ingredients';
import { shoppingList } from '@/domain/plan';
import { usePlan } from '@/state/plan';

type Line = { key: string; title: string; amount: string; detail?: string; done: boolean; extraId?: string };

export default function Shop() {
  const p = usePlan();
  const { c, radius } = useTheme();
  const { toast } = useFeedback();
  const celebrate = useCelebrate();
  const [when, setWhen] = useState<'this' | 'next'>('this');
  const [text, setText] = useState('');
  const week = addDays(startOfWeek(todayKey()), when === 'next' ? 7 : 0);
  const ticked = p.ticked[week] ?? {};
  const items = shoppingList(p.entries, p.meals, week);
  const groups: { title: string; lines: Line[] }[] = AISLES.map((aisle) => ({
    title: aisle as string,
    lines: items.filter((i) => i.aisle === aisle).map((i) => ({ key: i.key, title: i.name, amount: i.amount, detail: i.meals.join(', '), done: ticked[i.key] === i.amount })),
  }));
  groups.push({ title: 'Your extras', lines: p.extras.filter((x) => x.week === week).map((x) => ({ key: x.id, title: x.name, amount: '', done: ticked[x.id] === '', extraId: x.id })) });
  const lines = groups.flatMap((g) => g.lines);
  const left = lines.filter((l) => !l.done).length;

  const toggle = (l: Line) => {
    p.tick(week, l.key, l.done ? null : l.amount);
    if (!l.done && left === 1) celebrate({ scene: 'shop-done', emoji: '🛒', title: 'Shop done', body: 'Kaos pops a wheelie with the trolley.' });
  };
  const addExtra = () => {
    if (!text.trim()) return;
    p.addExtra(week, text.trim());
    setText('');
  };
  const share = async () => {
    const body = groups.map((g) => ({ ...g, lines: g.lines.filter((l) => !l.done) })).filter((g) => g.lines.length).map((g) => `${g.title}\n${g.lines.map((l) => `- ${[l.amount, l.title].filter(Boolean).join(' ')}`).join('\n')}`).join('\n\n');
    if (await shareText(`Shopping list\n\n${body}`, 'shopping_list')) toast('Shopping list ready to send.');
  };

  return (
    <Screen testID="shop">
      <H1>Shopping list</H1>
      <Segmented label="Week" options={[{ value: 'this', label: 'This week' }, { value: 'next', label: 'Next week' }]} value={when} onChange={setWhen} testID="shop-week" />
      {lines.length ? <Muted testID="shop-left">{left ? `${left} of ${lines.length} left to get` : 'All done. Nothing left to get.'}</Muted> : <EmptyState icon="cart-outline" title="Nothing to buy yet" body="Plan a meal and its ingredients appear here." action={<Button title="Plan some meals" onPress={() => router.push('/')} />} />}
      {groups.filter((g) => g.lines.length).map((g) => (
        <Section key={g.title} title={g.title}>
          <Stack gap={6}>
            {g.lines.map((l) => (
              <Row key={l.key} gap={4}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: l.done }}
                  aria-checked={l.done}
                  accessibilityLabel={spoken([l.amount, l.title].filter(Boolean).join(' '), l.detail)}
                  onPress={() => toggle(l)}
                  testID={`item-${l.extraId ? l.title : l.key}`}
                  style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, padding: 12, borderRadius: radius, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface }}
                >
                  <Ionicons name={l.done ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={l.done ? c.success : c.textMuted} />
                  <Stack gap={0} style={{ flex: 1 }}>
                    <Text style={{ color: l.done ? c.textMuted : c.text, fontSize: 16, fontWeight: '600', textDecorationLine: l.done ? 'line-through' : 'none' }}>{[l.amount, l.title].filter(Boolean).join(' ')}</Text>
                    {l.detail ? <Muted>{l.detail}</Muted> : null}
                  </Stack>
                </Pressable>
                {l.extraId ? <IconButton icon="close" label={`Remove ${l.title}`} onPress={() => p.removeExtra(l.extraId!)} /> : null}
              </Row>
            ))}
          </Stack>
        </Section>
      ))}
      <Field label="Add something else" value={text} onChangeText={setText} onSubmitEditing={addExtra} returnKeyType="done" placeholder="e.g. Washing-up liquid" maxLength={60} testID="extra-input" />
      <Button variant="secondary" title="Add to list" icon="add" disabled={!text.trim()} onPress={addExtra} testID="extra-add" />
      {left ? <Button title="Share what's left" icon="share-outline" onPress={share} testID="shop-share" /> : null}
    </Screen>
  );
}
