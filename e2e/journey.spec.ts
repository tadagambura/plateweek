import { expect, test, type Page } from '@playwright/test';

async function finishIntro(page: Page) {
  await page.goto('/');
  await expect(page.getByTestId('intro')).toBeVisible();
  await page.getByTestId('intro-start').click();
  await expect(page.getByTestId('plan')).toBeVisible();
}
const addTo = async (page: Page, index: number, meal: string) => {
  await page.locator('[data-testid^="add-20"]').nth(index).click();
  await page.getByTestId(`pick-${meal}`).click();
  await expect(page.getByTestId('add-sheet')).toHaveCount(0);
};

test('plan two meals → the list adds them up → tick an item → it persists', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await finishIntro(page);
  await addTo(page, 0, 'Spaghetti bolognese');
  await addTo(page, 1, 'Bean chilli and rice');
  await expect(page.getByTestId('week-summary')).toContainText('2 of 7 dinners planned');
  await page.getByTestId('go-shop').click();
  await expect(page.getByTestId('item-onion')).toContainText('3 onions');
  await expect(page.getByTestId('item-tin chopped tomato')).toContainText('4 tins chopped tomatoes');
  await page.getByTestId('item-onion').click();
  await page.getByTestId('extra-input').fill('Washing-up liquid');
  await page.getByTestId('extra-add').click();
  await page.reload();
  await expect(page.getByTestId('item-onion')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('item-Washing-up liquid')).toHaveAttribute('aria-checked', 'false');
  // Needing more onions un-ticks them, so nothing gets missed.
  await page.goto('/');
  await addTo(page, 2, 'Chicken curry');
  await page.getByTestId('go-shop').click();
  await expect(page.getByTestId('item-onion')).toContainText('4 onions');
  await expect(page.getByTestId('item-onion')).toHaveAttribute('aria-checked', 'false');
  expect(errors).toEqual([]);
});

test('add a meal with a cost, plan it, take it off and undo, then copy the week forward', async ({ page }) => {
  await finishIntro(page);
  await page.getByRole('tab', { name: /Meals/ }).click();
  await page.getByTestId('meal-add').click();
  await page.getByTestId('meal-save').click();
  await expect(page.getByText('Give the meal a name.')).toBeVisible();
  await page.getByTestId('meal-name').fill('Fish pie');
  await page.getByTestId('meal-ingredients').fill('400g cod\n1kg potatoes');
  await page.getByTestId('meal-cost').fill('8.50');
  await page.getByTestId('meal-save').click();
  await expect(page.getByTestId('meal-Fish pie')).toContainText('2 ingredients · about £8.50');
  await page.goto('/');
  await addTo(page, 0, 'Fish pie');
  await expect(page.getByTestId('week-cost')).toContainText('£8.50');
  await page.locator('[data-testid^="remove-20"]').click();
  await expect(page.getByTestId('week-summary')).toContainText('0 of 7');
  await page.getByText('Undo').click();
  await expect(page.getByTestId('week-summary')).toContainText('1 of 7');
  await page.getByTestId('week-next').click();
  await expect(page.getByTestId('week-name')).toHaveText('Next week');
  await page.getByTestId('copy-week').click();
  await expect(page.getByTestId('week-summary')).toContainText('1 of 7');
});

test('seven dinners is a celebration', async ({ page }) => {
  await finishIntro(page);
  for (let i = 0; i < 7; i++) await addTo(page, i, 'Chicken curry');
  await expect(page.getByTestId('celebrate')).toContainText('Seven dinners sorted');
});

test('free plans one week ahead; Premium goes further and adds a budget (test mode)', async ({ page }) => {
  await finishIntro(page);
  await page.getByTestId('week-next').click();
  await page.getByTestId('week-next').click();
  await expect(page.getByTestId('paywall')).toBeVisible();
  await page.getByTestId('paywall-buy').click();
  await page.getByTestId('paywall-done').click();
  await page.getByTestId('week-next').click();
  await expect(page.getByTestId('week-name')).toHaveText('In 2 weeks');
  await page.getByTestId('budget-open').click();
  await page.getByTestId('budget-input').fill('60');
  await page.getByTestId('budget-save').click();
  await expect(page.getByTestId('week-budget')).toContainText('£60.00 left');
});
