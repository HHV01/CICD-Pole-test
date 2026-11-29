import { type Download, type Locator, type Page } from '@playwright/test';
import { BecaWorkHomePage, type HomeCredentials } from './becawork-home.page';
import { UAT_MAIL_LABELS, UAT_MAIL_URLS } from '../test-data/becawork-uat-mail.data';

export type MailFolderRoute =
  | 'inbox'
  | 'sent'
  | 'draft'
  | 'trash'
  | 'all'
  | 'archived'
  | 'starred'
  | 'important';

const FOLDER_API_PATH_MAP: Record<MailFolderRoute, string> = {
  inbox: '/api/Email/getReceivedEmails',
  sent: '/api/Email/getSentEmails',
  draft: '/api/Email/getDraftEmails',
  trash: '/api/Email/getDeletedEmails',
  all: '/api/Email/getAllEmails',
  archived: '/api/Email/getArchivedEmails',
  starred: '/api/Email/getStarredEmails',
  important: '/api/Email/getImportantEmails',
};

/**
 * Page Object cho bo UAT Phan he Hop Thu (File 1 - Sheet 3: BECAWORK_Test_Scenario_UAT_v1.1.xlsx).
 * Chi chua locators va thao tac UI/dieu huong; khong dat assertion ben trong Page class.
 */
export class BecaWorkUatMailPage extends BecaWorkHomePage {
  // Danh sach thu & toolbar
  readonly mailRows: Locator;
  readonly activeTabPane: Locator;
  readonly paginationItems: Locator;
  readonly toolbarMarkReadToggle: Locator;
  readonly toolbarDeleteIcon: Locator;
  readonly antSpinIndicator: Locator;
  readonly emptyStateDescription: Locator;
  readonly toastMessage: Locator;

  // Sidebar
  readonly sidebarComposeItem: Locator;
  readonly sidebarExpandMoreItem: Locator;
  readonly sidebarFoldersToggle: Locator;
  readonly sidebarMenuContainer: Locator;

  // Soan thu (/mail/compose)
  readonly composeToInput: Locator;
  readonly composeCcToggleButton: Locator;
  readonly composeCcInput: Locator;
  readonly composeSubjectInput: Locator;
  readonly composeBodyEditor: Locator;
  readonly composeBoldButton: Locator;
  readonly composeItalicButton: Locator;
  readonly composeFileInput: Locator;
  readonly composeInsertSignatureButton: Locator;
  readonly composeSaveDraftButton: Locator;
  readonly composeSendButton: Locator;

  // Quan ly chu ky modal
  readonly signatureModal: Locator;
  readonly signatureNameInput: Locator;
  readonly signatureBodyEditor: Locator;
  readonly signatureSaveButton: Locator;
  readonly signatureDeleteButton: Locator;
  readonly signatureAddImageButton: Locator;
  readonly signatureListItems: Locator;
  readonly signatureImageModal: Locator;
  readonly signatureDrawCanvas: Locator;

  // Chi tiet thu (/mail/detail/:id)
  readonly detailResponseIcon: Locator;
  readonly detailForwardIcon: Locator;
  readonly detailStarIcon: Locator;
  readonly detailTopImportantIcon: Locator;
  readonly detailTopUnimportantIcon: Locator;
  readonly detailCardImportantIcon: Locator;
  readonly detailCardUnimportantIcon: Locator;
  readonly detailArchiveIcon: Locator;
  readonly detailUnarchiveIcon: Locator;
  readonly detailMarkUnreadIcon: Locator;
  readonly detailAttachmentItems: Locator;
  readonly detailContentIframe: Locator;
  readonly imagePreviewModal: Locator;

  // Cai dat - Quy tac & Thu muc (/mail/settings)
  readonly settingsAddButton: Locator;
  readonly ruleModal: Locator;
  readonly ruleNameInput: Locator;
  readonly ruleConditionSelectInput: Locator;
  readonly ruleConditionValueInput: Locator;
  readonly ruleActionSelectInput: Locator;
  readonly ruleOkButton: Locator;
  readonly folderModal: Locator;
  readonly folderNameInput: Locator;
  readonly folderSaveButton: Locator;

  constructor(page: Page) {
    super(page);

    this.mailRows = page.locator('tr.ant-table-row');
    this.activeTabPane = page.locator('.ant-tabs-tabpane-active');
    this.paginationItems = page.locator('.ant-pagination-item');
    this.toolbarMarkReadToggle = page.locator('span[title="Đánh dấu chưa xem / Đánh dấu đã xem"]');
    this.toolbarDeleteIcon = page.locator('span[title="Xóa"]:visible');
    this.antSpinIndicator = page.locator('.ant-spin-spinning');
    this.emptyStateDescription = page.locator('.ant-empty-description');
    this.toastMessage = page.locator('.ant-message-notice-content');

    this.sidebarComposeItem = page.locator('li[title="Soạn thư mới"]');
    this.sidebarExpandMoreItem = page.getByText('Mở rộng', { exact: true });
    this.sidebarFoldersToggle = page.locator('.ant-menu-submenu-title', { hasText: 'Thư mục' });
    this.sidebarMenuContainer = page.locator('.ant-layout-sider, aside').first();

    this.composeToInput = page.locator('#To');
    this.composeCcToggleButton = page.getByTitle('Thêm người nhận Cc');
    this.composeCcInput = page.locator('#CC');
    this.composeSubjectInput = page.locator('#Title');
    this.composeBodyEditor = page.locator('.tiptap.ProseMirror');
    this.composeBoldButton = page.locator('button[title="In đậm"]');
    this.composeItalicButton = page.locator('button[title="In nghiêng"]');
    this.composeFileInput = page.locator('input[name="file"]');
    this.composeInsertSignatureButton = page.locator('button[title="Chèn chữ ký"]');
    this.composeSaveDraftButton = page.getByRole('button', { name: 'Lưu', exact: true });
    this.composeSendButton = page.getByRole('button', { name: 'Gửi', exact: true });

    this.signatureModal = page.locator('.ant-modal-content:visible').filter({ hasText: 'Danh sách chữ ký' });
    this.signatureNameInput = this.signatureModal.locator('#name');
    this.signatureBodyEditor = this.signatureModal.locator('.ProseMirror');
    this.signatureSaveButton = this.signatureModal.locator('button.info-button[title="Lưu"]');
    this.signatureDeleteButton = this.signatureModal.locator('button.danger-button');
    this.signatureAddImageButton = this.signatureModal.locator('button[title="Thêm hình ảnh"]');
    this.signatureListItems = this.signatureModal.locator('.signature-item');
    this.signatureImageModal = page.locator('.ant-modal-content:visible').filter({ hasText: 'Thêm hình ảnh' });
    this.signatureDrawCanvas = this.signatureImageModal.locator('canvas');

    this.detailResponseIcon = page.locator('span[title="Response"]');
    this.detailForwardIcon = page.locator('span[title="Chuyển tiếp"]');
    this.detailStarIcon = page.locator('span[title="markStar"]');
    this.detailTopImportantIcon = page.locator('span[title="Đánh dấu quan trọng"]');
    this.detailTopUnimportantIcon = page.locator('span[title="Bỏ đánh dấu quan trọng"]');
    this.detailCardImportantIcon = page.locator('span[title="markImportantMessage"]');
    this.detailCardUnimportantIcon = page.locator('span[title="markNotImportantMessage"]');
    this.detailArchiveIcon = page.locator('span[title="Lưu trữ thư"]');
    this.detailUnarchiveIcon = page.locator('span[title="UnarchiveAllMessage"]');
    this.detailMarkUnreadIcon = page.locator('span[title="Đánh dấu chưa xem"]');
    this.detailAttachmentItems = page.locator('.fileItem');
    this.detailContentIframe = page.locator('iframe[title="email-content"]');
    this.imagePreviewModal = page.locator('.ant-image-preview-wrap:visible, .ant-modal-content:visible').last();

    this.settingsAddButton = page.getByRole('button', { name: 'Thêm', exact: true });
    this.ruleModal = page.locator('.ant-modal-content:visible').filter({ hasText: 'Cấu hình quy tắc' });
    this.ruleNameInput = this.ruleModal.locator('#basic_name');
    this.ruleConditionSelectInput = this.ruleModal.locator('input#basic_conditionId0');
    this.ruleConditionValueInput = this.ruleModal.locator('#basic_conditionValue0');
    this.ruleActionSelectInput = this.ruleModal.locator('input#basic_actionId0');
    this.ruleOkButton = this.ruleModal.getByRole('button', { name: 'Ok', exact: true });

    this.folderModal = page.locator('.ant-modal-content:visible').filter({ hasText: 'Thêm thư mục' });
    this.folderNameInput = this.folderModal.locator('#basic_name');
    this.folderSaveButton = this.folderModal.getByRole('button', { name: 'Lưu', exact: true });
  }

  /** Cho danh sach thu trong bang tai xong (table row hoac empty state). */
  async waitForMailListSettled(): Promise<void> {
    await this.antSpinIndicator.waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
    await this.mailRows
      .first()
      .or(this.emptyStateDescription.first())
      .first()
      .waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Mo thu muc Hop thu va cho API tuong ung + bang du lieu hoan tat. */
  async openMailFolder(folder: MailFolderRoute, credentials?: HomeCredentials): Promise<void> {
    const apiPath = FOLDER_API_PATH_MAP[folder];
    const responsePromise = this.page
      .waitForResponse((res) => res.url().includes(apiPath) && res.status() === 200, { timeout: 20000 })
      .catch(() => null);
    await this.ensurePortalSession(UAT_MAIL_URLS[folder], this.sidebarComposeItem, credentials);
    await responsePromise;
    await this.waitForMailListSettled();
  }

  /** Mo man hinh Soan thu moi. */
  async openCompose(credentials?: HomeCredentials): Promise<void> {
    await this.ensurePortalSession(UAT_MAIL_URLS.compose, this.composeSubjectInput, credentials);
  }

  /** Mo chi tiet 1 email theo ID va cho toolbar chi tiet hien thi. */
  async openMailDetailById(mailId: string, credentials?: HomeCredentials): Promise<void> {
    await this.ensurePortalSession(`${UAT_MAIL_URLS.base}/mail/detail/${mailId}`, this.detailResponseIcon, credentials);
  }

  /** Mo man hinh Cai dat theo tab (accounts | rules | folders). */
  async openSettingsTab(tab: 'accounts' | 'rules' | 'folders', credentials?: HomeCredentials): Promise<void> {
    const targetUrl =
      tab === 'accounts'
        ? UAT_MAIL_URLS.settingsAccounts
        : tab === 'rules'
          ? UAT_MAIL_URLS.settingsRules
          : UAT_MAIL_URLS.settingsFolders;
    await this.ensurePortalSession(targetUrl, this.activeTabPane, credentials);
    await this.antSpinIndicator.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  }

  /** Chon nguoi nhan trong truong AntD Select Multiple (#To hoac #CC). */
  async selectRecipient(inputLocator: Locator, query: string): Promise<void> {
    await inputLocator.click({ force: true });
    await this.page.keyboard.type(query, { delay: 25 });
    const option = this.page
      .locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option')
      .filter({ hasText: query })
      .first();
    await option.waitFor({ state: 'visible', timeout: 10000 });
    await option.click();
    await this.page.keyboard.press('Escape');
  }

  /** Mo modal Quan ly chu ky tu thanh cong cu Soan thu. */
  async openSignatureManager(): Promise<void> {
    await this.composeInsertSignatureButton.click();
    const manageOption = this.page.getByText(UAT_MAIL_LABELS.signatureMenuManage, { exact: true });
    await manageOption.waitFor({ state: 'visible', timeout: 10000 });
    await manageOption.click();
    await this.signatureModal.waitFor({ state: 'visible', timeout: 10000 });
  }

  /** Mo modal Them hinh anh -> tab Tao chu ky (canvas ve tay) va dong lai neu can. */
  async openSignatureDrawCanvas(): Promise<void> {
    await this.signatureAddImageButton.click();
    await this.signatureImageModal.waitFor({ state: 'visible', timeout: 10000 });
    await this.signatureImageModal.getByText(UAT_MAIL_LABELS.signatureDrawTab, { exact: true }).click();
    await this.signatureDrawCanvas.waitFor({ state: 'visible', timeout: 10000 });
  }

  /** Dong modal Them hinh anh trong Quan ly chu ky. */
  async closeSignatureImageModal(): Promise<void> {
    if (await this.signatureImageModal.isVisible().catch(() => false)) {
      await this.signatureImageModal.getByRole('button', { name: 'Hủy' }).click();
      await this.signatureImageModal.waitFor({ state: 'hidden', timeout: 10000 });
    }
  }

  /** Tao chu ky moi trong modal Quan ly chu ky. */
  async createSignature(name: string, bodyText: string): Promise<void> {
    const saveResponsePromise = this.page
      .waitForResponse((res) => res.url().includes('/api/Signature') && res.request().method() !== 'GET', { timeout: 15000 })
      .catch(() => null);
    await this.signatureNameInput.fill(name);
    await this.signatureBodyEditor.click();
    await this.signatureBodyEditor.fill(bodyText);
    await this.signatureSaveButton.click();
    await saveResponsePromise;
    await this.signatureItem(name).waitFor({ state: 'visible', timeout: 15000 });
  }

  /** Lay locator cua 1 item chu ky theo ten. */
  signatureItem(name: string): Locator {
    return this.signatureListItems.filter({ hasText: name }).first();
  }

  /** Chinh sua chu ky dang co trong danh sach. */
  async updateSignature(currentName: string, newName: string, newBodyText: string): Promise<void> {
    await this.signatureItem(currentName).click();
    await this.signatureNameInput.fill(newName);
    await this.signatureBodyEditor.click();
    await this.page.keyboard.press('Control+A');
    await this.signatureBodyEditor.fill(newBodyText);
    const saveResponsePromise = this.page
      .waitForResponse((res) => res.url().includes('/api/Signature') && res.request().method() !== 'GET', { timeout: 15000 })
      .catch(() => null);
    await this.signatureSaveButton.click();
    await saveResponsePromise;
    await this.signatureItem(newName).waitFor({ state: 'visible', timeout: 15000 });
  }

  /** Xoa tat ca chu ky co ten chua prefix/token de giu sach moi truong. */
  async deleteSignaturesContaining(token: string): Promise<void> {
    if (!(await this.signatureModal.isVisible().catch(() => false))) {
      await this.openCompose();
      await this.openSignatureManager();
    }
    for (let i = 0; i < 5; i++) {
      const target = this.signatureListItems.filter({ hasText: token }).first();
      if ((await target.count()) === 0) break;
      await target.click();
      await this.signatureDeleteButton.waitFor({ state: 'visible', timeout: 5000 });
      await this.signatureDeleteButton.click();
      const popConfirmDelete = this.page.locator('.ant-popover:visible button', { hasText: 'Xóa' }).first();
      await popConfirmDelete.waitFor({ state: 'visible', timeout: 5000 });
      await popConfirmDelete.click();
      await target.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
    }
  }

  /** Mo trang dau tien cua mail co dinh kem, xem truoc tep dau tien va thu tai xuong. */
  async previewFirstAttachment(): Promise<void> {
    const previewBtn = this.detailAttachmentItems.first().getByText('Xem trước');
    await previewBtn.click();
    await this.imagePreviewModal.waitFor({ state: 'visible', timeout: 10000 });
  }

  /** Dong khung xem truoc anh dinh kem. */
  async closeAttachmentPreview(): Promise<void> {
    await this.page.keyboard.press('Escape');
    await this.imagePreviewModal.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
  }

  /** Bam nut Tai xuong tep dinh kem dau tien va cho su kien download hoac phan hoi API downloadFile. */
  async triggerFirstAttachmentDownload(): Promise<{ download: Download | null; apiStatus: number | null }> {
    const downloadPromise = this.page.waitForEvent('download', { timeout: 6000 }).catch(() => null);
    const apiPromise = this.page
      .waitForResponse((res) => res.url().includes('/downloadFile'), { timeout: 6000 })
      .catch(() => null);
    await this.detailAttachmentItems.first().locator('span[title="Tải xuống"]').click();
    const [download, apiRes] = await Promise.all([downloadPromise, apiPromise]);
    return {
      download,
      apiStatus: apiRes ? apiRes.status() : null,
    };
  }

  /** Tim dong email theo tieu de trong bang hien tai. */
  mailRowBySubject(subject: string): Locator {
    return this.mailRows.filter({ hasText: subject }).first();
  }

  /** Mo chi tiet email tu dong trong bang bang lien ket dau tien. */
  async openRowDetail(row: Locator): Promise<void> {
    await row.locator('a[href*="/mail/detail/"]').first().click();
    await this.detailResponseIcon.waitFor({ state: 'visible', timeout: 15000 });
  }

  /** Bat/tat danh dau sao tren trang chi tiet va cho API /addStar hoac /removeStar. */
  async setDetailStarred(shouldStar: boolean): Promise<void> {
    const currentClass = (await this.detailStarIcon.getAttribute('class')) || '';
    const isCurrentlyStarred = currentClass.includes('icon-isStared');
    if (isCurrentlyStarred === shouldStar) return;

    const endpoint = shouldStar ? '/api/EmailSystemLabel/addStar' : '/api/EmailSystemLabel/removeStar';
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes(endpoint) && res.status() === 200,
      { timeout: 15000 }
    );
    await this.detailStarIcon.click();
    await responsePromise;
  }

  /** Bat/tat danh dau Quan trong tren trang chi tiet va cho API /markAsImportant hoac /unmarkAsImportant. */
  async setDetailImportant(shouldMark: boolean): Promise<void> {
    const isCurrentlyImportant = await this.detailCardUnimportantIcon.isVisible().catch(() => false);
    if (isCurrentlyImportant === shouldMark) return;

    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/EmailSystemLabel/') && res.request().method() === 'POST',
      { timeout: 15000 }
    );
    if (shouldMark) {
      await this.detailCardImportantIcon.click();
    } else {
      await this.detailCardUnimportantIcon.click();
    }
    await responsePromise;
  }

  /** Bat/tat Luu tru tren trang chi tiet. */
  async setDetailArchived(shouldArchive: boolean): Promise<void> {
    if (shouldArchive) {
      if (await this.detailUnarchiveIcon.isVisible().catch(() => false)) return;
      const responsePromise = this.page.waitForResponse(
        (res) => res.url().includes('/api/EmailSystemLabel/archive') && res.status() === 200,
        { timeout: 15000 }
      );
      await this.detailArchiveIcon.click();
      await responsePromise;
    } else {
      if (await this.detailArchiveIcon.isVisible().catch(() => false)) return;
      const responsePromise = this.page.waitForResponse(
        (res) => res.url().includes('/api/EmailSystemLabel/unarchive') && res.status() === 200,
        { timeout: 15000 }
      );
      await this.detailUnarchiveIcon.click();
      await responsePromise;
    }
  }

  /** Danh dau thu la chua doc tu trang chi tiet (/markAsUnread). */
  async markDetailUnread(): Promise<void> {
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/Email/markAsUnread') && res.status() === 200,
      { timeout: 15000 }
    );
    await this.detailMarkUnreadIcon.click();
    await responsePromise;
  }

  /** Danh dau dong email duoc chon bang checkbox -> nut toolbar. */
  async toggleRowReadViaToolbar(row: Locator, expectedEndpoint: 'markAsRead' | 'markAsUnread'): Promise<void> {
    await row.locator('.ant-checkbox-wrapper').click();
    await this.toolbarMarkReadToggle.waitFor({ state: 'visible', timeout: 10000 });
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes(`/api/Email/${expectedEndpoint}`) && res.status() === 200,
      { timeout: 15000 }
    );
    await this.toolbarMarkReadToggle.click();
    await responsePromise;
  }

  /** Mo modal tao quy tac va luu voi dieu kien 'Chu de bao gom' + hanh dong 'Danh dau sao'. */
  async createRule(ruleName: string, subjectKeyword: string): Promise<void> {
    await this.settingsAddButton.click();
    await this.ruleModal.waitFor({ state: 'visible', timeout: 10000 });
    await this.ruleNameInput.fill(ruleName);

    await this.ruleConditionSelectInput.click();
    await this.page
      .locator('.ant-select-dropdown:visible .ant-select-item-option', {
        hasText: UAT_MAIL_LABELS.ruleConditionSubjectContains,
      })
      .click();

    await this.ruleConditionValueInput.click({ force: true });
    await this.page.keyboard.type(subjectKeyword, { delay: 20 });
    await this.page.keyboard.press('Enter');

    await this.ruleActionSelectInput.click();
    await this.page
      .locator('.ant-select-dropdown:visible .ant-select-item-option', {
        hasText: UAT_MAIL_LABELS.ruleActionMarkStar,
      })
      .click();

    const savePromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/Rule') && res.request().method() === 'POST',
      { timeout: 15000 }
    );
    await this.ruleOkButton.click();
    await savePromise;
    await this.ruleModal.waitFor({ state: 'hidden', timeout: 10000 });
    await this.ruleRowByName(ruleName).waitFor({ state: 'visible', timeout: 15000 });
  }

  /** Lay locator dong quy tac trong bang. */
  ruleRowByName(ruleName: string): Locator {
    return this.activeTabPane.locator('tr.ant-table-row').filter({ hasText: ruleName }).first();
  }

  /** Cap nhat ten quy tac da ton tai. */
  async updateRuleName(currentName: string, newName: string): Promise<void> {
    const row = this.ruleRowByName(currentName);
    await row.locator('button[title="Cập nhật"]').click();
    await this.ruleModal.waitFor({ state: 'visible', timeout: 10000 });
    await this.ruleNameInput.fill(newName);
    const savePromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/Rule') && res.request().method() !== 'GET',
      { timeout: 15000 }
    );
    await this.ruleOkButton.click();
    await savePromise;
    await this.ruleModal.waitFor({ state: 'hidden', timeout: 10000 });
    await this.ruleRowByName(newName).waitFor({ state: 'visible', timeout: 15000 });
  }

  /** Bat/tat trang thai kich hoat quy tac bang switch tren bang. */
  async toggleRuleActive(ruleName: string): Promise<void> {
    const row = this.ruleRowByName(ruleName);
    const switchBtn = row.locator('button[role="switch"]');
    const togglePromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/Rule') && res.request().method() !== 'GET',
      { timeout: 15000 }
    );
    await switchBtn.click();
    await togglePromise;
  }

  /** Sap xep quy tac len hoac xuong va cho bang tai lai danh sach moi. */
  async moveRule(ruleName: string, direction: 'up' | 'down'): Promise<void> {
    const row = this.ruleRowByName(ruleName);
    const title = direction === 'up' ? 'Di chuyển lên' : 'Di chuyển xuống';
    const movePromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/Rule') && res.request().method() !== 'GET',
      { timeout: 15000 }
    );
    const reloadPromise = this.page
      .waitForResponse((res) => res.url().includes('/api/Rule') && res.request().method() === 'GET' && res.status() === 200, {
        timeout: 15000,
      })
      .catch(() => null);
    await row.locator(`button[title="${title}"]`).click();
    await movePromise;
    await reloadPromise;
    await this.antSpinIndicator.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
  }

  /** Mo rong nhom Thu muc tren sidebar neu dang thu gon va tra ve item thu muc. */
  async openSidebarFolders(): Promise<void> {
    await this.sidebarFoldersToggle.waitFor({ state: 'visible', timeout: 10000 });
    const expanded = await this.sidebarFoldersToggle.getAttribute('aria-expanded');
    if (expanded === 'false') {
      await this.sidebarFoldersToggle.click();
    }
  }

  /** Lay locator item thu muc tren sidebar trai. */
  sidebarFolderItem(folderName: string): Locator {
    return this.page.locator('.folder-title', { hasText: folderName }).first();
  }

  /** Xoa quy tac theo ten va xac nhan popconfirm. */
  async deleteRule(ruleName: string): Promise<void> {
    const row = this.ruleRowByName(ruleName);
    await row.locator('button[title="Xóa"]').click();
    const popConfirmDelete = this.page.locator('.ant-popover:visible button', { hasText: 'Xóa' }).first();
    await popConfirmDelete.waitFor({ state: 'visible', timeout: 5000 });
    const delPromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/Rule') && res.request().method() !== 'GET',
      { timeout: 15000 }
    );
    await popConfirmDelete.click();
    await delPromise;
    await row.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
  }

  /** Xoa toan bo quy tac co ten chua token de don dep sau test. */
  async deleteRulesContaining(token: string): Promise<void> {
    if (!this.page.url().includes('tab=rules')) {
      await this.openSettingsTab('rules');
    }
    for (let i = 0; i < 5; i++) {
      const row = this.activeTabPane.locator('tr.ant-table-row').filter({ hasText: token }).first();
      if ((await row.count()) === 0) break;
      await row.locator('button[title="Xóa"]').click();
      const popConfirmDelete = this.page.locator('.ant-popover:visible button', { hasText: 'Xóa' }).first();
      await popConfirmDelete.waitFor({ state: 'visible', timeout: 5000 });
      await popConfirmDelete.click();
      await row.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
    }
  }

  /** Tao thu muc moi trong tab Thu muc. */
  async createFolder(folderName: string): Promise<void> {
    await this.settingsAddButton.click();
    await this.folderModal.waitFor({ state: 'visible', timeout: 10000 });
    await this.folderNameInput.fill(folderName);
    const savePromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/Folder') && res.request().method() !== 'GET',
      { timeout: 15000 }
    );
    await this.folderSaveButton.click();
    await savePromise;
    await this.folderModal.waitFor({ state: 'hidden', timeout: 10000 });
    await this.folderItemByName(folderName).waitFor({ state: 'visible', timeout: 15000 });
  }

  /** Lay locator item thu muc theo ten. */
  folderItemByName(folderName: string): Locator {
    return this.activeTabPane.locator('.folder-item').filter({ hasText: folderName }).first();
  }

  /** Mo menu tuy chon cua thu muc (Cap nhat / Xoa). */
  private async openFolderDropdown(folderName: string): Promise<void> {
    const item = this.folderItemByName(folderName);
    await item.locator('.ant-dropdown-trigger').first().click();
    await this.page.locator('.ant-dropdown:visible').waitFor({ state: 'visible', timeout: 5000 });
  }

  /** Chinh sua ten thu muc. */
  async renameFolder(currentName: string, newName: string): Promise<void> {
    await this.openFolderDropdown(currentName);
    await this.page
      .locator('.ant-dropdown:visible .ant-dropdown-menu-item')
      .filter({ hasText: UAT_MAIL_LABELS.folderUpdateAction })
      .first()
      .click();
    const editModal = this.page.locator('.ant-modal-content:visible').filter({ has: this.page.locator('#basic_name') });
    await editModal.waitFor({ state: 'visible', timeout: 10000 });
    await editModal.locator('#basic_name').fill(newName);
    const savePromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/Folder') && res.request().method() !== 'GET',
      { timeout: 15000 }
    );
    await editModal.getByRole('button', { name: 'Lưu', exact: true }).click();
    await savePromise;
    await editModal.waitFor({ state: 'hidden', timeout: 10000 });
    await this.folderItemByName(newName).waitFor({ state: 'visible', timeout: 15000 });
  }

  /** Xoa thu muc va xac nhan modal/popconfirm. */
  async deleteFolder(folderName: string): Promise<void> {
    await this.openFolderDropdown(folderName);
    await this.page
      .locator('.ant-dropdown:visible .ant-dropdown-menu-item')
      .filter({ hasText: UAT_MAIL_LABELS.folderDeleteAction })
      .first()
      .click();
    const confirmBtn = this.page
      .locator('.ant-modal-content:visible button, .ant-popover:visible button')
      .filter({ hasText: /^(Xóa|OK|Đồng ý|Có)$/i })
      .last();
    await confirmBtn.waitFor({ state: 'visible', timeout: 5000 });
    const delPromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/Folder') && res.request().method() !== 'GET',
      { timeout: 15000 }
    );
    await confirmBtn.click();
    await delPromise;
    await this.folderItemByName(folderName).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
  }

  /** Xoa tat ca thu muc co ten chua token de don dep sau test. */
  async deleteFoldersContaining(token: string): Promise<void> {
    if (!this.page.url().includes('tab=folders')) {
      await this.openSettingsTab('folders');
    }
    for (let i = 0; i < 5; i++) {
      const item = this.activeTabPane.locator('.folder-item').filter({ hasText: token }).first();
      if ((await item.count()) === 0) break;
      await item.locator('.ant-dropdown-trigger').first().click();
      await this.page.locator('.ant-dropdown:visible').waitFor({ state: 'visible', timeout: 5000 });
      await this.page
        .locator('.ant-dropdown:visible .ant-dropdown-menu-item')
        .filter({ hasText: UAT_MAIL_LABELS.folderDeleteAction })
        .first()
        .click();
      const confirmBtn = this.page
        .locator('.ant-modal-content:visible button, .ant-popover:visible button')
        .filter({ hasText: /^(Xóa|OK|Đồng ý|Có)$/i })
        .last();
      await confirmBtn.waitFor({ state: 'visible', timeout: 5000 });
      await confirmBtn.click();
      await item.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
    }
  }
}
