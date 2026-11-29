import {
  CALENDAR_URL,
  DOCUMENTARY_URL,
  MAIL_URL,
  OFFICE_URL,
  VITE_WORKFLOW_URL,
  WORK_URL,
} from '../utils/env';
export { getHomeAuthCredentials } from './becawork-home.data';

export const UAT_PORTAL_URLS = {
  office: OFFICE_URL,
  viteWorkflow: VITE_WORKFLOW_URL,
  work: WORK_URL,
  mail: MAIL_URL,
  calendar: CALENDAR_URL,
  documentary: DOCUMENTARY_URL,
} as const;

export const UAT_HOME_LABELS = {
  companyCalendar: 'Lịch công ty',
  calendarLoading: 'Đang tải',
  emptyEventText: 'Không có sự kiện',
  emptyMessageBanner: 'Không có tin nhắn',
  newsCardTitle: 'Tin tức & Cập nhật',
  notificationHeading: 'Thông báo',
  notificationReadAll: 'Đọc tất cả',
  notificationAllTab: 'Tất cả',
  notificationUnreadTab: 'Chưa đọc',
  mailModuleTitle: 'Hộp thư',
  mailInboxTitle: 'Hộp thư đến',
  workModuleTitle: 'Công việc',
  documentaryModuleTitle: 'Công văn',
  calendarModuleTitle: 'Lịch',
} as const;

export const UAT_WORKFLOW_SUMMARY_CARDS = ['Trễ hạn', 'Hạn hôm nay', 'Cần xử lý', 'Theo dõi'] as const;

export const UAT_WORK_SIDEBAR_ITEMS = ['Công việc của tôi', 'TimeSheet'] as const;

export const UAT_DOCUMENTARY_SUMMARY_CARDS = ['Cần xử lý', 'Trễ hạn', 'Đang theo dõi', 'Nội bộ'] as const;

export const UAT_CALENDAR_VIEW_MODES = ['Ngày', 'Tuần', 'Tháng'] as const;

