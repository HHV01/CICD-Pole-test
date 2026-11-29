# Hướng dẫn làm việc trong Framework Automation

Repository khung chuẩn (Standard Framework) phục vụ kiểm thử tự động bằng Playwright + TypeScript (hỗ trợ mở rộng Web, API và Mobile). Mọi tác vụ vận hành qua `npm` và tuân thủ các quy tắc dưới đây.

---

## 1. Cấu trúc và Tài liệu nghiệp vụ

- **Mẫu hồ sơ testcase chuẩn**: [`docs/TESTCASE_TEMPLATE.md`](docs/TESTCASE_TEMPLATE.md).
- **File Excel mẫu chuẩn 2-sheet** (Web UI 13 cột + API 15 cột): [`docs/TESTCASE_TEMPLATE_CHUAN.xlsx`](docs/TESTCASE_TEMPLATE_CHUAN.xlsx).
- **Cấu hình & Biến môi trường**: Đọc từ `project/.env` (tham khảo mẫu [`project/.env.example`](project/.env.example)). Tuyệt đối không commit file `.env`.

---

## 2. Ràng buộc bắt buộc (Core Constraints)

- **Không hạ coverage, assertion hay evidence** để test dễ xanh hơn.
- **Không dùng chờ cứng (`waitForTimeout`)** và **không dùng `networkidle`** — tận dụng cơ chế auto-waiting của Playwright và Web-First Assertions (`expect(locator).toBeVisible()`).
- **Không hard-code URL, tài khoản hay token.** Luôn lấy từ biến môi trường thông qua cấu hình chuẩn.
- **Không commit `project/.env`**, ảnh chụp màn hình, video trace hay báo cáo tạm (`reports/`, `test-results/`).
- **Test Independence**: Mỗi test case phải độc lập, không phụ thuộc vào thứ tự chạy hoặc kết quả của test khác; có setup/teardown rõ ràng (`beforeEach` / `afterEach`).

---

## 3. Kiến trúc Code & Page Object Model (POM)

Mọi mã kiểm thử phải áp dụng Clean Code và cấu trúc POM nghiêm ngặt:
- **Page classes (`pages/`)**:
  - Chỉ khai báo locators và các action tương tác UI (click, fill, select...).
  - **TUYỆT ĐỐI KHÔNG** đặt assertion bên trong Page Object classes.
- **Test classes (`tests/` hoặc `tests/ui/`)**:
  - Chứa kịch bản nghiệp vụ, workflow điều phối và toàn bộ logic kiểm tra (**Assertions**).
  - Mỗi test case bắt buộc có ít nhất 1 assertion ở cuối và các assertion trung gian tại bước trọng yếu.
- **Test Data (`test-data/`)**:
  - Tách riêng dữ liệu kiểm thử ra khỏi code kịch bản.
  - Các trường đòi hỏi giá trị unique (Username, Mã, Email...) phải được sinh động, có khả năng truy vết (**traceable**):
    `[prefix]_[testName]_[timestamp]_[random]` (ví dụ: `tc01_user_20261110_a9f1@example.com`).
- **Quy chuẩn đặt tên (TypeScript / Playwright)**:
  - Page Class: PascalCase + hậu tố `Page` (ví dụ: `LoginPage.ts`).
  - Test Spec: kebab-case + `.spec.ts` (ví dụ: `vms-object-counting.spec.ts`).
  - Test block: `test('mã_tc: mô tả hành vi kỳ vọng', async ({ page }) => { ... })`.

---

## 4. Chiến Lược Locator Ổn Định (Locator Strategy)

Không chọn phần tử dựa trên cấu trúc DOM gắn với styling hoặc layout tạm thời. Tuân theo **Master Priority Map**:

1. **Semantic / Accessibility Locators (Ưu tiên cao nhất)**:
   - `page.getByRole('button', { name: 'Đăng nhập' })`
   - `page.getByLabel('Tên đăng nhập')`
   - `page.getByPlaceholder('Nhập mật khẩu')`
   - `page.getByText('Xác nhận thành công')`
2. **Thuộc tính test chuyên dụng**: `page.getByTestId('submit-btn')` (hoặc `data-testid`, `data-test`).
3. **Thuộc tính định danh duy nhất**: `id`, `name` ổn định của hệ thống.
4. **CSS Selector**: Fallback khi không có semantic selector.
5. **XPath**: Lựa chọn cuối cùng, chỉ dùng khi không còn cách nào khác.

### Nghiêm cấm:
- Cấm dùng CSS class động / hash hash build (ví dụ: `.ant-btn-1k9x2`, `css-1n2xyz`).
- Cấm chuỗi `nth-child`, `nth-of-type` dài không ổn định.
- Cấm ID tự sinh (auto-generated ID).
- Cấm XPath vị trí tuyệt đối (ví dụ: `/html/body/div[2]/div/form/div[3]/button`).
- Mọi locator phải xác minh match **đúng 1 element duy nhất** trong DOM thực tế.

---

## 5. Quy chuẩn Debug & Môi trường Chạy

- **Viewport Debug bắt buộc**: Desktop **`1920x1080`**.
- **Inspect DOM thực tế**: Luôn kiểm tra DOM thực tế trên ứng dụng/giao diện trước khi viết locator; **tuyệt đối không đoán mò selector**.
- **Chế độ chạy**:
  - Headed mode: Sử dụng khi tạo mới kịch bản hoặc debug UI.
  - Headless mode: Chỉ dùng khi kịch bản đã PASS ổn định hoặc trên môi trường CI/CD.
- **Cơ chế tự sửa lỗi (Auto-Healing)**: Khi test chạy thất bại, agent tự động đọc trace/log, phân tích nguyên nhân gốc (root cause), cập nhật mã nguồn và chạy lại kiểm tra. Không dừng lại hỏi người dùng trừ khi gặp mâu thuẫn nghiệp vụ chưa được định nghĩa.

---

## 6. Cơ Chế Tự Động Nhận Diện Ý Định (Natural Language Intent Routing)

**NGƯỜI DÙNG KHÔNG CẦN GỌI LỆNH GẠCH CHÉO (`/command`)**. Agent tự động hiểu các yêu cầu bằng tiếng Việt thông thường và kích hoạt quy trình chuẩn tương ứng:

| Người dùng nói (Intent tự nhiên) | Quy trình / Skill tự động kích hoạt | Tiêu chuẩn đầu ra bắt buộc |
|---|---|---|
| **"Gen testcase UI"**, "viết testcase màn hình X", "tạo manual test case", "sinh kịch bản kiểm thử", "thiết kế test case từ spec"... | [`generate-manual-testcases-rbt`](.agents/skills/generate-manual-testcases-rbt/SKILL.md) / [`rbt-manual-testing`](.agents/skills/rbt-manual-testing/SKILL.md) | Định dạng đúng chuẩn **Web UI 13 cột** theo [`docs/TESTCASE_TEMPLATE_CHUAN.xlsx`](docs/TESTCASE_TEMPLATE_CHUAN.xlsx); bao phủ Positive, Negative, Boundary, Edge case. |
| **"Viết automation script"**, "gen code test", "chuyển testcase thành code Playwright", "tự động hóa màn hình X"... | [`generate-automation-from-testcases`](.agents/skills/generate-automation-from-testcases/SKILL.md) / [`generate-automation-from-ui-flow`](.agents/skills/generate-automation-from-ui-flow/SKILL.md) | Tuân thủ POM (Page classes ở `pages/`, Test spec ở `tests/`); inspect DOM thật (1920x1080), không đoán selector, assertions ở Test class. |
| **"Viết test API"**, "sinh test từ swagger / openapi", "tự động hóa endpoint X"... | [`generate-api-tests-from-swagger`](.agents/skills/generate-api-tests-from-swagger/SKILL.md) | Định dạng đúng chuẩn **API 15 cột** theo [`docs/TESTCASE_TEMPLATE_CHUAN.xlsx`](docs/TESTCASE_TEMPLATE_CHUAN.xlsx) và code API request trong `api/` hoặc `tests/api/`. |
| **"Bắt locator"**, "tìm selector cho element này", "lấy xpath/css cho nút X"... | [`generate-locator`](.agents/skills/generate-locator/SKILL.md) / [`smart-locator-agent`](.agents/skills/smart-locator-agent/SKILL.md) | Tuân thủ Master Priority Map (`getByRole` -> `getByLabel` -> ...); cấm class hash và absolute XPath; verify unique 1 element. |
| **"Tạo test data"**, "sinh dữ liệu test", "tạo data unique cho form"... | [`generate-test-data`](.agents/skills/generate-test-data/SKILL.md) / [`test-data-generator`](.agents/skills/test-data-generator/SKILL.md) | Dữ liệu sinh động, traceable dạng `[prefix]_[testName]_[timestamp]_[random]`, độc lập, không hardcode. |
| **"Test bị fail"**, "sửa test chập chờn / flaky", "debug test này hộ tôi"... | [`analyze-flaky-tests`](.agents/skills/analyze-flaky-tests/SKILL.md) / [`locator-healer-agent`](.agents/skills/locator-healer-agent/SKILL.md) | Đọc log/trace, phân tích root cause, tự sửa code và chạy lại test để verify (Auto-healing). |
| **"Phân tích tài liệu"**, "bóc tách yêu cầu từ jira / story"... | [`analyze-requirement-document`](.agents/skills/analyze-requirement-document/SKILL.md) | Bóc tách rõ Business Rules, Acceptance Criteria, Actor, Flow. |
| **"Đẩy kết quả lên Xray"**, "import test result lên Jira"... | [`import-test-results-xray`](.agents/skills/import-test-results-xray/SKILL.md) / [`jira-integration`](.agents/skills/jira-integration/SKILL.md) | Đẩy kết quả thực thi lên hệ thống quản lý test. |

*(Nếu người dùng gõ trực tiếp slash command như `/generate_automation_from_testcases`, agent vẫn hiểu và thực hiện tương đương).*

---

## 7. Trước khi kết thúc một thay đổi

Mọi thay đổi mã nguồn trước khi bàn giao đều **bắt buộc** phải vượt qua lệnh kiểm tra:

```bash
npm run verify
```

Lệnh này thực hiện `lint` (`tsc --noEmit`) và `test:list` (liệt kê danh sách test của Playwright để đảm bảo không lỗi cú pháp hay import).
