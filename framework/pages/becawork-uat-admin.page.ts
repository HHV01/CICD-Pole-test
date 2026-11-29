import { Locator, Page } from '@playwright/test';
import { BecaWorkHomePage } from './becawork-home.page';
import { UAT_ADMIN_URLS, getHomeAuthCredentials } from '../test-data/becawork-uat-admin.data';

export class BecaWorkUatAdminPage extends BecaWorkHomePage {
  readonly addNewButton: Locator;
  readonly filterButton: Locator;
  readonly resetButton: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.addNewButton = page.getByRole('button', { name: 'Thêm mới' }).first();
    this.filterButton = page.getByRole('button', { name: 'Lọc' }).first();
    this.resetButton = page.getByRole('button', { name: 'Đặt lại' }).first();
    this.saveButton = page.getByRole('button', { name: 'Lưu' }).first();
  }

  async openAdminDashboard(): Promise<void> {
    await this.ensurePortalSession(
      UAT_ADMIN_URLS.home,
      this.page.getByText('Bảng biểu', { exact: true }).first(),
      getHomeAuthCredentials(),
    );
  }

  async openAdminRoute(url: string, readyLocator?: Locator): Promise<void> {
    await this.ensurePortalSession(
      url,
      readyLocator ?? this.page.locator('table th').first(),
      getHomeAuthCredentials(),
    );
  }

  getTableHeader(columnName: string): Locator {
    return this.page.locator('th', { hasText: columnName }).first();
  }

  getAddGroupButton(): Locator {
    return this.page.getByRole('button', { name: 'Thêm nhóm mới' }).first();
  }

  getEmployeeSearchInput(): Locator {
    return this.page.getByPlaceholder('Tìm kiếm theo Họ tên').first();
  }

  getSidebarSubmenu(label: string): Locator {
    return this.page.locator('.ant-menu-submenu-title', { hasText: label }).first();
  }

  getSidebarItem(label: string): Locator {
    return this.page.locator('.ant-menu-item', { hasText: label }).first();
  }

  async openReportDesignSubmenu(): Promise<void> {
    const submenu = this.getSidebarSubmenu('Thiết kế báo cáo');
    await submenu.waitFor({ state: 'visible', timeout: 10000 });
    await submenu.click();
  }
}

