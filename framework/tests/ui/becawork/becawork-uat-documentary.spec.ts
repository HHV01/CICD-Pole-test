import fs from 'node:fs';
import { test, expect } from '../../../fixtures/base.fixture';
import { BecaWorkUatDocumentaryPage } from '../../../pages/becawork-uat-documentary.page';
import {
  UAT_DOCUMENTARY_COLUMNS,
  UAT_DOCUMENTARY_URLS,
} from '../../../test-data/becawork-uat-documentary.data';

const SHARED_AUTH_FILE = 'artifacts/.becawork-shared-auth.json';

test.use({
  viewport: { width: 1920, height: 1080 },
  ...(fs.existsSync(SHARED_AUTH_FILE) ? { storageState: SHARED_AUTH_FILE } : {}),
});

test.describe('BecaWork UAT - Phân hệ Công Văn (File 1 - Sheet 7)', { tag: ['@module:uat-documentary', '@becawork', '@ui'] }, () => {
  let docPage: BecaWorkUatDocumentaryPage;

  test.beforeEach(async ({ page }) => {
    docPage = new BecaWorkUatDocumentaryPage(page);
  });

  test('TC_UAT_DOC_01_01: Trang chủ Công văn > Hiển thị Cần xử lý và nút Tìm kiếm', async ({ page }) => {
    await docPage.openDocumentaryHome();
    await expect(docPage.getSummaryCard('Cần xử lý')).toBeVisible();
    await expect(docPage.getSummaryCard('Trễ hạn')).toBeVisible();
    await expect(docPage.searchButton).toBeVisible();
    await expect(page).toHaveURL(/documentary\.vntts\.vn\/documentary/);
  });

  test('TC_UAT_DOC_01_02: Trang chủ Công văn > Xem danh sách nội dung công văn cần xử lý (read-only)', async ({ page }) => {
    await docPage.openDocumentaryHome();
    await expect(page.getByText(/VĂN BẢN ĐẾN|Cần xử lý/i).first()).toBeVisible();
  });

  test('TC_UAT_DOC_01_03: Trang chủ > Cần xử lý > Phê duyệt Đồng ý công văn', async () => {
    test.skip(
      true,
      'Blocked: Không thực hiện phê duyệt/từ chối/chia sẻ trên công văn thật của đồng nghiệp tại môi trường UAT bằng tài khoản đơn duydd1.',
    );
  });

  test('TC_UAT_DOC_01_04: Trang chủ > Cần xử lý > Thêm người xử lý (quyền TGĐ/Người lập)', async () => {
    test.skip(
      true,
      'Blocked: Cần quyền Tổng Giám đốc hoặc người lập phiếu trên công văn thật; tránh làm sai lệch luồng công văn hành chính.',
    );
  });

  test('TC_UAT_DOC_01_05: Trang chủ > Cần xử lý > Từ chối công văn', async () => {
    test.skip(
      true,
      'Blocked: Không thực hiện thao tác Từ chối trên công văn thật của hệ thống UAT.',
    );
  });

  test('TC_UAT_DOC_01_06: Trang chủ > Cần xử lý > Chia sẻ công văn', async () => {
    test.skip(
      true,
      'Blocked: Tránh phát sinh chia sẻ/email thông báo sang đồng nghiệp trên công văn thật.',
    );
  });

  test('TC_UAT_DOC_01_07: Trang chủ > Cần xử lý > Thêm tài liệu báo cáo', async () => {
    test.skip(
      true,
      'Blocked: Không đính kèm tệp thử nghiệm vào công văn thật đang chờ xử lý.',
    );
  });

  test('TC_UAT_DOC_01_08: Trang chủ Công văn > Chọn khối Đang theo dõi', async () => {
    await docPage.openDocumentaryHome();
    await docPage.selectSummaryCard('Đang theo dõi');
    await expect(docPage.getSummaryCard('Đang theo dõi')).toBeVisible();
  });

  test('TC_UAT_DOC_01_09: Trang chủ Công văn > Chọn khối Nội bộ', async () => {
    await docPage.openDocumentaryHome();
    await docPage.selectSummaryCard('Nội bộ');
    await expect(docPage.getSummaryCard('Nội bộ')).toBeVisible();
  });

  test('TC_UAT_DOC_02_01: Văn bản đến > Thêm mới văn bản — Kiểm tra đầy đủ trường nhập và nút Lưu/Gửi/Thoát', async ({ page }) => {
    await docPage.openDocumentaryRoute(UAT_DOCUMENTARY_URLS.incomingCreate, docPage.saveButton);
    await expect(docPage.docNumberInput).toBeVisible();
    await expect(docPage.summaryInput).toBeVisible();
    await expect(docPage.saveButton).toBeVisible();
    await expect(docPage.sendButton).toBeVisible();
    await expect(docPage.exitButton).toBeVisible();
    await expect(docPage.chooseFileButton).toBeVisible();
    await expect(page).toHaveURL(/\/documentary\/incoming\/incomingcreate/);
  });

  test('TC_UAT_DOC_02_02: Văn bản đến > Thêm mới - Gửi trình duyệt và đính kèm tệp', async () => {
    test.skip(
      true,
      'Blocked: Không gửi phát hành văn bản đến thật để tránh tạo phiếu không xóa được và gửi thông báo tới lãnh đạo.',
    );
  });

  test('TC_UAT_DOC_02_03: Văn bản đến > Chờ giải quyết (Đang giải quyết) hiển thị đúng các cột dữ liệu', async () => {
    await docPage.openDocumentaryRoute(UAT_DOCUMENTARY_URLS.incomingSolving);
    for (const col of UAT_DOCUMENTARY_COLUMNS.incomingList) {
      await expect(docPage.getTableHeader(col)).toBeVisible();
    }
  });

  test('TC_UAT_DOC_02_04: Văn bản đến > Đã giải quyết hiển thị đúng các cột dữ liệu', async () => {
    await docPage.openDocumentaryRoute(UAT_DOCUMENTARY_URLS.incomingSolved);
    for (const col of UAT_DOCUMENTARY_COLUMNS.incomingList) {
      await expect(docPage.getTableHeader(col)).toBeVisible();
    }
  });

  test('TC_UAT_DOC_02_05: Văn bản đến > Đang lưu hiển thị đúng các cột dữ liệu', async () => {
    await docPage.openDocumentaryRoute(UAT_DOCUMENTARY_URLS.incomingSaved);
    for (const col of UAT_DOCUMENTARY_COLUMNS.incomingList) {
      await expect(docPage.getTableHeader(col)).toBeVisible();
    }
  });

  test('TC_UAT_DOC_02_06: Văn bản đến > Được chia sẻ hiển thị đúng các cột dữ liệu', async () => {
    await docPage.openDocumentaryRoute(UAT_DOCUMENTARY_URLS.incomingShared);
    for (const col of UAT_DOCUMENTARY_COLUMNS.incomingList) {
      await expect(docPage.getTableHeader(col)).toBeVisible();
    }
  });

  test('TC_UAT_DOC_02_07: Văn bản đến > Đang theo dõi hiển thị đúng các cột dữ liệu', async () => {
    await docPage.openDocumentaryRoute(UAT_DOCUMENTARY_URLS.incomingFollowing);
    for (const col of UAT_DOCUMENTARY_COLUMNS.incomingList) {
      await expect(docPage.getTableHeader(col)).toBeVisible();
    }
  });

  test('TC_UAT_DOC_02_08: Văn bản đến > Tất cả hiển thị đúng cột dữ liệu bao gồm Hạn hoàn tất', async () => {
    await docPage.openDocumentaryRoute(UAT_DOCUMENTARY_URLS.incomingAll);
    for (const col of UAT_DOCUMENTARY_COLUMNS.incomingAll) {
      await expect(docPage.getTableHeader(col)).toBeVisible();
    }
  });

  test('TC_UAT_DOC_03_01: Văn bản đi > Thêm mới văn bản đi hiển thị nút Chọn văn bản đi, Lưu, Gửi, Thoát', async ({ page }) => {
    await docPage.openDocumentaryRoute(
      UAT_DOCUMENTARY_URLS.outcomingCreate,
      page.getByRole('button', { name: 'Chọn văn bản đi' }).first(),
    );
    await expect(page.getByRole('button', { name: 'Chọn văn bản đi' }).first()).toBeVisible();
    await expect(docPage.saveButton).toBeVisible();
    await expect(docPage.sendButton).toBeVisible();
    await expect(docPage.exitButton).toBeVisible();
  });

  test('TC_UAT_DOC_03_02: Văn bản đi > Tất cả và Báo cáo văn bản đến hiển thị đúng cấu trúc', async ({ page }) => {
    await docPage.openDocumentaryRoute(UAT_DOCUMENTARY_URLS.outcomingAll);
    await expect(page).toHaveURL(/\/documentary\/outcoming\/outcomingall/);

    await docPage.openDocumentaryRoute(UAT_DOCUMENTARY_URLS.reportIncoming);
    for (const col of UAT_DOCUMENTARY_COLUMNS.reportIncoming) {
      await expect(docPage.getTableHeader(col)).toBeVisible();
    }
  });

  test('TC_UAT_DOC_03_03: Dòng R123–R158 Sheet Công Văn (nội dung copy-paste phân hệ Thư viện)', async () => {
    test.skip(
      true,
      'Blocked: Các dòng R123–R158 trong Sheet Công Văn của tài liệu UAT bị trùng nội dung Thư viện (đã kiểm thử tại becawork-uat-library.spec.ts).',
    );
  });
});

