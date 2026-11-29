import { randomBytes } from 'crypto';
import { OFFICE_URL, VITE_WORKFLOW_URL } from '../utils/env';
export { getHomeAuthCredentials } from './becawork-home.data';

export const WORKFLOW_PORTAL_URLS = {
  office: OFFICE_URL,
  workflowBase: VITE_WORKFLOW_URL,
  workflowHome: `${VITE_WORKFLOW_URL}/workflow`,
  createWorkflow: `${VITE_WORKFLOW_URL}/workflow/myworkflow/createworkflow`,
  sandboxPdfTemplate: `${VITE_WORKFLOW_URL}/workflow/myworkflow/createworkflow/newworkflow/1198`,
  leaveTemplate: `${VITE_WORKFLOW_URL}/workflow/myworkflow/createworkflow/newworkflow/1076`,
} as const;

export const WORKFLOW_SUMMARY_CARDS = [
  'Trễ hạn',
  'Hạn hôm nay',
  'Cần xử lý',
  'Theo dõi',
] as const;

export const WORKFLOW_DASHBOARD_DEPTS = ['R&D', 'PVHDC', 'PTCHCVNTTS', 'PCĐSVNTTS', 'M&E', 'FFD'] as const;

export const WORKFLOW_TEMPLATE_NAMES = {
  sandboxPdf: 'Duy test PDF',
  leaveRequest: 'ĐƠN XIN NGHỈ PHÉP',
  knownApprovedCode: 'DUYPDF2611120002',
} as const;

export const WORKFLOW_CREATE_CATEGORIES = [
  'Tất cả',
  'HCNS_Phòng Hành chính nhân sự',
] as const;

export const WORKFLOW_MESSAGES = {
  saveSuccessToast: 'Đã lưu thành công',
  deleteConfirmQuestion: 'Bạn có chắc chắn muốn xóa?',
  deleteConfirmButton: 'Xóa',
  leaveBalanceWarning: 'vui lòng liên hệ nhân sự thêm thông tin nghỉ phép để tạo phiếu',
} as const;

export interface WorkflowListTabSpec {
  testId: string;
  title: string;
  submenu: 'Yêu cầu đã gửi' | 'Yêu cầu đã nhận';
  itemLabel: string;
  expectedPathSegment: string;
  expectedColumns: readonly string[];
  creatorFilterLabel?: string;
  hasStatusFilter?: boolean;
  expectDeleteActionOnRows?: boolean;
}

export const WORKFLOW_MANAGEMENT_TABS: readonly WorkflowListTabSpec[] = [
  {
    testId: 'TC_UAT_WF_03_10',
    title: 'Yêu cầu của tôi - Đang lưu (cột bảng, lọc, xuất Excel, nút xóa)',
    submenu: 'Yêu cầu đã gửi',
    itemLabel: 'Đang lưu',
    expectedPathSegment: '/workflow/myworkflow/myworkflowdraft',
    expectedColumns: ['Mã', 'Nội dung', 'Tình trạng', 'Loại', 'Ngày tạo'],
    expectDeleteActionOnRows: true,
  },
  {
    testId: 'TC_UAT_WF_03_11',
    title: 'Yêu cầu của tôi - Chờ phê duyệt (cột bảng, lọc, xuất Excel)',
    submenu: 'Yêu cầu đã gửi',
    itemLabel: 'Chờ phê duyệt',
    expectedPathSegment: '/workflow/myworkflow/myworkflowpending',
    expectedColumns: ['Mã', 'Nội dung', 'Tình trạng', 'Loại', 'Ngày tạo'],
  },
  {
    testId: 'TC_UAT_WF_03_12',
    title: 'Yêu cầu của tôi - Đã phê duyệt (cột bảng, lọc, xuất Excel)',
    submenu: 'Yêu cầu đã gửi',
    itemLabel: 'Đã phê duyệt',
    expectedPathSegment: '/workflow/myworkflow/myworkflowapproved',
    expectedColumns: ['Mã', 'Nội dung', 'Tình trạng', 'Loại', 'Ngày tạo', 'Ngày duyệt'],
  },
  {
    testId: 'TC_UAT_WF_03_13',
    title: 'Yêu cầu của tôi - Không phê duyệt (cột bảng, lọc, xuất Excel)',
    submenu: 'Yêu cầu đã gửi',
    itemLabel: 'Không phê duyệt',
    expectedPathSegment: '/workflow/myworkflow/myworkflowreturn',
    expectedColumns: ['Mã', 'Nội dung', 'Tình trạng', 'Loại', 'Ngày tạo'],
  },
  {
    testId: 'TC_UAT_WF_03_14',
    title: 'Yêu cầu của tôi - Đã chia sẻ (cột bảng, lọc, xuất Excel)',
    submenu: 'Yêu cầu đã gửi',
    itemLabel: 'Đã chia sẻ',
    expectedPathSegment: '/workflow/myworkflow/myworkflowshared',
    expectedColumns: ['Mã', 'Nội dung', 'Tình trạng', 'Loại', 'Ngày tạo', 'Người được chia sẻ', 'Phòng ban', 'Ngày duyệt'],
  },
  {
    testId: 'TC_UAT_WF_03_15',
    title: 'Yêu cầu của tôi - Được chia sẻ (cột bảng, lọc, xuất Excel)',
    submenu: 'Yêu cầu đã gửi',
    itemLabel: 'Được chia sẻ',
    expectedPathSegment: '/workflow/myworkflow/myworkflowishared',
    expectedColumns: ['Mã', 'Nội dung', 'Tình trạng', 'Loại', 'Ngày tạo', 'Người chia sẻ', 'Phòng ban', 'Ngày duyệt'],
    creatorFilterLabel: 'Người tạo / Người chia sẻ',
  },
  {
    testId: 'TC_UAT_WF_03_16',
    title: 'Yêu cầu của tôi - Tất cả (cột bảng, lọc Tình trạng, xuất Excel)',
    submenu: 'Yêu cầu đã gửi',
    itemLabel: 'Tất cả',
    expectedPathSegment: '/workflow/myworkflow/myworkflowall',
    expectedColumns: ['Mã', 'Nội dung', 'Tình trạng', 'Loại', 'Ngày tạo', 'Ngày duyệt'],
    hasStatusFilter: true,
  },
  {
    testId: 'TC_UAT_WF_03_17',
    title: 'Phê duyệt - Chờ phê duyệt (cột bảng, lọc, xuất Excel)',
    submenu: 'Yêu cầu đã nhận',
    itemLabel: 'Chờ phê duyệt',
    expectedPathSegment: '/workflow/approve/workflow-tasks',
    expectedColumns: ['Tiêu đề', 'Loại', 'Từ', 'Phòng ban', 'Hạn hoàn tất'],
  },
  {
    testId: 'TC_UAT_WF_03_18',
    title: 'Phê duyệt - Đã xử lý (cột bảng, lọc, xuất Excel)',
    submenu: 'Yêu cầu đã nhận',
    itemLabel: 'Đã xử lý',
    expectedPathSegment: '/workflow/approve/workflowpending',
    expectedColumns: ['Mã', 'Nội dung', 'Loại', 'Ngày tạo', 'Tình trạng', 'Người yêu cầu', 'Phòng ban', 'Ngày duyệt'],
  },
  {
    testId: 'TC_UAT_WF_03_19',
    title: 'Phê duyệt - Không được phê duyệt (cột bảng, lọc, xuất Excel)',
    submenu: 'Yêu cầu đã nhận',
    itemLabel: 'Không được phê duyệt',
    expectedPathSegment: '/workflow/approve/workflowreturn',
    expectedColumns: ['Mã', 'Nội dung', 'Loại', 'Ngày tạo', 'Người yêu cầu', 'Phòng ban', 'Người từ chối'],
  },
  {
    testId: 'TC_UAT_WF_03_20',
    title: 'Phê duyệt - Đã hoàn tất (cột bảng, lọc)',
    submenu: 'Yêu cầu đã nhận',
    itemLabel: 'Đã hoàn tất',
    expectedPathSegment: '/workflow/approve/workflowapproved',
    expectedColumns: ['Mã', 'Nội dung', 'Loại', 'Ngày tạo', 'Người yêu cầu', 'Phòng ban', 'Ngày duyệt'],
  },
  {
    testId: 'TC_UAT_WF_03_21',
    title: 'Phê duyệt - Tất cả (cột bảng, lọc Tình trạng, xuất Excel)',
    submenu: 'Yêu cầu đã nhận',
    itemLabel: 'Tất cả',
    expectedPathSegment: '/workflow/approve/search',
    expectedColumns: ['Mã yêu cầu', 'Nội dung', 'Tình trạng', 'Loại', 'Người tạo', 'Phòng ban', 'Ngày tạo', 'Ngày duyệt'],
    hasStatusFilter: true,
  },
];

export const WORKFLOW_CARD_SPECS = {
  today: {
    cardTitle: 'Hạn hôm nay',
    expectedPathSegment: '/workflow/myworkflow/today',
    expectedColumns: ['Tiêu đề', 'Loại', 'Từ', 'Hạn hoàn tất'],
  },
  overdue: {
    cardTitle: 'Trễ hạn',
    expectedPathSegment: '/workflow/myworkflow/overdue',
    expectedColumns: ['Tiêu đề', 'Loại', 'Từ', 'Hạn hoàn tất'],
  },
  needProcess: {
    cardTitle: 'Cần xử lý',
    expectedPathSegment: '/workflow/approve/workflow-tasks',
    expectedColumns: ['Tiêu đề', 'Loại', 'Từ', 'Phòng ban', 'Hạn hoàn tất'],
  },
  follow: {
    cardTitle: 'Theo dõi',
    expectedPathSegment: '/workflow/myworkflow/follow',
    expectedColumns: ['Mã yêu cầu', 'Nội dung', 'Loại', 'Ngày tạo', 'Tình trạng', 'Người tạo', 'Phòng ban'],
  },
} as const;

export function buildTraceableToken(testName: string): string {
  const ts = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
  const rand = randomBytes(2).toString('hex');
  return `auto_${testName}_${ts}_${rand}`;
}

