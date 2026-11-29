import { type Locator, type Page } from '@playwright/test';

/**
 * Page Object cho luong xac thuc OIDC BecaWork (identity.vntts.vn)
 * va trang thai da dang nhap tren Workflow (workflow.vntts.vn/workflow).
 * Chi chua locator va UI actions, khong chua assertion.
 */
export class BecaWorkLoginPage {
  readonly page: Page;

  // Man hinh Login 1 buoc (identity.vntts.vn/Account/Login)
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly passwordToggle: Locator;
  readonly passwordEyeImage: Locator;
  readonly rememberCheckbox: Locator;
  readonly forgotPasswordLink: Locator;
  readonly submitButton: Locator;
  readonly languageDropdownButton: Locator;
  readonly vietnameseOption: Locator;
  readonly englishOption: Locator;
  readonly errorAlert: Locator;

  // Man hinh Quen mat khau (identity.vntts.vn/Account/ForgotPassword)
  readonly forgotEmailInput: Locator;
  readonly resetPasswordButton: Locator;

  // Trang chu sau dang nhap (workflow.vntts.vn/workflow)
  readonly createWorkflowSidebarLink: Locator;
  readonly profileAvatarTrigger: Locator;

  constructor(page: Page) {
    this.page = page;

    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.passwordToggle = page.locator('#eye');
    this.passwordEyeImage = page.locator('#eye-img');
    this.rememberCheckbox = page.locator('#RememberLogin');
    this.forgotPasswordLink = page.locator('#forgot-password-label');
    this.submitButton = page.locator('#btn-login');
    this.languageDropdownButton = page.locator('#dropdownMenuButton');
    this.vietnameseOption = page.locator('#vi-dropdown-selection');
    this.englishOption = page.locator('#en-dropdown-selection');
    this.errorAlert = page.locator('.alert.alert-danger').first();

    this.forgotEmailInput = page.locator('#email');
    this.resetPasswordButton = page.locator('#reset-password-button');

    this.createWorkflowSidebarLink = page.locator('a[href="/workflow/myworkflow/createworkflow"]');
    this.profileAvatarTrigger = page.locator('.profile-content');
  }

  /** Mo URL goc va cho redirect sang cong xac thuc BecaWork hoac vao thang Workflow. */
  async goto(baseUrl: string): Promise<void> {
    await this.page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await this.usernameInput.or(this.profileAvatarTrigger).first().waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Dien Ten dang nhap va Mat khau, sau do nhan nut dang nhap. */
  async submitCredentials(username: string, password: string, options?: { remember?: boolean }): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    if (options?.remember) {
      await this.rememberCheckbox.check();
    }
    await this.submitButton.click();
  }

  /** Dang nhap va cho dieu huong vao trang chu Workflow. */
  async loginAndWaitForHome(username: string, password: string, options?: { remember?: boolean }): Promise<void> {
    await this.submitCredentials(username, password, options);
    await this.page.waitForURL(
      (url) => !url.toString().includes('identity.') && /\/workflow/i.test(url.pathname),
      { timeout: 25000 }
    );
    await this.profileAvatarTrigger.waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Bat/tat icon con mat an hien mat khau. */
  async togglePasswordVisibility(): Promise<void> {
    await this.passwordToggle.click();
  }

  /** Chuyen doi ngon ngu tren trang dang nhap Identity. */
  async switchLanguage(language: 'vi' | 'en'): Promise<void> {
    await this.languageDropdownButton.click();
    const targetOption = language === 'en' ? this.englishOption : this.vietnameseOption;
    await targetOption.click();
    await this.submitButton.waitFor({ state: 'visible', timeout: 10000 });
  }

  /** Dieu huong toi trang Quen mat khau tu man hinh dang nhap. */
  async openForgotPassword(): Promise<void> {
    await this.forgotPasswordLink.click();
    await this.forgotEmailInput.waitFor({ state: 'visible', timeout: 15000 });
  }

  /** Gui form Quen mat khau voi gia tri email da nhap. */
  async submitForgotPassword(email: string): Promise<void> {
    await this.forgotEmailInput.fill(email);
    await this.resetPasswordButton.click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}
