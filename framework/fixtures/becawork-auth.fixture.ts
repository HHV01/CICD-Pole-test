import { type Page } from '@playwright/test';
import { test as base, expect } from './base.fixture';
import { BecaWorkLoginPage } from '../pages/becawork-login.page';
import { getLoginCredentials } from '../test-data/becawork-login.data';

interface BecaWorkAuthFixtures {
  loginPage: BecaWorkLoginPage;
  authenticatedPage: Page;
}

/**
 * Fixture dung chung cho bo kiem thu BecaWork:
 * - loginPage: khoi tao Page Object man hinh dang nhap OIDC
 * - authenticatedPage: trang da dang nhap san vao Workflow (dung cho cac batch sau)
 */
export const test = base.extend<BecaWorkAuthFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new BecaWorkLoginPage(page));
  },

  authenticatedPage: async ({ page }, use) => {
    const { baseUrl, username, password } = getLoginCredentials();
    const loginPage = new BecaWorkLoginPage(page);
    await loginPage.goto(baseUrl);
    if (await loginPage.usernameInput.isVisible().catch(() => false)) {
      await loginPage.loginAndWaitForHome(username, password);
    }
    await use(page);
  },
});

export { expect };

