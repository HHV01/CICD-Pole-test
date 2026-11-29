import type { Locator, Page } from '@playwright/test';
import { BecaWorkHomePage } from './becawork-home.page';
import {
  UAT_CALENDAR_TYPES,
  UAT_CALENDAR_URLS,
  getHomeAuthCredentials,
} from '../test-data/becawork-uat-calendar.data';

export type CalendarViewType = 'Ngày' | 'Tuần' | 'Tháng';

export interface CalendarCreateEventPayload {
  calendarType: string;
  title: string;
  content: string;
  dateFrom: string;
  dateTo: string;
  hourFrom: string;
  hourTo: string;
  attendeeQuery?: string;
}

export class BecaWorkUatCalendarPage extends BecaWorkHomePage {
  readonly viewSwitchItems: Locator;
  readonly createButton: Locator;
  readonly activeDropdownItems: Locator;
  readonly loadingSpinner: Locator;
  readonly monthHeading: Locator;
  readonly prevMonthButton: Locator;
  readonly nextMonthButton: Locator;
  readonly prevWeekButton: Locator;
  readonly nextWeekButton: Locator;
  readonly sidebarFilterCheckboxes: Locator;
  readonly pendingMenuLink: Locator;

  readonly visibleModals: Locator;
  readonly eventNameInput: Locator;
  readonly contentEditor: Locator;
  readonly eventDateFromInput: Locator;
  readonly eventDateToInput: Locator;
  readonly eventHourFromInput: Locator;
  readonly eventHourToInput: Locator;
  readonly attendeeInput: Locator;
  readonly submitEventButton: Locator;
  readonly editEventButton: Locator;
  readonly deleteEventButton: Locator;

  readonly pendingTable: Locator;
  readonly pendingRows: Locator;

  constructor(page: Page) {
    super(page);
    this.viewSwitchItems = page.locator('.calendar-switch-item');
    this.createButton = page.locator('.new-calendar-page__action--add-button');
    this.activeDropdownItems = page.locator('.ant-dropdown:visible .ant-dropdown-menu-item');
    this.loadingSpinner = page.locator('.ant-spin-spinning');
    this.monthHeading = page.locator('.from-month');
    this.prevMonthButton = page.locator('button[name="previous-month"]');
    this.nextMonthButton = page.locator('button[name="next-month"]');
    this.prevWeekButton = page.locator('button[name="previous-week"]');
    this.nextWeekButton = page.locator('button[name="next-week"]');
    this.sidebarFilterCheckboxes = page.locator('.select-calendar-list__list-item--item--checkbox');
    this.pendingMenuLink = page.getByText('Chờ phê duyệt', { exact: false });

    this.visibleModals = page.locator('.ant-modal:visible');
    this.eventNameInput = page.locator('#newWorkflowForm_eventName');
    this.contentEditor = page.locator('.ant-modal:visible .ProseMirror').first();
    this.eventDateFromInput = page.locator('#newWorkflowForm_eventTimeFrom');
    this.eventDateToInput = page.locator('#newWorkflowForm_eventTimeTo');
    this.eventHourFromInput = page.locator('#newWorkflowForm_eventHourFrom');
    this.eventHourToInput = page.locator('#newWorkflowForm_eventHourTo');
    this.attendeeInput = page.locator('#newWorkflowForm_listReciptionPeople');
    this.submitEventButton = page.locator('#add-btn');
    this.editEventButton = page.locator('#edit-btn');
    this.deleteEventButton = page.locator('#delete-btn');

    this.pendingTable = page.locator('table').first();
    this.pendingRows = page.locator('tbody tr:not(.ant-table-measure-row)');
  }

  async openCalendarHome(): Promise<void> {
    await this.ensurePortalSession(
      UAT_CALENDAR_URLS.home,
      this.createButton,
      getHomeAuthCredentials(),
    );
    await this.waitForCalendarLoaded();
  }

  async waitForCalendarLoaded(): Promise<void> {
    await this.viewSwitchItems.first().waitFor({ state: 'visible', timeout: 20000 });
    await this.loadingSpinner.waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});
  }

  async switchView(view: CalendarViewType): Promise<void> {
    const indexMap: Record<CalendarViewType, number> = {
      'Ngày': 0,
      'Tuần': 1,
      'Tháng': 2,
    };
    const responsePromise = this.page
      .waitForResponse((r) => r.url().includes('GetDynamicCalendar'), { timeout: 15000 })
      .catch(() => null);
    await this.viewSwitchItems.nth(indexMap[view]).click();
    await responsePromise;
    await this.waitForCalendarLoaded();
  }

  async navigatePrevMonth(): Promise<void> {
    const responsePromise = this.page
      .waitForResponse((r) => r.url().includes('GetDynamicCalendar'), { timeout: 15000 })
      .catch(() => null);
    await this.prevMonthButton.click();
    await responsePromise;
    await this.waitForCalendarLoaded();
  }

  async navigateNextMonth(): Promise<void> {
    const responsePromise = this.page
      .waitForResponse((r) => r.url().includes('GetDynamicCalendar'), { timeout: 15000 })
      .catch(() => null);
    await this.nextMonthButton.click();
    await responsePromise;
    await this.waitForCalendarLoaded();
  }

  async navigatePrevWeek(): Promise<void> {
    const responsePromise = this.page
      .waitForResponse((r) => r.url().includes('GetDynamicCalendar'), { timeout: 15000 })
      .catch(() => null);
    await this.prevWeekButton.click();
    await responsePromise;
    await this.waitForCalendarLoaded();
  }

  async navigateNextWeek(): Promise<void> {
    const responsePromise = this.page
      .waitForResponse((r) => r.url().includes('GetDynamicCalendar'), { timeout: 15000 })
      .catch(() => null);
    await this.nextWeekButton.click();
    await responsePromise;
    await this.waitForCalendarLoaded();
  }

  sidebarCheckboxByLabel(label: string): Locator {
    return this.sidebarFilterCheckboxes.filter({ hasText: label }).first();
  }

  async isSidebarFilterChecked(label: string): Promise<boolean> {
    const input = this.sidebarCheckboxByLabel(label).locator('input[type="checkbox"]');
    return input.isChecked();
  }

  async setSidebarFilter(label: string, checked: boolean): Promise<void> {
    const current = await this.isSidebarFilterChecked(label);
    if (current === checked) {
      return;
    }
    const updatePromise = this.page
      .waitForResponse((r) => r.url().includes('UpdatePersonalMenu'), { timeout: 10000 })
      .catch(() => null);
    await this.sidebarCheckboxByLabel(label).click();
    await updatePromise;
    await this.waitForCalendarLoaded();
  }

  async openCreateMenu(): Promise<string[]> {
    await this.createButton.click();
    await this.activeDropdownItems.first().waitFor({ state: 'visible', timeout: 8000 });
    return this.activeDropdownItems.allInnerTexts();
  }

  async openCreateEventModal(calendarType: string): Promise<void> {
    await this.createButton.click();
    await this.activeDropdownItems.first().waitFor({ state: 'visible', timeout: 8000 });
    await this.activeDropdownItems.filter({ hasText: calendarType }).first().click();
    await this.eventNameInput.waitFor({ state: 'visible', timeout: 15000 });
  }

  async fillHourSelect(input: Locator, hourText: string): Promise<void> {
    await input.click();
    await input.fill(hourText);
    await this.page.keyboard.press('Enter');
  }

  async selectAttendee(query: string): Promise<void> {
    await this.attendeeInput.click();
    await this.attendeeInput.fill(query);
    const option = this.page
      .locator('.ant-select-dropdown:visible .ant-select-item-option')
      .filter({ hasText: query })
      .first();
    await option.waitFor({ state: 'visible', timeout: 10000 });
    await option.click();
    await this.page.keyboard.press('Escape');
  }

  async createEvent(payload: CalendarCreateEventPayload): Promise<number> {
    await this.openCreateEventModal(payload.calendarType);
    await this.eventNameInput.fill(payload.title);
    await this.contentEditor.click();
    await this.contentEditor.fill(payload.content);

    await this.eventDateFromInput.fill(payload.dateFrom);
    await this.page.keyboard.press('Enter');
    await this.eventDateToInput.fill(payload.dateTo);
    await this.page.keyboard.press('Enter');

    await this.fillHourSelect(this.eventHourFromInput, payload.hourFrom);
    await this.fillHourSelect(this.eventHourToInput, payload.hourTo);

    if (payload.attendeeQuery && payload.calendarType !== UAT_CALENDAR_TYPES.personal) {
      await this.selectAttendee(payload.attendeeQuery);
    }

    const [response] = await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('AddDynamicUserWorkflow'), {
        timeout: 15000,
      }),
      this.submitEventButton.click(),
    ]);

    await this.visibleModals.waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});
    await this.waitForCalendarLoaded();
    return response.status();
  }

  eventLocatorByTitle(title: string): Locator {
    return this.page.getByText(title, { exact: false }).first();
  }

  async countEventsByTitle(title: string): Promise<number> {
    return this.page.getByText(title, { exact: false }).count();
  }

  async openEventDetailByTitle(title: string): Promise<void> {
    const eventItem = this.eventLocatorByTitle(title);
    await eventItem.waitFor({ state: 'visible', timeout: 15000 });
    await eventItem.click();
    await this.visibleModals.last().waitFor({ state: 'visible', timeout: 12000 });
    await this.loadingSpinner.waitFor({ state: 'detached', timeout: 10000 }).catch(() => {});
  }

  topModal(): Locator {
    return this.visibleModals.last();
  }

  async closeTopModal(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      const count = await this.visibleModals.count();
      if (count === 0) break;
      const modal = this.visibleModals.last();
      const closeBtn = modal.locator('.ant-modal-close').first();
      if (await closeBtn.isVisible().catch(() => false)) {
        await closeBtn.click({ timeout: 3000 }).catch(() => {});
      } else {
        await this.page.keyboard.press('Escape');
      }
      await modal.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    }
  }

  async hasEditButtonInDetail(): Promise<boolean> {
    const modal = this.topModal();
    const byId = await modal.locator('#edit-btn').isVisible().catch(() => false);
    if (byId) return true;
    const byText = await modal
      .locator('button:visible')
      .filter({ hasText: /^(sửa|chỉnh sửa)$/i })
      .first()
      .isVisible()
      .catch(() => false);
    return byText;
  }

  async editOpenedEventTitle(newTitle: string): Promise<number> {
    const modal = this.topModal();
    await modal.locator('#edit-btn').click();
    await this.eventNameInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.eventNameInput.fill(newTitle);

    const [response] = await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('updateDynamicUserWorkflow'), {
        timeout: 15000,
      }),
      modal.locator('#add-btn').click(),
    ]);

    await this.waitForCalendarLoaded();
    return response.status();
  }

  async cancelOpenedEvent(reason: string): Promise<number> {
    const detailModal = this.topModal();
    await detailModal.locator('#delete-btn').click();

    const confirmModal = this.visibleModals.last();
    await confirmModal.waitFor({ state: 'visible', timeout: 10000 });
    const reasonField = confirmModal.locator('textarea, input[type="text"]').last();
    await reasonField.waitFor({ state: 'visible', timeout: 8000 });
    await reasonField.fill(reason);

    const [response] = await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('DeleteCalendar'), { timeout: 15000 }),
      confirmModal.locator('button:has-text("Hủy lịch")').last().click(),
    ]);

    await this.visibleModals.waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});
    await this.waitForCalendarLoaded();
    return response.status();
  }

  async deleteEventByTitleIfExists(title: string, reason: string): Promise<void> {
    await this.closeTopModal().catch(() => {});
    const count = await this.countEventsByTitle(title);
    if (count === 0) {
      return;
    }
    await this.openEventDetailByTitle(title);
    const hasDelete = await this.topModal().locator('#delete-btn').isVisible().catch(() => false);
    if (hasDelete) {
      await this.cancelOpenedEvent(reason);
    } else {
      await this.closeTopModal().catch(() => {});
    }
  }

  async openPendingPage(): Promise<void> {
    await this.ensurePortalSession(
      UAT_CALENDAR_URLS.pending,
      this.pendingTable,
      getHomeAuthCredentials(),
    );
    await this.loadingSpinner.waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});
  }
}

