import { MAIL_URL } from '../utils/env';
export { getHomeAuthCredentials } from './becawork-home.data';

export const UAT_MAIL_URLS = {
  base: MAIL_URL,
  compose: `${MAIL_URL}/mail/compose`,
  inbox: `${MAIL_URL}/mail/inbox`,
  sent: `${MAIL_URL}/mail/sent`,
  draft: `${MAIL_URL}/mail/draft`,
  trash: `${MAIL_URL}/mail/trash`,
  all: `${MAIL_URL}/mail/all`,
  archived: `${MAIL_URL}/mail/archived`,
  starred: `${MAIL_URL}/mail/starred`,
  important: `${MAIL_URL}/mail/important`,
  settingsAccounts: `${MAIL_URL}/mail/settings?tab=accounts`,
  settingsRules: `${MAIL_URL}/mail/settings?tab=rules`,
  settingsFolders: `${MAIL_URL}/mail/settings?tab=folders`,
} as const;

export const UAT_MAIL_TEST_TARGET = {
  selfRecipientQuery: 'duydd1',
  sampleDetailId: '242516',
  sampleDetailSubject: 'Test gửi thư',
} as const;

export const UAT_MAIL_LABELS = {
  ruleConditionSubjectContains: 'Chủ đề bao gồm',
  ruleActionMarkStar: 'Đánh dấu sao',
  signatureMenuManage: 'Quản lý chữ ký',
  signatureDrawTab: 'Tạo chữ ký',
  emptyListText: 'Trống',
  folderUpdateAction: 'Cập nhật',
  folderDeleteAction: 'Xóa',
  saveDraftErrorToast: 'Đã xảy ra lỗi trong quá trình thực hiện',
} as const;

function buildCompactTimestamp(): string {
  return new Date().toISOString().replace(/\D/g, '').slice(0, 14);
}

function buildRandomHex(length = 4): string {
  return Math.random().toString(16).slice(2, 2 + length).padEnd(length, '0');
}

/** Sinh dinh danh truy vet [prefix]_[testName]_[timestamp]_[random] cho du lieu Mail UAT. */
export function buildMailTraceableName(testName: string): string {
  return `auto_${testName}_${buildCompactTimestamp()}_${buildRandomHex()}`;
}

