// Turns typed ingredient lines into amounts that can be added up across a week of meals.

export type Dimension = 'g' | 'ml' | 'count' | 'some';
export type Ingredient = { name: string; qty: number; dim: Dimension };
export const AISLES = ['Fruit & veg', 'Meat & fish', 'Dairy & eggs', 'Bakery', 'Tins & jars', 'Pasta, rice & grains', 'Herbs, spices & oils', 'Frozen', 'Other'] as const;
export type Aisle = (typeof AISLES)[number];

const UNITS: Record<string, [Dimension, number]> = {
  g: ['g', 1], gram: ['g', 1], grams: ['g', 1], kg: ['g', 1000],
  ml: ['ml', 1], l: ['ml', 1000], litre: ['ml', 1000], litres: ['ml', 1000],
  tsp: ['ml', 5], teaspoon: ['ml', 5], teaspoons: ['ml', 5], tbsp: ['ml', 15], tablespoon: ['ml', 15], tablespoons: ['ml', 15],
};
const FRACTIONS: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
const NUMBER = String.raw`(\d+\s+\d+\/\d+|\d+\/\d+|\d*[½¼¾⅓⅔]|\d+(?:\.\d+)?)`;

function toNumber(raw: string): number {
  const last = raw.slice(-1);
  if (FRACTIONS[last]) return Number(raw.slice(0, -1) || 0) + FRACTIONS[last];
  return raw.split(/\s+/).reduce((sum, part) => {
    const [a, b] = part.split('/').map(Number);
    return sum + (b === undefined ? a : b ? a / b : 0);
  }, 0);
}

/** One ingredient per line: "500g beef mince", "2 onions", "1 tbsp olive oil", "salt". */
export function parseLine(raw: string): Ingredient | null {
  const line = raw.replace(/^\s*[-*•·]\s*/, '').trim().replace(/\s+/g, ' ').slice(0, 80);
  if (!line) return null;
  const m = line.match(new RegExp(`^${NUMBER}\\s*(.*)$`));
  if (!m) return { name: line, qty: 0, dim: 'some' };
  const n = toNumber(m[1]);
  const unit = m[2].match(/^([a-z]+)\b\.?\s+(?:of\s+)?(.+)$/i);
  const known = unit ? UNITS[unit[1].toLowerCase()] : undefined;
  if (unit && known && n > 0) return { name: unit[2], qty: n * known[1], dim: known[0] };
  const name = m[2].replace(/^x\s+/i, '').trim();
  return name && n > 0 ? { name, qty: n, dim: 'count' } : { name: line, qty: 0, dim: 'some' };
}

export function parseIngredients(text: string): Ingredient[] {
  return text.split(/\r?\n/).map(parseLine).filter((x): x is Ingredient => !!x);
}

const round = (n: number, dp: number) => String(Number(n.toFixed(dp)));

export function formatAmount(qty: number, dim: Dimension): string {
  if (dim === 'some') return '';
  if (dim === 'count') return round(qty, 2);
  // Small volumes read better as spoons: nobody measures 30ml of curry powder.
  if (dim === 'ml' && qty <= 90 && qty % 15 === 0) return `${qty / 15} tbsp`;
  if (dim === 'ml' && qty < 15 && qty % 5 === 0) return `${qty / 5} tsp`;
  const [small, big] = dim === 'g' ? ['g', 'kg'] : ['ml', 'l'];
  return qty >= 1000 ? `${round(qty / 1000, 2)}${big}` : `${round(qty, 0)}${small}`;
}

export function formatIngredient(i: Ingredient): string {
  return [formatAmount(i.qty, i.dim), i.name].filter(Boolean).join(' ');
}

function singular(word: string): string {
  if (word.length < 4 || /(ss|us|is|couscous)$/.test(word)) return word;
  if (/(tomato|potato|mango)es$/.test(word)) return word.slice(0, -2);
  if (/ies$/.test(word)) return `${word.slice(0, -3)}y`;
  return word.replace(/s$/, '');
}

/** "Onions" and "onion" are the same thing to buy. */
export function itemKey(name: string): string {
  return name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').map(singular).join(' ');
}

// First match wins, so "coconut milk" and "chopped tomatoes" come before "milk" and "tomato".
const RULES: [Aisle, RegExp][] = [
  ['Frozen', /\bfrozen\b|ice cream|fish finger/],
  ['Tins & jars', /\btins?\b|tinned|\bcans?\b|chopped tomato|coconut milk|passata|pesto|kidney bean|baked bean|chickpea|stock|puree|sauce|jar|honey|jam|peanut butter/],
  ['Herbs, spices & oils', /\boil\b|vinegar|salt|black pepper|cumin|paprika|chilli powder|curry powder|oregano|basil|coriander|parsley|thyme|spice|seasoning|garam/],
  ['Pasta, rice & grains', /pasta|spaghetti|penne|macaroni|noodle|\brice\b|couscous|\boats?\b|flour|lentil|quinoa|cereal/],
  ['Meat & fish', /beef|mince|chicken|pork|bacon|sausage|ham\b|lamb|turkey|fish|salmon|tuna|prawn|cod\b/],
  ['Dairy & eggs', /milk|cheese|cheddar|mozzarella|parmesan|feta|yog|butter\b|cream|\beggs?\b/],
  ['Bakery', /bread|wrap|tortilla|\brolls?\b|\bbuns?\b|pitta|naan|bagel/],
  ['Fruit & veg', /onion|garlic|carrot|potato|tomato|pepper|broccoli|spinach|lettuce|salad|cucumber|courgette|mushroom|celery|leek|cabbage|\bpeas?\b|sweetcorn|lemon|lime|apple|banana|berr|avocado|ginger|chilli|aubergine|squash|\bbeans?\b/],
];

export function aisleFor(name: string): Aisle {
  const n = name.toLowerCase();
  return RULES.find(([, re]) => re.test(n))?.[0] ?? 'Other';
}
