import { createServer, type Socket } from 'node:net';
import { test, expect } from '@playwright/test';
import { IotMqttClient } from '../../../utils/iot/mqtt-client';
import type { IotConfig } from '../../../utils/iot/config';

// Minimal loopback MQTT 3.1.1 peer: CONNACK and QoS 1 PUBACK only.
// No external broker, database or credentials are used by these tests.
for (const acknowledge of [true, false]) {
  test(`IOT_MQTT_${acknowledge ? '01' : '02'}: ${acknowledge ? 'publish nhận PUBACK và giữ nguyên payload' : 'thiếu PUBACK phải timeout'}`, async () => {
    const sockets = new Set<Socket>();
    const received: { topic: string; payload: unknown; retain: boolean; qos: number }[] = [];
    const server = createServer((socket) => {
      sockets.add(socket);
      socket.on('error', () => {});
      socket.on('close', () => sockets.delete(socket));
      let pending = Buffer.alloc(0);
      socket.on('data', (chunk) => {
        pending = Buffer.concat([pending, chunk]);
        while (pending.length >= 2) {
          let offset = 1;
          let length = 0;
          let multiplier = 1;
          let digit: number;
          do {
            if (offset >= pending.length) return;
            digit = pending[offset++];
            length += (digit & 127) * multiplier;
            multiplier *= 128;
          } while (digit & 128);
          if (pending.length < offset + length) return;
          const flags = pending[0];
          const body = pending.subarray(offset, offset + length);
          pending = pending.subarray(offset + length);
          if (flags >> 4 === 1) socket.write(Buffer.from([0x20, 0x02, 0, 0]));
          if (flags >> 4 === 3) {
            const topicLength = body.readUInt16BE(0);
            const messageId = body.subarray(2 + topicLength, 4 + topicLength);
            received.push({
              topic: body.subarray(2, 2 + topicLength).toString(),
              payload: JSON.parse(body.subarray(4 + topicLength).toString()),
              retain: Boolean(flags & 1),
              qos: (flags >> 1) & 3,
            });
            if (acknowledge) socket.write(Buffer.concat([Buffer.from([0x40, 0x02]), messageId]));
          }
        }
      });
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Missing loopback address');
    const mqtt = new IotMqttClient({
      mqttUrl: `mqtt://127.0.0.1:${address.port}`, qos: 1,
      connectionMs: 1000, operationMs: 300,
    } as IotConfig);
    try {
      await mqtt.connect();
      const payload = { Reading_Device: { value: 'readerror' } };
      if (acknowledge) {
        const receipt = await mqtt.publish('qc/offline', payload);
        expect(receipt.qos).toBe(1);
      } else {
        await expect(mqtt.publish('qc/offline', payload)).rejects.toThrow('timed out');
      }
      expect(received).toEqual([{ topic: 'qc/offline', payload, retain: false, qos: 1 }]);
    } finally {
      await mqtt.close();
      for (const socket of sockets) socket.destroy();
      await new Promise<void>((done, reject) => server.close((error) => error ? reject(error) : done()));
    }
  });
}
