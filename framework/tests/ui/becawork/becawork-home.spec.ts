import fs from 'node:fs';
import { test, expect } from '../../../fixtures/base.fixture';
import { BecaWorkHomePage } from '../../../pages/becawork-home.page';
import {
  HOME_EXPECTED_TEXTS,
  HOME_LEFT_RAIL_MODULES,
  HOME_MORE_MENU_MODULES,
  HOME_PENDING_TABS,
  PORTAL_URLS,
  buildTraceableSearchKeyword,
  getHomeAuthCredentials,
} from '../../../test-data/becawork-home.data';

const SHARED_AUTH_FILE = 'artifacts/.becawork-shared-auth.json';

test.use({
  viewport: { width: 1920, height: 1080 },
  ...(fs.existsSync(SHARED_AUTH_FILE) ? { storageState: SHARED_AUTH_FILE } : {}),
});

test.describe('BecaWork - Trang chủ & Tìm kiếm (Batch 2)', { tag: ['@module:home', '@becawork', '@ui'] }, () => {
  let homePage: BecaWorkHomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new BecaWorkHomePage(page);
  });

  test.describe('TS_HOME_01 - Hiển thị Trang chủ, phân hệ, chờ xử lý, lịch & thông báo', () => {
    test('[TC_HOME_01_01] Kiểm tra hiển thị header, logo và lời chào đúng user sau đăng nhập', { tag: ['@smoke'] }, async ({ page }) => {
      await homePage.gotoHome(PORTAL_URLS.office, getHomeAuthCredentials());

      await expect(page).toHaveURL(/office\.vntts\.vn\/home/i);
      await expect(homePage.logoLink).toBeVisible();
      await expect(homePage.greetingBanner).toBeVisible();
      await expect(homePage.greetingBanner).toHaveText(HOME_EXPECTED_TEXTS.greetingPattern);
      await expect(homePage.greetingBanner).toContainText(HOME_EXPECTED_TEXTS.userDisplayName);
      await expect(homePage.themeButton).toBeVisible();
      await expect(homePage.notificationButton).toBeVisible();
      await expect(homePage.supportButton).toBeVisible();
      await expect(homePage.languageButton).toBeVisible();
      await expect(homePage.profileAvatarTrigger).toBeVisible();
    });

    test('[TC_HOME_01_02] Kiểm tra hiển thị đầy đủ các phân hệ trên thanh điều hướng và menu Thêm', { tag: ['@regression'] }, async () => {
      await homePage.gotoHome(PORTAL_URLS.office, getHomeAuthCredentials());

      const allModules = [...HOME_LEFT_RAIL_MODULES, ...HOME_MORE_MENU_MODULES];
      const leftCount = await homePage.leftRailLinks.count();
      if (leftCount === allModules.length) {
        await expect(homePage.leftRailLinks).toHaveCount(allModules.length);
        for (const moduleName of allModules) {
          await expect(homePage.leftRailLink(moduleName)).toBeVisible();
        }
      } else {
        await expect(homePage.leftRailLinks).toHaveCount(HOME_LEFT_RAIL_MODULES.length);
        for (const moduleName of HOME_LEFT_RAIL_MODULES) {
          await expect(homePage.leftRailLink(moduleName)).toBeVisible();
        }

        await homePage.openMoreMenu();
        await expect(homePage.moreMenuLinks).toHaveCount(HOME_MORE_MENU_MODULES.length);
        for (const moduleName of HOME_MORE_MENU_MODULES) {
          await expect(homePage.moreMenuLink(moduleName)).toBeVisible();
        }
      }
    });

    test('[TC_HOME_01_03] Nhấn phân hệ Công việc từ menu Thêm để điều hướng vào Work', { tag: ['@smoke'] }, async ({ page }) => {
      await homePage.gotoHome(PORTAL_URLS.office, getHomeAuthCredentials());

      await homePage.navigateToMoreModule('Công việc');
      await expect(page).toHaveURL(/work\.vntts\.vn|becawork\.vn\/work|vite-work\.becawork\.vn/i);
    });

    test('[TC_HOME_01_04] Nhấn phân hệ Quy trình từ thanh điều hướng để mở Workflow', { tag: ['@smoke'] }, async ({ page }) => {
      await homePage.gotoHome(PORTAL_URLS.office, getHomeAuthCredentials());

      await homePage.navigateToLeftRailModule('Quy trình');
      await expect(page).toHaveURL(/becawork\.vn\/workflow|workflow\.vntts\.vn\/workflow|vite-workflow\.becawork\.vn/i);
    });

    test('[TC_HOME_01_05] Kiểm tra khu vực Việc chờ xử lý hiển thị bộ đếm số lượng theo phân hệ', { tag: ['@regression'] }, async () => {
      await homePage.gotoHome(PORTAL_URLS.office, getHomeAuthCredentials());

      // Chờ API tải xong bộ đếm thực tế (tránh đọc giá trị 0 thoáng qua lúc mount)
      await expect(homePage.visiblePendingTabs.filter({ hasText: /[1-9]\d*/ }).first()).toBeVisible({ timeout: 20000 });
      await expect(homePage.visiblePendingTabs).toHaveCount(HOME_PENDING_TABS.length);

      for (const tabName of HOME_PENDING_TABS) {
        await expect(homePage.pendingTab(tabName)).toBeVisible();
        await expect(homePage.pendingTab(tabName)).toContainText(new RegExp(`${tabName}\\s*\\d+`));
      }
    });

    test('[TC_HOME_01_06] Chọn tab có mục chờ xử lý và xác nhận hiển thị danh sách dữ liệu', { tag: ['@regression'] }, async () => {
      await homePage.gotoHome(PORTAL_URLS.office, getHomeAuthCredentials());

      const firstPopulatedTab = homePage.visiblePendingTabs.filter({ hasText: /[1-9]\d*/ }).first();
      await expect(firstPopulatedTab).toBeVisible({ timeout: 20000 });

      const tabLabelText = (await firstPopulatedTab.innerText()).replace(/\s+/g, ' ').trim();
      const targetTabName = HOME_PENDING_TABS.find((name) => tabLabelText.includes(name)) ?? 'Quy trình';

      await homePage.selectPendingTab(targetTabName);
      await expect(homePage.activePendingTab).toContainText(targetTabName);
      await expect(homePage.pendingPaginationSummary).toBeVisible({ timeout: 15000 });
      await expect(homePage.pendingEmptyBanner).toBeHidden();
    });

    test('[TC_HOME_01_07] Chọn tab có 0 mục chờ xử lý và xác nhận hiển thị Dữ liệu trống', { tag: ['@regression'] }, async () => {
      await homePage.gotoHome(PORTAL_URLS.office, getHomeAuthCredentials());

      await expect(homePage.visiblePendingTabs.filter({ hasText: /[1-9]\d*/ }).first()).toBeVisible({ timeout: 20000 });
      const zeroTab = homePage.visiblePendingTabs.filter({ hasText: /\b0$/ }).first();
      await expect(zeroTab).toBeVisible();

      const zeroTabText = (await zeroTab.innerText()).replace(/\s+/g, ' ').trim();
      const targetTabName = HOME_PENDING_TABS.find((name) => zeroTabText.includes(name)) ?? 'Công việc';

      await homePage.selectPendingTab(targetTabName);
      await expect(homePage.activePendingTab).toContainText(targetTabName);
      await expect(homePage.pendingEmptyBanner).toBeVisible({ timeout: 15000 });
    });

    test('[TC_HOME_01_08] Chuyển bộ lọc Lịch sự kiện sang Lịch xe VNTT và kiểm tra hiển thị', { tag: ['@regression'] }, async () => {
      await homePage.gotoHome(PORTAL_URLS.office, getHomeAuthCredentials());

      await homePage.selectCalendarType(
        HOME_EXPECTED_TEXTS.vehicleScheduleLabel,
        HOME_EXPECTED_TEXTS.calendarLoadingText
      );

      await expect(homePage.calendarDropdownTrigger).toContainText(HOME_EXPECTED_TEXTS.vehicleScheduleLabel);
      await expect(homePage.calendarLoadingIndicator).toBeHidden();
      await expect(homePage.calendarEventsContainer).toBeVisible();
      await expect(homePage.calendarEventsContainer).toContainText(
        new RegExp(`${HOME_EXPECTED_TEXTS.emptyEventText}|\\S+`)
      );
    });

    test('[TC_HOME_01_09] Nhấn chuông thông báo và kiểm tra mở popover Thông báo', { tag: ['@regression'] }, async () => {
      await homePage.gotoHome(PORTAL_URLS.office, getHomeAuthCredentials());

      await expect(homePage.notificationButton).toBeVisible();
      await expect(homePage.notificationBadgeCount).toBeVisible();
      await expect(homePage.notificationBadgeCount).toHaveAttribute('title', /\d+/);

      await homePage.openNotificationPopover();
      await expect(homePage.openDropdown).toBeVisible();
      await expect(homePage.openDropdown).toContainText(HOME_EXPECTED_TEXTS.notificationHeading);
      await expect(homePage.openDropdown).toContainText(HOME_EXPECTED_TEXTS.notificationAllTab);
      await expect(homePage.openDropdown).toContainText(HOME_EXPECTED_TEXTS.notificationUnreadTab);
    });
  });

  test.describe('TS_QR_01 - Tìm kiếm nội dung toàn cục & Quét mã QR', () => {
    test.skip(
      '[TC_QR_01_01] Quét mã QR code hợp lệ để mở chi tiết phiếu',
      {
        tag: ['@regression'],
        annotation: {
          type: 'blocked',
          description: 'Phiên bản Web không có nút quét mã QR bằng camera trên thanh tìm kiếm (tính năng chỉ có trên Mobile).',
        },
      },
      async () => {}
    );

    test.skip(
      '[TC_QR_01_02] Quét mã QR không thuộc hệ thống hoặc không có quyền xem',
      {
        tag: ['@regression'],
        annotation: {
          type: 'blocked',
          description: 'Phiên bản Web không hỗ trợ camera quét mã QR trên thanh tìm kiếm.',
        },
      },
      async () => {}
    );

    test.skip(
      '[TC_QR_01_03] Từ chối cấp quyền camera khi mở màn hình quét QR',
      {
        tag: ['@regression'],
        annotation: {
          type: 'blocked',
          description: 'Phiên bản Web không có chức năng quét mã QR qua camera.',
        },
      },
      async () => {}
    );

    test('[TC_QR_01_04] Nhập từ khóa nội dung hợp lệ vào thanh tìm kiếm toàn cục và kiểm tra kết quả khớp', { tag: ['@regression'] }, async ({ page }) => {
      await homePage.gotoWorkflow(PORTAL_URLS.workflow, getHomeAuthCredentials());

      const keyword = await homePage.extractFirstWorkflowKeyword();
      await homePage.searchWorkflowGlobal(keyword);

      await expect(page).toHaveURL(/\/workflow\/search/i);
      await expect(homePage.visibleSearchResultRows.first()).toBeVisible();
      await expect(homePage.visibleSearchResultRows.first()).toContainText(keyword);
    });

    test('[TC_QR_01_05] Nhập từ khóa không tồn tại vào thanh tìm kiếm toàn cục và xác nhận trạng thái trống', { tag: ['@regression'] }, async ({ page }) => {
      await homePage.gotoWorkflow(PORTAL_URLS.workflow, getHomeAuthCredentials());

      const missingKeyword = buildTraceableSearchKeyword('tc_qr_05');
      await homePage.searchWorkflowGlobal(missingKeyword);

      await expect(page).toHaveURL(/\/workflow\/search/i);
      await expect(homePage.visibleSearchResultRows).toHaveCount(0);
      await expect(homePage.visibleSearchEmptyState).toBeVisible();
      await expect(homePage.visibleSearchEmptyState).toContainText(HOME_EXPECTED_TEXTS.searchEmptyText);
    });
  });
});

