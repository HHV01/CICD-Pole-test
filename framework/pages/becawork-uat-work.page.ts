import { Locator, Page } from '@playwright/test';
import { BecaWorkHomePage } from './becawork-home.page';
import { UAT_WORK_URLS, getHomeAuthCredentials } from '../test-data/becawork-uat-work.data';

export class BecaWorkUatWorkPage extends BecaWorkHomePage {
  readonly homeHeading: Locator;
  readonly addTaskButton: Locator;
  readonly taskSearchInput: Locator;
  readonly toolbarPopoverButtons: Locator;
  readonly loadingSpinners: Locator;
  readonly toastMessages: Locator;

  constructor(page: Page) {
    super(page);
    this.homeHeading = page.getByText('Công việc', { exact: true }).first();
    this.addTaskButton = page.locator('.w-btn-add-newlook').first();
    this.taskSearchInput = page.getByPlaceholder('Tìm theo tiêu đề công việc').first();
    this.toolbarPopoverButtons = page.locator('.w-container-newlook button.beca-popover, button.beca-popover');
    this.loadingSpinners = page.locator('.ant-spin-spinning');
    this.toastMessages = page.locator('.ant-message-notice-content, .ant-notification-notice-message');
  }

  async openWorkHome(): Promise<void> {
    await this.ensurePortalSession(UAT_WORK_URLS.home, this.homeHeading, getHomeAuthCredentials());
  }

  async openSandboxProject(): Promise<void> {
    await this.ensurePortalSession(UAT_WORK_URLS.sandboxProjectUrl, this.addTaskButton, getHomeAuthCredentials());
  }

  async openWorkRoute(url: string, readyLocator?: Locator): Promise<void> {
    await this.ensurePortalSession(url, readyLocator ?? this.homeHeading, getHomeAuthCredentials());
  }

  getTaskFormModal(): Locator {
    return this.page
      .locator('.ant-modal-content:visible')
      .filter({ has: this.page.locator('[id$="_Tieude"]') })
      .last();
  }

  getTaskDetailModal(): Locator {
    return this.page
      .locator('.ant-modal-content:visible')
      .filter({ has: this.page.locator('.btn-option-work') })
      .last();
  }

  getTaskLinkByTitle(title: string): Locator {
    return this.page.locator('a[href*="workId="]', { hasText: title }).first();
  }

  getAnySandboxAutoTaskLinks(prefix: string): Locator {
    return this.page.locator('a[href*="workId="]', { hasText: prefix });
  }

  getProjectTab(tabName: string): Locator {
    return this.page.locator('.ant-tabs-tab', { hasText: tabName }).first();
  }

  getKanbanCards(): Locator {
    return this.page.locator('.ant-card, [data-rbd-droppable-id]');
  }

  getGanttContainer(): Locator {
    return this.page.locator('[class*="gantt"], canvas, svg').first();
  }

  getVisiblePopover(): Locator {
    return this.page.locator('.ant-popover:visible').last();
  }

  getSubtaskAddButtonInDetail(): Locator {
    return this.getTaskDetailModal().locator('button.w-100:has(svg path[d="M6 12h12M12 18V6"])').first();
  }

  getDetailStatusSelect(): Locator {
    return this.getTaskDetailModal().locator('.ant-select.beca-select.w-100').first();
  }

  getDetailProgressSlider(): Locator {
    return this.getTaskDetailModal().locator('.slider-progress').first();
  }

  getDetailExpandButton(): Locator {
    return this.getTaskDetailModal().getByRole('button', { name: /Mở rộng|Thu gọn/ });
  }

  getDetailTab(tabName: 'Bình luận' | 'Lịch sử cập nhật' | 'Log Time'): Locator {
    return this.getTaskDetailModal().getByRole('tab', { name: tabName });
  }

  getDetailLogTimeButton(): Locator {
    return this.getTaskDetailModal().getByRole('button', { name: 'LogTime' });
  }

  getSidebarMenuItem(label: string): Locator {
    return this.page.locator('.ant-menu-item', { hasText: label }).first();
  }

  getSidebarSubmenuTitle(label: string): Locator {
    return this.page.locator('.ant-menu-submenu-title', { hasText: label }).first();
  }

  async selectProjectTab(tabName: string): Promise<void> {
    const tab = this.getProjectTab(tabName);
    await tab.waitFor({ state: 'visible', timeout: 10000 });
    await tab.click();
  }

  async openCreateTaskModal(): Promise<Locator> {
    await this.addTaskButton.waitFor({ state: 'visible', timeout: 15000 });
    await this.addTaskButton.click();
    const modal = this.getTaskFormModal();
    await modal.locator('[id$="_Tieude"]').first().waitFor({ state: 'visible', timeout: 10000 });
    return modal;
  }

  async submitCreateTask(title: string): Promise<void> {
    const modal = await this.openCreateTaskModal();
    await modal.locator('[id$="_Tieude"]').first().fill(title);
    await modal.getByRole('button', { name: 'Thêm', exact: true }).click();
    await this.getTaskLinkByTitle(title).waitFor({ state: 'visible', timeout: 15000 });
  }

  async submitCreateTaskExpectValidationError(title?: string): Promise<Locator> {
    const modal = await this.openCreateTaskModal();
    if (title !== undefined) {
      await modal.locator('[id$="_Tieude"]').first().fill(title);
    }
    await modal.getByRole('button', { name: 'Thêm', exact: true }).click();
    return modal.locator('.ant-form-item-explain-error').first();
  }

  async openTaskDetail(title: string): Promise<Locator> {
    const link = this.getTaskLinkByTitle(title);
    await link.waitFor({ state: 'visible', timeout: 15000 });
    await link.click();
    const modal = this.getTaskDetailModal();
    await modal.locator('.btn-option-work').first().waitFor({ state: 'visible', timeout: 10000 });
    return modal;
  }

  async createSubtaskOnOpenedTask(subTitle: string): Promise<void> {
    const plusBtn = this.getSubtaskAddButtonInDetail();
    await plusBtn.waitFor({ state: 'visible', timeout: 10000 });
    await plusBtn.click();
    const subModal = this.getTaskFormModal();
    await subModal.locator('[id$="_Tieude"]').first().waitFor({ state: 'visible', timeout: 10000 });
    await subModal.locator('[id$="_Tieude"]').first().fill(subTitle);
    await subModal.getByRole('button', { name: 'Thêm', exact: true }).click();
    await this.getTaskDetailModal().getByText(subTitle).first().waitFor({ state: 'visible', timeout: 15000 });
  }

  async editOpenedTaskTitle(newTitle: string): Promise<void> {
    const detail = this.getTaskDetailModal();
    await detail.locator('.btn-option-work').first().click();
    const editBtn = this.page.locator('.ant-dropdown:visible .ant-dropdown-menu-item button', { hasText: 'Chỉnh sửa' }).first();
    await editBtn.waitFor({ state: 'visible', timeout: 5000 });
    await editBtn.click();
    const editModal = this.getTaskFormModal();
    const titleInput = editModal.locator('[id$="_Tieude"]').first();
    await titleInput.waitFor({ state: 'visible', timeout: 10000 });
    await titleInput.fill(newTitle);
    await editModal.getByRole('button', { name: 'Lưu', exact: true }).click();
    await this.getTaskDetailModal().getByText(newTitle).first().waitFor({ state: 'visible', timeout: 15000 });
  }

  async deleteOpenedTask(): Promise<string> {
    const detail = this.getTaskDetailModal();
    await detail.locator('.btn-option-work').first().click();
    const delBtn = this.page.locator('.ant-dropdown:visible .ant-dropdown-menu-item button', { hasText: 'Xóa' }).first();
    await delBtn.waitFor({ state: 'visible', timeout: 5000 });
    await delBtn.click();
    const confirmPopover = this.page.locator('.ant-popover:visible').last();
    await confirmPopover.waitFor({ state: 'visible', timeout: 5000 });
    const popoverText = await confirmPopover.innerText();
    await confirmPopover.locator('button', { hasText: 'Đồng ý' }).first().click();
    await this.page.getByText('Xóa thành công').waitFor({ state: 'visible', timeout: 10000 });
    return popoverText;
  }

  async searchTasksInProject(query: string): Promise<void> {
    await this.taskSearchInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.taskSearchInput.fill(query);
    await this.taskSearchInput.press('Enter');
  }

  async openToolbarFilterPopover(): Promise<Locator> {
    await this.toolbarPopoverButtons.nth(0).waitFor({ state: 'visible', timeout: 10000 });
    await this.toolbarPopoverButtons.nth(0).click();
    const popover = this.getVisiblePopover();
    await popover.waitFor({ state: 'visible', timeout: 5000 });
    return popover;
  }

  async openToolbarExcelPopover(): Promise<Locator> {
    await this.toolbarPopoverButtons.nth(1).waitFor({ state: 'visible', timeout: 10000 });
    await this.toolbarPopoverButtons.nth(1).click();
    const popover = this.getVisiblePopover();
    await popover.waitFor({ state: 'visible', timeout: 5000 });
    return popover;
  }

  async closeAllVisibleModals(): Promise<void> {
    for (let i = 0; i < 4; i++) {
      const closeBtns = this.page.locator('.ant-modal-close:visible');
      const count = await closeBtns.count();
      if (count === 0) break;
      await closeBtns.last().click({ timeout: 2000 }).catch(() => {});
      await closeBtns.last().waitFor({ state: 'hidden', timeout: 2000 }).catch(() => {});
    }
  }

  async cleanupSandboxAutoTasks(prefix: string): Promise<void> {
    await this.closeAllVisibleModals();
    if (!this.page.url().includes(`/work/newlook/${UAT_WORK_URLS.sandboxProjectId}`)) {
      await this.page.goto(UAT_WORK_URLS.sandboxProjectUrl, { waitUntil: 'domcontentloaded' }).catch(() => {});
    }
    const listTab = this.getProjectTab('Công việc');
    if (await listTab.isVisible().catch(() => false)) {
      await listTab.click().catch(() => {});
      await this.page.locator('.ant-tabs-tabpane-active .react-kanban-column-header').first().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    }
    const ready = await this.addTaskButton.isVisible().catch(() => false);
    if (!ready) {
      await this.addTaskButton.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    }

    for (let attempt = 0; attempt < 8; attempt++) {
      const nextTask = this.page.locator(`.ant-tabs-tabpane-active a[href*="workId="]`, { hasText: prefix }).first();
      const count = await nextTask.count().catch(() => 0);
      if (count === 0) break;
      await nextTask.click();
      await this.getTaskDetailModal().locator('.btn-option-work').first().waitFor({ state: 'visible', timeout: 10000 });
      await this.deleteOpenedTask();
      await this.page.reload({ waitUntil: 'domcontentloaded' });
      if (await listTab.isVisible().catch(() => false)) {
        await listTab.click().catch(() => {});
        await this.page.locator('.ant-tabs-tabpane-active .react-kanban-column-header').first().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      }
      await this.addTaskButton.waitFor({ state: 'visible', timeout: 10000 });
    }
  }
}

