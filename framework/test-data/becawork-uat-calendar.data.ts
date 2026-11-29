import crypto from 'node:crypto';
import { UAT_PORTAL_URLS, getHomeAuthCredentials } from './becawork-uat-home.data';

export { getHomeAuthCredentials };

function buildCompactTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

export const UAT_CALENDAR_URLS = {
  home: UAT_PORTAL_URLS.calendar,
  monthly: `${UAT_PORTAL_URLS.calendar}/calendar?caty=monthly&ch=1`,
  pending: `${UAT_PORTAL_URLS.calendar}/calendar/pending`,
} as const;

export const UAT_CALENDAR_TYPES = {
  company: 'Lịch công ty',
  department: 'PHÒNG CHUYỂN ĐỔI SỐ',
  personal: 'Lịch cá nhân',
} as const;

export const UAT_CALENDAR_SIDEBAR_FILTERS = [
  'Lịch công ty',
  'Lịch cá nhân',
  'Phòng ban',
] as const;

export const UAT_CALENDAR_TEST_DATA = {
  selfAssigneeQuery: 'duydd1',
  defaultContent: 'Noi dung su kien kiem thu tu dong',
  editedSuffix: '_edited',
  cancelReason: 'Huy lich kiem thu tu dong sau khi xac minh',
  defaultHourFrom: '09:00',
  defaultHourTo: '10:00',
  altHourFrom: '11:00',
  altHourTo: '12:00',
} as const;

export function buildCalendarTraceableTitle(prefix: string, testName: string): string {
  const randomHex = crypto.randomBytes(2).toString('hex');
  return `${prefix}_${testName}_${buildCompactTimestamp()}_${randomHex}`;
}

export function getTodayDdMmYyyy(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = String(now.getFullYear());
  return `${dd}/${mm}/${yyyy}`;
}

export function getFutureDateInMonthDdMmYyyy(): string {
  const now = new Date();
  const dd = now.getDate() < 28 ? now.getDate() + 1 : now.getDate();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = String(now.getFullYear());
  return `${String(dd).padStart(2, '0')}/${mm}/${yyyy}`;
}
