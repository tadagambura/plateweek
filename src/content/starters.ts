import { parseIngredients } from '@/domain/ingredients';
import type { Meal } from '@/domain/plan';

const meal = (id: string, emoji: string, name: string, lines: string): Meal => ({ id, emoji, name, cost: null, ingredients: parseIngredients(lines) });

/** A few everyday meals, roughly for four, so the first week takes a minute. People can edit or delete them. */
export const STARTERS: Meal[] = [
  meal('s-bolognese', '🍝', 'Spaghetti bolognese', '400g spaghetti\n500g beef mince\n2 onions\n2 garlic cloves\n2 tins chopped tomatoes\n1 tbsp olive oil'),
  meal('s-chilli', '🌶️', 'Bean chilli and rice', '300g rice\n2 tins kidney beans\n2 tins chopped tomatoes\n1 onion\n2 peppers\n2 tsp chilli powder'),
  meal('s-curry', '🍛', 'Chicken curry', '500g chicken breast\n300g rice\n1 tin coconut milk\n1 onion\n2 garlic cloves\n2 tbsp curry powder'),
  meal('s-jackets', '🥔', 'Jacket potatoes and beans', '4 baking potatoes\n2 tins baked beans\n150g cheddar\n50g butter'),
  meal('s-fajitas', '🌮', 'Veggie fajitas', '8 wraps\n3 peppers\n2 onions\n1 tin black beans\n150g cheddar\n1 lime'),
  meal('s-traybake', '🍗', 'Sausage tray bake', '8 sausages\n1kg potatoes\n2 onions\n3 carrots\n2 tbsp olive oil'),
];
