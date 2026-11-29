import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test, expect } from '@playwright/test';
const manifest = JSON.parse(readFileSync(resolve('test-data/iot/gateways.json'), 'utf8'));
import { buildCase, devices, validateGateways } from '../../../utils/iot/payload-builder';
import { redact } from '../../../utils/iot/evidence';

test('IOT_OFF_01: manifest có gateway, topic và reading hợp lệ', () => {
  const gateways = validateGateways(manifest);
  expect(gateways.length).toBeGreaterThan(0);
  expect(new Set(gateways.map((item) => item.gateway)).size).toBe(gateways.length);
});

test('IOT_OFF_02: partial readerror chỉ làm lỗi một device và không đổi payload gốc', () => {
  const gateway = validateGateways(manifest).find((item) => devices(item.payload).length > 1)!;
  const original = structuredClone(gateway.payload);
  const result = buildCase(gateway.payload, 'partial-readerror', 1_800_000_020);
  expect(result.expected.filter((item) => !item.shouldStore)).toHaveLength(1);
  expect(result.expected.filter((item) => item.shouldStore).length).toBeGreaterThan(0);
  expect(Object.values(devices(result.payload)[0].device.Reading_Device!)).toEqual(expect.arrayContaining(['readerror']));
  expect(gateway.payload).toEqual(original);
  expect(result.payload.Timestamp_Gateway).toBe(1_800_000_020);
  expect(devices(result.payload).every(({ device }) => device.Timestamp_Device === 1_800_000_020)).toBe(true);
});

test('IOT_OFF_03: số âm và null thực sự được gửi, không lọc trước khi publish', () => {
  const payload = validateGateways(manifest)[0].payload;
  const negative = buildCase(payload, 'negative', 1_800_000_020);
  const missing = buildCase(payload, 'null', 1_800_000_020);
  expect(negative.expected.every((item) => !item.shouldStore)).toBe(true);
  expect(devices(negative.payload).every(({ device }) => Object.values(device.Reading_Device!).every((value) => Number(value) < 0))).toBe(true);
  expect(devices(missing.payload).every(({ device }) => device.Reading_Device === null)).toBe(true);
});

test('IOT_OFF_04: manifest sai phải báo lỗi thay vì tạo test xanh rỗng', () => {
  expect(() => validateGateways([])).toThrow();
  const invalid = structuredClone(manifest);
  invalid[0].payload.Data_Gateway[0].Data_Devices = [];
  expect(() => validateGateways(invalid)).toThrow();
});

test('IOT_OFF_05: evidence che thông tin đăng nhập và token', () => {
  const output = redact({ password: 'example-secret', nested: { token: 'example-token' }, error: 'mongodb://user:example-password@localhost/db' });
  expect(JSON.stringify(output)).not.toContain('example-secret');
  expect(JSON.stringify(output)).not.toContain('example-token');
  expect(JSON.stringify(output)).not.toContain('example-password');
});
