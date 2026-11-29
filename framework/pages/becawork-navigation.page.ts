import { type Locator, type Page } from '@playwright/test';
import { BecaWorkHomePage } from './becawork-home.page';

/**
 * Page Object cho luong dieu huong lien phan he (Rail + Menu Them + Profile + Reload)
 * tren he sinh thai BecaWork Web. Ke thua locator/action chung tu BecaWorkHomePage.
 * Chi chua locator va UI actions, tuyet doi khong chua assertion.
 */
export class BecaWorkNavigationPage extends BecaWorkHomePage {
  readonly chatHeaderTitle: Locator;
  readonly chatSearchInput: Locator;
  readonly profileFullName: Locator;
  readonly changePasswordLink: Locator;

  constructor(page: Page) {
    super(page);

    this.chatHeaderTitle = page.locator('.app-header-2');
    this.chatSearchInput = page.locator('input[placeholder="Tìm kiếm"]');
    this.profileFullName = page.locator('h4.full-name');
    this.changePasswordLink = page.locator('a[href="/profile/changepassword"]');
  }

  /** Mo dropdown tai khoan va dieu huong vao trang Thong tin ca nhan. */
  async openProfilePersonalInfo(labelRegex: RegExp): Promise<void> {
    await this.profileAvatarTrigger.click();
    await this.openDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await this.openDropdown.getByText(labelRegex).first().click();
    await this.page.waitForURL(/\/profile\/info/i, { timeout: 20000 });
    await this.profileFullName.waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Mo phan he Chat tu thanh rail ben trai va cho giao dien Chat san sang. */
  async openChatFromRail(): Promise<void> {
    await this.navigateToLeftRailModule('Chat');
    await this.page.waitForURL(/chat\.vntts\.vn/i, { timeout: 20000 });
    await this.chatSearchInput.waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Quay ve Trang chu hop nhat qua menu Them va cho greeting san sang. */
  async openHomeFromMoreMenu(): Promise<void> {
    await this.navigateToMoreModule('Trang chủ');
    await this.page.waitForURL(/office\.vntts\.vn/i, { timeout: 20000 });
    await this.greetingBanner.waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Tai lai trang hien tai va cho element trong yeu hien thi tro lai. */
  async reloadAndWaitFor(readyLocator: Locator): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
    await readyLocator.waitFor({ state: 'visible', timeout: 20000 });
  }
}

