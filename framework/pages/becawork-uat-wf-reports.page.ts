import { type Download, type Locator, type Page } from '@playwright/test';
import { BecaWorkHomePage } from './becawork-home.page';
import { UAT_WF2_REPORT_URLS, getHomeAuthCredentials } from '../test-data/becawork-uat-wf-reports.data';

/**
 * Page Object cho nhóm Báo cáo & Test Tool (File 2 - Sheets 2, 3, 4, 5, 6).
 * Chỉ chứa locators và thao tác UI; không chứa assertion.
 */
export class BecaWorkUatWfReportsPage extends BecaWorkHomePage {
  readonly mainContent: Locator;
  readonly sidebarMenu: Locator;
  readonly exportExcelButton: Locator;
  readonly paginationPageTwo: Locator;
  readonly visibleTableRows: Locator;

  constructor(page: Page) {
    super(page);
    this.mainContent = page.locator('.beca-content');
    this.sidebarMenu = page.locator('ul.ant-menu-root');
    this.exportExcelButton = this.mainContent.locator('button[title="Xuất Excel"]').first();
    this.paginationPageTwo = this.mainContent.locator('button.pagination-btn', { hasText: '2' }).first();
    this.visibleTableRows = this.mainContent.locator('tr.ant-table-row:visible');
  }

  async openReportRoute(url: string, readyLocator?: Locator): Promise<void> {
    await this.ensurePortalSession(
      url,
      readyLocator ?? this.mainContent,
      getHomeAuthCredentials(),
    );
    const spinner = this.page.locator('.ant-spin-spinning:visible').first();
    if (await spinner.isVisible().catch(() => false)) {
      await spinner.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => undefined);
    }
  }

  async openReportDashboardHome(): Promise<void> {
    await this.openReportRoute(UAT_WF2_REPORT_URLS.dashboard, this.sidebarMenu);
  }

  async openReportDashboardList(): Promise<void> {
    await this.openReportRoute(UAT_WF2_REPORT_URLS.dashboardList, this.mainContent);
  }

  getSidebarText(label: string): Locator {
    return this.sidebarMenu.getByText(label, { exact: false }).first();
  }

  getTableHeader(columnName: string): Locator {
    return this.mainContent.locator('th', { hasText: columnName }).first();
  }

  async downloadReportExcel(): Promise<Download> {
    await this.exportExcelButton.waitFor({ state: 'visible', timeout: 15000 });
    const [download] = await Promise.all([
      this.page.waitForEvent('download', { timeout: 25000 }),
      this.exportExcelButton.click(),
    ]);
    return download;
  }

  async goToSecondPage(): Promise<void> {
    await this.paginationPageTwo.waitFor({ state: 'visible', timeout: 10000 });
    await this.paginationPageTwo.click();
    const spinner = this.page.locator('.ant-spin-spinning:visible').first();
    if (await spinner.isVisible().catch(() => false)) {
      await spinner.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => undefined);
    }
  }
}

