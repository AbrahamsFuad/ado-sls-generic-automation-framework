import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../ui/pages/login.page';
import { InventoryPage } from '../ui/pages/inventory.page';

type UiFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
};

export const test = base.extend<UiFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
});

export { expect };
