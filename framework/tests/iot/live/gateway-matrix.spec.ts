import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as pollDelay } from 'node:timers/promises';
import { test, expect } from '../../../fixtures/iot.fixture';
const manifest = JSON.parse(readFileSync(resolve('test-data/iot/gateways.json'), 'utf8'));
import { buildCase, devices, validateGateways } from '../../../utils/iot/payload-builder';
import { attachEvidence } from '../../../utils/iot/evidence';
import type { CaseName, Payload, Point } from '../../../utils/iot/types';

const source = process.env.IOT_MANIFEST_FILE
  ? JSON.parse(readFileSync(resolve(process.env.IOT_MANIFEST_FILE), 'utf8')) : manifest;
const gateways = validateGateways(source);
const selected = process.env.IOT_GATEWAY;
if (selected && !gateways.some((entry) => entry.gateway === selected)) throw new Error(`Unknown IOT_GATEWAY: ${selected}`);

test.describe('MQTT → MongoDB', () => {
  test.skip(process.env.IOT_ENABLED !== 'true', 'Set IOT_ENABLED=true after reviewing the test environment and gateway mapping');
  for (const gateway of gateways.filter((entry) => !selected || entry.gateway === selected)) {
    for (const name of ['normal', 'partial-readerror', 'all-readerror', 'negative', 'null', 'recovery'] as const) {
      test(`${gateway.gateway} / ${name}: lưu hoặc lọc device đúng quy tắc`, async ({ iot }, info) => {
        test.skip(name === 'partial-readerror' && devices(gateway.payload).length < 2, 'Requires at least two devices');
        let sequence = 0;
        async function sendAndVerify(caseName: CaseName) {
          sequence += 1;
          const base: Payload = structuredClone(gateway.payload);
          // acc counters must exceed the latest stored values for this device.
          if (gateway.topic.endsWith('/acc')) {
            for (const { collection, device } of devices(base)) {
              const latest = await iot.mongo.latest(collection, device.ID_Device);
              const reading = device.Reading_Device as Record<string, number>;
              for (const key of Object.keys(reading)) {
                const previous = latest?.[key];
                reading[key] = Math.max(reading[key], typeof previous === 'number' ? previous : 0) + iot.config.increment;
                expect(Number.isFinite(reading[key]), `Finite counter ${device.ID_Device}.${key}`).toBe(true);
              }
            }
          }
          const timestamp = await iot.session.timestamp(iot.config.spacingSeconds, info.timeout - info.duration);
          const { payload, expected } = buildCase(base, caseName, timestamp);
          const prefix = `${sequence}-${caseName}`;
          await attachEvidence(info, `${prefix}-request`, { topic: gateway.topic, timestamp, payload, expected });
          for (const item of expected) {
            const before = await iot.mongo.points(item.collection, item.deviceId, timestamp);
            expect(before, `Timestamp already exists for ${item.deviceId}; cannot attribute data to this test`).toHaveLength(0);
          }
          const receipt = await iot.mqtt.publish(gateway.topic, payload);
          await attachEvidence(info, `${prefix}-publish`, receipt);
          expect(receipt.topic).toBe(gateway.topic);
          const startedAt = Date.now();
          const deadline = startedAt + iot.config.observeMs;
          let actual: Point[][] = [];
          let samples = 0;
          let unexpectedStored = false;
          try {
            while (true) {
              actual = await Promise.all(expected.map((item) => iot.mongo.points(item.collection, item.deviceId, timestamp)));
              samples += 1;
              unexpectedStored = expected.some((item, index) => !item.shouldStore && actual[index].length > 0);
              const allValidStored = expected.every((item, index) => !item.shouldStore || actual[index].length > 0);
              if (unexpectedStored || (expected.every((item) => item.shouldStore) && allValidStored)) break;
              if (Date.now() >= deadline) break;
              const remaining = deadline - Date.now();
              if (remaining > 0) await pollDelay(Math.min(iot.config.pollMs, remaining));
            }
          } finally {
            await attachEvidence(info, `${prefix}-database`, { timestamp, expected, actual, samples, elapsedMs: Date.now() - startedAt });
          }
          // A database exception fails the test; it is never interpreted as absence.
          for (const [index, item] of expected.entries()) {
            expect.soft(actual[index], `${item.collection}/${item.deviceId}: expected ${item.shouldStore ? 'one stored point' : 'no stored point'}`).toHaveLength(item.shouldStore ? 1 : 0);
            if (item.shouldStore && actual[index]?.length === 1) {
              expect.soft(actual[index][0], `Reading values for ${item.deviceId}`).toMatchObject(item.values);
            }
          }
          expect(unexpectedStored, 'Invalid readings must remain absent for the full observation window').toBe(false);
        }

        if (name === 'normal') {
          await sendAndVerify('normal');
        } else {
          // Establish a healthy pipeline in THIS test before asserting absence.
          await sendAndVerify('normal');
          expect(info.errors, 'Positive control must pass before a negative check').toHaveLength(0);
          await sendAndVerify(name === 'recovery' ? 'all-readerror' : name);
          if (name === 'recovery') await sendAndVerify('normal');
        }
        expect(info.errors, 'All device and value checks must pass').toHaveLength(0);
      });
    }
  }
});
