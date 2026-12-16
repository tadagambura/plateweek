# PlateWeek

**Plan the week's meals, and the shop writes itself**

> #10 of 17 · Wave 2: Recurring keepers · Used: Weekly · Medium · Revenue potential: Medium · Home & Household

## What it is

Drag meals onto days, reuse your own meal library, and get the week's shopping list built automatically (and sent straight to PlateWeek). Set a weekly food budget and see the estimated cost.

## Why it's in the portfolio

Mealime shut down on 21 October 2026, leaving millions of meal planners looking for a new home, and shared-list sync is the top complaint about Samsung Food. AnyList shows people pay ($9.99/yr individual, $14.99/yr household). Folding PlateWeek in means one app for plan → list → shop.

## Who it's for

Households trying to cut food waste, save money and end the 'what's for dinner?' question.

**The problem:** Deciding meals every day is draining and leads to waste and takeaways.

## Version one

- Weekly planner: drag meals to days
- Personal meal library with ingredients
- Auto-generated shopping list
- Weekly food budget estimate
- Shared shopping list with running total and aisle order (from PlateWeek)

**Example:** On Sunday a user plans five dinners from their library and gets one shopping list grouped by aisle.

## Later

- Share the plan with a household (sync)
- Leftovers mode
- Send the list to PlateWeek

## How it makes money

| Model | Detail |
|---|---|
| Free | One week ahead and 20 meals, with ads |
| Premium | £34.99/year (shown first) or £3.49/month: unlimited meals, plan further ahead, sharing, budgets |
| KC All Access | £25 once (every Arcade game in every KC app, kept forever) plus £7.99/month or £79.99/year (Premium in every KC app). Needs a free KC account. |

**Portfolio premium promise:** free has ads; the moment you pay you get no ads, cloud backup and storage, and sync across your devices, plus this app's extras.

## Why people come back

Built on **The Progression Loop**, the portfolio's shared retention framework
(streaks with forgiveness, visible progress, milestones, recaps, no guilt-trips).

| Stage | In PlateWeek |
|---|---|
| Cue | Sunday planning reminder |
| Tiny win | Fill the week |
| Progress | Weeks planned; money and waste saved |
| Share | Weekly meal plan images |
| Next step | Copy last week's plan |
| Cadence | Weekly |

## Animation and tone: five signature animations

**Playful.** Celebrations, confetti, cute characters, satisfying sounds and mild comic reactions. Nothing tragic.

- Meal planned: the plate slides onto Tuesday with a clink
- Full week planned: chef's kiss
- List made: the shopping list unrolls itself
- Under budget: the trolley pops a wheelie
- Leftovers: the lunchbox does a happy dance

**Line we don't cross:** No diet culture or calorie shaming.

## AI

**Light.** Paste a recipe and get its ingredient list. Cheap model, one call per recipe, result saved.

## Watch-outs

Combining ingredients and units across recipes takes care. Avoid nutrition or health claims.

## Status

Version one is built and passes its tests in the web build: weekly planner, meal library, automatic
shopping list by aisle, weekly cost and budget, copy last week, and the Kitchen Arcade. Meals are
added to days by tapping, not dragging. Not yet tested on a phone or submitted to a store. The build
spec is in [`docs/SPEC.md`](docs/SPEC.md).

---

Part of a portfolio of 17 small consumer apps that share one codebase, one retention module
and one marketing and upkeep system ([growth-maintenance-engine](https://github.com/tadagambura/growth-maintenance-engine)).
