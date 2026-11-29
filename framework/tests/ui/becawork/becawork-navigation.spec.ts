import fs from 'node:fs';
import { test, expect } from '../../../fixtures/base.fixture';
import { BecaWorkNavigationPage } from '../../../pages/becawork-navigation.page';
import {
  HOME_EXPECTED_TEXTS,
  PORTAL_URLS,
  PROFILE_MENU_LABELS,
  getHomeAuthCredentials,
} from '../../../test-data/becawork-home.data';

const SHARED_AUTH_FILE = 'artifacts/.becawork-shared-auth.json';

test.use({
  viewport: { width: 1920, height: 1080 },
  ...(fs.existsSync(SHARED_AUTH_FILE) ? { storageState: SHARED_AUTH_FILE } : {}),
});

test.describe('BecaWork - Điều hướng & Tải lại trang (Batch 2)', { tag: ['@module:navigation', '@becawork', '@ui'] }, () => {
  let navPage: BecaWorkNavigationPage;

  test.beforeEach(async ({ page }) => {
    navPage = new BecaWorkNavigationPage(page);
  });

  test.describe('TS_NAV_01 - Thanh điều hướng liên phân hệ & giữ phiên giữa các tab', () => {
    test('[TC_NAV_01_01] Chuyển đổi tuần tự giữa Trang chủ, Quy trình, Chat và Trang cá nhân', { tag: ['@smoke'] }, async ({ page }) => {
      await navPage.gotoHome(PORTAL_URLS.office, getHomeAuthCredentials());
      await expect(page).toHaveURL(/office\.vntts\.vn\/home/i);
      await expect(navPage.greetingBanner).toContainText(HOME_EXPECTED_TEXTS.userDisplayName);

      await navPage.navigateToLeftRailModule('Quy trình');
      await expect(page).toHaveURL(/becawork\.vn\/workflow|workflow\.vntts\.vn\/workflow/i);
      await expect(navPage.activeLeftRailItem).toContainText('Quy trình');
      await expect(navPage.globalSearchInput).toBeVisible();

      await navPage.openChatFromRail();
      await expect(page).toHaveURL(new RegExp(PORTAL_URLS.chat.replace(/^https?:\/\//, ''), 'i'));
      await expect(navPage.activeLeftRailItem).toContainText('Chat');
      await expect(navPage.chatHeaderTitle).toHaveText('Chat');
      await expect(navPage.chatSearchInput).toBeVisible();

      await navPage.openProfilePersonalInfo(PROFILE_MENU_LABELS.personalInfoRegex);
      await expect(page).toHaveURL(/\/profile\/info/i);
      await expect(navPage.profileFullName).toHaveText(HOME_EXPECTED_TEXTS.userDisplayName);
      await expect(navPage.changePasswordLink).toContainText(PROFILE_MENU_LABELS.changePasswordHeading);
    });

    test('[TC_NAV_01_02] Mở Chat, chuyển sang Trang chủ và quay lại Chat vẫn giữ phiên làm việc ổn định', { tag: ['@regression'] }, async ({ page }) => {
      await navPage.gotoHome(PORTAL_URLS.office, getHomeAuthCredentials());

      await navPage.openChatFromRail();
      await expect(page).toHaveURL(/chat\.vntts\.vn\/chat/i);
      await expect(navPage.activeLeftRailItem).toContainText('Chat');
      await expect(navPage.chatSearchInput).toBeVisible();

      await navPage.openHomeFromMoreMenu();
      await expect(page).toHaveURL(/office\.vntts\.vn\/home/i);
      await expect(navPage.greetingBanner).toBeVisible();

      await navPage.openChatFromRail();
      await expect(page).toHaveURL(/chat\.vntts\.vn\/chat/i);
      await expect(navPage.activeLeftRailItem).toContainText('Chat');
      await expect(navPage.chatHeaderTitle).toHaveText('Chat');
      await expect(navPage.chatSearchInput).toBeVisible();
    });
  });

  test.describe('TS_NAV_02 - Làm mới / tải lại dữ liệu trang', () => {
    test('[TC_NAV_02_01] Tải lại trang trên Workflow và Trang chủ giữ nguyên phiên và làm mới dữ liệu sạch sẽ', { tag: ['@regression'] }, async ({ page }) => {
      await navPage.gotoWorkflow(PORTAL_URLS.workflow, getHomeAuthCredentials());
      await expect(navPage.workflowDetailLinks.first()).toBeVisible({ timeout: 20000 });

      await navPage.reloadAndWaitFor(navPage.workflowDetailLinks.first());
      await expect(page).toHaveURL(/workflow\.vntts\.vn\/workflow/i);
      await expect(navPage.globalSearchInput).toBeVisible();
      await expect(navPage.workflowDetailLinks.first()).toBeVisible();

      await navPage.gotoHome(PORTAL_URLS.office, getHomeAuthCredentials());
      await navPage.reloadAndWaitFor(navPage.greetingBanner);
      await expect(page).toHaveURL(/office\.vntts\.vn\/home/i);
      await expect(navPage.greetingBanner).toContainText(HOME_EXPECTED_TEXTS.userDisplayName);
      await expect(navPage.visiblePendingTabs.filter({ hasText: /[1-9]\d*/ }).first()).toBeVisible({ timeout: 20000 });
    });
  });
});

