import { expect, test } from '../../../fixtures/base.fixture';
import { JevApi } from '../../../api/jev.api';
import { JevFailureAnalyzer } from '../../../utils/jev-failure-analyzer';

test.describe('Jev AI - TypeSafe System One Decision Model', { tag: ['@module:jev', '@jev', '@api'] }, () => {
  test('[JEV-001] Choice primitive: Phân loại hành động kiểm thử', async ({ request }) => {
    const jev = new JevApi(request);
    const decision = await jev.decideChoice(
      'Người dùng đã nhập thông tin đăng nhập đúng nhưng giao diện hiển thị thông báo lỗi 500 từ server',
      'Xác định loại sự kiện đang xảy ra trên hệ thống',
      {
        AUTH_SUCCESS: 'Đăng nhập thành công',
        AUTH_FAILURE: 'Đăng nhập thất bại do sai thông tin',
        SERVER_ERROR: 'Lỗi máy chủ nội bộ HTTP 500',
      }
    );

    expect(decision.choice).toBeDefined();
    expect(decision.confidence).toBeGreaterThan(0);
    expect(Object.keys(decision.probabilities).length).toBeGreaterThan(0);
  });

  test('[JEV-002] Noul primitive: Phán đoán nhị phân (Yes/No probability)', async ({ request }) => {
    const jev = new JevApi(request);
    const result = await jev.decideNoul(
      'Hệ thống hiển thị danh sách công việc đang chờ xử lý đầy đủ, API trả HTTP 200 OK',
      'Phân hệ công việc có đang hoạt động ổn định không?'
    );

    expect(typeof result.isYes).toBe('boolean');
    expect(result.probability).toBeGreaterThanOrEqual(0);
    expect(result.probability).toBeLessThanOrEqual(1);
  });

  test('[JEV-003] Score primitive: Đánh giá chất lượng phản hồi hệ thống', async ({ request }) => {
    const jev = new JevApi(request);
    const result = await jev.decideScore(
      'Trang chủ tải xong dưới 1 giây, hiển thị đầy đủ thông tin người dùng và menu điều hướng',
      'Đánh giá chất lượng phản hồi giao diện từ 1 đến 5'
    );

    expect(result.score).toBeGreaterThanOrEqual(1);
    expect(result.score).toBeLessThanOrEqual(5);
    expect(result.confidence).toBeGreaterThan(0);
  });

  test('[JEV-004] Failure Analyzer: Tự động phân tích nguyên nhân lỗi kiểm thử', async ({ request }) => {
    const jev = new JevApi(request);
    const analyzer = new JevFailureAnalyzer(jev);

    const failure = await analyzer.analyzeFailure({
      testTitle: '[TC_TASK_01_19] Tạo công việc với đủ trường hợp lệ',
      errorMessage: 'locator.click: Timeout 30000ms exceeded waiting for locator("button#submit-task")',
      stepFailed: 'Nhấn nút Tạo/Lưu công việc',
    });

    expect(['APPLICATION_BUG', 'ENVIRONMENT_TIMEOUT', 'SELECTOR_DRIFT', 'DATA_ISSUE']).toContain(
      failure.category
    );
    expect(failure.suggestedAction).toBeDefined();
    expect(failure.severityScore).toBeGreaterThanOrEqual(1);
  });
});
