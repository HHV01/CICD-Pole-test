import { type Download, type Locator, type Page } from '@playwright/test';
import { BecaWorkHomePage, type HomeCredentials } from './becawork-home.page';
import { WORKFLOW_MESSAGES, WORKFLOW_TEMPLATE_NAMES } from '../test-data/becawork-uat-workflow.data';

export interface SandboxDraftPayload {
  field1Value: string;
  canCuValue: string;
  attachment?: {
    name: string;
    mimeType: string;
    buffer: Buffer;
  };
}

export interface CreatedDraftHandle {
  draftId: string;
  draftCode: string;
  url: string;
}

/**
 * Page Object cho phân hệ Quy trình trên BecaWork (`vite-workflow.becawork.vn/workflow`).
 * Bao gồm Dashboard, Tạo mới yêu cầu, Quản lý phiếu Đang lưu/Chờ duyệt/Đã duyệt,
 * Bộ lọc nâng cao, Xuất Excel và trang In / Chi tiết phiếu.
 * Tuyệt đối không đặt assertion bên trong Page Object.
 */
export class BecaWorkUatWorkflowPage extends BecaWorkHomePage {
  // Dashboard widgets & cards
  readonly mainContent: Locator;
  readonly summaryCards: Locator;
  readonly inProgressCard: Locator;
  readonly inProgressSearchButton: Locator;
  readonly inProgressSearchInput: Locator;
  readonly inProgressExcelButton: Locator;
  readonly inProgressItems: Locator;

  // Sidebar
  readonly sidebarMenu: Locator;

  // Create workflow catalog (`Tạo mới yêu cầu`)
  readonly createSearchInput: Locator;
  readonly createCategorySelect: Locator;

  // Form / Detail (`Duy test PDF`, `ĐƠN XIN NGHỈ PHÉP`, detail view)
  readonly workflowActionBar: Locator;
  readonly saveButton: Locator;
  readonly printButton: Locator;
  readonly sandboxField1Input: Locator;
  readonly sandboxCanCuInput: Locator;
  readonly sandboxFileInput: Locator;
  readonly visibleToastNotice: Locator;
  readonly attachmentCountText: Locator;

  // List view toolbar, filters, table & pagination
  readonly listKeywordInput: Locator;
  readonly advancedSearchButton: Locator;
  readonly advancedFilterPanel: Locator;
  readonly listExcelButton: Locator;
  readonly filterDateRange: Locator;
  readonly filterDateClearButton: Locator;
  readonly filterWorkflowSelect: Locator;
  readonly filterCreatorSelect: Locator;
  readonly filterStatusSelect: Locator;
  readonly filterResetButton: Locator;
  readonly filterApplyButton: Locator;
  readonly tableHeaders: Locator;
  readonly visibleTableRows: Locator;
  readonly paginationItems: Locator;
  readonly paginationSummaryInfo: Locator;
  readonly deleteConfirmModal: Locator;

  constructor(page: Page) {
    super(page);

    this.mainContent = page.locator('.beca-content');
    this.summaryCards = page.locator('.beca-status-card');
    this.inProgressCard = page.locator('.beca-card.inprogress-work-card');
    this.inProgressSearchButton = this.inProgressCard.getByRole('button', { name: 'Tìm kiếm' });
    this.inProgressSearchInput = this.inProgressCard.locator('input[placeholder="Tìm kiếm"]');
    this.inProgressExcelButton = this.inProgressCard.getByRole('button', { name: 'Xuất Excel' });
    this.inProgressItems = this.inProgressCard.locator('.workflow-list-item a');

    this.sidebarMenu = page.locator('ul.ant-menu-root');

    this.createSearchInput = this.mainContent.locator('input[placeholder="Tìm kiếm"]').first();
    this.createCategorySelect = this.mainContent.locator('.ant-select.select-group').first();

    this.workflowActionBar = page.locator('.workflow-actions');
    this.saveButton = this.workflowActionBar.getByRole('button', { name: 'Lưu', exact: true });
    this.printButton = this.workflowActionBar.getByRole('button', { name: 'In', exact: true });
    this.sandboxField1Input = page.locator('#dynamicWorkflowForm_gfhfghfdgh');
    this.sandboxCanCuInput = page.locator('#dynamicWorkflowForm_CanCu');
    this.sandboxFileInput = page.locator('#attachForm_696-0');
    this.visibleToastNotice = page.locator('.ant-message-notice:visible');
    this.attachmentCountText = this.mainContent.getByText(/Đính kèm \(\d+\)/);

    this.listKeywordInput = page.locator('#filter-form_content');
    this.advancedSearchButton = page.locator('button[title="Tìm kiếm nâng cao"]');
    this.advancedFilterPanel = this.openDropdown.filter({
      has: page.getByRole('button', { name: 'Áp dụng' }),
    }).first();
    this.listExcelButton = page.locator('button[title="Xuất Excel"]');
    this.filterDateRange = this.advancedFilterPanel.locator('.ant-picker-range');
    this.filterDateClearButton = this.filterDateRange.locator('.ant-picker-clear');
    this.filterWorkflowSelect = this.advancedFilterPanel.locator('#filter-form_workflowTitle');
    this.filterCreatorSelect = this.advancedFilterPanel.locator('#filter-form_fullNameOrEmail');
    this.filterStatusSelect = this.advancedFilterPanel.locator('#filter-form_userWorkflowStatus');
    this.filterResetButton = this.advancedFilterPanel.getByRole('button', { name: 'Đặt lại' });
    this.filterApplyButton = this.advancedFilterPanel.getByRole('button', { name: 'Áp dụng' });

    this.tableHeaders = page.locator('table thead th');
    this.visibleTableRows = page.locator('tr.ant-table-row:visible');
    this.paginationItems = page.locator('.ant-pagination-item:visible');
    this.paginationSummaryInfo = page.locator('.custom-table__pagination__info:visible').first();
    this.deleteConfirmModal = page.locator('.ant-modal-content:visible');
  }

  /** Điều hướng tới trang chủ Quy trình và đảm bảo phiên SSO hợp lệ. */
  async openWorkflowHome(workflowBaseUrl: string, credentials?: HomeCredentials): Promise<void> {
    await this.ensurePortalSession(`${workflowBaseUrl}/workflow`, this.summaryCards.first(), credentials);
    await this.summaryCards.first().waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Chờ bảng danh sách tải xong (spinner biến mất và có dòng hoặc trạng thái Trống). */
  async waitForTableSettled(): Promise<void> {
    const spinner = this.page.locator('.ant-spin-spinning:visible').first();
    if (await spinner.isVisible().catch(() => false)) {
      await spinner.waitFor({ state: 'hidden', timeout: 20000 }).catch(() => undefined);
    }
    const emptyTableIndicator = this.mainContent.locator('.ant-empty:visible, .ant-table-placeholder:visible');
    await this.visibleTableRows
      .or(emptyTableIndicator)
      .or(this.visibleSearchEmptyState)
      .first()
      .waitFor({
        state: 'visible',
        timeout: 20000,
      });
  }

  /** Lấy card thống kê theo tiêu đề (Trễ hạn, Hạn hôm nay, Cần xử lý, Theo dõi). */
  summaryCard(cardTitle: string): Locator {
    return this.summaryCards.filter({ hasText: cardTitle }).first();
  }

  /** Đọc con số badge hiển thị trên card thống kê ở Dashboard. */
  async getSummaryCardCount(cardTitle: string): Promise<number> {
    const raw = await this.summaryCard(cardTitle).innerText();
    const digits = raw.replace(/[^\d]/g, '');
    return Number.parseInt(digits || '0', 10);
  }

  /** Nhấp vào card thống kê và chờ bảng danh sách tải xong. */
  async openSummaryCard(cardTitle: string): Promise<void> {
    const targetUrlWait = this.page.waitForURL(/\/workflow\/(myworkflow|approve)\//, {
      waitUntil: 'commit',
      timeout: 20000,
    });
    await this.summaryCard(cardTitle).click();
    await targetUrlWait;
    await this.waitForTableSettled();
  }

  /** Lấy khối card cuộn trên Dashboard theo tiêu đề ("Yêu cầu của tôi" hoặc "Đã xử lý"). */
  dashboardScrollableCard(sectionTitle: string): Locator {
    return this.page.locator('.beca-card.card-scrollable').filter({
      has: this.page.locator('.beca-card-header-title__text', { hasText: sectionTitle }),
    }).first();
  }

  /** Lấy các link phiếu hiển thị trong khối card "Yêu cầu của tôi" hoặc "Đã xử lý" (tối đa 5). */
  dashboardRecentRequestLinks(sectionTitle: string): Locator {
    return this.dashboardScrollableCard(sectionTitle).locator('.beca-card-body a[href*="/workflow/"]');
  }

  /** Nhấp nút "Tất cả" của khối "Yêu cầu của tôi" hoặc "Đã xử lý" trên Dashboard (hỗ trợ cả tab mới target="_blank" lẫn điều hướng cùng tab). */
  async clickDashboardSectionAll(sectionTitle: string): Promise<Page> {
    const section = this.dashboardScrollableCard(sectionTitle);
    const allLink = section.locator('a', { hasText: 'Tất cả' }).first();
    const target = await allLink.getAttribute('target');

    if (target === '_blank') {
      const [popup] = await Promise.all([
        this.page.context().waitForEvent('page', { timeout: 20000 }),
        allLink.click(),
      ]);
      await popup.waitForLoadState('domcontentloaded');
      await popup.waitForURL(/\/workflow\/(myworkflow|approve)\//, { waitUntil: 'commit', timeout: 20000 });
      const popupWorkflow = new BecaWorkUatWorkflowPage(popup);
      await popupWorkflow.waitForTableSettled();
      return popup;
    }

    await Promise.all([
      this.page.waitForURL(/\/workflow\/(myworkflow|approve)\//, { waitUntil: 'commit', timeout: 20000 }),
      allLink.click(),
    ]);
    await this.waitForTableSettled();
    return this.page;
  }

  /** Chọn tab phòng ban trong khối "Cần xử lý" ở Dashboard. */
  async selectDashboardDepartmentTab(deptName: string): Promise<void> {
    await this.inProgressCard.locator('button.tab-department', { hasText: deptName }).first().click();
  }

  /** Mở ô tìm kiếm nội bộ trong khối "Cần xử lý" ở Dashboard và nhập từ khóa. */
  async searchDashboardInProgress(keyword: string): Promise<void> {
    if (!(await this.inProgressSearchInput.isVisible().catch(() => false))) {
      await this.inProgressSearchButton.click();
      await this.inProgressSearchInput.waitFor({ state: 'visible', timeout: 10000 });
    }
    await this.inProgressSearchInput.fill(keyword);
  }

  /** Bấm "Xuất Excel" trong khối "Cần xử lý" trên Dashboard và trả về Download. */
  async downloadDashboardExcel(): Promise<Download> {
    const [download] = await Promise.all([
      this.page.waitForEvent('download', { timeout: 25000 }),
      this.inProgressExcelButton.click(),
    ]);
    return download;
  }

  /** Mở mục menu gốc trên sidebar trái (vd: "Tạo mới yêu cầu", "Trang chủ"). */
  async openSidebarTopItem(itemLabel: string): Promise<void> {
    await this.sidebarMenu.locator('.ant-menu-item', { hasText: itemLabel }).first().click();
    await this.mainContent.waitFor({ state: 'visible', timeout: 15000 });
  }

  /** Mở submenu bên trái (nếu đang đóng) và chọn tab con tương ứng. */
  async openSidebarSubItem(
    submenuLabel: string,
    itemLabel: string,
    expectedPathSegment?: string
  ): Promise<void> {
    const submenu = this.sidebarMenu.locator('.ant-menu-submenu').filter({
      has: this.page.locator('.ant-menu-submenu-title', { hasText: submenuLabel }),
    }).first();
    await submenu.waitFor({ state: 'visible', timeout: 15000 });

    const isOpen = await submenu.evaluate((el) => el.classList.contains('ant-menu-submenu-open'));
    if (!isOpen) {
      await submenu.locator('.ant-menu-submenu-title').first().click();
    }

    const childItem = submenu.locator('.ant-menu-item').filter({
      hasText: new RegExp(`^${escapeRegExp(itemLabel)}$`),
    }).first();
    await childItem.waitFor({ state: 'visible', timeout: 10000 });

    const urlWait = expectedPathSegment
      ? this.page.waitForURL((url) => url.pathname.includes(expectedPathSegment), {
          waitUntil: 'commit',
          timeout: 20000,
        })
      : Promise.resolve();
    const apiWait = this.page.waitForResponse(
      (res) => res.url().includes('/api/userWorkflows') && res.status() === 200,
      { timeout: 20000 }
    ).catch(() => null);

    await Promise.all([urlWait, apiWait, childItem.click()]);
    await this.waitForTableSettled();
  }

  /** Trên màn hình "Tạo mới yêu cầu": chọn tab đơn vị (vd: "Tất cả"). */
  async selectCreateCompanyTab(tabName: string): Promise<void> {
    await this.mainContent.locator('.ant-tabs-tab').filter({ hasText: tabName }).first().click();
  }

  /** Trên màn hình "Tạo mới yêu cầu": chọn category trong dropdown. */
  async selectCreateCategory(categoryLabel: string): Promise<void> {
    await this.createCategorySelect.click();
    const dropdown = this.page.locator('.ant-select-dropdown:visible');
    await dropdown.waitFor({ state: 'visible', timeout: 10000 });
    await dropdown.locator('.ant-select-item-option', { hasText: categoryLabel }).first().click();
  }

  /** Lấy danh sách tên tùy chọn Category trong dropdown "Tạo mới yêu cầu". */
  async getCreateCategoryOptions(): Promise<string[]> {
    await this.createCategorySelect.click();
    const dropdown = this.page.locator('.ant-select-dropdown:visible');
    await dropdown.waitFor({ state: 'visible', timeout: 10000 });
    const texts = await dropdown.locator('.ant-select-item-option').allInnerTexts();
    await this.page.keyboard.press('Escape');
    return texts.map((t) => t.trim()).filter(Boolean);
  }

  /** Trên màn hình "Tạo mới yêu cầu": tìm và mở template theo tên chính xác. */
  async openWorkflowTemplateByName(templateName: string): Promise<void> {
    await this.selectCreateCompanyTab('Tất cả');
    await this.createSearchInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.createSearchInput.fill(templateName);
    const card = this.mainContent.getByText(templateName, { exact: true }).first();
    await card.waitFor({ state: 'visible', timeout: 15000 });
    await Promise.all([
      this.page.waitForURL(/\/workflow\/myworkflow\/createworkflow\/newworkflow\/\d+/, {
        waitUntil: 'commit',
        timeout: 20000,
      }),
      card.click(),
    ]);
    await this.workflowActionBar.waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Tạo phiếu nháp an toàn trên template sandbox "Duy test PDF", đính kèm file (nếu có) và Lưu. */
  async createSandboxPdfDraft(
    payload: SandboxDraftPayload,
    onDraftSaved?: (draftId: string) => void
  ): Promise<CreatedDraftHandle> {
    await this.openSidebarTopItem('Tạo mới yêu cầu');
    await this.page.waitForURL(/\/createworkflow/, { waitUntil: 'commit', timeout: 15000 });
    await this.openWorkflowTemplateByName(WORKFLOW_TEMPLATE_NAMES.sandboxPdf);

    await this.sandboxField1Input.waitFor({ state: 'visible', timeout: 15000 });
    await this.sandboxField1Input.fill(payload.field1Value);
    await this.sandboxCanCuInput.fill(payload.canCuValue);

    if (payload.attachment) {
      await this.sandboxFileInput.setInputFiles(payload.attachment);
      await this.mainContent.getByText(payload.attachment.name).first().waitFor({ state: 'visible', timeout: 15000 });
    }

    await Promise.all([
      this.page.waitForURL(/\/workflow\/myworkflow\/createworkflow\/draftworkflow\/\d+/, {
        waitUntil: 'commit',
        timeout: 25000,
      }),
      this.saveButton.click(),
    ]);
    const url = this.page.url();
    const draftIdMatch = url.match(/draftworkflow\/(\d+)/);
    const draftId = draftIdMatch?.[1] || '';
    if (draftId && onDraftSaved) {
      onDraftSaved(draftId);
    }

    await this.visibleToastNotice.filter({ hasText: WORKFLOW_MESSAGES.saveSuccessToast }).first().waitFor({
      state: 'visible',
      timeout: 15000,
    });

    const code = await this.extractTicketCode();
    return { draftId, draftCode: code, url };
  }

  /** Đọc mã phiếu ("DUYPDF...") hiển thị trên màn hình chi tiết/nháp phiếu. */
  async extractTicketCode(): Promise<string> {
    const codeElement = this.mainContent.getByText(/\b[A-Z]{2,}\d{8,}\b/).first();
    await codeElement.waitFor({ state: 'visible', timeout: 20000 });
    const rawText = (await codeElement.innerText()).trim();
    const directMatch = rawText.match(/\b([A-Z]{2,}\d{8,})\b/);
    if (directMatch) {
      return directMatch[1].trim();
    }
    const bodyText = await this.mainContent.innerText();
    const bodyMatch = bodyText.match(/Mã\s+([A-Z0-9._-]+)/i);
    return bodyMatch?.[1]?.trim() || '';
  }

  /** Cập nhật trường "Căn cứ" trên phiếu nháp đang mở và bấm Lưu. */
  async editSandboxDraftCanCuAndSave(newCanCuValue: string): Promise<void> {
    await this.sandboxCanCuInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.sandboxCanCuInput.fill(newCanCuValue);
    const saveResponsePromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/') && res.request().method() !== 'GET' && res.status() < 400,
      { timeout: 20000 }
    );
    await this.saveButton.click();
    await saveResponsePromise;
    await this.visibleToastNotice.filter({ hasText: WORKFLOW_MESSAGES.saveSuccessToast }).first().waitFor({
      state: 'visible',
      timeout: 15000,
    });
  }

  /** Tìm dòng chứa draftId trong tab "Đang lưu" và xóa sạch (có xác nhận modal). */
  async deleteDraftById(draftId: string, searchCode?: string): Promise<void> {
    await this.openSidebarSubItem('Yêu cầu đã gửi', 'Đang lưu', '/workflow/myworkflow/myworkflowdraft');
    const rowById = this.visibleTableRows.filter({
      has: this.page.locator(`a[href*="/${draftId}"]`),
    }).first();

    if (!(await rowById.isVisible().catch(() => false))) {
      await this.searchListByKeyword(searchCode || 'DUYPDF');
    }

    if (!(await rowById.isVisible().catch(() => false))) {
      return;
    }

    await rowById.locator('button.danger-button').click();
    await this.deleteConfirmModal.waitFor({ state: 'visible', timeout: 10000 });
    await this.deleteConfirmModal.getByRole('button', { name: WORKFLOW_MESSAGES.deleteConfirmButton }).last().click();
    await rowById.waitFor({ state: 'detached', timeout: 15000 });
  }

  /** Tìm kiếm theo Mã & Nội dung trên màn hình danh sách hiện tại. */
  async searchListByKeyword(keyword: string): Promise<void> {
    await this.listKeywordInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.listKeywordInput.fill(keyword);
    const listResponse = this.page.waitForResponse(
      (res) => res.url().includes('/api/userWorkflows') && res.status() === 200,
      { timeout: 20000 }
    ).catch(() => null);
    await this.listKeywordInput.press('Enter');
    await listResponse;
    await this.waitForTableSettled();
  }

  /** Mở dropdown "Tìm kiếm nâng cao". */
  async openAdvancedFilterPanel(): Promise<void> {
    if (!(await this.advancedFilterPanel.isVisible().catch(() => false))) {
      await this.advancedSearchButton.click();
      await this.advancedFilterPanel.waitFor({ state: 'visible', timeout: 10000 });
    }
  }

  /** Xóa khoảng ngày mặc định trong "Tìm kiếm nâng cao" và bấm "Áp dụng". */
  async clearAdvancedDateRangeAndApply(): Promise<void> {
    await this.openAdvancedFilterPanel();
    await this.filterDateRange.hover();
    if (await this.filterDateClearButton.isVisible().catch(() => false)) {
      await this.filterDateClearButton.click();
    }
    await this.applyAdvancedFilters(true);
  }

  /** Bấm nút "Áp dụng" trên panel tìm kiếm nâng cao, đóng panel nếu vẫn mở và chờ bảng tải xong. */
  async applyAdvancedFilters(expectApiReload = false): Promise<void> {
    if (await this.advancedFilterPanel.isVisible().catch(() => false)) {
      const listResponse = this.page.waitForResponse(
        (res) => /userWorkflows/i.test(res.url()) && res.status() === 200,
        { timeout: expectApiReload ? 20000 : 1500 }
      ).catch(() => null);
      await this.filterApplyButton.click();
      await listResponse;
      if (await this.advancedFilterPanel.isVisible().catch(() => false)) {
        await this.advancedSearchButton.click();
        await this.advancedFilterPanel.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => undefined);
      }
    }
    await this.waitForTableSettled();
  }

  /** Đặt lại bộ lọc nâng cao về mặc định và bấm "Áp dụng". */
  async resetAdvancedFiltersAndApply(): Promise<void> {
    await this.openAdvancedFilterPanel();
    await this.filterResetButton.click();
    await this.applyAdvancedFilters();
  }

  /** Lấy danh sách tiêu đề các cột hiện tại của bảng (loại bỏ cột trống). */
  async getTableColumnHeaders(): Promise<string[]> {
    const raw = await this.tableHeaders.allInnerTexts();
    return raw.map((t) => t.trim()).filter(Boolean);
  }

  /** Đọc tổng số bản ghi từ bộ đếm phân trang (".custom-table__pagination__info") hoặc đếm dòng. */
  async getPaginatedTotalRowCount(): Promise<number> {
    await this.waitForTableSettled();
    if (await this.visibleSearchEmptyState.first().isVisible().catch(() => false)) {
      return 0;
    }

    if (await this.paginationSummaryInfo.isVisible().catch(() => false)) {
      const infoText = await this.paginationSummaryInfo.innerText();
      const match = infoText.match(/trong\s+(\d+)/i);
      if (match?.[1]) {
        return Number.parseInt(match[1], 10);
      }
    }

    return this.visibleTableRows.count();
  }

  /** Bấm "Xuất Excel" trên màn hình danh sách hiện tại và trả về Download. */
  async downloadListExcel(): Promise<Download> {
    const [download] = await Promise.all([
      this.page.waitForEvent('download', { timeout: 25000 }),
      this.listExcelButton.click(),
    ]);
    return download;
  }

  /** Mở chi tiết phiếu đầu tiên đang hiển thị trong bảng. */
  async openFirstRowDetail(linkFilterText?: string): Promise<void> {
    const link = linkFilterText
      ? this.visibleTableRows.locator('a', { hasText: linkFilterText }).first()
      : this.visibleTableRows.locator('a').first();
    await link.waitFor({ state: 'visible', timeout: 15000 });
    await Promise.all([
      this.page.waitForURL(/\/workflow\/myworkflow\/(detail|createworkflow\/draftworkflow)\/\d+/, {
        waitUntil: 'commit',
        timeout: 20000,
      }),
      link.click(),
    ]);
    await this.mainContent.waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Mở tab In (/print/workflow/...) từ nút "In" trên chi tiết phiếu. */
  async openPrintTabFromDetail(): Promise<Page> {
    const [popup] = await Promise.all([
      this.page.context().waitForEvent('page', { timeout: 20000 }),
      this.printButton.click(),
    ]);
    await popup.waitForLoadState('domcontentloaded');
    await popup.locator('.print-page').waitFor({ state: 'visible', timeout: 20000 });
    return popup;
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
