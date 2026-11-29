import { BASE_URL, requireAnyEnv, requireEnv } from '../utils/env';

export interface LoginCredentials {
  baseUrl: string;
  username: string;
  password: string;
}

/** Lay thong tin tai khoan tu project/.env ma khong hardcode secret trong ma nguon. */
export function getLoginCredentials(): LoginCredentials {
  return {
    baseUrl: BASE_URL,
    username: requireAnyEnv('TEST_USER', 'TEST_USERNAME'),
    password: requireEnv('TEST_PASSWORD'),
  };
}

function buildCompactTimestamp(): string {
  return new Date().toISOString().replace(/\D/g, '').slice(0, 14);
}

function buildRandomHex(length = 4): string {
  return Math.random().toString(16).slice(2, 2 + length).padEnd(length, '0');
}

/** Sinh du lieu dinh danh khong ton tai theo format truy vet [prefix]_[testName]_[timestamp]_[random]. */
export function buildTraceableUsername(testName: string): string {
  return `auto_${testName}_${buildCompactTimestamp()}_${buildRandomHex()}`;
}

/** Sinh email khong ton tai truy vet duoc cho cac case negative. */
export function buildTraceableNonExistentEmail(testName: string): string {
  return `auto_${testName}_${buildCompactTimestamp()}_${buildRandomHex()}@vntt.com.vn`;
}

/** Sinh mat khau sai truy vet duoc (chi dung cho 1 lan thu negative). */
export function buildWrongPassword(testName: string): string {
  return `AutoInvalid_${testName}_${buildRandomHex()}!1`;
}

export const LOGIN_VI_TEXTS = {
  heading: 'BecaWork Account',
  subtitle: 'Chào mừng bạn đến với BecaWork, đăng nhập để tiếp tục!',
  usernameLabel: 'Tên đăng nhập',
  passwordLabel: 'Mật khẩu',
  rememberLabel: 'Ghi nhớ',
  forgotPasswordLabel: 'Quên mật khẩu',
  languageButtonLabel: 'Tiếng Việt',
  requiredError: 'Vui lòng điền đầy đủ Tên đăng nhập và Mật khẩu',
  invalidCredentialsError: 'Tên đăng nhập hoặc mật khẩu không đúng.',
} as const;

export const LOGIN_EN_TEXTS = {
  heading: 'BecaWork Account',
  subtitle: 'Welcome to BecaWork, login to continue!',
  usernameLabel: 'Username',
  passwordLabel: 'Password',
  rememberLabel: 'Remember',
  forgotPasswordLabel: 'Forgot password',
  languageButtonLabel: 'English',
  requiredError: 'Please complete Username and Password',
  invalidCredentialsError: 'Username or password is incorrect',
} as const;

export const FORGOT_VI_TEXTS = {
  heading: 'Quên mật khẩu',
  requiredEmailError: 'Bạn vui lòng điền email',
  confirmationHeading: 'Vui lòng kiểm tra email của bạn',
  confirmationDetail: 'Hệ thống đã gửi email chứa link khôi phục mật khẩu.',
} as const;

export const INVALID_EMAIL_FORMAT_SAMPLES = ['tamntm@', 'abc', 'tamntm.com'] as const;
export const EYE_TOGGLE_INPUT_SAMPLE = 'EyeVisibilityProbe#2026';

