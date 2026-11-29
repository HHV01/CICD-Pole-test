import type { CaseName, DeviceExpectation, Gateway, Payload, Reading } from './types';

export function devices(payload: Payload) {
  return payload.Data_Gateway.flatMap((block) => block.Data_Devices.map((device) => ({ collection: block.Topic, device })));
}

export function buildCase(source: Payload, name: CaseName, timestamp: number) {
  const payload = structuredClone(source);
  payload.Timestamp_Gateway = timestamp;
  const expected: DeviceExpectation[] = [];
  devices(payload).forEach(({ collection, device }, index) => {
    device.Timestamp_Device = timestamp;
    const original = structuredClone(device.Reading_Device) as Reading;
    const invalid = name === 'all-readerror' || name === 'negative' || name === 'null' || (name === 'partial-readerror' && index === 0);
    if (invalid) {
      device.Reading_Device = name === 'null' ? null : Object.fromEntries(
        Object.entries(original).map(([key, value]) => [key, name === 'negative' ? -Math.max(1, Math.abs(Number(value))) : 'readerror']),
      );
    }
    expected.push({ collection, deviceId: device.ID_Device, shouldStore: !invalid, values: original });
  });
  return { payload, expected };
}

export function validateGateways(input: unknown): Gateway[] {
  if (!Array.isArray(input) || !input.length) throw new Error('Gateway manifest must be a nonempty array');
  const ids = new Set<string>();
  for (const entry of input as Gateway[]) {
    if (!entry.gateway || entry.gateway !== entry.payload?.ID_Gateway || !entry.topic || /[+#\u0000]/.test(entry.topic)) throw new Error('Invalid gateway/topic');
    if (ids.has(entry.gateway)) throw new Error(`Duplicate gateway: ${entry.gateway}`);
    ids.add(entry.gateway);
    if (!Array.isArray(entry.payload.Data_Gateway) || !entry.payload.Data_Gateway.length) throw new Error('Missing Data_Gateway');
    const deviceIds = new Set<string>();
    for (const block of entry.payload.Data_Gateway) {
      if (!['Electricity', 'Water', 'Gas'].includes(block.Topic) || !Array.isArray(block.Data_Devices) || !block.Data_Devices.length) throw new Error('Invalid collection or empty device list');
      for (const device of block.Data_Devices) {
        const key = `${block.Topic}/${device.ID_Device}`;
        if (!device.ID_Device || deviceIds.has(key)) throw new Error('Missing or duplicate device');
        deviceIds.add(key);
        const reading = device.Reading_Device;
        if (!reading || typeof reading !== 'object' || !Object.keys(reading).length || Object.values(reading).some((v) => typeof v !== 'number' || !Number.isFinite(v) || v < 0)) throw new Error(`Expected nonnegative numeric baseline: ${key}`);
      }
    }
  }
  return input as Gateway[];
}
