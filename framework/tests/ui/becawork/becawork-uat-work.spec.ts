import fs from 'node:fs';
import { test, expect } from '../../../fixtures/base.fixture';
import { BecaWorkUatWorkPage } from '../../../pages/becawork-uat-work.page';
import {
  UAT_WORK_TEST_DATA,
  UAT_WORK_URLS,
  buildWorkTraceableTitle,
} from '../../../test-data/becawork-uat-work.data';

const SHARED_AUTH_FILE = 'artifacts/.becawork-shared-auth.json';

test.use({
  viewport: { width: 1920, height: 1080 },
  ...(fs.existsSync(SHARED_AUTH_FILE) ? { storageState: SHARED_AUTH_FILE } : {}),
});

test.describe('BecaWork UAT - Phân hệ Công việc (File 1 - Sheet 5)', { tag: ['@module:uat-work', '@becawork', '@ui'] }, () => {
  let workPage: BecaWorkUatWorkPage;
  let shouldCleanupSandbox: boolean;

  test.beforeEach(async ({ page }) => {
    workPage = new BecaWorkUatWorkPage(page);
    shouldCleanupSandbox = false;
  });

  test.afterEach(async () => {
    await workPage.closeAllVisibleModals().catch(() => {});
    if (shouldCleanupSandbox) {
      await workPage.cleanupSandboxAutoTasks(UAT_WORK_TEST_DATA.taskPrefix);
    }
  });

  test('TC_UAT_WORK_01_01: Trang chủ Công việc hiển thị danh sách và bộ lọc', async ({ page }) => {
    await workPage.openWorkHome();
    await expect(workPage.homeHeading).toBeVisible();
    await expect(page.getByRole('button', { name: 'Lọc' }).first()).toBeVisible();
  });

  test('TC_UAT_WORK_02_01: Tạo công việc cha trong dự án sandbox và mở xem chi tiết', async () => {
    shouldCleanupSandbox = true;
    const taskTitle = buildWorkTraceableTitle('parent');

    await workPage.openSandboxProject();
    await workPage.submitCreateTask(taskTitle);
    await expect(workPage.getTaskLinkByTitle(taskTitle)).toBeVisible();

    const detailModal = await workPage.openTaskDetail(taskTitle);
    await expect(detailModal.getByText(taskTitle).first()).toBeVisible();
    await expect(detailModal.getByText('Mới').first()).toBeVisible();
  });

  test('TC_UAT_WORK_02_02: Kiểm tra validation bắt buộc nhập Tiêu đề khi tạo công việc', async () => {
    await workPage.openSandboxProject();
    const errorExplain = await workPage.submitCreateTaskExpectValidationError('');
    await expect(errorExplain).toBeVisible();
  });

  test('TC_UAT_WORK_02_03: Tạo công việc con trong chi tiết công việc cha', async () => {
    shouldCleanupSandbox = true;
    const parentTitle = buildWorkTraceableTitle('has_sub');
    const subTitle = `${parentTitle}${UAT_WORK_TEST_DATA.subtaskSuffix}`;

    await workPage.openSandboxProject();
    await workPage.submitCreateTask(parentTitle);

    const detailModal = await workPage.openTaskDetail(parentTitle);
    await workPage.createSubtaskOnOpenedTask(subTitle);
    await expect(detailModal.getByText(subTitle).first()).toBeVisible();
  });

  test('TC_UAT_WORK_02_04: Chỉnh sửa công việc cá nhân đã tạo và lưu tiêu đề mới', async () => {
    shouldCleanupSandbox = true;
    const originalTitle = buildWorkTraceableTitle('edit');
    const editedTitle = `${originalTitle}${UAT_WORK_TEST_DATA.editedSuffix}`;

    await workPage.openSandboxProject();
    await workPage.submitCreateTask(originalTitle);

    const detailModal = await workPage.openTaskDetail(originalTitle);
    await workPage.editOpenedTaskTitle(editedTitle);
    await expect(detailModal.getByText(editedTitle).first()).toBeVisible();

    await workPage.closeAllVisibleModals();
    await expect(workPage.getTaskLinkByTitle(editedTitle)).toBeVisible();
  });

  test('TC_UAT_WORK_02_05: Xóa công việc cha có kèm công việc con và xác nhận xóa thành công', async ({ page }) => {
    shouldCleanupSandbox = true;
    const parentTitle = buildWorkTraceableTitle('del_tree');
    const subTitle = `${parentTitle}${UAT_WORK_TEST_DATA.subtaskSuffix}`;

    await workPage.openSandboxProject();
    await workPage.submitCreateTask(parentTitle);
    await workPage.openTaskDetail(parentTitle);
    await workPage.createSubtaskOnOpenedTask(subTitle);

    const confirmText = await workPage.deleteOpenedTask();
    expect(confirmText).toMatch(/Bạn có chắc chắn muốn xóa/i);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await workPage.addTaskButton.waitFor({ state: 'visible', timeout: 15000 });
    await expect(workPage.getTaskLinkByTitle(parentTitle)).toHaveCount(0);
    await expect(workPage.getTaskLinkByTitle(subTitle)).toHaveCount(0);
  });

  test('TC_UAT_WORK_02_06: Cập nhật trạng thái công việc theo luồng quy trình dự án', async () => {
    test.skip(
      true,
      'Blocked: Tài khoản duydd1 không có quyền AdminPage để cấu hình sơ đồ nhiều trạng thái và kiểm tra chuyển đổi giữa nhiều role trên dự án sandbox 290097 (hiện chỉ có 1 trạng thái "Mới").',
    );
  });

  test('TC_UAT_WORK_02_07: Mở chi tiết công việc để kiểm tra điều khiển % Tiến độ', async () => {
    shouldCleanupSandbox = true;
    const taskTitle = buildWorkTraceableTitle('progress');

    await workPage.openSandboxProject();
    await workPage.submitCreateTask(taskTitle);
    const detailModal = await workPage.openTaskDetail(taskTitle);
    await workPage.getDetailExpandButton().first().click();

    await expect(workPage.getDetailProgressSlider()).toBeVisible();
    await expect(detailModal.getByText('Tiến độ', { exact: true }).first()).toBeVisible();
  });

  test('TC_UAT_WORK_02_08: Công việc cha hiển thị vùng tiến độ tổng hợp cùng công việc con', async () => {
    shouldCleanupSandbox = true;
    const parentTitle = buildWorkTraceableTitle('parent_prog');
    const subTitle = `${parentTitle}${UAT_WORK_TEST_DATA.subtaskSuffix}`;

    await workPage.openSandboxProject();
    await workPage.submitCreateTask(parentTitle);
    const detailModal = await workPage.openTaskDetail(parentTitle);
    await workPage.createSubtaskOnOpenedTask(subTitle);
    await workPage.getDetailExpandButton().first().click();

    await expect(workPage.getDetailProgressSlider()).toBeVisible();
    await expect(detailModal.getByText(subTitle).first()).toBeVisible();
  });

  test('TC_UAT_WORK_02_09: Mở tab Log Time và nút LogTime trong chi tiết công việc', async ({ page }) => {
    shouldCleanupSandbox = true;
    const taskTitle = buildWorkTraceableTitle('logtime');

    await workPage.openSandboxProject();
    await workPage.submitCreateTask(taskTitle);
    await workPage.openTaskDetail(taskTitle);

    await workPage.getDetailTab('Log Time').click();
    await expect(workPage.getDetailLogTimeButton()).toBeVisible();
    await workPage.getDetailLogTimeButton().click();
    await expect(page.locator('.ant-modal-wrap:visible')).toHaveCount(2);
  });

  test('TC_UAT_WORK_02_10: Công việc của tôi > Tab Xử lý', async ({ page }) => {
    await workPage.openWorkRoute(UAT_WORK_URLS.mywork, page.getByText('Xử lý').first());
    const tab = page.getByText('Xử lý', { exact: false }).first();
    await expect(tab).toBeVisible();
    await tab.click();
    await expect(page).toHaveURL(/\/work\/mywork/);
  });

  test('TC_UAT_WORK_02_11: Công việc của tôi > Tab Theo dõi', async ({ page }) => {
    await workPage.openWorkRoute(UAT_WORK_URLS.mywork, page.getByText('Theo dõi').first());
    const tab = page.getByText('Theo dõi', { exact: false }).first();
    await expect(tab).toBeVisible();
    await tab.click();
    await expect(page).toHaveURL(/\/work\/mywork/);
  });

  test('TC_UAT_WORK_02_12: Công việc của tôi > Tab Việc giao', async ({ page }) => {
    await workPage.openWorkRoute(UAT_WORK_URLS.mywork, page.getByText('Việc giao').first());
    const tab = page.getByText('Việc giao', { exact: false }).first();
    await expect(tab).toBeVisible();
    await tab.click();
    await expect(page).toHaveURL(/\/work\/mywork/);
  });

  test('TC_UAT_WORK_02_13: Công việc của tôi > Tab Phối hợp', async () => {
    test.skip(
      true,
      'Blocked: Giao diện /work/mywork thực tế hiện tại chỉ hiển thị 4 tab ("Xử lý", "Theo dõi", "Việc giao", "Việc đã xử lý"), không có tab "Phối hợp" như kịch bản UAT cũ.',
    );
  });

  test('TC_UAT_WORK_02_14: Công việc của tôi > Tab Việc đã xử lý', async ({ page }) => {
    await workPage.openWorkRoute(UAT_WORK_URLS.mywork, page.getByText('Việc đã xử lý').first());
    const tab = page.getByText('Việc đã xử lý', { exact: false }).first();
    await expect(tab).toBeVisible();
    await tab.click();
    await expect(page).toHaveURL(/\/work\/mywork/);
  });

  test('TC_UAT_WORK_02_15: Kiểm tra tab Báo cáo biểu đồ công việc trong dự án', async () => {
    await workPage.openSandboxProject();
    await workPage.selectProjectTab('Báo cáo');
    await expect(workPage.getProjectTab('Báo cáo')).toHaveClass(/ant-tabs-tab-active/);
  });

  test('TC_UAT_WORK_02_16: Tìm kiếm tên công việc trên ô tìm kiếm của dự án', async () => {
    shouldCleanupSandbox = true;
    const taskTitle = buildWorkTraceableTitle('search');

    await workPage.openSandboxProject();
    await workPage.submitCreateTask(taskTitle);

    await workPage.searchTasksInProject(taskTitle);
    await expect(workPage.taskSearchInput).toHaveValue(taskTitle);
    await expect(workPage.getTaskLinkByTitle(taskTitle)).toBeVisible();
  });

  test('TC_UAT_WORK_03_01: Danh sách công việc — Mở và kiểm tra các tiêu chí Bộ lọc', async () => {
    await workPage.openSandboxProject();
    const popover = await workPage.openToolbarFilterPopover();
    for (const label of UAT_WORK_TEST_DATA.filterLabels) {
      await expect(popover.getByText(label, { exact: false }).first()).toBeVisible();
    }
  });

  test('TC_UAT_WORK_03_02: Kiểm tra chức năng Xuất Excel / Tải mẫu Excel trong dự án', async () => {
    await workPage.openSandboxProject();
    const popover = await workPage.openToolbarExcelPopover();
    await expect(popover.getByText('Xuất danh sách công việc').first()).toBeVisible();
    await expect(popover.getByText('Tải mẫu Excel').first()).toBeVisible();
  });

  test('TC_UAT_WORK_03_03: Tính năng In danh sách công việc', async () => {
    test.skip(
      true,
      'Blocked: Không thể tự động hóa xác nhận hộp thoại In của hệ điều hành (OS native print dialog) trong Playwright.',
    );
  });

  test('TC_UAT_WORK_03_04: Kanban — Hiển thị bảng Kanban và công việc đã tạo theo trạng thái', async ({ page }) => {
    shouldCleanupSandbox = true;
    const taskTitle = buildWorkTraceableTitle('kanban');

    await workPage.openSandboxProject();
    await workPage.submitCreateTask(taskTitle);

    await workPage.selectProjectTab('Kanban');
    await expect(workPage.getProjectTab('Kanban')).toHaveClass(/ant-tabs-tab-active/);
    await expect(page.getByText(taskTitle).first()).toBeVisible();
  });

  test('TC_UAT_WORK_03_05: Kanban — Kéo thả chuyển trạng thái hợp lệ và không hợp lệ', async () => {
    test.skip(
      true,
      'Blocked: Cần quyền quản lý quy trình dự án với >= 2 trạng thái chuyển tiếp để kiểm chứng kéo thả hợp lệ/không hợp lệ trên Kanban.',
    );
  });

  test('TC_UAT_WORK_03_06: Lịch công việc — Kiểm tra chế độ xem lịch trong phân hệ Công việc', async () => {
    test.skip(
      true,
      'Blocked: Giao diện NewLook của work.vntts.vn hiện hiển thị 4 tab chính ("Công việc", "Kanban", "Báo cáo", "GanttChart"), không còn mục menu riêng "Lịch công việc".',
    );
  });

  test('TC_UAT_WORK_03_07: Gantt Chart — Hiển thị biểu đồ Gantt theo công việc dự án', async () => {
    await workPage.openSandboxProject();
    await workPage.selectProjectTab('GanttChart');
    await expect(workPage.getProjectTab('GanttChart')).toHaveClass(/ant-tabs-tab-active/);
    await expect(workPage.getGanttContainer()).toBeVisible();
  });

  test('TC_UAT_WORK_04_01: Quản lý TimeSheet — Hiển thị bảng TimeSheet cá nhân và nút Logtime', async ({ page }) => {
    await workPage.openWorkRoute(UAT_WORK_URLS.timesheet, page.getByRole('button', { name: 'Logtime' }).first());
    await expect(page.getByText('TimeSheet').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Logtime' }).first()).toBeVisible();
  });

  test('TC_UAT_WORK_04_02: Báo cáo chi tiết Logtime — Kiểm tra trang Tổng thời gian logtime và nút Xuất Excel', async ({ page }) => {
    await workPage.openWorkRoute(
      UAT_WORK_URLS.reportTimesheetTotal,
      page.getByRole('button', { name: 'Xuất Excel' }).first(),
    );
    await expect(page.getByRole('button', { name: 'Xuất Excel' }).first()).toBeVisible();
  });

  test('TC_UAT_WORK_05_01: Báo cáo quá trình xử lý công việc — Lọc và nút Xuất Excel', async ({ page }) => {
    await workPage.openWorkRoute(
      UAT_WORK_URLS.reportByDate,
      page.getByRole('button', { name: 'Xuất Excel' }).first(),
    );
    await expect(page.getByRole('button', { name: 'Lọc' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Xuất Excel' }).first()).toBeVisible();
  });

  test('TC_UAT_WORK_05_02: Báo cáo quá trình thay đổi trạng thái công việc — Kiểm tra trang và Xuất Excel', async ({ page }) => {
    await workPage.openWorkRoute(
      UAT_WORK_URLS.reportStatusProcess,
      page.getByRole('button', { name: 'Xuất Excel' }).first(),
    );
    await expect(page.getByText('Quá trình thay đổi trạng thái công việc').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Xuất Excel' }).first()).toBeVisible();
  });

  test('TC_UAT_WORK_06_01: Thiết lập Dự án — Hiển thị danh sách dự án và sự tồn tại của dự án sandbox', async ({ page }) => {
    await workPage.openWorkRoute(
      UAT_WORK_URLS.settingProject,
      page.getByRole('button', { name: 'Thêm mới' }).first(),
    );
    await expect(page.getByText('Danh sách dự án').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Thêm mới' }).first()).toBeVisible();
    await expect(page.getByText(UAT_WORK_URLS.sandboxProjectName).first()).toBeVisible();
  });

  test('TC_UAT_WORK_06_02: Thiết lập Xóa dự án — Kiểm tra phân quyền xóa dự án của duydd1', async () => {
    test.skip(
      true,
      'Blocked: Tài khoản duydd1 không có quyền AdminPage (API trả Work_CheckUserLoginIsAdminPage: false, UI báo "Bạn chưa được cấp quyền" khi xác nhận xóa dự án).',
    );
  });

  test('TC_UAT_WORK_06_03: Thiết lập Quy trình trạng thái — Kiểm tra trang cấu hình Quy trình', async ({ page }) => {
    await workPage.openWorkRoute(
      UAT_WORK_URLS.settingWorkflow,
      page.getByRole('button', { name: 'Tạo quy trình' }).first(),
    );
    await expect(page.getByRole('button', { name: 'Tạo quy trình' }).first()).toBeVisible();
  });

  test('TC_UAT_WORK_06_04: Thiết lập Phân quyền — Hiển thị đủ 3 nhóm phân quyền và nút Thêm mới', async ({ page }) => {
    await workPage.openWorkRoute(
      UAT_WORK_URLS.permissionUrl,
      page.getByRole('button', { name: 'Thêm mới' }).first(),
    );
    for (const tabText of UAT_WORK_TEST_DATA.permissionTabs) {
      await expect(page.getByRole('button', { name: tabText }).first()).toBeVisible();
    }
    await expect(page.getByRole('button', { name: 'Thêm mới' }).first()).toBeVisible();
  });
});

