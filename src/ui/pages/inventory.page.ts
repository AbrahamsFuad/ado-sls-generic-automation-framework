import type { Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Reference page object for the SauceDemo product listing shown after a successful login. */
export class InventoryPage extends BasePage {
  private readonly pageTitle = this.page.locator('.title');
  private readonly inventoryItems = this.page.locator('.inventory_item');
  private readonly cartBadge = this.page.locator('.shopping_cart_badge');

  constructor(page: Page) {
    super(page);
  }

  getPageTitle() {
    return this.pageTitle;
  }

  getItemCount() {
    return this.inventoryItems.count();
  }

  async addFirstItemToCart() {
    await this.step('Add first inventory item to cart', () =>
      this.inventoryItems.first().getByRole('button', { name: 'Add to cart' }).click(),
    );
  }

  getCartBadge() {
    return this.cartBadge;
  }
}
