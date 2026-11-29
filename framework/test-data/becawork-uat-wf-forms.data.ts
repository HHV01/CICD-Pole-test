import { randomBytes } from 'crypto';
import { UAT_PORTAL_URLS, getHomeAuthCredentials } from './becawork-uat-home.data';

export { getHomeAuthCredentials };

export const UAT_WF2_FORM_URLS = {
  createWorkflow: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/createworkflow`,
  draftList: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/myworkflowdraft`,
  fuelTracking: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/createworkflow/newworkflow/49`,
  quotationRequest: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/createworkflow/newworkflow/750`,
  leaveRequest: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/createworkflow/newworkflow/1076`,
  timesheet: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/createworkflow/newworkflow/25`,
  purchaseEstimate: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/createworkflow/newworkflow/5`,
  paymentSettlement: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/createworkflow/newworkflow/24`,
  contractSigning: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/createworkflow/newworkflow/9`,
  utilityPayment: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/createworkflow/newworkflow/54`,
  vehicleDispatch: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/createworkflow/newworkflow/589`,
  proposal: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/createworkflow/newworkflow/1083`,
  overtimeRegistration: `${UAT_PORTAL_URLS.viteWorkflow}/workflow/myworkflow/createworkflow/newworkflow/137`,
} as const;

export const UAT_WF2_FORM_USER_INFO = {
  fullName: 'ĐÀM ĐỨC DUY',
  department: 'PHÒNG CHUYỂN ĐỔI SỐ',
  leaveBalanceWarning: 'vui lòng liên hệ nhân sự thêm thông tin nghỉ phép để tạo phiếu',
} as const;

export function buildWf2TraceableTitle(testName: string): string {
  const ts = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
  const rand = randomBytes(2).toString('hex');
  return `auto_${testName}_${ts}_${rand}`;
}

export interface Wf2FormTemplateExpectation {
  testId: string;
  sheetLabel: string;
  templateTitle: string;
  url: string;
  requiredActionButtons: readonly string[];
  expectedTextMarkers: readonly string[];
  expectedFieldIds?: readonly string[];
}

export const UAT_WF2_READONLY_FORM_SPECS: readonly Wf2FormTemplateExpectation[] = [
  {
    testId: 'TC_UAT_WF2_NL_01',
    sheetLabel: 'Sheet 9 - Bảng theo dõi nhiên liệu tiêu thụ (NL01)',
    templateTitle: 'BẢNG THEO DÕI NHIÊN LIỆU TIÊU THỤ',
    url: UAT_WF2_FORM_URLS.fuelTracking,
    requiredActionButtons: ['Lưu', 'Gửi', 'Cấu hình luồng', 'Thoát', 'Thao tác'],
    expectedTextMarkers: [
      'BẢNG THEO DÕI NHIÊN LIỆU TIÊU THỤ',
      UAT_WF2_FORM_USER_INFO.fullName,
      UAT_WF2_FORM_USER_INFO.department,
      'Họ tên lái xe',
      'Bảng chi tiết',
    ],
  },
  {
    testId: 'TC_UAT_WF2_BG_01',
    sheetLabel: 'Sheet 10 - Phiếu yêu cầu báo giá nội bộ (BG01)',
    templateTitle: 'PHIẾU LẬP ĐỀ NGHỊ BÁO GIÁ',
    url: UAT_WF2_FORM_URLS.quotationRequest,
    requiredActionButtons: ['Lưu', 'Gửi', 'Chia sẻ', 'Cấu hình luồng', 'Thoát', 'Thao tác'],
    expectedTextMarkers: ['PHIẾU LẬP ĐỀ NGHỊ BÁO GIÁ', 'Yêu cầu/Công việc liên kết'],
  },
  {
    testId: 'TC_UAT_WF2_PDTMH_01',
    sheetLabel: 'Sheet 13 - Phiếu dự trù mua hàng (PDTMH01)',
    templateTitle: 'PHIẾU DỰ TRÙ MUA HÀNG',
    url: UAT_WF2_FORM_URLS.purchaseEstimate,
    requiredActionButtons: ['Lưu', 'Gửi', 'Cấu hình luồng', 'Thoát', 'Thao tác'],
    expectedTextMarkers: [
      'PHIẾU DỰ TRÙ MUA HÀNG',
      UAT_WF2_FORM_USER_INFO.fullName,
      'Số đơn hàng',
      'Tên nhà cung cấp',
      'Thành tiền (bao gồm thuế)',
    ],
    expectedFieldIds: [
      'dynamicWorkflowForm_SoDonHang',
      'dynamicWorkflowForm_NhaCungCap',
      'dynamicWorkflowForm_ThanhTien',
    ],
  },
  {
    testId: 'TC_UAT_WF2_DNQTTT_01',
    sheetLabel: 'Sheet 14 - Đề nghị quyết toán thanh toán (ĐNQTTT01)',
    templateTitle: 'ĐỀ NGHỊ QUYẾT TOÁN THANH TOÁN',
    url: UAT_WF2_FORM_URLS.paymentSettlement,
    requiredActionButtons: ['Lưu', 'Gửi', 'Cấu hình luồng', 'Thoát', 'Thao tác'],
    expectedTextMarkers: [
      'ĐỀ NGHỊ QUYẾT TOÁN THANH TOÁN',
      UAT_WF2_FORM_USER_INFO.fullName,
      'Tổng giá trị hợp đồng',
      'Tổng giá trị đơn hàng',
    ],
    expectedFieldIds: [
      'dynamicWorkflowForm_NoiDungQuyetToan',
      'dynamicWorkflowForm_TongGiaTriHopDong',
      'dynamicWorkflowForm_TongGiaTriDonHang',
    ],
  },
  {
    testId: 'TC_UAT_WF2_TTKHD_01',
    sheetLabel: 'Sheet 15 - Tờ trình ký hợp đồng (TTKHĐ01)',
    templateTitle: 'TỜ TRÌNH KÝ HỢP ĐỒNG',
    url: UAT_WF2_FORM_URLS.contractSigning,
    requiredActionButtons: ['Lưu', 'Gửi', 'Cấu hình luồng', 'Thoát', 'Thao tác'],
    expectedTextMarkers: [
      'TỜ TRÌNH KÝ HỢP ĐỒNG',
      UAT_WF2_FORM_USER_INFO.fullName,
      'Hợp đồng số',
      '2. Đơn vị ký kết với VNTT',
    ],
    expectedFieldIds: [
      'dynamicWorkflowForm_HopDong',
      'dynamicWorkflowForm_VV',
      'dynamicWorkflowForm_DonViKyKetVoiVNTT',
      'dynamicWorkflowForm_GiaTriHopDong',
    ],
  },
  {
    testId: 'TC_UAT_WF2_DNDT_01',
    sheetLabel: 'Sheet 16 - ĐNTTTK điện nước điện thoại (TTDNDT01)',
    templateTitle: 'ĐỀ NGHỊ THANH TOÁN THỐNG KÊ ĐIỆN NƯỚC VÀ ĐIỆN THOẠI',
    url: UAT_WF2_FORM_URLS.utilityPayment,
    requiredActionButtons: ['Lưu', 'Gửi', 'Cấu hình luồng', 'Thoát', 'Thao tác'],
    expectedTextMarkers: [
      'ĐỀ NGHỊ THANH TOÁN THỐNG KÊ ĐIỆN NƯỚC VÀ ĐIỆN THOẠI',
      UAT_WF2_FORM_USER_INFO.fullName,
      'Nội dung thanh toán',
      'Dịch vụ sử dụng',
    ],
    expectedFieldIds: [
      'dynamicWorkflowForm_NoiDungThanhToan2',
      'dynamicWorkflowForm_DichVuSuDung',
      'dynamicWorkflowForm_Sum_Total',
    ],
  },
  {
    testId: 'TC_UAT_WF2_XE_01',
    sheetLabel: 'Sheet 17 - Phiếu ĐK sử dụng xe HC (HC01)',
    templateTitle: 'BM 01 GIẤY ĐỀ NGHỊ ĐIỀU XE Ô TÔ.',
    url: UAT_WF2_FORM_URLS.vehicleDispatch,
    requiredActionButtons: ['Lưu', 'Chia sẻ', 'Cấu hình luồng', 'Thoát', 'Thao tác'],
    expectedTextMarkers: ['BM 01 GIẤY ĐỀ NGHỊ ĐIỀU XE Ô TÔ.'],
  },
  {
    testId: 'TC_UAT_WF2_LTG_01',
    sheetLabel: 'Sheet 19 - Phiếu ĐK làm thêm giờ (TG01 - Master Detail)',
    templateTitle: '[VNTTS]_PHIẾU ĐĂNG KÝ LÀM THÊM GIỜ',
    url: UAT_WF2_FORM_URLS.overtimeRegistration,
    requiredActionButtons: ['Lưu', 'Gửi', 'Cấu hình luồng', 'Thoát', 'Thao tác'],
    expectedTextMarkers: [
      '[VNTTS]_PHIẾU ĐĂNG KÝ LÀM THÊM GIỜ',
      UAT_WF2_FORM_USER_INFO.fullName,
      'MSNV',
      'Họ tên',
      'Từ giờ',
      'Đến giờ',
    ],
    expectedFieldIds: [
      'dynamicWorkflowForm_VV',
      'dynamicWorkflowForm_NgayDuKien',
      'dynamicWorkflowForm_ThoiGianLamViec',
    ],
  },
] as const;

export const UAT_WF2_BLOCKED_APPROVAL_SPECS = [
  {
    testId: 'TC_UAT_WF2_FLOW_01',
    title: '[Sheets 9..19] Luồng trình duyệt 4..7 cấp (Đồng ý, Chuyển xử lý, Bổ sung thông tin, Từ chối, Tham vấn, Chia sẻ, Hủy)',
    reason: 'Blocked: tài khoản UAT đơn duydd1 không thể đăng nhập chéo Quản lý trực tiếp/Trưởng phòng/Kế toán/TGĐ/Chủ tịch HĐQT và tránh gửi duyệt thật lên hệ thống VNTT',
  },
] as const;

