# Chạy framework Playwright trong CI/CD

Source nằm trong `framework/`. Workflow `Playwright framework` chạy độc lập với workflow `API tests` của Postman/Newman.

## Kiểm tra tự động

Khi push hoặc mở pull request có thay đổi trong `framework/`, GitHub Actions cài dependency, chạy `npm run verify` và bộ `iot-offline` trên Ubuntu. Framework kiểm tra TypeScript bằng `tsc --noEmit`, không có bước tạo bundle ứng dụng.

Test offline dùng loopback MQTT và dữ liệu mẫu. Kết quả được đính kèm trong artifact `playwright-offline-<run id>`.

## Chạy test ứng dụng nội bộ

1. BecaWork UI dùng runner `windows-latest` của GitHub. Jev API dùng runner nội bộ có các nhãn `self-hosted`, `windows`, `x64` và PowerShell 7 (`pwsh`). Runner phải kết nối được tới ứng dụng.
2. Trong GitHub Settings → Secrets and variables → Actions, tạo repository secret **FRAMEWORK_ENV**. Nội dung theo `framework/project/.env.example`, gồm URL và tài khoản test của dự án.
3. Với BecaWork UI, cung cấp `BASE_URL`, `TEST_USERNAME`, `TEST_PASSWORD` và các URL module cần dùng. Với Jev API, cung cấp `JEV_API_BASE_URL`, `TYPESAFE_API_KEY` hoặc `JEV_API_KEY`, và `JEV_MODEL`.
4. Mở Actions → Playwright framework → Run workflow. Chọn nhánh có workflow và chọn `becawork-ui` hoặc `jev-api`. Lựa chọn `verify-only` chỉ chạy kiểm tra và test offline.
5. Mở kết quả job để xem trạng thái, tải artifact `playwright-live-<suite>-<run id>` để đọc report và evidence. File `.env` tạm được xóa sau job.

Các ca UI chạy headless trên CI với một worker. Bộ suite được chọn chạy đầy đủ, có thể tạo dữ liệu theo nghiệp vụ của từng ca. Dùng tài khoản và môi trường kiểm thử phù hợp.

Workflow tự động không cần secret. Test live cần chọn chạy thủ công. Workflow Newman, collection và các secrets `POLE_BASE_URL`, `POLE_TOKEN` giữ nguyên cách sử dụng.

Mẫu Excel thống nhất và hướng dẫn sử dụng nằm trong `framework/docs/`. Workflow này hiện xuất report Playwright và evidence. Bước tổng hợp kết quả Excel cần dùng công cụ xuất phù hợp với bộ testcase của dự án.

## Chạy lại các ca đã PASS

Chọn suite becawork-ui và becawork_scope là previous-pass. Phạm vi này gồm đúng 164 mã đã PASS ở lượt 46228240793. 29 ca FAIL và 58 ca SKIPPED được loại khỏi lượt chạy này. Kết quả chỉ phản ánh tập ca đã chọn. Chọn all để chạy lại toàn bộ suite.

