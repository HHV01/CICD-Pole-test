import { UAT_PORTAL_URLS, getHomeAuthCredentials } from './becawork-uat-home.data';

export { getHomeAuthCredentials };

export const UAT_ADMIN_URLS = {
  home: `${UAT_PORTAL_URLS.viteWorkflow}/admin`,
  resources: `${UAT_PORTAL_URLS.viteWorkflow}/admin/resources`,
  dynamicWorkflow: `${UAT_PORTAL_URLS.viteWorkflow}/admin/workflowdesign/dynamicworkflow`,
  dynamicWorkflowNew: `${UAT_PORTAL_URLS.viteWorkflow}/admin/workflowdesign/dynamicworkflow/new`,
  workflowDetail: `${UAT_PORTAL_URLS.viteWorkflow}/admin/workflowdesign/workflowdetail`,
  mailTemplates: `${UAT_PORTAL_URLS.viteWorkflow}/admin/workflowdesign/mailtemplates`,
  documentTypes: `${UAT_PORTAL_URLS.viteWorkflow}/admin/workflowdesign/documenttypes`,
  workflowCategory: `${UAT_PORTAL_URLS.viteWorkflow}/admin/workflowdesign/workflowcategory`,
  workingTimes: `${UAT_PORTAL_URLS.viteWorkflow}/admin/workflowdesign/workingtimes`,
  workWeek: `${UAT_PORTAL_URLS.viteWorkflow}/admin/workflowdesign/workweek`,
  department: `${UAT_PORTAL_URLS.viteWorkflow}/admin/categories/department`,
  personalProfile: `${UAT_PORTAL_URLS.viteWorkflow}/admin/categories/personalprofile`,
  position: `${UAT_PORTAL_URLS.viteWorkflow}/admin/categories/position`,
  supportContacts: `${UAT_PORTAL_URLS.viteWorkflow}/admin/categories/supportcontacts`,
  groups: `${UAT_PORTAL_URLS.viteWorkflow}/admin/categories/groups`,
  systemConfig: `${UAT_PORTAL_URLS.viteWorkflow}/admin/categories/systemConfiguration`,
  loginHistory: `${UAT_PORTAL_URLS.viteWorkflow}/admin/categories/loginHistory`,
  connectionStatistic: `${UAT_PORTAL_URLS.viteWorkflow}/admin/categories/connectionStatistic`,
} as const;

export const UAT_ADMIN_COLUMNS = {
  dynamicWorkflow: ['Tiêu đề', 'Mã', 'Phân loại', 'Quyền tạo'] as const,
  workflowDetail: ['Tiêu đề', 'Mã', 'Phân loại', 'Phiên bản yêu cầu'] as const,
  mailTemplates: ['Tên template', 'Nội dung', 'Tham số Subject', 'Subject'] as const,
  documentTypes: ['Tiêu đề', 'Đã sửa đổi'] as const,
  workflowCategory: ['Tiêu đề', 'Tiêu đề tiếng anh', 'Mã', 'Đã sửa đổi'] as const,
  workingTimes: ['Tiêu đề', 'Thời gian bắt đầu buổi sáng', 'Thời gian kết thúc buổi sáng'] as const,
  workWeek: ['Tiêu đề', 'Toàn thời gian'] as const,
  department: ['Tiêu đề', 'Mã đơn vị', 'Mức độ', 'Đơn vị cha'] as const,
  personalProfile: ['Họ tên', 'Tên đăng nhập', 'Email', 'Chức vụ', 'Đơn vị', 'Tình trạng'] as const,
  position: ['Tiêu đề', 'Mô tả', 'Đã sửa đổi'] as const,
  supportContacts: ['Tiêu đề', 'Điện thoại', 'Tài khoản', 'Đã sửa đổi'] as const,
  loginHistory: ['Email', 'Họ tên', 'Thời gian', 'Trình duyệt'] as const,
  connectionStatistic: ['Họ tên', 'Email', 'Trực tuyến', 'Offline', 'Thời gian'] as const,
} as const;

