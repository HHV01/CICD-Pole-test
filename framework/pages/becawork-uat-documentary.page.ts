import { Locator, Page } from '@playwright/test';
import { BecaWorkHomePage } from './becawork-home.page';
import { UAT_DOCUMENTARY_URLS, getHomeAuthCredentials } from '../test-data/becawork-uat-documentary.data';

export class BecaWorkUatDocumentaryPage extends BecaWorkHomePage {
  readonly searchButton: Locator;
  readonly saveButton: Locator;
  readonly sendButton: Locator;
  readonly exitButton: Locator;
  readonly chooseFileButton: Locator;
  readonly docNumberInput: Locator;
  readonly summaryInput: Locator;

  constructor(page: Page) {
    super(page);
    this.searchButton = page.getByRole('button', { name: 'Tìm kiếm' }).first();
    this.saveButton = page.getByRole('button', { name: 'Lưu', exact: true }).first();
    this.sendButton = page.getByRole('button', { name: 'Gửi', exact: true }).first();
    this.exitButton = page.getByRole('button', { name: 'Thoát', exact: true }).first();
    this.chooseFileButton = page.getByRole('button', { name: 'Chọn file' }).first();
    this.docNumberInput = page.locator('#newWorkflowForm_Sovanban').first();
    this.summaryInput = page.locator('#newWorkflowForm_Tieude').first();
  }

  async openDocumentaryHome(): Promise<void> {
    await this.ensurePortalSession(UAT_DOCUMENTARY_URLS.home, this.searchButton, getHomeAuthCredentials());
  }

  async openDocumentaryRoute(url: string, readyLocator?: Locator): Promise<void> {
    await this.ensurePortalSession(
      url,
      readyLocator ?? this.page.locator('table th').first(),
      getHomeAuthCredentials(),
    );
  }

  getSummaryCard(label: string): Locator {
    return this.page.getByText(label, { exact: true }).first();
  }

  getTableHeader(columnName: string): Locator {
    return this.page.locator('th', { hasText: columnName }).first();
  }

  getFirstPendingItemLink(): Locator {
    return this.page.locator('a[href*="/documentary/"], [class*="item"] a, .ant-list-item').first();
  }

  async selectSummaryCard(label: string): Promise<void> {
    const card = this.getSummaryCard(label);
    await card.waitFor({ state: 'visible', timeout: 10000 });
    await card.click();
  }
}

