import fs from 'node:fs';
import { test, expect } from '../../../fixtures/base.fixture';
import { BecaWorkUatMailPage } from '../../../pages/becawork-uat-mail.page';
import {
  UAT_MAIL_LABELS,
  UAT_MAIL_TEST_TARGET,
  buildMailTraceableName,
  getHomeAuthCredentials,
} from '../../../test-data/becawork-uat-mail.data';

const SHARED_AUTH_FILE = 'artifacts/.becawork-shared-auth.json';

test.use({
  viewport: { width: 1920, height: 1080 },
  ...(fs.existsSync(SHARED_AUTH_FILE) ? { storageState: SHARED_AUTH_FILE } : {}),
});

test.describe('BecaWork UAT - Phân hệ Hộp Thư (File 1 - Sheet 3)', { tag: ['@module:uat-mail', '@becawork', '@ui'] }, () => {
  let mailPage: BecaWorkUatMailPage;
  let signatureCleanupTokens: string[];
  let ruleCleanupTokens: string[];
  let folderCleanupTokens: string[];
  let shouldRestoreStar = false;
  let shouldRestoreImportant = false;
  let shouldRestoreArchived = false;
  let shouldRestoreRead = false;

  test.beforeEach(async ({ page }) => {
    mailPage = new BecaWorkUatMailPage(page);
    signatureCleanupTokens = [];
    ruleCleanupTokens = [];
    folderCleanupTokens = [];
    shouldRestoreStar = false;
    shouldRestoreImportant = false;
    shouldRestoreArchived = false;
    shouldRestoreRead = false;
  });

  test.afterEach(async () => {
    const creds = getHomeAuthCredentials();

    if (shouldRestoreStar) {
      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds).catch(() => {});
      await mailPage.setDetailStarred(false).catch(() => {});
    }
    if (shouldRestoreImportant) {
      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds).catch(() => {});
      await mailPage.setDetailImportant(false).catch(() => {});
    }
    if (shouldRestoreArchived) {
      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds).catch(() => {});
      await mailPage.setDetailArchived(false).catch(() => {});
    }
    if (shouldRestoreRead) {
      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds).catch(() => {});
    }

    for (const token of signatureCleanupTokens) {
      await mailPage.deleteSignaturesContaining(token).catch(() => {});
    }
    for (const token of ruleCleanupTokens) {
      await mailPage.deleteRulesContaining(token).catch(() => {});
    }
    for (const token of folderCleanupTokens) {
      await mailPage.deleteFoldersContaining(token).catch(() => {});
    }
  });

  test.describe('TS_UAT_MAIL_01 - Soạn thư & Chữ ký', () => {
    test('[TC_UAT_MAIL_01_01] Soạn tin nhắn mới (nhập người nhận, CC, tiêu đề, định dạng nội dung, tệp đính kèm và Lưu nháp)', { tag: ['@smoke'] }, async ({ page }) => {
      const creds = getHomeAuthCredentials();
      const draftTitle = buildMailTraceableName('compose_draft');

      await mailPage.openCompose(creds);
      await expect(mailPage.composeSubjectInput).toBeVisible();

      await mailPage.selectRecipient(mailPage.composeToInput, UAT_MAIL_TEST_TARGET.selfRecipientQuery);
      await mailPage.composeCcToggleButton.click();
      await mailPage.selectRecipient(mailPage.composeCcInput, UAT_MAIL_TEST_TARGET.selfRecipientQuery);

      await mailPage.composeSubjectInput.fill(draftTitle);
      await mailPage.composeBodyEditor.click();
      await mailPage.composeBoldButton.click();
      await mailPage.composeBodyEditor.fill(`Nội dung kiểm thử tự động ${draftTitle}`);
      await mailPage.composeFileInput.setInputFiles({
        name: `${draftTitle}.txt`,
        mimeType: 'text/plain',
        buffer: Buffer.from(`Sample payload for ${draftTitle}`),
      });

      const saveResponsePromise = page.waitForResponse(
        (res) => res.url().includes('/api/userWorkflow/addDynamicUserWorkflow') && res.request().method() === 'POST',
        { timeout: 15000 }
      );
      await mailPage.composeSaveDraftButton.click();
      const saveResponse = await saveResponsePromise;

      expect(saveResponse.status(), 'Lưu thư nháp phải trả về HTTP 2xx nhưng hệ thống đang lỗi backend').toBeLessThan(400);
      await expect(mailPage.toastMessage.filter({ hasText: UAT_MAIL_LABELS.saveDraftErrorToast })).toBeHidden();
    });

    test('[TC_UAT_MAIL_01_02] Thiết kế chữ ký riêng (gồm kiểm tra khung vẽ ký tay và lưu chữ ký mới)', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      const sigName = buildMailTraceableName('sig_create');
      signatureCleanupTokens.push(sigName);

      await mailPage.openCompose(creds);
      await mailPage.openSignatureManager();

      await mailPage.openSignatureDrawCanvas();
      await expect(mailPage.signatureDrawCanvas).toBeVisible();
      await mailPage.closeSignatureImageModal();

      await mailPage.createSignature(sigName, `Chữ ký tự động ${sigName}`);
      await expect(mailPage.signatureItem(sigName)).toBeVisible();
      await expect(mailPage.signatureModal).toContainText(/Danh sách chữ ký \(\d+\)/);
    });

    test('[TC_UAT_MAIL_01_03] Chỉnh sửa chữ ký riêng đã tạo', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      const originalName = buildMailTraceableName('sig_old');
      const updatedName = buildMailTraceableName('sig_upd');
      signatureCleanupTokens.push(originalName, updatedName);

      await mailPage.openCompose(creds);
      await mailPage.openSignatureManager();
      await mailPage.createSignature(originalName, `Nội dung ban đầu ${originalName}`);

      await mailPage.updateSignature(originalName, updatedName, `Nội dung đã cập nhật ${updatedName}`);
      await expect(mailPage.signatureItem(updatedName)).toBeVisible();
      await expect(mailPage.signatureNameInput).toHaveValue(updatedName);
    });
  });

  test.describe('TS_UAT_MAIL_02 - Replay thư & Tệp đính kèm', () => {
    test('[TC_UAT_MAIL_02_01] Trả lời thư (Reply)', { tag: ['@regression'] }, async () => {
      test.skip(true, 'Blocked: Single test account (duydd1) — trả lời trực tiếp sẽ gửi email thật tới người gửi khác trên hệ thống');
    });

    test('[TC_UAT_MAIL_02_02] Trả lời tất cả (Reply All)', { tag: ['@regression'] }, async () => {
      test.skip(true, 'Blocked: Single test account (duydd1) — Reply All sẽ gửi email thật tới toàn bộ người nhận đồng nghiệp');
    });

    test('[TC_UAT_MAIL_02_03] Forward thư (Chuyển tiếp)', { tag: ['@regression'] }, async () => {
      test.skip(true, 'Blocked: Single test account (duydd1) — chuyển tiếp thư và xác minh hộp thư người nhận cần tài khoản thứ 2');
    });

    test('[TC_UAT_MAIL_02_04] Xem trước và tải xuống tệp đính kèm trên chi tiết thư', { tag: ['@smoke'] }, async () => {
      const creds = getHomeAuthCredentials();
      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds);
      await expect(mailPage.detailAttachmentItems.first()).toBeVisible();

      await mailPage.previewFirstAttachment();
      await expect(mailPage.imagePreviewModal).toBeVisible();
      await mailPage.closeAttachmentPreview();

      const { download, apiStatus } = await mailPage.triggerFirstAttachmentDownload();
      expect(apiStatus === null || apiStatus < 400, `API downloadFile trả về lỗi HTTP ${apiStatus}`).toBeTruthy();
      expect(download, 'Phải kích hoạt tải file đính kèm thành công').not.toBeNull();
    });
  });

  test.describe('TS_UAT_MAIL_03 - Trạng thái Sao / Quan trọng / Lưu trữ / Đọc / Xóa', () => {
    test('[TC_UAT_MAIL_03_01] Đánh dấu sao cho email và kiểm tra trong danh sách Thư đánh dấu sao', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      shouldRestoreStar = true;

      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds);
      await mailPage.setDetailStarred(true);
      await expect(mailPage.detailStarIcon).toHaveClass(/icon-isStared/);

      await mailPage.openMailFolder('starred', creds);
      await expect(mailPage.mailRowBySubject(UAT_MAIL_TEST_TARGET.sampleDetailSubject)).toBeVisible();
    });

    test('[TC_UAT_MAIL_03_02] Bỏ đánh dấu sao cho email và kiểm tra biến mất khỏi Thư đánh dấu sao', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      shouldRestoreStar = true;

      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds);
      await mailPage.setDetailStarred(true);
      await expect(mailPage.detailStarIcon).toHaveClass(/icon-isStared/);

      await mailPage.setDetailStarred(false);
      shouldRestoreStar = false;
      await expect(mailPage.detailStarIcon).not.toHaveClass(/icon-isStared/);

      await mailPage.openMailFolder('starred', creds);
      await expect(mailPage.mailRowBySubject(UAT_MAIL_TEST_TARGET.sampleDetailSubject)).toHaveCount(0);
    });

    test('[TC_UAT_MAIL_03_03] Đánh dấu Quan trọng cho email và kiểm tra trong Thư quan trọng', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      shouldRestoreImportant = true;

      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds);
      await mailPage.setDetailImportant(true);
      await expect(mailPage.detailTopUnimportantIcon).toBeVisible();
      await expect(mailPage.detailCardUnimportantIcon).toBeVisible();

      await mailPage.openMailFolder('important', creds);
      await expect(mailPage.mailRowBySubject(UAT_MAIL_TEST_TARGET.sampleDetailSubject)).toBeVisible();
    });

    test('[TC_UAT_MAIL_03_04] Bỏ Đánh dấu Quan trọng cho email', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      shouldRestoreImportant = true;

      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds);
      await mailPage.setDetailImportant(true);
      await expect(mailPage.detailCardUnimportantIcon).toBeVisible();

      await mailPage.setDetailImportant(false);
      shouldRestoreImportant = false;
      await expect(mailPage.detailCardImportantIcon).toBeVisible();
      await expect(mailPage.detailTopImportantIcon).toBeVisible();

      await mailPage.openMailFolder('important', creds);
      await expect(mailPage.mailRowBySubject(UAT_MAIL_TEST_TARGET.sampleDetailSubject)).toHaveCount(0);
    });

    test('[TC_UAT_MAIL_03_05] Lưu trữ email và kiểm tra hiển thị tại Thư lưu trữ', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      shouldRestoreArchived = true;

      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds);
      await mailPage.setDetailArchived(true);
      await expect(mailPage.detailUnarchiveIcon).toBeVisible();

      await mailPage.openMailFolder('archived', creds);
      await expect(mailPage.mailRowBySubject(UAT_MAIL_TEST_TARGET.sampleDetailSubject)).toBeVisible();
    });

    test('[TC_UAT_MAIL_03_06] Bỏ Lưu trữ email và kiểm tra biến mất khỏi Thư lưu trữ', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      shouldRestoreArchived = true;

      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds);
      await mailPage.setDetailArchived(true);
      await expect(mailPage.detailUnarchiveIcon).toBeVisible();

      await mailPage.setDetailArchived(false);
      shouldRestoreArchived = false;
      await expect(mailPage.detailArchiveIcon).toBeVisible();

      await mailPage.openMailFolder('archived', creds);
      await expect(mailPage.mailRowBySubject(UAT_MAIL_TEST_TARGET.sampleDetailSubject)).toHaveCount(0);
    });

    test('[TC_UAT_MAIL_03_07] Đánh dấu đã đọc từ danh sách Hộp thư đến', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      shouldRestoreRead = true;

      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds);
      await mailPage.markDetailUnread();

      await mailPage.openMailFolder('inbox', creds);
      const targetRow = mailPage.mailRowBySubject(UAT_MAIL_TEST_TARGET.sampleDetailSubject);
      await expect(targetRow).toHaveClass(/not-read-row/);

      await mailPage.toggleRowReadViaToolbar(targetRow, 'markAsRead');
      shouldRestoreRead = false;
      await expect(targetRow).not.toHaveClass(/not-read-row/);
    });

    test('[TC_UAT_MAIL_03_08] Đánh dấu chưa đọc từ chi tiết email', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      shouldRestoreRead = true;

      await mailPage.openMailDetailById(UAT_MAIL_TEST_TARGET.sampleDetailId, creds);
      await mailPage.markDetailUnread();

      await mailPage.openMailFolder('inbox', creds);
      const targetRow = mailPage.mailRowBySubject(UAT_MAIL_TEST_TARGET.sampleDetailSubject);
      await expect(targetRow).toHaveClass(/not-read-row/);
    });

    test('[TC_UAT_MAIL_03_09] Xóa thư', { tag: ['@regression'] }, async () => {
      test.skip(true, 'Blocked: Chức năng Lưu nháp hiện lỗi FK 400 nên không thể tạo email cô lập để xóa an toàn mà không ảnh hưởng email thật trong hộp thư duydd1');
    });

    test('[TC_UAT_MAIL_03_10] Khôi phục thư đã xóa từ Thùng rác', { tag: ['@regression'] }, async () => {
      test.skip(true, 'Blocked: Phụ thuộc tạo/xóa email cô lập và giao diện /mail/trash hiện chỉ hiển thị thao tác Xóa & Đánh dấu đã xem/chưa xem');
    });
  });

  test.describe('TS_UAT_MAIL_04 - Quản lý danh sách thư cơ bản', () => {
    test('[TC_UAT_MAIL_04_01] Kiểm tra danh sách Hộp thư đến và mở chi tiết thư', { tag: ['@smoke'] }, async ({ page }) => {
      const creds = getHomeAuthCredentials();
      await mailPage.openMailFolder('inbox', creds);

      await expect(page).toHaveURL(/\/mail\/inbox/i);
      const firstRow = mailPage.mailRows.first();
      await expect(firstRow).toBeVisible();
      await mailPage.openRowDetail(firstRow);
      await expect(mailPage.detailResponseIcon).toBeVisible();
      await expect(mailPage.detailContentIframe).toBeVisible();
    });

    test('[TC_UAT_MAIL_04_02] Kiểm tra danh sách Thư đã gửi', { tag: ['@smoke'] }, async ({ page }) => {
      const creds = getHomeAuthCredentials();
      await mailPage.openMailFolder('sent', creds);

      await expect(page).toHaveURL(/\/mail\/sent/i);
      await expect(mailPage.mailRows.first().or(mailPage.emptyStateDescription.first()).first()).toBeVisible();
    });

    test('[TC_UAT_MAIL_04_03] Kiểm tra danh sách Thư nháp', { tag: ['@regression'] }, async ({ page }) => {
      const creds = getHomeAuthCredentials();
      await mailPage.openMailFolder('draft', creds);

      await expect(page).toHaveURL(/\/mail\/draft/i);
      await expect(mailPage.mailRows.first().or(mailPage.emptyStateDescription.first()).first()).toBeVisible();
    });

    test('[TC_UAT_MAIL_04_04] Kiểm tra danh sách Thư đã xóa (Thùng rác)', { tag: ['@regression'] }, async ({ page }) => {
      const creds = getHomeAuthCredentials();
      await mailPage.openMailFolder('trash', creds);

      await expect(page).toHaveURL(/\/mail\/trash/i);
      await expect(mailPage.mailRows.first().or(mailPage.emptyStateDescription.first()).first()).toBeVisible();
    });

    test('[TC_UAT_MAIL_04_05] Kiểm tra danh sách Tất cả thư và phân trang', { tag: ['@smoke'] }, async ({ page }) => {
      const creds = getHomeAuthCredentials();
      await mailPage.openMailFolder('all', creds);

      await expect(page).toHaveURL(/\/mail\/all/i);
      await expect(mailPage.mailRows.first()).toBeVisible();
      await expect(mailPage.paginationItems.first()).toBeVisible();
    });
  });

  test.describe('TS_UAT_MAIL_05 - Tính năng mở rộng (Lưu trữ, Sao, Quan trọng, Quy tắc, Thư mục)', () => {
    test('[TC_UAT_MAIL_05_01] Điều hướng Mở rộng -> Thư lưu trữ hiển thị danh sách thư lưu trữ', { tag: ['@regression'] }, async ({ page }) => {
      const creds = getHomeAuthCredentials();
      await mailPage.openMailFolder('archived', creds);

      await expect(page).toHaveURL(/\/mail\/archived/i);
      await expect(mailPage.mailRows.first().or(mailPage.emptyStateDescription.first()).first()).toBeVisible();
    });

    test('[TC_UAT_MAIL_05_02] Điều hướng Mở rộng -> Thư đánh dấu sao hiển thị thư đã gắn sao', { tag: ['@regression'] }, async ({ page }) => {
      const creds = getHomeAuthCredentials();
      await mailPage.openMailFolder('starred', creds);

      await expect(page).toHaveURL(/\/mail\/starred/i);
      await expect(mailPage.mailRows.first()).toBeVisible();
    });

    test('[TC_UAT_MAIL_05_03] Điều hướng Mở rộng -> Thư quan trọng hiển thị đúng trạng thái danh sách', { tag: ['@regression'] }, async ({ page }) => {
      const creds = getHomeAuthCredentials();
      await mailPage.openMailFolder('important', creds);

      await expect(page).toHaveURL(/\/mail\/important/i);
      await expect(mailPage.mailRows.first().or(mailPage.emptyStateDescription.first()).first()).toBeVisible();
    });

    test('[TC_UAT_MAIL_05_04] Thêm mới quy tắc lọc email tự động', { tag: ['@smoke'] }, async () => {
      const creds = getHomeAuthCredentials();
      const ruleName = buildMailTraceableName('rule_add');
      ruleCleanupTokens.push(ruleName);

      await mailPage.openSettingsTab('rules', creds);
      await mailPage.createRule(ruleName, 'auto_kw');

      const createdRow = mailPage.ruleRowByName(ruleName);
      await expect(createdRow).toBeVisible();
      await expect(createdRow).toContainText("Nếu chủ đề thư bao gồm các từ 'auto_kw', thì thêm dấu sao.");
    });

    test('[TC_UAT_MAIL_05_05] Chỉnh sửa quy tắc đã tạo', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      const oldName = buildMailTraceableName('rule_old');
      const newName = buildMailTraceableName('rule_upd');
      ruleCleanupTokens.push(oldName, newName);

      await mailPage.openSettingsTab('rules', creds);
      await mailPage.createRule(oldName, 'auto_kw');
      await mailPage.updateRuleName(oldName, newName);

      await expect(mailPage.ruleRowByName(newName)).toBeVisible();
    });

    test('[TC_UAT_MAIL_05_06] Xóa quy tắc khỏi danh sách', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      const ruleName = buildMailTraceableName('rule_del');
      ruleCleanupTokens.push(ruleName);

      await mailPage.openSettingsTab('rules', creds);
      await mailPage.createRule(ruleName, 'auto_kw');
      await mailPage.deleteRule(ruleName);

      await expect(mailPage.ruleRowByName(ruleName)).toHaveCount(0);
    });

    test('[TC_UAT_MAIL_05_07] Sắp xếp thứ tự ưu tiên quy tắc (Di chuyển lên / xuống)', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      const firstRule = buildMailTraceableName('rule_sort_a');
      const secondRule = buildMailTraceableName('rule_sort_b');
      ruleCleanupTokens.push(firstRule, secondRule);

      await mailPage.openSettingsTab('rules', creds);
      await mailPage.createRule(firstRule, 'kw_a');
      await mailPage.createRule(secondRule, 'kw_b');

      const initialFirstText = await mailPage.activeTabPane.locator('tr.ant-table-row').first().innerText();
      const moveTarget = initialFirstText.includes(firstRule) ? secondRule : firstRule;
      await mailPage.moveRule(moveTarget, 'up');

      await expect(mailPage.activeTabPane.locator('tr.ant-table-row').first()).toContainText(moveTarget);
    });

    test('[TC_UAT_MAIL_05_08] Kích hoạt và tắt kích hoạt quy tắc bằng nút công tắc', { tag: ['@regression'] }, async ({ page }) => {
      const creds = getHomeAuthCredentials();
      const ruleName = buildMailTraceableName('rule_toggle');
      ruleCleanupTokens.push(ruleName);

      await mailPage.openSettingsTab('rules', creds);
      await mailPage.createRule(ruleName, 'auto_kw');

      const ruleSwitch = mailPage.ruleRowByName(ruleName).locator('button[role="switch"]');
      await expect(ruleSwitch).toHaveAttribute('aria-checked', 'false');

      await mailPage.toggleRuleActive(ruleName);
      await expect(ruleSwitch).toHaveAttribute('aria-checked', 'true');

      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(mailPage.ruleRowByName(ruleName).locator('button[role="switch"]')).toHaveAttribute('aria-checked', 'true');
    });

    test('[TC_UAT_MAIL_05_09] Thêm mới Thư mục email', { tag: ['@smoke'] }, async () => {
      const creds = getHomeAuthCredentials();
      const folderName = buildMailTraceableName('folder_add');
      folderCleanupTokens.push(folderName);

      await mailPage.openSettingsTab('folders', creds);
      await mailPage.createFolder(folderName);

      await expect(mailPage.folderItemByName(folderName)).toBeVisible();
    });

    test('[TC_UAT_MAIL_05_10] Chỉnh sửa tên Thư mục email', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      const oldName = buildMailTraceableName('folder_old');
      const newName = buildMailTraceableName('folder_upd');
      folderCleanupTokens.push(oldName, newName);

      await mailPage.openSettingsTab('folders', creds);
      await mailPage.createFolder(oldName);
      await mailPage.renameFolder(oldName, newName);

      await expect(mailPage.folderItemByName(newName)).toBeVisible();
      await expect(mailPage.folderItemByName(oldName)).toHaveCount(0);
    });

    test('[TC_UAT_MAIL_05_11] Xóa Thư mục email', { tag: ['@regression'] }, async () => {
      const creds = getHomeAuthCredentials();
      const folderName = buildMailTraceableName('folder_del');
      folderCleanupTokens.push(folderName);

      await mailPage.openSettingsTab('folders', creds);
      await mailPage.createFolder(folderName);
      await mailPage.deleteFolder(folderName);

      await expect(mailPage.folderItemByName(folderName)).toHaveCount(0);
    });

    test('[TC_UAT_MAIL_05_12] Kiểm tra kết nối khi thay đổi mật khẩu của email đồng bộ', { tag: ['@regression'] }, async () => {
      test.skip(true, 'Blocked: Tài khoản thử nghiệm duydd1 chỉ dùng hồ sơ Nội bộ (/api/EmailConfig trả về rỗng), chưa cấu hình email IMAP/SMTP ngoài');
    });
  });

  test.describe('TS_UAT_MAIL_06 - Danh sách thư mục trên Sidebar', () => {
    test('[TC_UAT_MAIL_06_01] Kiểm tra danh sách thư mục người dùng tạo hiển thị trên thanh điều hướng bên trái', { tag: ['@regression'] }, async ({ page }) => {
      const creds = getHomeAuthCredentials();
      const folderName = buildMailTraceableName('sidebar_folder');
      folderCleanupTokens.push(folderName);

      await mailPage.openSettingsTab('folders', creds);
      await mailPage.createFolder(folderName);

      await mailPage.openMailFolder('inbox', creds);
      await mailPage.openSidebarFolders();

      const sidebarFolderItem = mailPage.sidebarFolderItem(folderName);
      await expect(sidebarFolderItem).toBeVisible();
      await sidebarFolderItem.click();
      await expect(page).toHaveURL(/\/mail\/inbox|\/mail\/folder/i);
    });
  });
});
