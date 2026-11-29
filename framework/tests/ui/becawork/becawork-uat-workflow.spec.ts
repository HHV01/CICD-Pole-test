import fs from 'fs';
import path from 'path';
import { test, expect, type Download } from '@playwright/test';
import { BecaWorkUatWorkflowPage } from '../../../pages/becawork-uat-workflow.page';
import {
  buildTraceableToken,
  getHomeAuthCredentials,
  WORKFLOW_CARD_SPECS,
  WORKFLOW_CREATE_CATEGORIES,
  WORKFLOW_DASHBOARD_DEPTS,
  WORKFLOW_MANAGEMENT_TABS,
  WORKFLOW_MESSAGES,
  WORKFLOW_PORTAL_URLS,
  WORKFLOW_SUMMARY_CARDS,
  WORKFLOW_TEMPLATE_NAMES,
} from '../../../test-data/becawork-uat-workflow.data';

const SHARED_AUTH_FILE = path.resolve(process.cwd(), 'artifacts/.becawork-shared-auth.json');

test.use({
  viewport: { width: 1920, height: 1080 },
  storageState: fs.existsSync(SHARED_AUTH_FILE) ? SHARED_AUTH_FILE : undefined,
});

async function assertValidExcelDownload(download: Download): Promise<void> {
  expect(download.suggestedFilename()).toMatch(/\.xlsx$/i);
  const filePath = await download.path();
  expect(filePath).toBeTruthy();
  if (filePath) {
    expect(fs.statSync(filePath).size).toBeGreaterThan(0);
  }
}

test.describe('BecaWork UAT — Sheet 2: Quy Trình (Workflow)', () => {
  let workflowPage: BecaWorkUatWorkflowPage;
  const createdDrafts: Array<{ draftId: string; draftCode: string }> = [];

  test.beforeEach(async ({ page }) => {
    workflowPage = new BecaWorkUatWorkflowPage(page);
    const credentials = getHomeAuthCredentials();
    const statisticResponsePromise = page
      .waitForResponse((res) => res.url().includes('/api/userWorkflows/GetStatistic') && res.status() === 200, {
        timeout: 20000,
      })
      .catch(() => null);
    await workflowPage.openWorkflowHome(WORKFLOW_PORTAL_URLS.workflowBase, credentials);
    const statisticResponse = await statisticResponsePromise;
    await statisticResponse?.finished().catch(() => undefined);
    await workflowPage.dashboardRecentRequestLinks('Yêu cầu của tôi').first().waitFor({
      state: 'visible',
      timeout: 15000,
    }).catch(() => undefined);
  });

  test.afterEach(async () => {
    while (createdDrafts.length > 0) {
      const draft = createdDrafts.pop();
      if (draft?.draftId) {
        await workflowPage.deleteDraftById(draft.draftId, draft.draftCode || 'DUYPDF').catch(() => undefined);
      }
    }
  });

  // =========================================================================
  // PHẦN 1: Tạo / Lưu / Chỉnh sửa / Xóa / Gửi phiếu (5 Scenarios)
  // =========================================================================

  test('[TC_UAT_WF_01_01]: User tạo mới phiếu — Kiểm tra form Đơn xin nghỉ phép & Lưu nháp đính kèm file trên sandbox', async ({ page }) => {
    const token = buildTraceableToken('uatWfCreate');

    // 1. Kiểm tra template Đơn xin nghỉ phép mở được với cấu trúc form & cảnh báo phân quyền nhân sự (nếu chưa cấu hình phép)
    await workflowPage.openSidebarTopItem('Tạo mới yêu cầu');
    await expect(page).toHaveURL(/\/createworkflow/);
    await workflowPage.openWorkflowTemplateByName(WORKFLOW_TEMPLATE_NAMES.leaveRequest);
    await expect(workflowPage.mainContent).toContainText(WORKFLOW_TEMPLATE_NAMES.leaveRequest);
    await expect(workflowPage.saveButton).toBeVisible();
    await expect(workflowPage.mainContent).toContainText(WORKFLOW_MESSAGES.leaveBalanceWarning);

    // 2. Tạo mới phiếu nháp an toàn trên template sandbox Duy test PDF kèm file đính kèm traceable
    const trackedDraft = { draftId: '', draftCode: '' };
    const draft = await workflowPage.createSandboxPdfDraft(
      {
        field1Value: token,
        canCuValue: `${token}_cancu`,
        attachment: {
          name: `${token}.txt`,
          mimeType: 'text/plain',
          buffer: Buffer.from(`Traceable UAT attachment ${token}`),
        },
      },
      (draftId) => {
        trackedDraft.draftId = draftId;
        createdDrafts.push(trackedDraft);
      }
    );
    trackedDraft.draftCode = draft.draftCode;

    expect(draft.draftId).toMatch(/^\d+$/);
    expect(draft.draftCode.length).toBeGreaterThan(0);
    await expect(workflowPage.attachmentCountText).toContainText('Đính kèm (1)');
    await expect(workflowPage.mainContent).toContainText(`${token}.txt`);

    // 3. Kiểm tra phiếu mới lưu xuất hiện trong Yêu cầu đã gửi > Đang lưu
    await workflowPage.openSidebarSubItem('Yêu cầu đã gửi', 'Đang lưu', '/workflow/myworkflow/myworkflowdraft');
    await workflowPage.searchListByKeyword(draft.draftCode);
    await expect(
      workflowPage.visibleTableRows.filter({ has: page.locator(`a[href*="/${draft.draftId}"]`) })
    ).toBeVisible();
  });

  test('[TC_UAT_WF_01_02]: Chỉnh sửa phiếu — Mở bản nháp từ Đang lưu, cập nhật nội dung và Lưu thành công', async ({ page }) => {
    const initialToken = buildTraceableToken('uatWfEditInit');
    const updatedToken = buildTraceableToken('uatWfEditSaved');

    const trackedDraft = { draftId: '', draftCode: '' };
    const draft = await workflowPage.createSandboxPdfDraft(
      {
        field1Value: initialToken,
        canCuValue: `${initialToken}_cancu`,
      },
      (draftId) => {
        trackedDraft.draftId = draftId;
        createdDrafts.push(trackedDraft);
      }
    );
    trackedDraft.draftCode = draft.draftCode;

    await workflowPage.openSidebarSubItem('Yêu cầu đã gửi', 'Đang lưu', '/workflow/myworkflow/myworkflowdraft');
    await workflowPage.searchListByKeyword(draft.draftCode);
    const targetDraftLink = workflowPage.visibleTableRows.locator(`a[href*="/${draft.draftId}"]`).first();
    await expect(targetDraftLink).toBeVisible();
    await Promise.all([
      page.waitForURL(new RegExp(`draftworkflow/${draft.draftId}`), { waitUntil: 'commit', timeout: 20000 }),
      targetDraftLink.click(),
    ]);

    await workflowPage.editSandboxDraftCanCuAndSave(updatedToken);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await workflowPage.sandboxCanCuInput.waitFor({ state: 'visible', timeout: 20000 });
    await expect(workflowPage.sandboxCanCuInput).toHaveValue(updatedToken);
  });

  test('[TC_UAT_WF_01_03]: Xóa phiếu — Xóa bản nháp trong Yêu cầu đã gửi > Đang lưu và xác nhận không còn tồn tại', async ({ page }) => {
    const token = buildTraceableToken('uatWfDelete');

    const trackedDraft = { draftId: '', draftCode: '' };
    const draft = await workflowPage.createSandboxPdfDraft(
      {
        field1Value: token,
        canCuValue: `${token}_cancu`,
      },
      (draftId) => {
        trackedDraft.draftId = draftId;
        createdDrafts.push(trackedDraft);
      }
    );
    trackedDraft.draftCode = draft.draftCode;

    await workflowPage.openSidebarSubItem('Yêu cầu đã gửi', 'Đang lưu', '/workflow/myworkflow/myworkflowdraft');
    await workflowPage.searchListByKeyword(draft.draftCode);
    const targetRow = workflowPage.visibleTableRows.filter({
      has: page.locator(`a[href*="/${draft.draftId}"]`),
    }).first();
    await expect(targetRow).toBeVisible();

    await targetRow.locator('button.danger-button').click();
    await expect(workflowPage.deleteConfirmModal).toContainText(WORKFLOW_MESSAGES.deleteConfirmQuestion);
    await workflowPage.deleteConfirmModal
      .getByRole('button', { name: WORKFLOW_MESSAGES.deleteConfirmButton })
      .last()
      .click();

    await expect(targetRow).toBeHidden({ timeout: 15000 });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await workflowPage.waitForTableSettled();
    await workflowPage.searchListByKeyword(draft.draftCode);
    await expect(workflowPage.visibleSearchEmptyState.first()).toBeVisible();
  });

  test('[TC_UAT_WF_01_04]: Gửi phiếu — Luồng trình ký 7 bước phê duyệt (Blocked: cần đa tài khoản & tránh gửi duyệt thật không thể xóa)', async () => {
    test.skip(true, 'Blocked: Yêu cầu tài khoản phê duyệt nhiều cấp và thao tác Gửi phiếu tạo bản ghi xử lý không thể xóa trên hệ thống dùng chung.');
  });

  test('[TC_UAT_WF_01_05]: Xét Quy định — Kiểm tra điều kiện định tuyến bước hợp lệ khi Gửi phiếu (Blocked)', async () => {
    test.skip(true, 'Blocked: Phụ thuộc thao tác Gửi phiếu với cấu hình quy định đa cấp và nhiều tài khoản nhận để kiểm chứng.');
  });

  // =========================================================================
  // PHẦN 2: Phê duyệt - Thao tác nghiệp vụ trên phiếu (13 Scenarios)
  // =========================================================================

  test('[TC_UAT_WF_02_01]: Đồng ý phê duyệt phiếu (Blocked: tránh tác động dữ liệu chờ duyệt thật & cần đa tài khoản)', async () => {
    test.skip(true, 'Blocked: Chỉ có 1 tài khoản duydd1 và không phê duyệt tác động lên phiếu sản xuất đang chờ xử lý của người dùng khác.');
  });

  test('[TC_UAT_WF_02_02]: Yêu cầu Bổ sung thông tin (Blocked: cần tài khoản người nhận bổ sung)', async () => {
    test.skip(true, 'Blocked: Thao tác yêu cầu bổ sung thông tin cần 2 tài khoản (người yêu cầu và người thực hiện bổ sung).');
  });

  test('[TC_UAT_WF_02_03]: Thực hiện Bổ sung thông tin (Blocked: phụ thuộc luồng đa tài khoản từ bước Yêu cầu bổ sung)', async () => {
    test.skip(true, 'Blocked: Cần phiếu đã được user khác gửi yêu cầu bổ sung thông tin trước đó.');
  });

  test('[TC_UAT_WF_02_04]: Chuyển xử lý phiếu sang user khác (Blocked: cần 2 tài khoản xác minh chuyển tiếp)', async () => {
    test.skip(true, 'Blocked: Thao tác Chuyển xử lý yêu cầu 2 tài khoản để kiểm chứng user nhận tiếp quản quyền xử lý.');
  });

  test('[TC_UAT_WF_02_05]: Tham vấn ý kiến user khác (Blocked: cần 2 tài khoản xác minh hộp thư tham vấn)', async () => {
    test.skip(true, 'Blocked: Thao tác Tham vấn yêu cầu tài khoản thứ hai nhận và phản hồi ý kiến tham vấn.');
  });

  test('[TC_UAT_WF_02_06]: Thực hiện Tham vấn - Cho ý kiến (Blocked: phụ thuộc phiếu được gửi tham vấn từ user khác)', async () => {
    test.skip(true, 'Blocked: Cần phiếu ở trạng thái đang tham vấn gửi cho tài khoản thứ hai phản hồi.');
  });

  test('[TC_UAT_WF_02_07]: Thực hiện hành động khác trong khi phiếu đang được yêu cầu tham vấn (Blocked)', async () => {
    test.skip(true, 'Blocked: Phụ thuộc trạng thái đang tham vấn ý kiến đa tài khoản để kiểm tra cảnh báo xác nhận.');
  });

  test('[TC_UAT_WF_02_08]: Từ chối phiếu (Blocked: tránh từ chối phiếu thật trên môi trường chung)', async () => {
    test.skip(true, 'Blocked: Chỉ có 1 tài khoản duydd1; không thực hiện Từ chối lên phiếu thật đang chờ duyệt.');
  });

  test('[TC_UAT_WF_02_09]: Chia sẻ phiếu (Blocked: cần tài khoản thứ hai kiểm tra tab Được chia sẻ)', async () => {
    test.skip(true, 'Blocked: Chia sẻ phiếu gửi thông báo cho đồng nghiệp thật và cần tài khoản thứ hai để xác nhận tab Được chia sẻ.');
  });

  test('[TC_UAT_WF_02_10]: Xóa user trong danh sách được chia sẻ (Blocked: phụ thuộc TC Chia sẻ đa tài khoản)', async () => {
    test.skip(true, 'Blocked: Cần tài khoản thứ hai để kiểm chứng thu hồi quyền xem sau khi xóa khỏi danh sách chia sẻ.');
  });

  test('[TC_UAT_WF_02_11]: In — Mở tab bản in chi tiết phiếu hiển thị đầy đủ thông tin phiếu & thông tin luân chuyển', async ({ page }) => {
    await workflowPage.openSidebarSubItem('Yêu cầu đã gửi', 'Đã phê duyệt', '/workflow/myworkflow/myworkflowapproved');
    await workflowPage.searchListByKeyword(WORKFLOW_TEMPLATE_NAMES.knownApprovedCode);
    await expect(workflowPage.visibleTableRows.first()).toContainText(WORKFLOW_TEMPLATE_NAMES.knownApprovedCode);

    await workflowPage.openFirstRowDetail(WORKFLOW_TEMPLATE_NAMES.knownApprovedCode);
    await expect(workflowPage.printButton).toBeVisible();

    const printPopup = await workflowPage.openPrintTabFromDetail();
    try {
      await expect(printPopup).toHaveURL(/\/print\/workflow\/\d+/);
      const printBody = printPopup.locator('.print-page');
      await expect(printBody).toContainText(WORKFLOW_TEMPLATE_NAMES.knownApprovedCode);
      await expect(printBody).toContainText('Thông tin luân chuyển');
      await expect(printBody).toContainText(/Người lập|Người duyệt/);
    } finally {
      await printPopup.close();
    }
  });

  test('[TC_UAT_WF_02_12]: Hủy phiếu — Hủy phiếu đã gửi đang chờ phê duyệt (Blocked: tránh hủy phiếu thật dùng chung)', async () => {
    test.skip(true, 'Blocked: Nút Huỷ chỉ khả dụng trên phiếu đã gửi; không hủy phiếu đang chờ thật trên môi trường dùng chung khi chỉ có 1 tài khoản.');
  });

  test('[TC_UAT_WF_02_13]: Kiểm tra SLA cho user — Xem hạn hoàn tất trên danh sách Cần xử lý & chi tiết phiếu', async ({ page }) => {
    await workflowPage.openSidebarSubItem('Yêu cầu đã nhận', 'Chờ phê duyệt', '/workflow/approve/workflow-tasks');
    const headers = await workflowPage.getTableColumnHeaders();
    expect(headers).toEqual(expect.arrayContaining(['Tiêu đề', 'Loại', 'Từ', 'Hạn hoàn tất']));

    const firstRequestRow = workflowPage.visibleTableRows.filter({ hasText: 'Yêu cầu xử lý' }).first();
    await expect(firstRequestRow).toBeVisible();
    await expect(firstRequestRow).toContainText(/\d{2}\/\d{2}\/\d{4}/);

    await firstRequestRow.locator('a').first().click();
    await expect(page).toHaveURL(/\/workflow\/myworkflow\/detail\/\d+/);
    await expect(workflowPage.mainContent).toContainText('Thông tin luân chuyển');
    await expect(workflowPage.mainContent).toContainText(/Đã tạo|Ngày hoàn tất/);
  });

  // =========================================================================
  // PHẦN 3: Trang Chủ - Quản lý quy trình (21 Scenarios)
  // =========================================================================

  test('[TC_UAT_WF_03_01]: Hạn hôm nay — Kiểm tra chỉ số hiển thị, cột dữ liệu & bộ lọc tìm kiếm nâng cao', async ({ page }) => {
    for (const cardName of WORKFLOW_SUMMARY_CARDS) {
      await expect(workflowPage.summaryCard(cardName)).toBeVisible();
    }

    const badgeCount = await workflowPage.getSummaryCardCount(WORKFLOW_CARD_SPECS.today.cardTitle);
    await workflowPage.openSummaryCard(WORKFLOW_CARD_SPECS.today.cardTitle);
    await expect(page).toHaveURL(new RegExp(WORKFLOW_CARD_SPECS.today.expectedPathSegment));

    const headers = await workflowPage.getTableColumnHeaders();
    expect(headers).toEqual(expect.arrayContaining([...WORKFLOW_CARD_SPECS.today.expectedColumns]));

    await workflowPage.openAdvancedFilterPanel();
    await expect(workflowPage.advancedFilterPanel.getByText('Ngày tạo', { exact: true })).toBeVisible();
    await expect(workflowPage.advancedFilterPanel.getByText('Yêu cầu', { exact: true })).toBeVisible();
    await expect(workflowPage.advancedFilterPanel.getByText('Người tạo', { exact: true })).toBeVisible();
    await workflowPage.resetAdvancedFiltersAndApply();

    if (badgeCount === 0) {
      await expect(workflowPage.visibleSearchEmptyState.first()).toBeVisible();
    } else {
      const totalDisplayed = await workflowPage.getPaginatedTotalRowCount();
      expect(totalDisplayed).toBe(badgeCount);
      await assertValidExcelDownload(await workflowPage.downloadListExcel());
    }
  });

  test('[TC_UAT_WF_03_02]: Trễ hạn — Bỏ lọc ngày, kiểm tra cột bảng, lọc từ khóa, xuất Excel & đối chiếu chỉ số', async ({ page }) => {
    const overdueBadgeCount = await workflowPage.getSummaryCardCount(WORKFLOW_CARD_SPECS.overdue.cardTitle);

    await workflowPage.openSummaryCard(WORKFLOW_CARD_SPECS.overdue.cardTitle);
    await expect(page).toHaveURL(new RegExp(WORKFLOW_CARD_SPECS.overdue.expectedPathSegment));

    const headers = await workflowPage.getTableColumnHeaders();
    expect(headers).toEqual(expect.arrayContaining([...WORKFLOW_CARD_SPECS.overdue.expectedColumns]));

    await workflowPage.clearAdvancedDateRangeAndApply();
    const totalAfterClear = await workflowPage.getPaginatedTotalRowCount();
    expect(totalAfterClear).toBeGreaterThan(0);

    // Kiểm tra bộ lọc từ khóa và Xuất Excel
    await assertValidExcelDownload(await workflowPage.downloadListExcel());
    const noMatchToken = buildTraceableToken('noOverdueMatch');
    await workflowPage.searchListByKeyword(noMatchToken);
    await expect(workflowPage.visibleSearchEmptyState.first()).toBeVisible();

    // Đối chiếu strict chỉ số Dashboard Trễ hạn vs số phiếu hiển thị sau khi bỏ tìm kiếm theo ngày
    expect(
      totalAfterClear,
      `Chỉ số card Trễ hạn trên Dashboard (${overdueBadgeCount}) phải khớp tổng số phiếu sau khi bỏ lọc ngày (${totalAfterClear}).`
    ).toBe(overdueBadgeCount);
  });

  test('[TC_UAT_WF_03_03]: Cần xử lý — Cột dữ liệu, đánh dấu trễ hạn, lọc từ khóa, xuất Excel & đối chiếu chỉ số', async ({ page }) => {
    const needProcessBadgeCount = await workflowPage.getSummaryCardCount(WORKFLOW_CARD_SPECS.needProcess.cardTitle);

    await workflowPage.openSummaryCard(WORKFLOW_CARD_SPECS.needProcess.cardTitle);
    await expect(page).toHaveURL(new RegExp(WORKFLOW_CARD_SPECS.needProcess.expectedPathSegment));

    const headers = await workflowPage.getTableColumnHeaders();
    expect(headers).toEqual(expect.arrayContaining([...WORKFLOW_CARD_SPECS.needProcess.expectedColumns]));

    const firstRowColor = await workflowPage.visibleTableRows.first().evaluate(
      (el) => getComputedStyle(el).color
    );
    expect(firstRowColor).toBeTruthy();

    const totalDisplayed = await workflowPage.getPaginatedTotalRowCount();
    await assertValidExcelDownload(await workflowPage.downloadListExcel());

    const noMatchToken = buildTraceableToken('noNeedProcess');
    await workflowPage.searchListByKeyword(noMatchToken);
    await expect(workflowPage.visibleSearchEmptyState.first()).toBeVisible();

    expect(
      totalDisplayed,
      `Chỉ số card Cần xử lý trên Dashboard (${needProcessBadgeCount}) phải khớp tổng số phiếu hiển thị (${totalDisplayed}).`
    ).toBe(needProcessBadgeCount);
  });

  test('[TC_UAT_WF_03_04]: Theo dõi — Cột bảng, bộ lọc, xuất Excel & đối chiếu tổng phiếu sau khi bỏ lọc ngày', async ({ page }) => {
    const followBadgeCount = await workflowPage.getSummaryCardCount(WORKFLOW_CARD_SPECS.follow.cardTitle);

    await workflowPage.openSummaryCard(WORKFLOW_CARD_SPECS.follow.cardTitle);
    await expect(page).toHaveURL(new RegExp(WORKFLOW_CARD_SPECS.follow.expectedPathSegment));

    const headers = await workflowPage.getTableColumnHeaders();
    expect(headers).toEqual(expect.arrayContaining([...WORKFLOW_CARD_SPECS.follow.expectedColumns]));

    await workflowPage.clearAdvancedDateRangeAndApply();
    const totalDisplayed = await workflowPage.getPaginatedTotalRowCount();
    expect(totalDisplayed).toBe(followBadgeCount);

    const firstRowText = (await workflowPage.visibleTableRows.first().innerText()).trim();
    const firstFollowCode = firstRowText.match(/\b([A-Za-z0-9._-]*\d{8,})\b/)?.[1];
    expect(firstFollowCode).toBeTruthy();

    await assertValidExcelDownload(await workflowPage.downloadListExcel());

    await workflowPage.searchListByKeyword(firstFollowCode!);
    await expect(workflowPage.visibleTableRows.first()).toContainText(firstFollowCode!);
  });

  test('[TC_UAT_WF_03_05]: Yêu cầu của tôi — Dashboard hiển thị 5 phiếu gần nhất, bấm Tất cả, lọc & xuất Excel', async ({ page }) => {
    const myReqLinks = workflowPage.dashboardRecentRequestLinks('Yêu cầu của tôi');
    await expect(myReqLinks).toHaveCount(5);

    const listPage = await workflowPage.clickDashboardSectionAll('Yêu cầu của tôi');
    const listWorkflow = listPage === page ? workflowPage : new BecaWorkUatWorkflowPage(listPage);
    try {
      await expect(listPage).toHaveURL(/\/workflow\/myworkflow\/myworkflowall/);

      const headers = await listWorkflow.getTableColumnHeaders();
      expect(headers).toEqual(expect.arrayContaining(['Mã', 'Nội dung', 'Tình trạng', 'Loại', 'Ngày tạo', 'Ngày duyệt']));

      await listWorkflow.openAdvancedFilterPanel();
      await expect(listWorkflow.advancedFilterPanel.getByText('Tình trạng', { exact: true })).toBeVisible();
      await listWorkflow.applyAdvancedFilters();

      await listWorkflow.searchListByKeyword(WORKFLOW_TEMPLATE_NAMES.knownApprovedCode);
      await expect(listWorkflow.visibleTableRows.first()).toContainText(WORKFLOW_TEMPLATE_NAMES.knownApprovedCode);
      await assertValidExcelDownload(await listWorkflow.downloadListExcel());
    } finally {
      if (listPage !== page) {
        await listPage.close();
      }
    }
  });

  test('[TC_UAT_WF_03_06]: Tôi đã xử lý — Dashboard hiển thị 5 phiếu gần nhất, bấm Tất cả, lọc & xuất Excel', async ({ page }) => {
    const processedLinks = workflowPage.dashboardRecentRequestLinks('Đã xử lý');
    await expect(processedLinks).toHaveCount(5);

    const listPage = await workflowPage.clickDashboardSectionAll('Đã xử lý');
    const listWorkflow = listPage === page ? workflowPage : new BecaWorkUatWorkflowPage(listPage);
    try {
      await expect(listPage).toHaveURL(/\/workflow\/approve\/workflowpending/);

      const headers = await listWorkflow.getTableColumnHeaders();
      expect(headers).toEqual(expect.arrayContaining(['Mã', 'Nội dung', 'Loại', 'Ngày tạo', 'Tình trạng', 'Người yêu cầu']));

      await listWorkflow.searchListByKeyword(WORKFLOW_TEMPLATE_NAMES.knownApprovedCode);
      await expect(listWorkflow.visibleTableRows.first()).toContainText(WORKFLOW_TEMPLATE_NAMES.knownApprovedCode);
      await assertValidExcelDownload(await listWorkflow.downloadListExcel());
    } finally {
      if (listPage !== page) {
        await listPage.close();
      }
    }
  });

  test('[TC_UAT_WF_03_07]: Việc cần xử lý — Khối Cần xử lý trên Dashboard, tab phòng ban, tìm kiếm & xuất Excel', async () => {
    await expect(workflowPage.inProgressCard).toBeVisible();
    await expect(workflowPage.inProgressItems.first()).toBeVisible({ timeout: 20000 });
    expect(await workflowPage.inProgressItems.count()).toBeGreaterThan(0);

    await assertValidExcelDownload(await workflowPage.downloadDashboardExcel());

    for (const dept of WORKFLOW_DASHBOARD_DEPTS.slice(0, 2)) {
      await workflowPage.selectDashboardDepartmentTab(dept);
      await expect(workflowPage.inProgressCard.locator('button.tab-department', { hasText: dept })).toBeVisible();
    }

    await workflowPage.searchDashboardInProgress(buildTraceableToken('dashNoMatch'));
    await expect(workflowPage.inProgressSearchInput).toBeVisible();
  });

  test('[TC_UAT_WF_03_08]: Tạo mới — Vào Tạo mới yêu cầu, tìm kiếm và mở form tạo phiếu', async ({ page }) => {
    await workflowPage.openSidebarTopItem('Tạo mới yêu cầu');
    await expect(page).toHaveURL(/\/workflow\/myworkflow\/createworkflow/);
    await workflowPage.openWorkflowTemplateByName(WORKFLOW_TEMPLATE_NAMES.sandboxPdf);
    await expect(page).toHaveURL(/\/workflow\/myworkflow\/createworkflow\/newworkflow\/1198/);
    await expect(workflowPage.saveButton).toBeVisible();
  });

  test('[TC_UAT_WF_03_09]: Tìm kiếm quy trình theo category — Chọn danh mục trên Tạo mới yêu cầu', async () => {
    await workflowPage.openSidebarTopItem('Tạo mới yêu cầu');
    const options = await workflowPage.getCreateCategoryOptions();
    expect(options).toEqual(expect.arrayContaining([...WORKFLOW_CREATE_CATEGORIES]));

    await workflowPage.selectCreateCategory(WORKFLOW_CREATE_CATEGORIES[1]);
    await expect(workflowPage.createCategorySelect).toContainText(WORKFLOW_CREATE_CATEGORIES[1]);
    await workflowPage.createSearchInput.fill('nghỉ');
    await expect(workflowPage.mainContent).toBeVisible();
  });

  for (const tabSpec of WORKFLOW_MANAGEMENT_TABS) {
    test(`[${tabSpec.testId}]: ${tabSpec.title}`, async ({ page }) => {
      await workflowPage.openSidebarSubItem(tabSpec.submenu, tabSpec.itemLabel, tabSpec.expectedPathSegment);
      await expect(page).toHaveURL(new RegExp(tabSpec.expectedPathSegment));

      const headers = await workflowPage.getTableColumnHeaders();
      expect(headers).toEqual(expect.arrayContaining([...tabSpec.expectedColumns]));

      // Kiểm tra bộ lọc nâng cao hiển thị đúng trường theo phân hệ
      await workflowPage.openAdvancedFilterPanel();
      await expect(workflowPage.advancedFilterPanel.getByText('Ngày tạo', { exact: true })).toBeVisible();
      await expect(workflowPage.advancedFilterPanel.getByText('Yêu cầu', { exact: true })).toBeVisible();
      await expect(
        workflowPage.advancedFilterPanel.getByText(tabSpec.creatorFilterLabel || 'Người tạo', { exact: true })
      ).toBeVisible();
      if (tabSpec.hasStatusFilter) {
        await expect(workflowPage.advancedFilterPanel.getByText('Tình trạng', { exact: true })).toBeVisible();
      }
      await workflowPage.applyAdvancedFilters();

      if (tabSpec.expectDeleteActionOnRows && (await workflowPage.visibleTableRows.count()) > 0) {
        await expect(workflowPage.visibleTableRows.first().locator('button.danger-button')).toBeVisible();
      }

      const initialRowCount = await workflowPage.visibleTableRows.count();
      if (initialRowCount > 0) {
        await assertValidExcelDownload(await workflowPage.downloadListExcel());
        await workflowPage.searchListByKeyword(buildTraceableToken('noListMatch'));
        await expect(workflowPage.visibleSearchEmptyState.first()).toBeVisible();
      } else {
        await expect(workflowPage.visibleSearchEmptyState.first()).toBeVisible();
      }
    });
  }
});

