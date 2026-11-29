import fs from 'node:fs';
import { test, expect } from '../../../fixtures/base.fixture';
import { BecaWorkUatWfFormsPage } from '../../../pages/becawork-uat-wf-forms.page';
import {
  UAT_WF2_BLOCKED_APPROVAL_SPECS,
  UAT_WF2_FORM_URLS,
  UAT_WF2_FORM_USER_INFO,
  UAT_WF2_READONLY_FORM_SPECS,
  buildWf2TraceableTitle,
} from '../../../test-data/becawork-uat-wf-forms.data';

const SHARED_AUTH_FILE = 'artifacts/.becawork-shared-auth.json';

test.use({
  viewport: { width: 1920, height: 1080 },
  ...(fs.existsSync(SHARED_AUTH_FILE) ? { storageState: SHARED_AUTH_FILE } : {}),
});

test.describe('BecaWork UAT - Biểu mẫu Quy trình chi tiết (File 2 - Sheets 9..19)', { tag: ['@module:uat-wf-forms', '@becawork', '@ui'] }, () => {
  let wfFormsPage: BecaWorkUatWfFormsPage;
  const createdDraftIds: string[] = [];

  test.beforeEach(async ({ page }) => {
    wfFormsPage = new BecaWorkUatWfFormsPage(page);
  });

  test.afterEach(async () => {
    while (createdDraftIds.length > 0) {
      const id = createdDraftIds.pop();
      if (id) {
        await wfFormsPage.deleteDraftByDraftId(id).catch(() => undefined);
      }
    }
  });

  test('[TC_UAT_WF2_NP_01]: [Sheet 11 - NP01] ĐƠN XIN NGHỈ PHÉP — Kiểm tra biểu mẫu & cảnh báo cấu hình ngày phép theo Quy định', async ({ page }) => {
    await wfFormsPage.openFormUrl(UAT_WF2_FORM_URLS.leaveRequest);
    await expect(wfFormsPage.mainContent).toContainText('ĐƠN XIN NGHỈ PHÉP');
    await expect(wfFormsPage.saveButton).toBeVisible();
    await expect(wfFormsPage.mainContent).toContainText(UAT_WF2_FORM_USER_INFO.leaveBalanceWarning);
    await expect(page).toHaveURL(/newworkflow\/1076/);
  });

  test('[TC_UAT_WF2_CC_01]: [Sheet 12 - CC00] BẢNG CHẤM CÔNG — Điền Về việc, Lưu bản nháp, kiểm tra URL draft và tự động Xóa sạch', async ({ page }) => {
    const token = buildWf2TraceableTitle('wf2Cc');
    await wfFormsPage.openFormUrl(UAT_WF2_FORM_URLS.timesheet);
    await expect(wfFormsPage.mainContent).toContainText('BẢNG CHẤM CÔNG');
    await expect(wfFormsPage.mainContent).toContainText(UAT_WF2_FORM_USER_INFO.fullName);

    const draftId = await wfFormsPage.saveDraftWithInput(wfFormsPage.timesheetVeViecInput, token);
    if (draftId) createdDraftIds.push(draftId);

    expect(draftId).toMatch(/^\d+$/);
    await expect(page).toHaveURL(new RegExp(`draftworkflow/${draftId}`));
    await expect(wfFormsPage.timesheetVeViecInput).toHaveValue(token);

    await wfFormsPage.deleteDraftByDraftId(draftId);
    const idx = createdDraftIds.indexOf(draftId);
    if (idx !== -1) createdDraftIds.splice(idx, 1);

    await expect(page).toHaveURL(/vite-workflow\.becawork\.vn\/workflow/);
  });

  test('[TC_UAT_WF2_TT_02]: [Sheet 18 - NP01] TỜ TRÌNH — Kiểm tra trường nội dung liên quan, Lưu bản nháp và Xóa sạch', async ({ page }) => {
    const token = buildWf2TraceableTitle('wf2ToTrinh');
    await wfFormsPage.openFormUrl(UAT_WF2_FORM_URLS.proposal);
    await expect(wfFormsPage.mainContent).toContainText('TỜ TRÌNH');
    for (const label of ['Tài chính', 'Nhân sự', 'Mua hàng', 'Kỹ thuật']) {
      await expect(wfFormsPage.mainContent.getByText(label, { exact: false }).first()).toBeVisible();
    }

    const draftId = await wfFormsPage.saveDraftWithInput(wfFormsPage.proposalVeViecInput, token);
    if (draftId) createdDraftIds.push(draftId);

    expect(draftId).toMatch(/^\d+$/);
    await expect(page).toHaveURL(new RegExp(`draftworkflow/${draftId}`));
    await expect(wfFormsPage.proposalVeViecInput).toHaveValue(token);

    await wfFormsPage.deleteDraftByDraftId(draftId);
    const idx = createdDraftIds.indexOf(draftId);
    if (idx !== -1) createdDraftIds.splice(idx, 1);

    await expect(page).toHaveURL(/vite-workflow\.becawork\.vn\/workflow/);
  });

  for (const spec of UAT_WF2_READONLY_FORM_SPECS) {
    test(`[${spec.testId}]: [${spec.sheetLabel}] Mở biểu mẫu ${spec.templateTitle} — Kiểm tra trường nhập liệu và thanh tác vụ`, async () => {
      await wfFormsPage.openFormUrl(spec.url);

      for (const btn of spec.requiredActionButtons) {
        await expect(wfFormsPage.getActionButton(btn)).toBeVisible();
      }
      for (const marker of spec.expectedTextMarkers) {
        await expect(wfFormsPage.mainContent).toContainText(marker);
      }
      if (spec.expectedFieldIds) {
        for (const fieldId of spec.expectedFieldIds) {
          await expect(wfFormsPage.getFieldById(fieldId)).toBeVisible();
        }
      }
    });
  }

  for (const blocked of UAT_WF2_BLOCKED_APPROVAL_SPECS) {
    test(`[${blocked.testId}]: ${blocked.title}`, async () => {
      test.skip(true, blocked.reason);
    });
  }
});

