import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Download, Locator, Page } from '@playwright/test';
import { BecaWorkHomePage } from './becawork-home.page';
import { UAT_LIBRARY_TEST_DATA, UAT_LIBRARY_URLS, getHomeAuthCredentials } from '../test-data/becawork-uat-library.data';

export class BecaWorkUatLibraryPage extends BecaWorkHomePage {
  readonly searchInput: Locator;
  readonly addNewButton: Locator;
  readonly deleteToolbarButton: Locator;
  readonly starToolbarButton: Locator;
  readonly moveToolbarButton: Locator;
  readonly moreToolbarButton: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.locator('#searchContent');
    this.addNewButton = page.getByRole('button', { name: 'Thêm mới' }).first();
    this.deleteToolbarButton = page.getByRole('button', { name: 'Xóa', exact: true }).first();
    this.starToolbarButton = page.getByRole('button', { name: 'Đánh dấu sao', exact: true }).first();
    this.moveToolbarButton = page.getByRole('button', { name: 'Di chuyển', exact: true }).first();
    this.moreToolbarButton = page.getByRole('button', { name: 'Khác', exact: true }).first();
  }

  async openMyDrive(): Promise<void> {
    await this.ensurePortalSession(UAT_LIBRARY_URLS.myDrive, this.searchInput, getHomeAuthCredentials());
  }

  getSidebarItem(label: string): Locator {
    return this.page.locator('.ant-menu-item', { hasText: label }).first();
  }

  getContentHeaderTitle(): Locator {
    return this.page.locator('.beca-card-header-title__text').first();
  }

  getRowByName(name: string): Locator {
    return this.page.locator('.file-row-wrapper', { hasText: name }).first();
  }

  getAutoRows(prefix: string): Locator {
    return this.page.locator('.file-row-wrapper', { hasText: prefix });
  }

  getCreateFolderModal(): Locator {
    return this.page
      .locator('.ant-modal-content:visible')
      .filter({ has: this.page.locator('#name') })
      .last();
  }

  getConfirmDeleteModal(): Locator {
    return this.page
      .locator('.ant-modal-content:visible')
      .filter({ hasText: /xóa|vĩnh viễn|chắc chắn/i })
      .last();
  }

  getUploadModal(): Locator {
    return this.page
      .locator('.ant-modal-content:visible')
      .filter({ has: this.page.locator('input[type="file"]') })
      .last();
  }

  getShareModal(): Locator {
    return this.page
      .locator('.ant-modal-content:visible')
      .filter({ hasText: /Chia sẻ|Quyền|Chọn/i })
      .last();
  }

  getMoveModal(): Locator {
    return this.page
      .locator('.ant-modal-content:visible')
      .filter({ hasText: /Di chuyển/i })
      .last();
  }

  async openSidebarView(label: string): Promise<void> {
    const item = this.getSidebarItem(label);
    await item.waitFor({ state: 'visible', timeout: 10000 });
    await item.click();
    await this.getContentHeaderTitle().waitFor({ state: 'visible', timeout: 10000 });
  }

  async openAddNewMenuItem(itemLabel: string): Promise<void> {
    await this.addNewButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.addNewButton.click();
    const menuItem = this.page.locator('.ant-dropdown:visible .ant-dropdown-menu-item', { hasText: itemLabel }).first();
    await menuItem.waitFor({ state: 'visible', timeout: 5000 });
    await menuItem.click();
  }

  async createFolder(folderName: string): Promise<void> {
    await this.openAddNewMenuItem('Tạo mới thư mục');
    const modal = this.getCreateFolderModal();
    const nameInput = modal.locator('#name');
    await nameInput.waitFor({ state: 'visible', timeout: 10000 });
    await nameInput.fill(folderName);
    await modal.getByRole('button', { name: 'Thêm', exact: true }).click();
    await this.getRowByName(folderName).waitFor({ state: 'visible', timeout: 15000 });
  }

  async openFolderByDoubleClick(folderName: string): Promise<void> {
    const row = this.getRowByName(folderName);
    await row.waitFor({ state: 'visible', timeout: 10000 });
    await row.locator('.name-text, span').filter({ hasText: folderName }).first().dblclick();
    await this.page.getByText(folderName).first().waitFor({ state: 'visible', timeout: 10000 });
  }

  createTempSampleFile(fileBaseName: string, content: string = 'BecaWork Library UAT sample content'): string {
    const filePath = path.join(os.tmpdir(), `${fileBaseName}.txt`);
    fs.writeFileSync(filePath, content, 'utf8');
    return filePath;
  }

  async uploadFile(localFilePath: string, expectedFileName: string): Promise<void> {
    await this.openAddNewMenuItem('Tải tập tin');
    const modal = this.getUploadModal();
    const fileInput = modal.locator('input[type="file"]').first();
    await fileInput.waitFor({ state: 'attached', timeout: 10000 });
    await fileInput.setInputFiles(localFilePath);
    await this.getRowByName(expectedFileName).waitFor({ state: 'visible', timeout: 20000 });
    await this.closeAllVisibleModals();
  }

  async selectRowCheckbox(name: string): Promise<void> {
    const row = this.getRowByName(name);
    await row.waitFor({ state: 'visible', timeout: 10000 });
    await row.hover();
    await row.locator('.ant-checkbox-wrapper').first().click({ force: true });
    await this.deleteToolbarButton.waitFor({ state: 'visible', timeout: 5000 });
  }

  async openRowDropdownMenu(name: string): Promise<Locator> {
    const row = this.getRowByName(name);
    await row.waitFor({ state: 'visible', timeout: 10000 });
    await row.hover();
    await row.locator('.ant-dropdown-trigger').last().click();
    const dropdown = this.page.locator('.ant-dropdown:visible').last();
    await dropdown.waitFor({ state: 'visible', timeout: 5000 });
    return dropdown;
  }

  async renameItemViaRowMenu(currentName: string, newName: string): Promise<void> {
    const dropdown = await this.openRowDropdownMenu(currentName);
    await dropdown.locator('.ant-dropdown-menu-item', { hasText: 'Chỉnh sửa thông tin' }).first().click();
    const modal = this.getCreateFolderModal();
    const input = modal.locator('#name');
    await input.waitFor({ state: 'visible', timeout: 10000 });
    await input.fill(newName);
    await modal.getByRole('button', { name: /Cập nhật|Lưu/i }).first().click();
    await this.getRowByName(newName).waitFor({ state: 'visible', timeout: 15000 });
  }

  async triggerDownloadFromRowMenu(name: string): Promise<Download> {
    const dropdown = await this.openRowDropdownMenu(name);
    const downloadPromise = this.page.waitForEvent('download', { timeout: 15000 });
    await dropdown.locator('.ant-dropdown-menu-item', { hasText: 'Tải xuống' }).first().click();
    return downloadPromise;
  }

  async starItem(name: string): Promise<void> {
    await this.selectRowCheckbox(name);
    await this.starToolbarButton.click();
    await this.page.waitForResponse((res) => res.url().includes('Star') || res.status() === 200, { timeout: 5000 }).catch(() => {});
  }

  async moveItemIntoFolder(sourceName: string, targetFolderName: string): Promise<void> {
    await this.selectRowCheckbox(sourceName);
    await this.moveToolbarButton.click();
    const moveModal = this.getMoveModal();
    await moveModal.waitFor({ state: 'visible', timeout: 10000 });
    await moveModal.locator('.ant-spin-spinning').waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
    const targetEntry = moveModal.getByText(targetFolderName, { exact: false }).first();
    if ((await targetEntry.count()) === 0) {
      const myDriveArrow = moveModal
        .locator('.ant-list-item', { hasText: 'Drive của tôi' })
        .locator('.move-icon')
        .first();
      await myDriveArrow.waitFor({ state: 'visible', timeout: 5000 });
      await myDriveArrow.click();
      await moveModal.locator('.ant-spin-spinning').waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
    }
    await targetEntry.waitFor({ state: 'visible', timeout: 10000 });
    await targetEntry.click();
    await moveModal.getByRole('button', { name: /Di chuyển|Đồng ý|OK|Lưu/i }).last().click();
    await this.getRowByName(sourceName).waitFor({ state: 'hidden', timeout: 15000 });
  }

  async deleteItemByCheckbox(name: string): Promise<string> {
    await this.selectRowCheckbox(name);
    await this.deleteToolbarButton.click();
    const confirmModal = this.getConfirmDeleteModal();
    await confirmModal.waitFor({ state: 'visible', timeout: 5000 });
    const confirmText = await confirmModal.innerText();
    await confirmModal.locator('button', { hasText: /^Xóa$|Đồng ý|OK/i }).last().click();
    await this.getRowByName(name).waitFor({ state: 'hidden', timeout: 15000 });
    return confirmText;
  }

  async searchLibrary(keyword: string): Promise<void> {
    await this.searchInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.searchInput.fill(keyword);
    await this.searchInput.press('Enter');
  }

  async closeAllVisibleModals(): Promise<void> {
    for (let i = 0; i < 4; i++) {
      const closeBtn = this.page.locator('.ant-modal-close:visible').last();
      if ((await closeBtn.count()) === 0) break;
      await closeBtn.click({ timeout: 2000 }).catch(() => {});
      await closeBtn.waitFor({ state: 'hidden', timeout: 2000 }).catch(() => {});
    }
  }

  async cleanupAutoLibraryItems(): Promise<void> {
    await this.closeAllVisibleModals();
    await this.openMyDrive();
    const prefixes = [UAT_LIBRARY_TEST_DATA.folderPrefix, UAT_LIBRARY_TEST_DATA.filePrefix];
    for (const prefix of prefixes) {
      for (let attempt = 0; attempt < 8; attempt++) {
        const row = this.getAutoRows(prefix).first();
        const count = await row.count().catch(() => 0);
        if (count === 0) break;
        const text = (await row.locator('.name-text').first().innerText().catch(() => '')).trim();
        await row.hover();
        await row.locator('.ant-checkbox-wrapper').first().click({ force: true });
        await this.deleteToolbarButton.waitFor({ state: 'visible', timeout: 5000 });
        await this.deleteToolbarButton.click();
        const confirmModal = this.getConfirmDeleteModal();
        await confirmModal.waitFor({ state: 'visible', timeout: 5000 });
        await confirmModal.locator('button', { hasText: /^Xóa$|Đồng ý|OK/i }).last().click();
        if (text) {
          await this.getRowByName(text).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
        }
      }
    }
  }
}

