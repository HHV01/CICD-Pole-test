import { test, expect } from '../../../fixtures/becawork-auth.fixture';
import {
  EYE_TOGGLE_INPUT_SAMPLE,
  FORGOT_VI_TEXTS,
  INVALID_EMAIL_FORMAT_SAMPLES,
  LOGIN_EN_TEXTS,
  LOGIN_VI_TEXTS,
  buildTraceableNonExistentEmail,
  buildTraceableUsername,
  buildWrongPassword,
  getLoginCredentials,
} from '../../../test-data/becawork-login.data';
import { BASE_URL } from '../../../utils/env';

test.describe('BecaWork - Đăng nhập (Batch 1)', { tag: ['@module:login', '@becawork', '@ui'] }, () => {
  test.describe('TS_LOGIN_01 - Màn hình đăng nhập & ngôn ngữ', () => {
    test('[TC_LOGIN_01_01] Nhập tên đăng nhập hợp lệ và thực hiện đăng nhập trên form Web 1 bước', { tag: ['@smoke'] }, async ({ loginPage, page }) => {
      const { baseUrl, username, password } = getLoginCredentials();
      await loginPage.goto(baseUrl);

      await expect(loginPage.usernameInput).toBeVisible();
      await loginPage.usernameInput.fill(username);
      await expect(loginPage.usernameInput).toHaveValue(username);

      // Web OIDC hien thi truc tiep o Mat khau cung form 1 buoc (khong co nut TIEP THEO rieng)
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeEnabled();
      await expect(loginPage.submitButton).toBeEnabled();

      await loginPage.loginAndWaitForHome(username, password);
      await expect(page).toHaveURL(/workflow\.vntts\.vn\/workflow/i);
      await expect(loginPage.profileAvatarTrigger).toBeVisible();
    });

    test('[TC_LOGIN_01_02] Để trống Tên đăng nhập và nhấn Đăng nhập', { tag: ['@regression'] }, async ({ loginPage, page }) => {
      await loginPage.goto(BASE_URL);

      await expect(loginPage.usernameInput).toHaveValue('');
      await loginPage.submitButton.click();

      await expect(page).toHaveURL(/identity\.vntts\.vn\/Account\/Login/i);
      await expect(loginPage.errorAlert).toBeVisible();
      await expect(loginPage.errorAlert).toContainText(LOGIN_VI_TEXTS.requiredError);
    });

    test(
      '[TC_LOGIN_01_03] Nhập định dạng không hợp lệ (tamntm@, abc, tamntm.com) trên Web',
      { tag: ['@regression'] },
      async ({ loginPage, page }) => {
        await loginPage.goto(BASE_URL);

        for (const malformedSample of INVALID_EMAIL_FORMAT_SAMPLES) {
          await loginPage.submitCredentials(malformedSample, buildWrongPassword('tc0103'));

          await expect(page).toHaveURL(/identity\.vntts\.vn\/Account\/Login/i);
          await expect(loginPage.errorAlert).toBeVisible();
          await expect(loginPage.errorAlert).toContainText(LOGIN_VI_TEXTS.invalidCredentialsError);
        }
      }
    );

    test('[TC_LOGIN_01_04] Nhập tài khoản không tồn tại trong hệ thống', { tag: ['@regression'] }, async ({ loginPage, page }) => {
      await loginPage.goto(BASE_URL);

      const nonExistentUser = buildTraceableNonExistentEmail('tc0104');
      await loginPage.submitCredentials(nonExistentUser, buildWrongPassword('tc0104'));

      await expect(page).toHaveURL(/identity\.vntts\.vn\/Account\/Login/i);
      await expect(loginPage.errorAlert).toBeVisible();
      await expect(loginPage.errorAlert).toContainText(LOGIN_VI_TEXTS.invalidCredentialsError);
    });

    test('[TC_LOGIN_01_05] Kiểm tra tên đăng nhập có khoảng trắng đầu và cuối', { tag: ['@regression'] }, async ({ loginPage, page }) => {
      const { baseUrl, username, password } = getLoginCredentials();
      await loginPage.goto(baseUrl);

      await loginPage.loginAndWaitForHome(`  ${username}  `, password);

      await expect(page).toHaveURL(/workflow\.vntts\.vn\/workflow/i);
      await expect(loginPage.profileAvatarTrigger).toBeVisible();
    });

    test('[TC_LOGIN_01_06] Kiểm tra tên đăng nhập viết hoa toàn bộ (case-insensitive)', { tag: ['@regression'] }, async ({ loginPage, page }) => {
      const { baseUrl, username, password } = getLoginCredentials();
      await loginPage.goto(baseUrl);

      await loginPage.loginAndWaitForHome(username.toUpperCase(), password);

      await expect(page).toHaveURL(/workflow\.vntts\.vn\/workflow/i);
      await expect(loginPage.profileAvatarTrigger).toBeVisible();
    });

    test('[TC_LOGIN_01_07] Đổi ngôn ngữ hiển thị sang Tiếng Anh trên màn hình đăng nhập', { tag: ['@regression'] }, async ({ loginPage, page }) => {
      await loginPage.goto(BASE_URL);

      await loginPage.switchLanguage('en');

      await expect(loginPage.languageDropdownButton).toContainText(LOGIN_EN_TEXTS.languageButtonLabel);
      await expect(page.getByText(LOGIN_EN_TEXTS.subtitle)).toBeVisible();
      await expect(page.getByText(LOGIN_EN_TEXTS.usernameLabel, { exact: true })).toBeVisible();
      await expect(page.getByText(LOGIN_EN_TEXTS.passwordLabel, { exact: true })).toBeVisible();
      await expect(page.getByText(LOGIN_EN_TEXTS.rememberLabel, { exact: true })).toBeVisible();
      await expect(loginPage.forgotPasswordLink).toHaveText(LOGIN_EN_TEXTS.forgotPasswordLabel);
    });

    test('[TC_LOGIN_01_08] Đổi ngôn ngữ hiển thị từ Tiếng Anh về Tiếng Việt', { tag: ['@regression'] }, async ({ loginPage, page }) => {
      await loginPage.goto(BASE_URL);

      await loginPage.switchLanguage('en');
      await expect(loginPage.languageDropdownButton).toContainText(LOGIN_EN_TEXTS.languageButtonLabel);

      await loginPage.switchLanguage('vi');

      await expect(loginPage.languageDropdownButton).toContainText(LOGIN_VI_TEXTS.languageButtonLabel);
      await expect(page.getByText(LOGIN_VI_TEXTS.subtitle)).toBeVisible();
      await expect(page.getByText(LOGIN_VI_TEXTS.usernameLabel, { exact: true })).toBeVisible();
      await expect(page.getByText(LOGIN_VI_TEXTS.passwordLabel, { exact: true })).toBeVisible();
      await expect(page.getByText(LOGIN_VI_TEXTS.rememberLabel, { exact: true })).toBeVisible();
      await expect(loginPage.forgotPasswordLink).toHaveText(LOGIN_VI_TEXTS.forgotPasswordLabel);
    });
  });

  test.describe('TS_LOGIN_02 - Nhập mật khẩu đăng nhập', () => {
    test('[TC_LOGIN_02_01] Đăng nhập thành công với tài khoản và mật khẩu đúng', { tag: ['@smoke'] }, async ({ loginPage, page }) => {
      const { baseUrl, username, password } = getLoginCredentials();
      await loginPage.goto(baseUrl);

      await loginPage.loginAndWaitForHome(username, password);

      await expect(page).toHaveURL(/workflow\.vntts\.vn\/workflow/i);
      await expect(loginPage.createWorkflowSidebarLink).toBeVisible();
      await expect(loginPage.profileAvatarTrigger).toBeVisible();
    });

    test('[TC_LOGIN_02_02] Đăng nhập thất bại khi nhập sai mật khẩu (an toàn 1 lần thử)', { tag: ['@regression'] }, async ({ loginPage, page }) => {
      const { baseUrl, username, password } = getLoginCredentials();
      await loginPage.goto(baseUrl);

      await loginPage.submitCredentials(username, buildWrongPassword('tc0202'));

      await expect(page).toHaveURL(/identity\.vntts\.vn\/Account\/Login/i);
      await expect(loginPage.errorAlert).toBeVisible();
      await expect(loginPage.errorAlert).toContainText(LOGIN_VI_TEXTS.invalidCredentialsError);

      // Dang nhap hop le ngay sau 1 lan thu sai de reset bo dem sai mat khau AD ve 0
      await loginPage.loginAndWaitForHome(username, password);
      await expect(page).toHaveURL(/workflow\.vntts\.vn\/workflow/i);
    });

    test('[TC_LOGIN_02_03] Để trống mật khẩu khi đã nhập Tên đăng nhập', { tag: ['@regression'] }, async ({ loginPage, page }) => {
      await loginPage.goto(BASE_URL);

      await loginPage.submitCredentials(buildTraceableUsername('tc0203'), '');

      await expect(page).toHaveURL(/identity\.vntts\.vn\/Account\/Login/i);
      await expect(loginPage.errorAlert).toBeVisible();
      await expect(loginPage.errorAlert).toContainText(LOGIN_VI_TEXTS.requiredError);
    });

    test.skip(
      '[TC_LOGIN_02_04] Đăng nhập lần đầu bằng mật khẩu mặc định',
      {
        tag: ['@regression'],
        annotation: {
          type: 'skip',
          description: 'Bỏ qua do hiện chỉ có 1 tài khoản duy nhất đã kích hoạt; cần tài khoản mới chưa từng đăng nhập.',
        },
      },
      async () => {}
    );

    test('[TC_LOGIN_02_05] Ẩn và hiện mật khẩu bằng biểu tượng con mắt', { tag: ['@regression'] }, async ({ loginPage }) => {
      await loginPage.goto(BASE_URL);

      await loginPage.passwordInput.fill(EYE_TOGGLE_INPUT_SAMPLE);
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
      await expect(loginPage.passwordEyeImage).toHaveAttribute('src', /\/eye\.svg$/i);

      await loginPage.togglePasswordVisibility();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'text');
      await expect(loginPage.passwordInput).toHaveValue(EYE_TOGGLE_INPUT_SAMPLE);
      await expect(loginPage.passwordEyeImage).toHaveAttribute('src', /\/eye-slash\.svg$/i);

      await loginPage.togglePasswordVisibility();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
      await expect(loginPage.passwordEyeImage).toHaveAttribute('src', /\/eye\.svg$/i);
    });

    test.skip(
      '[TC_LOGIN_02_06] Nhập sai mật khẩu quá số lần cho phép gây khóa tài khoản',
      {
        tag: ['@regression'],
        annotation: {
          type: 'skip',
          description: 'Bỏ qua để bảo vệ tài khoản duy nhất hiện có khỏi bị khóa theo chính sách bảo mật.',
        },
      },
      async () => {}
    );
  });

  test.describe('TS_LOGIN_03 - Chọn tài khoản đã lưu / Đăng nhập tài khoản khác', () => {
    test.skip(
      '[TC_LOGIN_03_01] Đăng nhập bằng 1 tài khoản trong danh sách đã lưu',
      {
        tag: ['@smoke'],
        annotation: {
          type: 'blocked',
          description:
            'Phiên bản Web (identity.vntts.vn) không có màn hình Danh sách tài khoản đã lưu; chỉ hỗ trợ checkbox Ghi nhớ (#RememberLogin) và mở form đăng nhập trống sau Đăng xuất.',
        },
      },
      async () => {}
    );

    test.skip(
      '[TC_LOGIN_03_02] Hiển thị đầy đủ thông tin nhiều tài khoản đã lưu',
      {
        tag: ['@regression'],
        annotation: {
          type: 'skip',
          description: 'Bỏ qua do hiện chỉ có 1 tài khoản duy nhất và Web không có màn hình Danh sách tài khoản đã lưu.',
        },
      },
      async () => {}
    );

    test.skip(
      '[TC_LOGIN_03_03] Nhấn Đăng nhập bằng tài khoản khác từ danh sách đã lưu',
      {
        tag: ['@regression'],
        annotation: {
          type: 'blocked',
          description: 'Phiên bản Web (identity.vntts.vn) không có màn hình Danh sách tài khoản đã lưu.',
        },
      },
      async () => {}
    );

    test.skip(
      '[TC_LOGIN_03_04] Nhấn link Đăng nhập bằng tài khoản khác từ màn hình nhập Email',
      {
        tag: ['@regression'],
        annotation: {
          type: 'blocked',
          description: 'Phiên bản Web (identity.vntts.vn) không có link chuyển danh sách tài khoản đã lưu.',
        },
      },
      async () => {}
    );
  });

  test.describe('TS_LOGIN_04 - Quên mật khẩu', () => {
    test.skip(
      '[TC_LOGIN_04_01] Quên mật khẩu với email hợp lệ đang hoạt động',
      {
        tag: ['@regression'],
        annotation: {
          type: 'skip',
          description: 'Bỏ qua để tránh gửi yêu cầu đặt lại mật khẩu vào tài khoản chính duy nhất.',
        },
      },
      async () => {}
    );

    test(
      '[TC_LOGIN_04_02] Quên mật khẩu với email chưa tồn tại trong hệ thống (Web anti-enumeration)',
      { tag: ['@regression'] },
      async ({ loginPage, page }) => {
        await loginPage.goto(BASE_URL);
        await loginPage.openForgotPassword();

        await loginPage.submitForgotPassword(buildTraceableNonExistentEmail('tc0402'));

        await expect(page).toHaveURL(/\/Account\/ForgotPasswordConfirmation$/i);
        await expect(page.getByText(FORGOT_VI_TEXTS.confirmationHeading)).toBeVisible();
        await expect(page.getByText(FORGOT_VI_TEXTS.confirmationDetail)).toBeVisible();
      }
    );

    test('[TC_LOGIN_04_03] Quên mật khẩu khi để trống trường email', { tag: ['@regression'] }, async ({ loginPage, page }) => {
      await loginPage.goto(BASE_URL);
      await loginPage.openForgotPassword();

      await loginPage.submitForgotPassword('');

      await expect(page).toHaveURL(/identity\.vntts\.vn\/Account\/ForgotPassword/i);
      await expect(loginPage.errorAlert).toBeVisible();
      await expect(loginPage.errorAlert).toContainText(FORGOT_VI_TEXTS.requiredEmailError);
    });

    test.skip(
      '[TC_LOGIN_04_04] Đặt lại mật khẩu qua liên kết trong email',
      {
        tag: ['@regression'],
        annotation: {
          type: 'skip',
          description: 'Bỏ qua do chỉ có 1 tài khoản duy nhất và bước mở email đặt lại mật khẩu nằm ngoài Web.',
        },
      },
      async () => {}
    );
  });
});
