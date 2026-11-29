import { type Locator, type Page } from '@playwright/test';
import { BecaWorkLoginPage } from './becawork-login.page';

export interface HomeCredentials {
  username: string;
  password: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Page Object cho Trang chu hop nhat BecaWork (office.vntts.vn/home)
 * va thanh tim kiem toan cuc tren Workflow (workflow.vntts.vn/workflow).
 * Chi khai bao locator va UI actions, tuyet doi khong chua assertion.
 */
export class BecaWorkHomePage {
  readonly page: Page;

  // Header & Greeting (office.vntts.vn/home)
  readonly logoLink: Locator;
  readonly greetingBanner: Locator;
  readonly themeButton: Locator;
  readonly notificationButton: Locator;
  readonly notificationBadgeCount: Locator;
  readonly supportButton: Locator;
  readonly languageButton: Locator;
  readonly profileAvatarTrigger: Locator;

  // Popovers & Dropdowns dung chung Ant Design (chi match panel dang mo)
  readonly openDropdown: Locator;
  readonly openPopover: Locator;

  // Thanh dieu huong ben trai & menu Them
  readonly leftRailLinks: Locator;
  readonly moreMenuButton: Locator;
  readonly moreMenuLinks: Locator;
  readonly activeLeftRailItem: Locator;
  readonly sidebarModuleTitle: Locator;

  // Khu vuc Viec cho xu ly
  readonly visiblePendingTabs: Locator;
  readonly activePendingTab: Locator;
  readonly pendingSection: Locator;
  readonly pendingPaginationSummary: Locator;
  readonly pendingEmptyBanner: Locator;

  // Khu vuc Lich / Su kien
  readonly calendarDropdownTrigger: Locator;
  readonly calendarLoadingIndicator: Locator;
  readonly calendarEventsContainer: Locator;

  // Tim kiem toan cuc tren Workflow (workflow.vntts.vn/workflow)
  readonly globalSearchInput: Locator;
  readonly workflowDetailLinks: Locator;
  readonly visibleSearchResultRows: Locator;
  readonly visibleSearchEmptyState: Locator;

  constructor(page: Page) {
    this.page = page;

    this.logoLink = page.locator('a[href="/"] img.app-main-logo');
    this.greetingBanner = page.locator('.app-header-greeting__text');
    this.themeButton = page.locator('#header-theme-button');
    this.notificationButton = page.locator('#header-notification-button');
    this.notificationBadgeCount = page.locator('.noti-badge .ant-badge-count');
    this.supportButton = page.locator('#header-support-button');
    this.languageButton = page.locator('#header-language-button');
    this.profileAvatarTrigger = page.locator('.profile-content');

    this.openDropdown = page.locator('.ant-dropdown:not(.ant-dropdown-hidden)');
    this.openPopover = page.locator('.ant-popover:not(.ant-popover-hidden)');

    this.leftRailLinks = page.locator('a.beca-tooltip');
    this.moreMenuButton = page.locator('.app-menu-item-more.beca-popover');
    this.moreMenuLinks = this.openPopover.locator('a');
    this.activeLeftRailItem = page.locator('.app-menu-item.active');
    this.sidebarModuleTitle = page.locator('h2.sidebar-header-title');

    this.visiblePendingTabs = page.locator('.module-filter-button:visible');
    this.activePendingTab = page.locator('.module-filter-button.module-filter-button--active:visible');
    this.pendingSection = page.locator('.module-tabs-wrap:visible');
    this.pendingPaginationSummary = this.pendingSection.getByText(/Hiển thị \d+ đến \d+ trong số \d+ mục/);
    this.pendingEmptyBanner = this.pendingSection.getByText('Dữ liệu trống', { exact: true });

    this.calendarDropdownTrigger = page.locator('.mini-calendar .ant-dropdown-trigger');
    this.calendarLoadingIndicator = page.locator('.mini-calendar .mc-events .mc-loading');
    this.calendarEventsContainer = page.locator('.mini-calendar .mc-events');

    this.globalSearchInput = page.locator('input[placeholder*="Tìm tất cả"]');
    this.workflowDetailLinks = page.locator('a[href*="/workflow/myworkflow/detail/"]');
    this.visibleSearchResultRows = page.locator('.ant-table-row:visible');
    this.visibleSearchEmptyState = page.locator('.ant-empty:visible');
  }

  /** Lay locator cua 1 module tren thanh rail ben trai theo ten hien thi chinh xac. */
  leftRailLink(moduleName: string): Locator {
    return this.leftRailLinks.filter({ hasText: new RegExp(`^${escapeRegex(moduleName)}$`) }).first();
  }

  /** Lay locator cua 1 module trong popover Them theo ten hien thi chinh xac. */
  moreMenuLink(moduleName: string): Locator {
    return this.moreMenuLinks.filter({ hasText: new RegExp(`^${escapeRegex(moduleName)}$`) }).first();
  }

  /** Lay locator cua tab trong khu vuc Viec cho xu ly (vd: Quy trinh, Cong viec). */
  pendingTab(tabName: string): Locator {
    return this.visiblePendingTabs.filter({ hasText: tabName }).first();
  }

  /** Lay locator cua 1 loai lich trong dropdown chon lich Su kien. */
  calendarMenuItem(calendarName: string): Locator {
    return this.openDropdown.locator('.ant-dropdown-menu-item').filter({ hasText: calendarName }).first();
  }

  /** Dieu huong toi URL dich va tu dong dang nhap OIDC neu phien chua active. */
  async ensurePortalSession(targetUrl: string, readyLocator: Locator, credentials?: HomeCredentials): Promise<void> {
    const loginPage = new BecaWorkLoginPage(this.page);
    await this.page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
    await loginPage.usernameInput.or(readyLocator).first().waitFor({ state: 'visible', timeout: 25000 });

    if (await loginPage.usernameInput.isVisible().catch(() => false)) {
      if (!credentials) {
        throw new Error(`Chuyen huong ve OIDC khi mo ${targetUrl} nhung khong co credentials du phong.`);
      }
      await loginPage.submitCredentials(credentials.username, credentials.password);
      await readyLocator.waitFor({ state: 'visible', timeout: 25000 });
    }
  }

  /** Mo Trang chu hop nhat (office.vntts.vn/home) va cho header greeting san sang. */
  async gotoHome(officeUrl: string, credentials?: HomeCredentials): Promise<void> {
    await this.ensurePortalSession(`${officeUrl}/home`, this.greetingBanner, credentials);
  }

  /** Mo trang Workflow (workflow.vntts.vn/workflow) va cho thanh tim kiem toan cuc san sang. */
  async gotoWorkflow(workflowUrl: string, credentials?: HomeCredentials): Promise<void> {
    await this.ensurePortalSession(`${workflowUrl}/workflow`, this.globalSearchInput, credentials);
  }

  /** Mo menu Them tren thanh dieu huong ben trai. */
  async openMoreMenu(): Promise<void> {
    await this.moreMenuButton.click();
    await this.openPopover.waitFor({ state: 'visible', timeout: 10000 });
  }

  /** Dieu huong toi phan he (uu tien tren thanh rail neu da mo rong, fallback qua menu Them). */
  async navigateToMoreModule(moduleName: string): Promise<void> {
    if (await this.leftRailLink(moduleName).isVisible().catch(() => false)) {
      await this.leftRailLink(moduleName).click();
      return;
    }
    await this.openMoreMenu();
    await this.moreMenuLink(moduleName).click();
  }

  /** Dieu huong toi phan he qua thanh rail ben trai. */
  async navigateToLeftRailModule(moduleName: string): Promise<void> {
    await this.leftRailLink(moduleName).click();
  }

  /** Chon tab trong khu vuc Viec cho xu ly. */
  async selectPendingTab(tabName: string): Promise<void> {
    await this.pendingTab(tabName).click();
  }

  /** Mo popover Chuong thong bao tren header. */
  async openNotificationPopover(): Promise<void> {
    await this.notificationButton.click();
    await this.openDropdown.waitFor({ state: 'visible', timeout: 10000 });
  }

  /** Chuyen bo loc lich Su kien (vd: 'Lich xe VNTT') va cho tai du lieu xong. */
  async selectCalendarType(calendarName: string, loadingText: string): Promise<void> {
    await this.calendarDropdownTrigger
      .filter({ hasNotText: loadingText })
      .waitFor({ state: 'visible', timeout: 20000 });
    await this.calendarDropdownTrigger.click();
    await this.openDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await this.calendarMenuItem(calendarName).click();
    await this.calendarLoadingIndicator.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  }

  /** Trich xuat tu khoa thuc te tu phieu dau tien tren Workflow dashboard de kiem thu tim kiem. */
  async extractFirstWorkflowKeyword(): Promise<string> {
    await this.workflowDetailLinks.first().waitFor({ state: 'visible', timeout: 20000 });
    const texts = await this.workflowDetailLinks.allInnerTexts();

    for (const rawText of texts) {
      const normalized = rawText.replace(/\s+/g, ' ').trim();
      if (!normalized) {
        continue;
      }

      const quotedMatch = normalized.match(/"([^"]+)"/);
      if (quotedMatch && quotedMatch[1].trim().length >= 2) {
        return quotedMatch[1].trim();
      }

      const typeMatch = normalized.match(/Loại:\s*(.+?)\s*(?:Xử lý lúc:|$)/);
      if (typeMatch && typeMatch[1].trim().length >= 2) {
        return typeMatch[1].trim();
      }
    }

    throw new Error('Khong trich xuat duoc tu khoa phieu thuc te tren trang Workflow dashboard.');
  }

  /** Nhap tu khoa vao thanh tim kiem toan cuc va nhan Enter de mo trang ket qua. */
  async searchWorkflowGlobal(keyword: string): Promise<void> {
    await this.globalSearchInput.fill(keyword);
    await this.globalSearchInput.press('Enter');
    await this.page.waitForURL(/\/workflow\/search/i, { timeout: 20000 });
    await this.visibleSearchResultRows
      .first()
      .or(this.visibleSearchEmptyState)
      .first()
      .waitFor({ state: 'visible', timeout: 20000 });
  }
}

