import type { TestInfo } from '@playwright/test';

export function redact(value: unknown): unknown {
  if (typeof value === 'string') return value.replace(/(mongodb(?:\+srv)?|mqtts?|wss?):\/\/[^\s/@]+:[^\s/@]+@/gi, '$1://[REDACTED]@');
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [
    key, /password|passwd|token|secret|authorization|cookie|uri|privatekey/i.test(key) ? '[REDACTED]' : redact(item),
  ]));
  return value;
}

export async function attachEvidence(info: TestInfo, name: string, value: unknown) {
  await info.attach(name, { body: Buffer.from(JSON.stringify(redact(value), null, 2)), contentType: 'application/json' });
}
