import { connectAsync, type MqttClient } from 'mqtt';
import { randomUUID } from 'node:crypto';
import type { IotConfig } from './config';

export class IotMqttClient {
  private client?: MqttClient;
  private fault?: Error;
  constructor(private readonly config: IotConfig) {}

  async connect() {
    this.client = await connectAsync(this.config.mqttUrl, {
      clientId: `qc-${randomUUID()}`,
      username: this.config.username,
      password: this.config.password,
      ca: this.config.ca,
      cert: this.config.cert,
      key: this.config.key,
      rejectUnauthorized: true,
      connectTimeout: this.config.connectionMs,
      reconnectPeriod: 0,
      clean: true,
      queueQoSZero: false,
    }, false);
    this.client.on('error', (error) => { this.fault = error; });
  }

  async publish(topic: string, payload: unknown) {
    if (!topic || /[+#\u0000]/.test(topic)) throw new Error('Publish topic must be concrete');
    if (this.fault) throw this.fault;
    if (!this.client?.connected) throw new Error('MQTT is not connected');
    const startedAt = Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        this.client.publishAsync(topic, JSON.stringify(payload), { qos: this.config.qos, retain: false }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('MQTT publish confirmation timed out')), this.config.operationMs);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
    return { topic, qos: this.config.qos, retain: false, durationMs: Date.now() - startedAt };
  }

  async close() { await this.client?.endAsync(true); }
}
