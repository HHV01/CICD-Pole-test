import { BASE_URL, CHAT_URL, OFFICE_URL, WORK_URL, requireAnyEnv, requireEnv } from '../utils/env';

export const PORTAL_URLS = {
  workflow: BASE_URL,
  office: OFFICE_URL,
  work: WORK_URL,
  chat: CHAT_URL,
} as const;

export function getHomeAuthCredentials(): { username: string; password: string } {
  return {
    username: requireAnyEnv('TEST_USER', 'TEST_USERNAME'),
    password: requireEnv('TEST_PASSWORD'),
  };
}

function buildCompactTimestamp(): string {
  return new Date().toISOString().replace(/\D/g, '').slice(0, 14);
}

function buildRandomHex(length = 4): string {
  return Math.random().toString(16).slice(2, 2 + length).padEnd(length, '0');
}

/** Sinh tu khoa tim kiem khong ton tai, co the truy vet theo format chuan. */
export function buildTraceableSearchKeyword(testName: string): string {
  return `auto_${testName}_${buildCompactTimestamp()}_${buildRandomHex()}`;
}

export const HOME_EXPECTED_TEXTS = {
  userDisplayName: 'ĐÀM ĐỨC DUY',
  greetingPattern: /Chào buổi (sáng|trưa|chiều|tối),\s*ĐÀM ĐỨC DUY/i,
  emptyPendingText: 'Dữ liệu trống',
  vehicleScheduleLabel: 'Lịch xe VNTT',
  calendarLoadingText: 'Đang tải',
  emptyEventText: 'Không có sự kiện',
  notificationHeading: 'Thông báo',
  notificationAllTab: 'Tất cả',
  notificationUnreadTab: 'Chưa đọc',
  searchEmptyText: 'Trống',
} as const;

export const HOME_LEFT_RAIL_MODULES = [
  'Quy trình',
  'Chat',
  'Ứng dụng',
  'Báo cáo',
  'KPI',
  'Danh bạ',
  'Công văn',
] as const;

export const HOME_MORE_MENU_MODULES = [
  'Thư viện',
  'Hộp thư',
  'Công việc',
  'Mạng nội bộ',
  'Quản trị',
  'Trang chủ',
  'SHE',
] as const;

export const HOME_PENDING_TABS = ['Quy trình', 'Công việc', 'Công văn', 'Hộp thư'] as const;

export const PROFILE_MENU_LABELS = {
  personalInfoRegex: /Thông tin cá nhân|Trang cá nhân/i,
  changePasswordHeading: 'Đổi mật khẩu',
} as const;

