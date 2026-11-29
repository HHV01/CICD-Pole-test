import { type Locator, type Page } from '@playwright/test';
import { BecaWorkHomePage } from './becawork-home.page';
import { UAT_WF2_FORM_URLS, getHomeAuthCredentials } from '../test-data/becawork-uat-wf-forms.data';

/**
 * Page Object cho 11 biểu mẫu Quy trình chi tiết trong File 2 (Sheets 9..19).
 * Chỉ khai báo locator và thao tác UI; tuyệt đối không đặt assertion.
 */
export class BecaWorkUatWfFormsPage extends BecaWorkHomePage {
  readonly mainContent: Locator;
  readonly workflowActionBar: Locator;
  readonly saveButton: Locator;
  readonly moreActionsButton: Locator;
  readonly timesheetVeViecInput: Locator;
  readonly proposalVeViecInput: Locator;

  constructor(page: Page) {
    super(page);
    this.mainContent = page.locator('.beca-content');
    this.workflowActionBar = page.locator('.workflow-actions');
    this.saveButton = this.workflowActionBar.getByRole('button', { name: 'Lưu', exact: true });
    this.moreActionsButton = this.workflowActionBar.getByRole('button', { name: 'Thao tác', exact: true });
    this.timesheetVeViecInput = page.locator('#dynamicWorkflowForm_VV');
    this.proposalVeViecInput = page.locator('#dynamicWorkflowForm_VeViec');
  }

  async openFormUrl(url: string): Promise<void> {
    await this.ensurePortalSession(url, this.workflowActionBar, getHomeAuthCredentials());
    const spinner = this.page.locator('.ant-spin-spinning:visible').first();
    if (await spinner.isVisible().catch(() => false)) {
      await spinner.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => undefined);
    }
  }

  getActionButton(name: string): Locator {
    return this.workflowActionBar.getByRole('button', { name, exact: true }).first();
  }

  getFieldById(fieldId: string): Locator {
    return this.page.locator(`#${fieldId}`).first();
  }

  async saveDraftWithInput(input: Locator, token: string): Promise<string> {
    await input.waitFor({ state: 'visible', timeout: 15000 });
    await input.fill(token);
    await Promise.all([
      this.page.waitForURL(/\/workflow\/myworkflow\/createworkflow\/draftworkflow\/\d+/, {
        waitUntil: 'commit',
        timeout: 25000,
      }),
      this.saveButton.click(),
    ]);
    const match = this.page.url().match(/draftworkflow\/(\d+)/);
    return match?.[1] || '';
  }

  async deleteDraftByDraftId(draftId: string): Promise<void> {
    if (!draftId) return;
    await this.openFormUrl(`${UAT_WF2_FORM_URLS.createWorkflow}/draftworkflow/${draftId}`);
    if (!(await this.moreActionsButton.isVisible().catch(() => false))) return;
    await this.moreActionsButton.click();
    const dropdown = this.page.locator('.ant-dropdown:visible').first();
    await dropdown.waitFor({ state: 'visible', timeout: 10000 });
    await dropdown.getByText(/Xoá phiếu|Xóa phiếu/i).first().click();

    const modal = this.page.locator('.ant-modal-content:visible').first();
    await modal.waitFor({ state: 'visible', timeout: 10000 });
    await modal.getByRole('button', { name: /Xoá|Xóa|Đồng ý|Ok/i }).last().click();
    await modal.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => undefined);
    await this.page.waitForURL(/\/workflow/, { timeout: 15000 }).catch(() => undefined);
  }
}

