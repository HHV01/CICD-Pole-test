import { UAT_PORTAL_URLS, getHomeAuthCredentials } from './becawork-uat-home.data';

export { getHomeAuthCredentials };

export const UAT_WF2_REPORT_URLS = {
  dashboard: `${UAT_PORTAL_URLS.viteWorkflow}/report/dashboard`,
  dashboardList: `${UAT_PORTAL_URLS.viteWorkflow}/report/reportdashboardlist`,
  leaveReportDashboard: `${UAT_PORTAL_URLS.viteWorkflow}/report/reportdashboards/ba3aa1d9-c538-436e-802b-250101df7056`,
  userWorkflowsDashboard: `${UAT_PORTAL_URLS.viteWorkflow}/report/reportdashboards/4700261f-fa9a-4e97-965d-a9c623e64f86`,
  leaveReportItem: `${UAT_PORTAL_URLS.viteWorkflow}/report/reports/69bb94aa-047a-40ab-818d-646ffe6c1818`,
  overtimeReportItem: `${UAT_PORTAL_URLS.viteWorkflow}/report/reports/6ab61483-5ea8-4d99-be1e-1bffa4a364a7`,
  adminReports: `${UAT_PORTAL_URLS.viteWorkflow}/admin/reportdesign/reports`,
  adminReportDashboards: `${UAT_PORTAL_URLS.viteWorkflow}/admin/reportdesign/reportdashboards`,
} as const;

export const UAT_WF2_REPORT_EXPECTED = {
  sidebarGroups: ['Báo cáo của tôi', 'Bảng báo cáo'] as const,
  dashboardCards: ['User Workflows', 'Báo cáo đơn xin nghỉ phép'] as const,
  leaveReportColumns: ['FullName', 'TuNgay', 'DenNgay', 'TongSoNgayNghi', 'Mã NV', 'Họ và tên', 'Phòng ban'] as const,
  userWorkflowsColumns: ['WorkflowCode', 'ShortContent', 'Status', 'CreatedBy', 'CreatedTime', 'UserWorkflowStatus'] as const,
  adminReportTitles: ['Danh sách hồ sơ trong tháng', 'Nghỉ phép'] as const,
} as const;

