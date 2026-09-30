import { test, expect } from '../../src/fixtures/ui.fixture';

const credentials = {
  standard: { username: 'standard_user', password: 'secret_sauce' },
  locked: { username: 'locked_out_user', password: 'secret_sauce' },
};

test.describe('SauceDemo login (reference example)', () => {
  test('valid credentials reach the inventory page @smoke', async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(credentials.standard.username, credentials.standard.password);

    await expect(inventoryPage.getPageTitle()).toHaveText('Products');
    await expect(await inventoryPage.getItemCount()).toBeGreaterThan(0);
  });

  test('locked out user sees an error @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(credentials.locked.username, credentials.locked.password);

    await expect(loginPage.getErrorMessage()).toContainText('locked out');
  });

  test('adding an item updates the cart badge @regression', async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(credentials.standard.username, credentials.standard.password);
    await inventoryPage.addFirstItemToCart();

    await expect(inventoryPage.getCartBadge()).toHaveText('1');
  });
});
