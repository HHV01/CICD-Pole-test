import { type Locator, type Page } from '@playwright/test';
import { BecaWorkHomePage, type HomeCredentials } from './becawork-home.page';

/**
 * Page Object cho bo UAT Trang Chu (File 1 - Sheet 1: BECAWORK_Test_Scenario_UAT_v1.1.xlsx).
 * Ke thua BecaWorkHomePage de tai su dung locator va luong dang nhap SSO.
 */
export class BecaWorkUatHomePage extends BecaWorkHomePage {
  // Mini-calendar (Lich co quan / Su kien)
  readonly calendarCells: Locator;
  readonly calendarTodayCell: Locator;
  readonly selectedCalendarCell: Locator;
  readonly calendarPrevWeekButton: Locator;
  readonly calendarNextWeekButton: Locator;

  // Thong tin chi tiet Cho xu ly / Hop thu / Tin tuc
  readonly firstWorkflowPendingItem: Locator;
  readonly newsAndUpdatesCard: Locator;
  readonly newsAndUpdatesTitle: Locator;
  readonly homeEmptyMessageBanner: Locator;
  readonly notificationsMainContent: Locator;
  readonly notificationFeedEntries: Locator;

  // Cac phan he dich (Lich, Hop thu, Cong van, Cong viec, Quy trinh)
  readonly calendarCreateButton: Locator;
  readonly mailInboxHeading: Locator;
  readonly mailSubjectItems: Locator;

  constructor(page: Page) {
    super(page);

    this.calendarCells = page.locator('.mini-calendar .mc-cell');
    this.calendarTodayCell = page.locator('.mini-calendar .mc-cell--today');
    this.selectedCalendarCell = page.locator('.mini-calendar .mc-cell.mc-cell--selected');
    this.calendarPrevWeekButton = page.locator('.mini-calendar .mc-nav-btn').first();
    this.calendarNextWeekButton = page.locator('.mini-calendar .mc-nav-btn').last();

    this.firstWorkflowPendingItem = this.pendingSection.getByText(/Yêu cầu xử lý/).first();
    this.newsAndUpdatesCard = page.locator('.notification-card').first();
    this.newsAndUpdatesTitle = page.locator('.notification-card__title').first();
    this.homeEmptyMessageBanner = page.getByText('Không có tin nhắn', { exact: true });
    this.notificationsMainContent = page.locator('.beca-content.app-content-custom');
    this.notificationFeedEntries = this.notificationsMainContent.getByText(/\d{2}:\d{2}\s+\d{2}\/\d{2}\/\d{2}/);

    this.calendarCreateButton = page.locator('.new-calendar-page__action--add-button');
    this.mailInboxHeading = page.locator('.beca-menu-title').filter({ hasText: /^Hộp thư đến$/ });
    this.mailSubjectItems = page.locator('.message-title');
  }

  /** Lay locator the thong ke (.scard-title) theo ten muc tren Quy trinh / Cong van. */
  summaryCardTitle(title: string): Locator {
    return this.page.locator('.scard-title').filter({ hasText: title }).first();
  }

  /** Lay locator nut chuyen che do xem Ngay/Tuan/Thang tren phan he Lich. */
  calendarViewOption(viewName: string): Locator {
    return this.page.locator('.calendar-switch-item').filter({ hasText: viewName }).first();
  }

  /** Lay locator muc menu ben trai tren phan he Cong viec. */
  workMenuItem(itemName: string): Locator {
    return this.page.getByText(itemName, { exact: true }).first();
  }

  private async waitCalendarReady(loadingText: string): Promise<void> {
    await this.calendarDropdownTrigger
      .filter({ hasNotText: loadingText })
      .waitFor({ state: 'visible', timeout: 20000 });
  }

  private async selectAdjacentDayCell(loadingText: string, direction: 'past' | 'future'): Promise<void> {
    await this.waitCalendarReady(loadingText);
    const count = await this.calendarCells.count();
    let todayIndex = -1;
    for (let i = 0; i < count; i++) {
      const cls = (await this.calendarCells.nth(i).getAttribute('class')) || '';
      if (cls.includes('mc-cell--today')) {
        todayIndex = i;
        break;
      }
    }

    if (direction === 'past') {
      if (todayIndex > 0) {
        await this.calendarCells.nth(todayIndex - 1).click();
      } else {
        await this.calendarPrevWeekButton.click();
        await this.calendarLoadingIndicator.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
        await this.calendarCells.last().click();
      }
    } else if (todayIndex >= 0 && todayIndex < count - 1) {
      await this.calendarCells.nth(todayIndex + 1).click();
    } else {
      await this.calendarNextWeekButton.click();
      await this.calendarLoadingIndicator.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
      await this.calendarCells.first().click();
    }
    await this.calendarLoadingIndicator.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  }

  /** Cho du lieu mini-calendar san sang va bam chon ngay hien tai. */
  async selectTodayCell(loadingText: string): Promise<void> {
    await this.waitCalendarReady(loadingText);
    await this.calendarTodayCell.click();
    await this.calendarLoadingIndicator.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  }

  /** Chon 1 ngay qua khu trong mini-calendar (lui ve tuan truoc neu hom nay la dau tuan). */
  async selectPastDayCell(loadingText: string): Promise<void> {
    await this.selectAdjacentDayCell(loadingText, 'past');
  }

  /** Chon 1 ngay tuong lai trong mini-calendar (chuyen tuan ke tiep neu hom nay la cuoi tuan). */
  async selectFutureDayCell(loadingText: string): Promise<void> {
    await this.selectAdjacentDayCell(loadingText, 'future');
  }

  /** Mo truc tiep phan he Lich va cho thanh cong cu san sang. */
  async gotoCalendarPortal(calendarUrl: string, credentials?: HomeCredentials): Promise<void> {
    await this.ensurePortalSession(`${calendarUrl}/calendar`, this.calendarCreateButton, credentials);
  }

  /** Nhan vao phieu cho xu ly dau tien va tra ve Page cua tab moi duoc mo. */
  async openFirstPendingWorkflowInNewTab(): Promise<Page> {
    await this.firstWorkflowPendingItem.waitFor({ state: 'visible', timeout: 20000 });
    const popupPromise = this.page.waitForEvent('popup');
    await this.firstWorkflowPendingItem.click();
    const detailPage = await popupPromise;
    await detailPage.waitForLoadState('domcontentloaded');
    await detailPage.locator('.profile-content').waitFor({ state: 'visible', timeout: 25000 });
    return detailPage;
  }

  /** Nhan vao the Tin tuc & Cap nhat de mo danh sach thong bao/tin tuc. */
  async openNewsAndUpdatesFeed(): Promise<void> {
    await this.newsAndUpdatesCard.click();
    await this.page.waitForURL(/\/home\/notifications/i, { timeout: 20000 });
    await this.notificationsMainContent.first().waitFor({ state: 'visible', timeout: 20000 });
    await this.notificationsMainContent.first().getByText('Thông báo', { exact: true }).first().waitFor({
      state: 'visible',
      timeout: 20000,
    });
  }
}

