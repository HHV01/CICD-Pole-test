import fs from 'node:fs';
import { test, expect } from '../../../fixtures/base.fixture';
import { BecaWorkUatLibraryPage } from '../../../pages/becawork-uat-library.page';
import {
  UAT_LIBRARY_TEST_DATA,
  buildLibraryTraceableName,
} from '../../../test-data/becawork-uat-library.data';

const SHARED_AUTH_FILE = 'artifacts/.becawork-shared-auth.json';

test.use({
  viewport: { width: 1920, height: 1080 },
  ...(fs.existsSync(SHARED_AUTH_FILE) ? { storageState: SHARED_AUTH_FILE } : {}),
});

test.describe('BecaWork UAT - Phân hệ Thư viện (File 1 - Sheet 6)', { tag: ['@module:uat-library', '@becawork', '@ui'] }, () => {
  let libraryPage: BecaWorkUatLibraryPage;
  let tempFiles: string[];
  let shouldCleanupDrive: boolean;

  test.beforeEach(async ({ page }) => {
    libraryPage = new BecaWorkUatLibraryPage(page);
    tempFiles = [];
    shouldCleanupDrive = false;
    await libraryPage.openMyDrive();
  });

  test.afterEach(async () => {
    for (const filePath of tempFiles) {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    await libraryPage.closeAllVisibleModals().catch(() => {});
    if (shouldCleanupDrive) {
      await libraryPage.cleanupAutoLibraryItems();
    }
  });

  test('TC_UAT_LIB_01_01: Tạo mới thư mục và tải tập tin vào thư mục', async () => {
    shouldCleanupDrive = true;
    const folderName = buildLibraryTraceableName('folder');
    const fileBase = buildLibraryTraceableName('doc', UAT_LIBRARY_TEST_DATA.filePrefix);
    const localFile = libraryPage.createTempSampleFile(fileBase);
    tempFiles.push(localFile);

    await libraryPage.createFolder(folderName);
    await expect(libraryPage.getRowByName(folderName)).toBeVisible();

    await libraryPage.openFolderByDoubleClick(folderName);
    await libraryPage.uploadFile(localFile, `${fileBase}.txt`);
    await expect(libraryPage.getRowByName(`${fileBase}.txt`)).toBeVisible();
  });

  test('TC_UAT_LIB_01_02: Tạo mới file trực tuyến (Trang tài liệu / Trang tính / Trang trình bày)', async () => {
    test.skip(
      true,
      'Blocked: Menu "Thêm mới" trên library.vntts.vn hiện chỉ có "Tạo mới thư mục", "Tải tập tin", "Tải thư mục"; không có tùy chọn tạo Trang tài liệu / Trang tính / Trang trình bày.',
    );
  });

  test('TC_UAT_LIB_02_01: Chỉnh sửa thông tin thư mục đã tạo', async () => {
    shouldCleanupDrive = true;
    const originalName = buildLibraryTraceableName('rename');
    const editedName = `${originalName}${UAT_LIBRARY_TEST_DATA.editedSuffix}`;

    await libraryPage.createFolder(originalName);
    await libraryPage.renameItemViaRowMenu(originalName, editedName);
    await expect(libraryPage.getRowByName(editedName)).toBeVisible();
  });

  test('TC_UAT_LIB_02_02: Chỉnh sửa nội dung file trực tuyến trên tab mới', async () => {
    test.skip(
      true,
      'Blocked: Chức năng tạo/chỉnh sửa nội dung tài liệu trực tuyến phụ thuộc tích hợp trình soạn thảo ngoài tab và không khả dụng cho file tạo từ Thêm mới.',
    );
  });

  test('TC_UAT_LIB_02_03: Cập nhật phiên bản file đã tải lên', async ({ page }) => {
    shouldCleanupDrive = true;
    const fileBase = buildLibraryTraceableName('ver', UAT_LIBRARY_TEST_DATA.filePrefix);
    const localFile = libraryPage.createTempSampleFile(fileBase);
    tempFiles.push(localFile);

    await libraryPage.uploadFile(localFile, `${fileBase}.txt`);
    const dropdown = await libraryPage.openRowDropdownMenu(`${fileBase}.txt`);
    const updateVerItem = dropdown.locator('.ant-dropdown-menu-item', { hasText: 'Cập nhật phiên bản' }).first();
    await expect(updateVerItem).toBeVisible();
    await updateVerItem.click();
    await expect(page.locator('.ant-modal-content:visible').last()).toBeVisible();
  });

  test('TC_UAT_LIB_02_04: Tải xuống file từ Thư viện', async () => {
    shouldCleanupDrive = true;
    const fileBase = buildLibraryTraceableName('dl', UAT_LIBRARY_TEST_DATA.filePrefix);
    const localFile = libraryPage.createTempSampleFile(fileBase);
    tempFiles.push(localFile);

    await libraryPage.uploadFile(localFile, `${fileBase}.txt`);
    const download = await libraryPage.triggerDownloadFromRowMenu(`${fileBase}.txt`);
    expect(download.suggestedFilename()).toContain(fileBase);
  });

  test('TC_UAT_LIB_02_05: Mở cấu hình Chia sẻ file/thư mục', async () => {
    shouldCleanupDrive = true;
    const folderName = buildLibraryTraceableName('share_ui');

    await libraryPage.createFolder(folderName);
    await libraryPage.selectRowCheckbox(folderName);
    await libraryPage.moreToolbarButton.click();
    await libraryPage.page.locator('.ant-popover:visible button, .ant-popover:visible li, .ant-popover:visible span', { hasText: 'Chia sẻ' }).first().click();

    await expect(libraryPage.getShareModal()).toBeVisible();
  });

  test('TC_UAT_LIB_02_06: Chia sẻ với quyền Chỉnh sửa và xác minh phía người nhận', async () => {
    test.skip(
      true,
      'Blocked: Chỉ có 1 tài khoản duydd1 và tránh phát sinh thông báo chia sẻ sang đồng nghiệp; cần tài khoản người nhận thứ 2 để xác minh quyền Chỉnh sửa.',
    );
  });

  test('TC_UAT_LIB_02_07: Mở Chia sẻ công khai cho thư mục vừa tạo', async ({ page }) => {
    shouldCleanupDrive = true;
    const folderName = buildLibraryTraceableName('public_share');

    await libraryPage.createFolder(folderName);
    const dropdown = await libraryPage.openRowDropdownMenu(folderName);
    const publicShareItem = dropdown.locator('.ant-dropdown-menu-item', { hasText: 'Chia sẻ công khai' }).first();
    await expect(publicShareItem).toBeVisible();
    await publicShareItem.click();
    await expect(page.locator('.ant-modal-content:visible').filter({ hasText: /Chia sẻ|liên kết|link|công khai/i }).last()).toBeVisible();
  });

  test('TC_UAT_LIB_02_08: Chia sẻ kèm ghim thư mục (yêu cầu quyền Admin)', async () => {
    test.skip(
      true,
      'Blocked: Yêu cầu quyền Admin để ghim thư mục chia sẻ và kiểm tra hiển thị ở mục Đã ghim của người dùng nhận.',
    );
  });

  test('TC_UAT_LIB_02_09: Đánh dấu sao thư mục và kiểm tra hiển thị trong Có gắn dấu sao', async () => {
    shouldCleanupDrive = true;
    const folderName = buildLibraryTraceableName('star');

    await libraryPage.createFolder(folderName);
    await libraryPage.starItem(folderName);
    await libraryPage.openSidebarView('Có gắn dấu sao');
    await expect(libraryPage.getRowByName(folderName)).toBeVisible();
  });

  test('TC_UAT_LIB_02_10: Di chuyển thư mục vào một thư mục đích khác', async () => {
    shouldCleanupDrive = true;
    const srcFolder = buildLibraryTraceableName('mv_src');
    const destFolder = buildLibraryTraceableName('mv_dst');

    await libraryPage.createFolder(srcFolder);
    await libraryPage.createFolder(destFolder);
    await libraryPage.moveItemIntoFolder(srcFolder, destFolder);

    await libraryPage.openFolderByDoubleClick(destFolder);
    await expect(libraryPage.getRowByName(srcFolder)).toBeVisible();
  });

  test('TC_UAT_LIB_02_11: Xóa thư mục và xác nhận xóa thành công', async () => {
    shouldCleanupDrive = true;
    const folderName = buildLibraryTraceableName('delete');

    await libraryPage.createFolder(folderName);
    const confirmText = await libraryPage.deleteItemByCheckbox(folderName);
    expect(confirmText).toMatch(/chắc chắn muốn xóa/i);
    await expect(libraryPage.getRowByName(folderName)).toHaveCount(0);
  });

  test('TC_UAT_LIB_03_01: Quản lý danh sách file > Drive của tôi (File của tôi)', async () => {
    await expect(libraryPage.getContentHeaderTitle()).toHaveText(/Drive của tôi/i);
    await expect(libraryPage.addNewButton).toBeVisible();
  });

  test('TC_UAT_LIB_03_02: Quản lý danh sách file > Được chia sẻ với tôi', async () => {
    await libraryPage.openSidebarView('Được chia sẻ với tôi');
    await expect(libraryPage.getContentHeaderTitle()).toHaveText(/Được chia sẻ với tôi/i);
  });

  test('TC_UAT_LIB_03_03: Quản lý danh sách file > Gần đây', async () => {
    await libraryPage.openSidebarView('Gần đây');
    await expect(libraryPage.getContentHeaderTitle()).toHaveText(/Gần đây/i);
  });

  test('TC_UAT_LIB_03_04: Quản lý danh sách file > Có gắn dấu sao', async () => {
    await libraryPage.openSidebarView('Có gắn dấu sao');
    await expect(libraryPage.getContentHeaderTitle()).toHaveText(/Có gắn dấu sao/i);
  });

  test('TC_UAT_LIB_03_05: Quản lý danh sách file > Đã ghim', async () => {
    test.skip(
      true,
      'Blocked: Thanh điều hướng Thư viện hiện tại gồm 5 mục ("Drive của tôi", "Được chia sẻ với tôi", "Gần đây", "Có gắn dấu sao", "Cài đặt"), không có mục "Đã ghim".',
    );
  });

  test('TC_UAT_LIB_03_06: Tìm kiếm tên thư mục trong Thư viện', async () => {
    shouldCleanupDrive = true;
    const folderName = buildLibraryTraceableName('search');

    await libraryPage.createFolder(folderName);
    await libraryPage.searchLibrary(folderName);
    await expect(libraryPage.getRowByName(folderName)).toBeVisible();
  });
});

