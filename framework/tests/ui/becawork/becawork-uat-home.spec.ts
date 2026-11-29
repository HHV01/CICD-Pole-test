import fs from 'node:fs';
import { test, expect } from '../../../fixtures/base.fixture';
import { BecaWorkUatHomePage } from '../../../pages/becawork-uat-home.page';
import {
  UAT_CALENDAR_VIEW_MODES,
  UAT_DOCUMENTARY_SUMMARY_CARDS,
  UAT_HOME_LABELS,
  UAT_PORTAL_URLS,
  UAT_WORKFLOW_SUMMARY_CARDS,
  UAT_WORK_SIDEBAR_ITEMS,
  getHomeAuthCredentials,
} from '../../../test-data/becawork-uat-home.data';

const SHARED_AUTH_FILE = 'artifacts/.becawork-shared-auth.json';

test.use({
  viewport: { width: 1920, height: 1080 },
  ...(fs.existsSync(SHARED_AUTH_FILE) ? { storageState: SHARED_AUTH_FILE } : {}),
});

test.describe('BecaWork UAT - Trang Chủ mở rộng (File 1 - Sheet 1)', { tag: ['@module:uat-home', '@becawork', '@ui'] }, () => {
  let uatHomePage: BecaWorkUatHomePage;

  test.beforeEach(async ({ page }) => {
    uatHomePage = new BecaWorkUatHomePage(page);
  });

  test.describe('TS_UAT_HOME_01 - Lịch cơ quan / Sự kiện', () => {
    test('[TC_UAT_HOME_01_01] Xem lịch ngày hiện tại tại cụm Sự kiện và đối chiếu phân hệ Lịch', { tag: ['@regression'] }, async ({ page }) => {
      await uatHomePage.gotoHome(UAT_PORTAL_URLS.office, getHomeAuthCredentials());
      await uatHomePage.selectCalendarType(UAT_HOME_LABELS.companyCalendar, UAT_HOME_LABELS.calendarLoading);
      await uatHomePage.selectTodayCell(UAT_HOME_LABELS.calendarLoading);

      await expect(uatHomePage.calendarTodayCell).toBeVisible();
      await expect(uatHomePage.calendarLoadingIndicator).toBeHidden();
      await expect(uatHomePage.calendarEventsContainer).toBeVisible();
      await expect(uatHomePage.calendarEventsContainer).toContainText(/\S+/);

      await uatHomePage.gotoCalendarPortal(UAT_PORTAL_URLS.calendar, getHomeAuthCredentials());
      await expect(page).toHaveURL(/calendar\.vntts\.vn\/calendar/i);
      await expect(uatHomePage.sidebarModuleTitle).toHaveText(UAT_HOME_LABELS.calendarModuleTitle);
    });

    test('[TC_UAT_HOME_01_02] Xem lịch ngày quá khứ tại cụm Sự kiện trên Trang chủ', { tag: ['@regression'] }, async () => {
      await uatHomePage.gotoHome(UAT_PORTAL_URLS.office, getHomeAuthCredentials());
      await uatHomePage.selectCalendarType(UAT_HOME_LABELS.companyCalendar, UAT_HOME_LABELS.calendarLoading);
      await uatHomePage.selectPastDayCell(UAT_HOME_LABELS.calendarLoading);

      await expect(uatHomePage.selectedCalendarCell).toBeVisible();
      await expect(uatHomePage.calendarLoadingIndicator).toBeHidden();
      await expect(uatHomePage.calendarEventsContainer).toBeVisible();
      await expect(uatHomePage.calendarEventsContainer).toContainText(
        new RegExp(`${UAT_HOME_LABELS.emptyEventText}|\\S+`)
      );
    });

    test('[TC_UAT_HOME_01_03] Xem lịch ngày tương lai tại cụm Sự kiện trên Trang chủ', { tag: ['@regression'] }, async () => {
      await uatHomePage.gotoHome(UAT_PORTAL_URLS.office, getHomeAuthCredentials());
      await uatHomePage.selectCalendarType(UAT_HOME_LABELS.companyCalendar, UAT_HOME_LABELS.calendarLoading);
      await uatHomePage.selectFutureDayCell(UAT_HOME_LABELS.calendarLoading);

      await expect(uatHomePage.selectedCalendarCell).toBeVisible();
      await expect(uatHomePage.calendarLoadingIndicator).toBeHidden();
      await expect(uatHomePage.calendarEventsContainer).toBeVisible();
      await expect(uatHomePage.calendarEventsContainer).toContainText(
        new RegExp(`${UAT_HOME_LABELS.emptyEventText}|\\S+`)
      );
    });

    test('[TC_UAT_HOME_01_04] Truy cập đầy đủ phân hệ Lịch và kiểm tra chế độ xem Ngày/Tuần/Tháng', { tag: ['@regression'] }, async ({ page }) => {
      await uatHomePage.gotoCalendarPortal(UAT_PORTAL_URLS.calendar, getHomeAuthCredentials());

      await expect(page).toHaveURL(/calendar\.vntts\.vn\/calendar/i);
      await expect(uatHomePage.sidebarModuleTitle).toHaveText(UAT_HOME_LABELS.calendarModuleTitle);
      await expect(uatHomePage.calendarCreateButton).toBeVisible();

      for (const viewMode of UAT_CALENDAR_VIEW_MODES) {
        await expect(uatHomePage.calendarViewOption(viewMode)).toBeVisible();
      }
    });
  });

  test.describe('TS_UAT_HOME_02 - Khu vực Chờ xử lý & liên kết phân hệ', () => {
    test('[TC_UAT_HOME_02_01] Chờ xử lý Quy trình hiển thị số đếm và điều hướng sang thống kê Quy trình', { tag: ['@smoke'] }, async ({ page }) => {
      await uatHomePage.gotoHome(UAT_PORTAL_URLS.office, getHomeAuthCredentials());
      await expect(uatHomePage.pendingTab('Quy trình')).toContainText(/Quy trình\s*\d+/);

      await uatHomePage.navigateToLeftRailModule('Quy trình');
      await expect(page).toHaveURL(/vite-workflow\.becawork\.vn\/workflow|workflow\.vntts\.vn\/workflow/i);

      for (const cardName of UAT_WORKFLOW_SUMMARY_CARDS) {
        await expect(uatHomePage.summaryCardTitle(cardName)).toBeVisible({ timeout: 20000 });
      }
    });

    test('[TC_UAT_HOME_02_02] Chờ xử lý Công việc hiển thị số đếm và điều hướng sang Công việc của tôi', { tag: ['@regression'] }, async ({ page }) => {
      await uatHomePage.gotoHome(UAT_PORTAL_URLS.office, getHomeAuthCredentials());
      await expect(uatHomePage.pendingTab('Công việc')).toContainText(/Công việc\s*\d+/);

      await uatHomePage.navigateToMoreModule('Công việc');
      await expect(page).toHaveURL(new RegExp(UAT_PORTAL_URLS.work.replace(/^https?:\/\//, ''), 'i'));
      await expect(uatHomePage.sidebarModuleTitle).toHaveText(UAT_HOME_LABELS.workModuleTitle);

      for (const itemName of UAT_WORK_SIDEBAR_ITEMS) {
        await expect(uatHomePage.workMenuItem(itemName)).toBeVisible({ timeout: 20000 });
      }
    });

    test('[TC_UAT_HOME_02_03] Chờ xử lý Công văn hiển thị số đếm và điều hướng sang thống kê Công văn', { tag: ['@regression'] }, async ({ page }) => {
      await uatHomePage.gotoHome(UAT_PORTAL_URLS.office, getHomeAuthCredentials());
      await expect(uatHomePage.visiblePendingTabs.filter({ hasText: /[1-9]\d*/ }).first()).toBeVisible({ timeout: 20000 });
      await expect(uatHomePage.pendingTab('Công văn')).toContainText(/Công văn\s*\d+/);

      await uatHomePage.selectPendingTab('Công văn');
      await expect(uatHomePage.activePendingTab).toContainText('Công văn');

      await uatHomePage.navigateToLeftRailModule('Công văn');
      await expect(page).toHaveURL(new RegExp(UAT_PORTAL_URLS.documentary.replace(/^https?:\/\//, ''), 'i'));
      await expect(uatHomePage.sidebarModuleTitle).toHaveText(UAT_HOME_LABELS.documentaryModuleTitle);

      for (const cardName of UAT_DOCUMENTARY_SUMMARY_CARDS) {
        await expect(uatHomePage.summaryCardTitle(cardName)).toBeVisible({ timeout: 20000 });
      }
    });

    test('[TC_UAT_HOME_02_04] Nhấn vào mục chờ xử lý để mở trang chi tiết quy trình ở tab mới', { tag: ['@smoke'] }, async () => {
      await uatHomePage.gotoHome(UAT_PORTAL_URLS.office, getHomeAuthCredentials());
      await expect(uatHomePage.visiblePendingTabs.filter({ hasText: /[1-9]\d*/ }).first()).toBeVisible({ timeout: 20000 });

      await uatHomePage.selectPendingTab('Quy trình');
      await expect(uatHomePage.pendingPaginationSummary).toBeVisible({ timeout: 15000 });

      const detailPage = await uatHomePage.openFirstPendingWorkflowInNewTab();
      try {
        await expect(detailPage).toHaveURL(/\/workflow\/myworkflow\/detail\/\d+/i);
        await expect(detailPage.locator('.profile-content')).toBeVisible();
      } finally {
        await detailPage.close();
      }
    });
  });

  test.describe('TS_UAT_HOME_03 - Khu vực Hộp thư', () => {
    test('[TC_UAT_HOME_03_01] Kiểm tra khu vực Hộp thư trên Trang chủ hiển thị bộ đếm và trạng thái thư', { tag: ['@regression'] }, async () => {
      await uatHomePage.gotoHome(UAT_PORTAL_URLS.office, getHomeAuthCredentials());

      await expect(uatHomePage.homeEmptyMessageBanner).toBeVisible();
      await uatHomePage.selectPendingTab('Hộp thư');
      await expect(uatHomePage.activePendingTab).toContainText(/Hộp thư\s*\d+/);
      await expect(uatHomePage.pendingEmptyBanner.or(uatHomePage.pendingPaginationSummary).first()).toBeVisible({ timeout: 15000 });
    });

    test('[TC_UAT_HOME_03_02] Truy cập phân hệ Hộp thư qua menu Thêm và xác nhận danh sách Hộp thư đến', { tag: ['@smoke'] }, async ({ page }) => {
      await uatHomePage.gotoHome(UAT_PORTAL_URLS.office, getHomeAuthCredentials());

      await uatHomePage.navigateToMoreModule('Hộp thư');
      await expect(page).toHaveURL(/message\.vntts\.vn\/mail/i);
      await expect(uatHomePage.sidebarModuleTitle).toHaveText(UAT_HOME_LABELS.mailModuleTitle);
      await expect(uatHomePage.mailInboxHeading).toHaveText(UAT_HOME_LABELS.mailInboxTitle);
      await expect(uatHomePage.mailSubjectItems.first()).toBeVisible({ timeout: 20000 });
    });
  });

  test.describe('TS_UAT_HOME_04 - Tin tức & Cập nhật', () => {
    test('[TC_UAT_HOME_04_01] Kiểm tra Tin tức & Cập nhật và mở trang danh sách thông báo', { tag: ['@regression'] }, async ({ page }) => {
      await uatHomePage.gotoHome(UAT_PORTAL_URLS.office, getHomeAuthCredentials());
      await expect(uatHomePage.newsAndUpdatesTitle).toHaveText(UAT_HOME_LABELS.newsCardTitle);

      await uatHomePage.openNewsAndUpdatesFeed();
      await expect(page).toHaveURL(/office\.vntts\.vn\/home\/notifications/i);
      await expect(uatHomePage.notificationsMainContent.first().getByText(UAT_HOME_LABELS.notificationHeading, { exact: true }).first()).toBeVisible();
      await expect(
        uatHomePage.notificationsMainContent.first().locator('span').filter({ hasText: new RegExp(`^${UAT_HOME_LABELS.notificationAllTab}$`) }).first()
      ).toBeVisible();
      await expect(uatHomePage.notificationsMainContent.first().getByText(UAT_HOME_LABELS.notificationUnreadTab).first()).toBeVisible();
      await expect(uatHomePage.notificationsMainContent.first().getByText(UAT_HOME_LABELS.notificationReadAll, { exact: true }).first()).toBeVisible();
      await expect(uatHomePage.notificationFeedEntries.first()).toBeVisible({ timeout: 15000 });
    });
  });
});

