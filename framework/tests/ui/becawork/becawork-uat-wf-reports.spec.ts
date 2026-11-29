import fs from 'node:fs';
import { type Download } from '@playwright/test';
import { test, expect } from '../../../fixtures/base.fixture';
import { BecaWorkUatWfReportsPage } from '../../../pages/becawork-uat-wf-reports.page';
import {
  UAT_WF2_REPORT_EXPECTED,
  UAT_WF2_REPORT_URLS,
} from '../../../test-data/becawork-uat-wf-reports.data';

const SHARED_AUTH_FILE = 'artifacts/.becawork-shared-auth.json';

test.use({
  viewport: { width: 1920, height: 1080 },
  ...(fs.existsSync(SHARED_AUTH_FILE) ? { storageState: SHARED_AUTH_FILE } : {}),
});

async function assertValidExcelDownload(download: Download): Promise<void> {
  expect(download.suggestedFilename()).toMatch(/\.xlsx$/i);
  const filePath = await download.path();
  expect(filePath).toBeTruthy();
  if (filePath) {
    expect(fs.statSync(filePath).size).toBeGreaterThan(0);
  }
}

test.describe('BecaWork UAT - Báo cáo Quy trình & Test Tool (File 2 - Sheets 2..6)', { tag: ['@module:uat-wf-reports', '@becawork', '@ui'] }, () => {
  let reportsPage: BecaWorkUatWfReportsPage;

  test.beforeEach(async ({ page }) => {
    reportsPage = new BecaWorkUatWfReportsPage(page);
  });

  test('[TC_UAT_WF2_RPT_01_01]: Portal Báo cáo — Kiểm tra sidebar Báo cáo của tôi, Bảng báo cáo và danh sách dashboard', async ({ page }) => {
    await reportsPage.openReportDashboardHome();
    for (const group of UAT_WF2_REPORT_EXPECTED.sidebarGroups) {
      await expect(reportsPage.getSidebarText(group)).toBeVisible();
    }

    await reportsPage.openReportDashboardList();
    for (const card of UAT_WF2_REPORT_EXPECTED.dashboardCards) {
      await expect(reportsPage.mainContent.getByText(card, { exact: false }).first()).toBeVisible();
    }
    await expect(page).toHaveURL(/\/report\/reportdashboardlist/);
  });

  test('[TC_UAT_WF2_RPT_02_01]: [Sheet 6 - BCNP02] Báo cáo đơn xin nghỉ phép hiển thị đầy đủ bảng ngày nghỉ và hồ sơ nhân sự', async ({ page }) => {
    await reportsPage.openReportRoute(
      UAT_WF2_REPORT_URLS.leaveReportDashboard,
      reportsPage.getTableHeader('FullName'),
    );
    for (const col of UAT_WF2_REPORT_EXPECTED.leaveReportColumns) {
      await expect(reportsPage.getTableHeader(col)).toBeVisible();
    }
    await expect(reportsPage.visibleTableRows.first()).toBeVisible();
    await expect(page).toHaveURL(/\/report\/reportdashboards\//);
  });

  test('[TC_UAT_WF2_RPT_02_02]: [Sheet 6 - BCNP03/04] Kiểm tra màn hình Báo cáo Nghỉ phép & Làm thêm giờ đơn lẻ', async ({ page }) => {
    await reportsPage.openReportRoute(UAT_WF2_REPORT_URLS.leaveReportItem, reportsPage.mainContent);
    await expect(page).toHaveURL(/\/report\/reports\//);
    await expect(reportsPage.mainContent).toBeVisible();

    await reportsPage.openReportRoute(UAT_WF2_REPORT_URLS.overtimeReportItem, reportsPage.mainContent);
    await expect(page).toHaveURL(/\/report\/reports\//);
    await expect(reportsPage.mainContent).toBeVisible();
  });

  test('[TC_UAT_WF2_RPT_03_01]: [Sheet 4/5 - BCXL02/04] Bảng báo cáo User Workflows — Kiểm tra cột dữ liệu, phân trang và Xuất Excel', async ({ page }) => {
    await reportsPage.openReportRoute(
      UAT_WF2_REPORT_URLS.userWorkflowsDashboard,
      reportsPage.getTableHeader('WorkflowCode'),
    );
    for (const col of UAT_WF2_REPORT_EXPECTED.userWorkflowsColumns) {
      await expect(reportsPage.getTableHeader(col)).toBeVisible();
    }
    await expect(reportsPage.visibleTableRows.first()).toBeVisible();

    await reportsPage.goToSecondPage();
    await expect(reportsPage.visibleTableRows.first()).toBeVisible();

    const download = await reportsPage.downloadReportExcel();
    await assertValidExcelDownload(download);
    await expect(page).toHaveURL(/\/report\/reportdashboards\//);
  });

  test('[TC_UAT_WF2_RPT_03_02]: [Sheet 4/5/6 - BCXL01/BCNP01] Admin > Thiết kế báo cáo & Bảng báo cáo hiển thị danh mục báo cáo cấu hình', async ({ page }) => {
    await reportsPage.openReportRoute(
      UAT_WF2_REPORT_URLS.adminReports,
      reportsPage.getTableHeader('Tiêu đề'),
    );
    await expect(reportsPage.getTableHeader('Ngày tạo')).toBeVisible();
    for (const title of UAT_WF2_REPORT_EXPECTED.adminReportTitles) {
      await expect(reportsPage.mainContent.getByText(title, { exact: false }).first()).toBeVisible();
    }

    await reportsPage.openReportRoute(UAT_WF2_REPORT_URLS.adminReportDashboards, reportsPage.visibleTableRows.first());
    await expect(reportsPage.mainContent.getByText('Báo cáo đơn xin nghỉ phép', { exact: false }).first()).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/reportdesign\/reportdashboards/);
  });

  test('[TC_UAT_WF2_RPT_04_01]: [Sheet 2/4/5/6] Đối chiếu phân quyền đa tài khoản & nhóm báo cáo eOffice VNTT chuyên biệt', async () => {
    test.skip(true, 'Blocked: so sánh phân quyền báo cáo cần đa tài khoản và một số báo cáo eOffice VNTT chưa triển khai trên UAT');
  });

  test('[TC_UAT_WF2_TT_01_01]: [Sheet 3 - TT01] Test Tool chuyển đổi dữ liệu từ hệ thống Vũ Thảo sang BecaWork', async () => {
    test.skip(true, 'Blocked: Test Tool migration eOffice -> BecaWork nằm ngoài phân hệ web của tài khoản UAT duydd1');
  });
});
