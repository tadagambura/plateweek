import { aisleFor, formatIngredient, itemKey, parseIngredients, parseLine } from '../ingredients';
import { copyForward, dinnersPlanned, mealError, shoppingList, weekCost, weekName, type Entry, type Meal } from '../plan';
import { STARTERS } from '@/content/starters';

const WEEK = '2026-12-14'; // a Monday
const meal = (id: string, lines: string, cost: number | null = null): Meal => ({ id, name: id, emoji: '🍽️', cost, ingredients: parseIngredients(lines) });
const on = (day: string, mealId: string, slot: Entry['slot'] = 'dinner'): Entry => ({ id: `${day}${slot}`, day, slot, mealId });

describe('reading ingredients', () => {
  test.each([
    ['500g beef mince', 'beef mince', 500, 'g'],
    ['1.5 kg potatoes', 'potatoes', 1500, 'g'],
    ['2 tbsp of olive oil', 'olive oil', 30, 'ml'],
    ['2 onions', 'onions', 2, 'count'],
    ['½ cucumber', 'cucumber', 0.5, 'count'],
    ['1½ lemons', 'lemons', 1.5, 'count'],
    ['1 1/2 litres stock', 'stock', 1500, 'ml'],
    ['- 2 garlic cloves', 'garlic cloves', 2, 'count'],
    ['2 large eggs', 'large eggs', 2, 'count'],
  ])('%s', (line, name, qty, dim) => {
    expect(parseLine(line)).toEqual({ name, qty, dim });
  });
  test('odd lines are kept as written, blank lines are dropped', () => {
    expect(parseLine('salt')).toEqual({ name: 'salt', qty: 0, dim: 'some' });
    expect(parseLine('500')).toEqual({ name: '500', qty: 0, dim: 'some' });
    expect(parseLine('1/0 eggs')?.dim).toBe('some');
    expect(parseIngredients('\n  \nsalt\n')).toHaveLength(1);
  });
  test('what we show can be read back without changing it', () => {
    for (const i of STARTERS.flatMap((m) => m.ingredients)) expect(parseLine(formatIngredient(i))).toEqual(i);
  });
  test('spoons stay spoons, bigger volumes stay metric', () => {
    expect(formatIngredient(parseLine('2 tbsp curry powder')!)).toBe('2 tbsp curry powder');
    expect(formatIngredient(parseLine('1 tsp salt')!)).toBe('1 tsp salt');
    expect(formatIngredient(parseLine('400ml stock')!)).toBe('400ml stock');
    expect(formatIngredient(parseLine('1.5l milk')!)).toBe('1.5l milk');
  });
  test('plurals match, and words that only look plural are left alone', () => {
    expect(itemKey('Onions')).toBe(itemKey('onion'));
    expect(itemKey('Tomatoes')).toBe('tomato');
    expect(itemKey('hummus')).toBe('hummus');
    expect(itemKey('couscous')).toBe('couscous');
  });
  test('aisles', () => {
    expect(aisleFor('coconut milk')).toBe('Tins & jars');
    expect(aisleFor('milk')).toBe('Dairy & eggs');
    expect(aisleFor('tins chopped tomatoes')).toBe('Tins & jars');
    expect(aisleFor('peppers')).toBe('Fruit & veg');
    expect(aisleFor('chilli powder')).toBe('Herbs, spices & oils');
    expect(aisleFor('foil')).toBe('Other');
    expect(STARTERS.flatMap((m) => m.ingredients).filter((i) => aisleFor(i.name) === 'Other')).toEqual([]);
  });
});

describe('the week', () => {
  const meals = [meal('a', '2 onions\n500g mince', 400), meal('b', '1 onion\n600g mince\n100g onions'), meal('c', 'salt')];
  const entries = [on('2026-12-14', 'a'), on('2026-12-20', 'b'), on('2026-12-21', 'c'), on('2026-12-13', 'c')];
  test('adds up ingredients from this week only', () => {
    const list = shoppingList(entries, meals, WEEK);
    expect(list.map((i) => [i.key, i.amount])).toEqual([['onion', '3 + 100g'], ['mince', '1.1kg']]);
    expect(list[0].meals).toEqual(['a', 'b']);
  });
  test('the same meal twice doubles it', () => {
    expect(shoppingList([on(WEEK, 'a'), on(WEEK, 'a', 'lunch')], meals, WEEK)[0].amount).toBe('4');
  });
  test('cost counts known meals and says how many are missing', () => {
    expect(weekCost(entries, meals, WEEK)).toEqual({ total: 400, missing: 1 });
  });
  test('copying last week fills gaps only', () => {
    const e = [on('2026-12-07', 'a'), on('2026-12-08', 'b'), on('2026-12-15', 'c')];
    expect(copyForward(e, WEEK)).toEqual([{ day: '2026-12-14', slot: 'dinner', mealId: 'a' }]);
  });
  test('dinners planned and week names', () => {
    expect(dinnersPlanned([...entries, on(WEEK, 'c', 'lunch')], WEEK)).toBe(2);
    expect(weekName(WEEK, '2026-12-16')).toBe('This week');
    expect(weekName('2026-12-28', '2026-12-16')).toBe('In 2 weeks');
    expect(weekName('2026-12-07', '2026-12-20')).toBe('Last week');
  });
  test('meal limits: 20 free, and editing is always allowed', () => {
    const many = Array.from({ length: 20 }, (_, i) => meal(`m${i}`, ''));
    expect(mealError('New', many, false)).toContain('20');
    expect(mealError('New', many, true)).toBeNull();
    expect(mealError('Renamed', many, false, 'm1')).toBeNull();
    expect(mealError('M2', many, true)).toContain('already');
  });
});
