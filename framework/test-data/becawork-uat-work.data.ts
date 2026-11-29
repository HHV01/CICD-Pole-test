import crypto from 'node:crypto';
import { UAT_PORTAL_URLS, getHomeAuthCredentials } from './becawork-uat-home.data';

export { getHomeAuthCredentials };

function buildCompactTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

export const UAT_WORK_URLS = {
  home: UAT_PORTAL_URLS.work,
  mywork: `${UAT_PORTAL_URLS.work}/work/mywork`,
  recentActivity: `${UAT_PORTAL_URLS.work}/work/recentactivity`,
  timesheet: `${UAT_PORTAL_URLS.work}/work/timesheet`,
  reportByDate: `${UAT_PORTAL_URLS.work}/work/reports/reportworkbydate`,
  reportGeneralBvp: `${UAT_PORTAL_URLS.work}/work/reports/reportgeneralbvp`,
  reportStatusProcess: `${UAT_PORTAL_URLS.work}/work/reports/reportworkchangestatusprocess`,
  reportPercentComplete: `${UAT_PORTAL_URLS.work}/work/reports/reportpercentcomplete`,
  reportTimesheetTotal: `${UAT_PORTAL_URLS.work}/work/reports/ReportTimeSheetTotal`,
  settingProject: `${UAT_PORTAL_URLS.work}/work/setting/project`,
  settingWorkflow: `${UAT_PORTAL_URLS.work}/work/setting/workflow`,
  sandboxProjectId: '290097',
  sandboxProjectName: 'auto_work_proj_1794477177270',
  sandboxProjectUrl: `${UAT_PORTAL_URLS.work}/work/newlook/290097`,
  permissionUrl: `${UAT_PORTAL_URLS.work}/work/newlook/permission?projectId=290097`,
} as const;

export const UAT_WORK_TEST_DATA = {
  taskPrefix: 'auto_work_task',
  editedSuffix: '_edited',
  subtaskSuffix: '_sub',
  sampleCommentPrefix: 'auto_work_cmt',
  projectTabs: ['Công việc', 'Kanban', 'Báo cáo', 'GanttChart'] as const,
  myWorkTabs: ['Xử lý', 'Theo dõi', 'Việc giao', 'Việc đã xử lý'] as const,
  permissionTabs: [
    'Phân quyền xem Timesheet',
    'Phân quyền xem báo cáo',
    'Phân quyền dự án và quy trình',
  ] as const,
  filterLabels: [
    'Nhóm công việc',
    'Chọn loại công việc',
    'Trạng thái',
    'Nhân viên',
    'Hết hạn hôm nay',
  ] as const,
} as const;

export function buildWorkTraceableTitle(testName: string, prefix: string = UAT_WORK_TEST_DATA.taskPrefix): string {
  const randomHex = crypto.randomBytes(2).toString('hex');
  return `${prefix}_${testName}_${buildCompactTimestamp()}_${randomHex}`;
}

