import type { Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Reference page object for the public SauceDemo login page (https://www.saucedemo.com).
 * Copy this shape for real page objects: locators and interactions live here, assertions live in tests.
 */
export class LoginPage extends BasePage {
  private readonly usernameInput = this.page.locator('#user-name');
  private readonly passwordInput = this.page.locator('#password');
  private readonly loginButton = this.page.locator('#login-button');
  private readonly errorMessage = this.page.locator('[data-test="error"]');

  constructor(page: Page) {
    super(page);
  }

  async goto() {
    await this.open('/');
  }

  async login(username: string, password: string) {
    await this.step(`Fill username "${username}"`, () => this.usernameInput.fill(username));
    await this.step('Fill password', () => this.passwordInput.fill(password));
    await this.step('Click login button', () => this.loginButton.click());
  }

  getErrorMessage() {
    return this.errorMessage;
  }
}
