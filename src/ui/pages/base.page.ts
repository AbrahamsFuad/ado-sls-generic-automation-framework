import { test, type Page } from '@playwright/test';

export abstract class BasePage {
  protected constructor(protected readonly page: Page) {}

  protected async open(path = '/') {
    await this.step(`Navigate to ${path}`, () => this.page.goto(path));
  }

  /** Wraps a page action in a named step so it shows up in the Playwright and Allure reports. */
  protected step<T>(name: string, action: () => Promise<T>): Promise<T> {
    return test.step(name, action);
  }
}
