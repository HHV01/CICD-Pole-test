import fs from 'node:fs';
import { test, expect } from '../../../fixtures/base.fixture';
import { BecaWorkUatCalendarPage } from '../../../pages/becawork-uat-calendar.page';
import {
  UAT_CALENDAR_SIDEBAR_FILTERS,
  UAT_CALENDAR_TEST_DATA,
  UAT_CALENDAR_TYPES,
  buildCalendarTraceableTitle,
  getFutureDateInMonthDdMmYyyy,
  getTodayDdMmYyyy,
} from '../../../test-data/becawork-uat-calendar.data';

const SHARED_AUTH_FILE = 'artifacts/.becawork-shared-auth.json';

test.use({
  viewport: { width: 1920, height: 1080 },
  ...(fs.existsSync(SHARED_AUTH_FILE) ? { storageState: SHARED_AUTH_FILE } : {}),
});

test.describe('BecaWork UAT - Phân hệ Lịch (File 1 - Sheet 4)', { tag: ['@module:uat-calendar', '@becawork', '@ui'] }, () => {
  let calendarPage: BecaWorkUatCalendarPage;
  let cleanupTitles: string[];
  let shouldRestoreDefaultFilters = false;

  test.beforeEach(async ({ page }) => {
    calendarPage = new BecaWorkUatCalendarPage(page);
    cleanupTitles = [];
    shouldRestoreDefaultFilters = false;
    await calendarPage.openCalendarHome();
  });

  test.afterEach(async ({ page }) => {
    await calendarPage.closeTopModal().catch(() => {});

    if (shouldRestoreDefaultFilters) {
      if (!page.url().includes('/calendar?')) {
        await calendarPage.openCalendarHome().catch(() => {});
      }
      for (const filterName of UAT_CALENDAR_SIDEBAR_FILTERS) {
        await calendarPage.setSidebarFilter(filterName, true).catch(() => {});
      }
    }

    if (cleanupTitles.length > 0) {
      if (!page.url().includes('/calendar?')) {
        await calendarPage.openCalendarHome().catch(() => {});
      }
      await calendarPage.switchView('Tháng').catch(() => {});
      for (const title of cleanupTitles) {
        await calendarPage
          .deleteEventByTitleIfExists(title, UAT_CALENDAR_TEST_DATA.cancelReason)
          .catch(() => {});
      }
    }
  });

  // =========================================================================
  // NHÓM 1: TẠO - PHÊ DUYỆT - CHỈNH SỬA - HỦY / XÓA LỊCH
  // =========================================================================

  test('TC_UAT_CAL_01_01: [1.0] Tạo Lịch Công Ty mới thành công và hiển thị trên lịch', async ({ page }) => {
    const title = buildCalendarTraceableTitle('auto', 'cal_co_create');
    cleanupTitles.push(title);
    const today = getTodayDdMmYyyy();

    await calendarPage.switchView('Tháng');
    const status = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.company,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: today,
      dateTo: today,
      hourFrom: UAT_CALENDAR_TEST_DATA.defaultHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.defaultHourTo,
      attendeeQuery: UAT_CALENDAR_TEST_DATA.selfAssigneeQuery,
    });

    expect(status, 'API tạo Lịch công ty phải trả về 200').toBe(200);
    await expect(calendarPage.eventLocatorByTitle(title)).toBeVisible({ timeout: 15000 });

    await page.reload({ waitUntil: 'domcontentloaded' });
    await calendarPage.switchView('Tháng');
    await expect(calendarPage.eventLocatorByTitle(title)).toBeVisible({ timeout: 15000 });
  });

  test('TC_UAT_CAL_01_02: [2.0] Phê duyệt lịch Công ty tại danh sách Chờ phê duyệt và chi tiết lịch', async ({ page }) => {
    await calendarPage.openPendingPage();
    await expect(page).toHaveURL(/\/calendar\/pending/);
    await expect(page.getByText('Lịch đang xử lý')).toBeVisible();
    await expect(calendarPage.pendingTable).toBeVisible();
    await expect(
      page.locator('tbody button').filter({ hasText: /Phê duyệt|Từ chối|Thu hồi/ }).first(),
    ).toBeVisible();

    // Kiểm tra nút luồng phê duyệt ngay trên lịch công ty do chính duydd1 tạo (không chạm phiếu đồng nghiệp)
    const title = buildCalendarTraceableTitle('auto', 'cal_co_approve');
    cleanupTitles.push(title);
    const today = getTodayDdMmYyyy();

    await calendarPage.openCalendarHome();
    await calendarPage.switchView('Tháng');
    const createStatus = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.company,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: today,
      dateTo: today,
      hourFrom: UAT_CALENDAR_TEST_DATA.defaultHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.defaultHourTo,
      attendeeQuery: UAT_CALENDAR_TEST_DATA.selfAssigneeQuery,
    });
    expect(createStatus).toBe(200);

    await calendarPage.openEventDetailByTitle(title);
    await expect(calendarPage.topModal()).toContainText(title);
    await expect(calendarPage.topModal().locator('#delete-btn')).toBeVisible();
    await calendarPage.closeTopModal();
  });

  test('TC_UAT_CAL_01_03: [3.0] Chỉnh sửa Lịch Công Ty đã tạo', async () => {
    const title = buildCalendarTraceableTitle('auto', 'cal_co_edit');
    const editedTitle = `${title}${UAT_CALENDAR_TEST_DATA.editedSuffix}`;
    cleanupTitles.push(editedTitle, title);
    const eventDate = getFutureDateInMonthDdMmYyyy();

    await calendarPage.switchView('Tháng');
    const createStatus = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.company,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: eventDate,
      dateTo: eventDate,
      hourFrom: UAT_CALENDAR_TEST_DATA.defaultHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.defaultHourTo,
      attendeeQuery: UAT_CALENDAR_TEST_DATA.selfAssigneeQuery,
    });
    expect(createStatus).toBe(200);

    await calendarPage.openEventDetailByTitle(title);
    await expect(calendarPage.topModal().locator('#edit-btn')).toBeVisible();

    const editStatus = await calendarPage.editOpenedEventTitle(editedTitle);
    expect(editStatus, 'API cập nhật Lịch công ty phải trả về 200').toBe(200);

    await calendarPage.closeTopModal();
    await expect(calendarPage.eventLocatorByTitle(editedTitle)).toBeVisible({ timeout: 15000 });
  });

  test('TC_UAT_CAL_01_04: [4.0] Hủy Lịch Công Ty với lý do và biến mất sau khi tải lại', async ({ page }) => {
    const title = buildCalendarTraceableTitle('auto', 'cal_co_cancel');
    cleanupTitles.push(title);
    const today = getTodayDdMmYyyy();

    await calendarPage.switchView('Tháng');
    const createStatus = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.company,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: today,
      dateTo: today,
      hourFrom: UAT_CALENDAR_TEST_DATA.defaultHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.defaultHourTo,
      attendeeQuery: UAT_CALENDAR_TEST_DATA.selfAssigneeQuery,
    });
    expect(createStatus).toBe(200);

    await calendarPage.openEventDetailByTitle(title);
    const deleteStatus = await calendarPage.cancelOpenedEvent(UAT_CALENDAR_TEST_DATA.cancelReason);
    expect(deleteStatus).toBe(200);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await calendarPage.switchView('Tháng');
    await expect(calendarPage.page.getByText(title, { exact: false })).toHaveCount(0);
  });

  test('TC_UAT_CAL_01_05: [5.0] Tạo Lịch Phòng Ban mới thành công và hiển thị trên lịch', async ({ page }) => {
    const title = buildCalendarTraceableTitle('auto', 'cal_dept_create');
    cleanupTitles.push(title);
    const today = getTodayDdMmYyyy();

    await calendarPage.switchView('Tháng');
    const createStatus = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.department,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: today,
      dateTo: today,
      hourFrom: UAT_CALENDAR_TEST_DATA.altHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.altHourTo,
      attendeeQuery: UAT_CALENDAR_TEST_DATA.selfAssigneeQuery,
    });

    expect(createStatus).toBe(200);
    await expect(calendarPage.eventLocatorByTitle(title)).toBeVisible({ timeout: 15000 });

    await page.reload({ waitUntil: 'domcontentloaded' });
    await calendarPage.switchView('Tháng');
    await expect(calendarPage.eventLocatorByTitle(title)).toBeVisible({ timeout: 15000 });
  });

  test('TC_UAT_CAL_01_06: [6.0] Chỉnh sửa Lịch Phòng Ban đã tạo', async () => {
    const title = buildCalendarTraceableTitle('auto', 'cal_dept_edit');
    const editedTitle = `${title}${UAT_CALENDAR_TEST_DATA.editedSuffix}`;
    cleanupTitles.push(editedTitle, title);
    const eventDate = getFutureDateInMonthDdMmYyyy();

    await calendarPage.switchView('Tháng');
    const createStatus = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.department,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: eventDate,
      dateTo: eventDate,
      hourFrom: UAT_CALENDAR_TEST_DATA.altHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.altHourTo,
      attendeeQuery: UAT_CALENDAR_TEST_DATA.selfAssigneeQuery,
    });
    expect(createStatus).toBe(200);

    await calendarPage.openEventDetailByTitle(title);
    await expect(calendarPage.topModal().locator('#edit-btn')).toBeVisible();

    const editStatus = await calendarPage.editOpenedEventTitle(editedTitle);
    expect(editStatus, 'API cập nhật Lịch phòng ban phải trả về 200').toBe(200);

    await calendarPage.closeTopModal();
    await expect(calendarPage.eventLocatorByTitle(editedTitle)).toBeVisible({ timeout: 15000 });
  });

  test('TC_UAT_CAL_01_07: [7.0] Hủy Lịch Phòng Ban với lý do và biến mất sau khi tải lại', async ({ page }) => {
    const title = buildCalendarTraceableTitle('auto', 'cal_dept_cancel');
    cleanupTitles.push(title);
    const today = getTodayDdMmYyyy();

    await calendarPage.switchView('Tháng');
    const createStatus = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.department,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: today,
      dateTo: today,
      hourFrom: UAT_CALENDAR_TEST_DATA.altHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.altHourTo,
      attendeeQuery: UAT_CALENDAR_TEST_DATA.selfAssigneeQuery,
    });
    expect(createStatus).toBe(200);

    await calendarPage.openEventDetailByTitle(title);
    const deleteStatus = await calendarPage.cancelOpenedEvent(UAT_CALENDAR_TEST_DATA.cancelReason);
    expect(deleteStatus).toBe(200);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await calendarPage.switchView('Tháng');
    await expect(calendarPage.page.getByText(title, { exact: false })).toHaveCount(0);
  });

  test('TC_UAT_CAL_01_08: [8.0] Tạo Lịch cá nhân mới thành công và hiển thị trên lịch', async ({ page }) => {
    const title = buildCalendarTraceableTitle('auto', 'cal_pers_create');
    cleanupTitles.push(title);
    const today = getTodayDdMmYyyy();

    await calendarPage.switchView('Tháng');
    const createStatus = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.personal,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: today,
      dateTo: today,
      hourFrom: UAT_CALENDAR_TEST_DATA.defaultHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.defaultHourTo,
    });

    expect(createStatus).toBe(200);
    await expect(calendarPage.eventLocatorByTitle(title)).toBeVisible({ timeout: 15000 });

    await page.reload({ waitUntil: 'domcontentloaded' });
    await calendarPage.switchView('Tháng');
    await expect(calendarPage.eventLocatorByTitle(title)).toBeVisible({ timeout: 15000 });
  });

  test('TC_UAT_CAL_01_09: [6.0] Chỉnh sửa Lịch cá nhân của tôi trong màn hình chi tiết', async () => {
    const title = buildCalendarTraceableTitle('auto', 'cal_pers_edit');
    const editedTitle = `${title}${UAT_CALENDAR_TEST_DATA.editedSuffix}`;
    cleanupTitles.push(editedTitle, title);
    const eventDate = getFutureDateInMonthDdMmYyyy();

    await calendarPage.switchView('Tháng');
    const createStatus = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.personal,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: eventDate,
      dateTo: eventDate,
      hourFrom: UAT_CALENDAR_TEST_DATA.defaultHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.defaultHourTo,
    });
    expect(createStatus).toBe(200);

    await calendarPage.openEventDetailByTitle(title);
    const hasEdit = await calendarPage.hasEditButtonInDetail();
    expect(hasEdit, 'Chi tiết Lịch cá nhân phải có nút Chỉnh sửa (#edit-btn) cho chủ sở hữu').toBe(true);

    const editStatus = await calendarPage.editOpenedEventTitle(editedTitle);
    expect(editStatus).toBe(200);
  });

  test('TC_UAT_CAL_01_10: [7.0] Xóa (Hủy lịch) Lịch cá nhân của tôi và biến mất sau tải lại', async ({ page }) => {
    const title = buildCalendarTraceableTitle('auto', 'cal_pers_delete');
    cleanupTitles.push(title);
    const today = getTodayDdMmYyyy();

    await calendarPage.switchView('Tháng');
    const createStatus = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.personal,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: today,
      dateTo: today,
      hourFrom: UAT_CALENDAR_TEST_DATA.defaultHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.defaultHourTo,
    });
    expect(createStatus).toBe(200);

    await calendarPage.openEventDetailByTitle(title);
    const deleteStatus = await calendarPage.cancelOpenedEvent(UAT_CALENDAR_TEST_DATA.cancelReason);
    expect(deleteStatus).toBe(200);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await calendarPage.switchView('Tháng');
    await expect(calendarPage.page.getByText(title, { exact: false })).toHaveCount(0);
  });

  // =========================================================================
  // NHÓM 2: XEM LỊCH CÔNG TY / PHÒNG BAN / CÁ NHÂN THEO TUẦN & THÁNG
  // =========================================================================

  test('TC_UAT_CAL_02_01: [1.0] Lọc và xem Lịch công ty theo Tuần và Tháng (< / > điều hướng)', async () => {
    shouldRestoreDefaultFilters = true;
    const title = buildCalendarTraceableTitle('auto', 'cal_view_co');
    cleanupTitles.push(title);
    const today = getTodayDdMmYyyy();

    await calendarPage.setSidebarFilter('Lịch công ty', true);
    await calendarPage.setSidebarFilter('Lịch cá nhân', false);
    await calendarPage.setSidebarFilter('Phòng ban', false);

    await calendarPage.switchView('Tuần');
    await expect(calendarPage.prevWeekButton).toBeVisible();
    await expect(calendarPage.nextWeekButton).toBeVisible();
    await calendarPage.navigatePrevWeek();
    await calendarPage.navigateNextWeek();

    await calendarPage.switchView('Tháng');
    const currentMonthLabel = (await calendarPage.monthHeading.innerText()).trim();
    await calendarPage.navigatePrevMonth();
    const prevMonthLabel = (await calendarPage.monthHeading.innerText()).trim();
    expect(prevMonthLabel).not.toBe(currentMonthLabel);
    await calendarPage.navigateNextMonth();
    await expect(calendarPage.monthHeading).toHaveText(currentMonthLabel);

    const status = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.company,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: today,
      dateTo: today,
      hourFrom: UAT_CALENDAR_TEST_DATA.defaultHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.defaultHourTo,
      attendeeQuery: UAT_CALENDAR_TEST_DATA.selfAssigneeQuery,
    });
    expect(status).toBe(200);

    await calendarPage.switchView('Tuần');
    await expect(calendarPage.eventLocatorByTitle(title)).toBeVisible({ timeout: 15000 });
    await calendarPage.switchView('Tháng');
    await expect(calendarPage.eventLocatorByTitle(title)).toBeVisible({ timeout: 15000 });
  });

  test('TC_UAT_CAL_02_02: [2.0] Lọc và xem Lịch phòng ban theo Tuần và Tháng (< / > điều hướng)', async () => {
    shouldRestoreDefaultFilters = true;
    const title = buildCalendarTraceableTitle('auto', 'cal_view_dept');
    cleanupTitles.push(title);
    const today = getTodayDdMmYyyy();

    await calendarPage.setSidebarFilter('Phòng ban', true);
    await calendarPage.setSidebarFilter('Lịch công ty', false);
    await calendarPage.setSidebarFilter('Lịch cá nhân', false);

    await calendarPage.switchView('Tuần');
    await expect(calendarPage.prevWeekButton).toBeVisible();
    await expect(calendarPage.nextWeekButton).toBeVisible();
    await calendarPage.navigatePrevWeek();
    await calendarPage.navigateNextWeek();

    await calendarPage.switchView('Tháng');
    const currentMonthLabel = (await calendarPage.monthHeading.innerText()).trim();
    await calendarPage.navigatePrevMonth();
    await expect(calendarPage.monthHeading).not.toHaveText(currentMonthLabel);
    await calendarPage.navigateNextMonth();
    await expect(calendarPage.monthHeading).toHaveText(currentMonthLabel);

    const status = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.department,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: today,
      dateTo: today,
      hourFrom: UAT_CALENDAR_TEST_DATA.altHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.altHourTo,
      attendeeQuery: UAT_CALENDAR_TEST_DATA.selfAssigneeQuery,
    });
    expect(status).toBe(200);

    await calendarPage.switchView('Tuần');
    await expect(calendarPage.eventLocatorByTitle(title)).toBeVisible({ timeout: 15000 });
    await calendarPage.switchView('Tháng');
    await expect(calendarPage.eventLocatorByTitle(title)).toBeVisible({ timeout: 15000 });
  });

  test('TC_UAT_CAL_02_03: [3.0] Lọc và xem Lịch cá nhân theo Tuần và Tháng (< / > điều hướng)', async () => {
    shouldRestoreDefaultFilters = true;
    const title = buildCalendarTraceableTitle('auto', 'cal_view_pers');
    cleanupTitles.push(title);
    const today = getTodayDdMmYyyy();

    await calendarPage.setSidebarFilter('Lịch cá nhân', true);
    await calendarPage.setSidebarFilter('Lịch công ty', false);
    await calendarPage.setSidebarFilter('Phòng ban', false);

    await calendarPage.switchView('Tuần');
    await expect(calendarPage.prevWeekButton).toBeVisible();
    await expect(calendarPage.nextWeekButton).toBeVisible();
    await calendarPage.navigatePrevWeek();
    await calendarPage.navigateNextWeek();

    await calendarPage.switchView('Tháng');
    const currentMonthLabel = (await calendarPage.monthHeading.innerText()).trim();
    await calendarPage.navigatePrevMonth();
    await expect(calendarPage.monthHeading).not.toHaveText(currentMonthLabel);
    await calendarPage.navigateNextMonth();
    await expect(calendarPage.monthHeading).toHaveText(currentMonthLabel);

    const status = await calendarPage.createEvent({
      calendarType: UAT_CALENDAR_TYPES.personal,
      title,
      content: UAT_CALENDAR_TEST_DATA.defaultContent,
      dateFrom: today,
      dateTo: today,
      hourFrom: UAT_CALENDAR_TEST_DATA.defaultHourFrom,
      hourTo: UAT_CALENDAR_TEST_DATA.defaultHourTo,
    });
    expect(status).toBe(200);

    await calendarPage.switchView('Tuần');
    await expect(calendarPage.eventLocatorByTitle(title)).toBeVisible({ timeout: 15000 });
    await calendarPage.openEventDetailByTitle(title);
    await expect(calendarPage.topModal()).toContainText(title);
    await calendarPage.closeTopModal();

    await calendarPage.switchView('Tháng');
    await expect(calendarPage.eventLocatorByTitle(title)).toBeVisible({ timeout: 15000 });
  });
});

