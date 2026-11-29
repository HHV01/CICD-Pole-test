import fs from 'node:fs';
import { test, expect } from '../../../fixtures/base.fixture';
import { BecaWorkUatAdminPage } from '../../../pages/becawork-uat-admin.page';
import {
  UAT_ADMIN_COLUMNS,
  UAT_ADMIN_URLS,
} from '../../../test-data/becawork-uat-admin.data';

const SHARED_AUTH_FILE = 'artifacts/.becawork-shared-auth.json';

test.use({
  viewport: { width: 1920, height: 1080 },
  ...(fs.existsSync(SHARED_AUTH_FILE) ? { storageState: SHARED_AUTH_FILE } : {}),
});

test.describe('BecaWork UAT - Phân hệ Quản Trị (File 1 - Sheet 8)', { tag: ['@module:uat-admin', '@becawork', '@ui'] }, () => {
  let adminPage: BecaWorkUatAdminPage;

  test.beforeEach(async ({ page }) => {
    adminPage = new BecaWorkUatAdminPage(page);
  });

  test('TC_UAT_ADM_01_01: Bảng biểu Trang chủ Quản trị hiển thị khối Tài khoản, Yêu cầu, Tổng phiếu', async ({ page }) => {
    await adminPage.openAdminDashboard();
    await expect(page.getByText('Tài khoản', { exact: false }).first()).toBeVisible();
    await expect(page.getByText('Tổng yêu cầu', { exact: false }).first()).toBeVisible();
    await expect(page.getByText('Tổng phiếu', { exact: false }).first()).toBeVisible();
  });

  test('TC_UAT_ADM_01_02: Tài nguyên — Kiểm tra trang Danh sách tài nguyên', async ({ page }) => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.resources, page.getByText('Danh sách tài nguyên').first());
    await expect(page.getByText('Danh sách tài nguyên').first()).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/resources/);
  });

  test('TC_UAT_ADM_01_03: Tài nguyên — Tạo mới / Chỉnh sửa / Xóa / Tìm kiếm tài nguyên', async () => {
    test.skip(
      true,
      'Blocked: Tránh thêm/sửa/xóa tài nguyên khởi tạo công việc gắn với cấu hình quy trình dùng chung trên môi trường UAT.',
    );
  });

  test('TC_UAT_ADM_02_01: Quy trình động > Danh sách Yêu cầu động hiển thị đúng cột và nút thao tác', async () => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.dynamicWorkflow);
    for (const col of UAT_ADMIN_COLUMNS.dynamicWorkflow) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }
    await expect(adminPage.addNewButton).toBeVisible();
    await expect(adminPage.filterButton).toBeVisible();
  });

  test('TC_UAT_ADM_02_02: Quy trình động > Mở giao diện Tạo Quy trình động mới (read-only)', async ({ page }) => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.dynamicWorkflow);
    await adminPage.addNewButton.click();
    await expect(page).toHaveURL(/\/admin\/workflowdesign\/dynamicworkflow\/new/);
  });

  test('TC_UAT_ADM_02_03: Quy trình động > Cấu hình các thuộc tính field (Single, Multiline, Choice, Lookup, Api, Master/Detail)', async () => {
    test.skip(
      true,
      'Blocked: Không phát hành hoặc chỉnh sửa Quy trình động thật trên môi trường UAT dùng chung.',
    );
  });

  test('TC_UAT_ADM_03_01: Thiết kế yêu cầu > Danh sách Yêu cầu chi tiết hiển thị đúng cột và nút Thêm mới', async () => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.workflowDetail);
    for (const col of UAT_ADMIN_COLUMNS.workflowDetail) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }
    await expect(adminPage.addNewButton).toBeVisible();
  });

  test('TC_UAT_ADM_03_02: Thiết kế quy trình > Chỉnh sửa step, Timing Control, Button Label, Email Notifications, Quy định & Phát hành', async () => {
    test.skip(
      true,
      'Blocked: Tránh làm thay đổi step phê duyệt, điều kiện SLA, nhãn nút và email template của các quy trình vận hành trên UAT.',
    );
  });

  test('TC_UAT_ADM_04_01: Biểu mẫu mail — Kiểm tra danh sách cột và nút Thêm mới', async () => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.mailTemplates);
    for (const col of UAT_ADMIN_COLUMNS.mailTemplates) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }
    await expect(adminPage.addNewButton).toBeVisible();
  });

  test('TC_UAT_ADM_04_02: Biểu mẫu mail — Thêm mới / Chỉnh sửa / Xóa template email', async () => {
    test.skip(
      true,
      'Blocked: Không thêm/sửa/xóa biểu mẫu email dùng chung trên môi trường UAT.',
    );
  });

  test('TC_UAT_ADM_05_01: Định nghĩa loại tài liệu — Hiển thị danh sách và mở modal Thêm mới', async ({ page }) => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.documentTypes);
    for (const col of UAT_ADMIN_COLUMNS.documentTypes) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }
    await adminPage.addNewButton.click();
    await expect(page.locator('.ant-modal-content:visible').last()).toBeVisible();
  });

  test('TC_UAT_ADM_05_02: Cấu hình loại yêu cầu (loại quy trình) — Kiểm tra danh sách và nút Thêm mới', async () => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.workflowCategory);
    for (const col of UAT_ADMIN_COLUMNS.workflowCategory) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }
    await expect(adminPage.addNewButton).toBeVisible();
  });

  test('TC_UAT_ADM_06_01: Cấu hình thời gian làm việc — Kiểm tra bảng cấu hình ca sáng/chiều', async () => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.workingTimes);
    for (const col of UAT_ADMIN_COLUMNS.workingTimes) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }
    await expect(adminPage.addNewButton).toBeVisible();
  });

  test('TC_UAT_ADM_06_02: Cấu hình tuần làm việc — Kiểm tra bảng và nút Thêm mới', async () => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.workWeek);
    for (const col of UAT_ADMIN_COLUMNS.workWeek) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }
    await expect(adminPage.addNewButton).toBeVisible();
  });

  test('TC_UAT_ADM_06_03: Cấu hình hệ thống — Hiển thị trang cấu hình chung và nút Lưu', async ({ page }) => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.systemConfig, adminPage.saveButton);
    await expect(adminPage.saveButton).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/categories\/systemConfiguration/);
  });

  test('TC_UAT_ADM_07_01: Danh mục > Đơn vị — Kiểm tra bảng Đơn vị và nút Thêm mới', async () => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.department);
    for (const col of UAT_ADMIN_COLUMNS.department) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }
    await expect(adminPage.addNewButton).toBeVisible();
  });

  test('TC_UAT_ADM_07_02: Danh mục > Đơn vị — Thêm mới / Chỉnh sửa / Xóa đơn vị', async () => {
    test.skip(
      true,
      'Blocked: Không sửa đổi sơ đồ cơ cấu đơn vị/phòng ban thật trên môi trường UAT.',
    );
  });

  test('TC_UAT_ADM_07_03: Danh mục > Nhân viên — Kiểm tra bảng nhân viên, bộ lọc và ô tìm kiếm', async () => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.personalProfile);
    for (const col of UAT_ADMIN_COLUMNS.personalProfile) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }
    await expect(adminPage.getEmployeeSearchInput()).toBeVisible();
    await expect(adminPage.filterButton).toBeVisible();
  });

  test('TC_UAT_ADM_07_04: Danh mục > Nhân viên — Thêm/Sửa/Xóa/Reset mật khẩu/Chia sẻ/Chuyển giao phiếu', async () => {
    test.skip(
      true,
      'Blocked: Tránh tạo/xóa nhân viên, đặt lại mật khẩu hoặc chuyển giao phiếu thật của đồng nghiệp trên UAT.',
    );
  });

  test('TC_UAT_ADM_07_05: Danh mục > Chức vụ — Kiểm tra danh sách chức vụ và nút Thêm mới', async () => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.position);
    for (const col of UAT_ADMIN_COLUMNS.position) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }
    await expect(adminPage.addNewButton).toBeVisible();
  });

  test('TC_UAT_ADM_07_06: Danh mục > Hỗ trợ (Support) — Kiểm tra danh sách tài khoản hỗ trợ', async () => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.supportContacts);
    for (const col of UAT_ADMIN_COLUMNS.supportContacts) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }
    await expect(adminPage.addNewButton).toBeVisible();
  });

  test('TC_UAT_ADM_07_07: Danh mục > Quản lý Nhóm — Hiển thị trang nhóm và nút Thêm nhóm mới', async () => {
    await adminPage.openAdminRoute(UAT_ADMIN_URLS.groups, adminPage.getAddGroupButton());
    await expect(adminPage.getAddGroupButton()).toBeVisible();
  });

  test('TC_UAT_ADM_07_08: Danh mục > Chức vụ / Support / Nhóm — Thao tác Thêm / Sửa / Xóa dữ liệu', async () => {
    test.skip(
      true,
      'Blocked: Không sửa/xóa chức vụ, tài khoản support và nhóm phân quyền dùng chung trên UAT.',
    );
  });

  test('TC_UAT_ADM_08_01: Quản trị > Thiết kế báo cáo, Lịch sử đăng nhập và Lịch sử hoạt động', async () => {
    await adminPage.openAdminDashboard();
    await adminPage.openReportDesignSubmenu();
    await expect(adminPage.getSidebarItem('Bảng báo cáo')).toBeVisible();

    await adminPage.openAdminRoute(UAT_ADMIN_URLS.loginHistory);
    for (const col of UAT_ADMIN_COLUMNS.loginHistory) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }

    await adminPage.openAdminRoute(UAT_ADMIN_URLS.connectionStatistic);
    for (const col of UAT_ADMIN_COLUMNS.connectionStatistic) {
      await expect(adminPage.getTableHeader(col)).toBeVisible();
    }
  });
});

