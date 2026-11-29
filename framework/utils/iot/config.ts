import { readFileSync } from 'node:fs';
import { requireEnv } from '../env';

export function positiveInteger(name: string, fallback: number): number {
  const value = Number(process.env[name] || fallback);
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error(`${name} must be a positive integer`);
  return value;
}

export function readIotConfig() {
  const mqttUrl = requireEnv('IOT_MQTT_URL');
  const url = new URL(mqttUrl);
  if (!['mqtt:', 'mqtts:', 'ws:', 'wss:'].includes(url.protocol)) throw new Error('Unsupported IOT_MQTT_URL protocol');
  if (url.username || url.password) throw new Error('Use IOT_MQTT_USERNAME/PASSWORD instead of credentials in URL');
  const qos = Number(process.env.IOT_MQTT_QOS || 1);
  if (qos !== 0 && qos !== 1 && qos !== 2) throw new Error('IOT_MQTT_QOS must be 0, 1 or 2');
  const caFile = process.env.IOT_MQTT_CA_FILE;
  const certFile = process.env.IOT_MQTT_CERT_FILE;
  const keyFile = process.env.IOT_MQTT_KEY_FILE;
  if (Boolean(certFile) !== Boolean(keyFile)) throw new Error('Provide both MQTT certificate and key files');
  return {
    mqttUrl,
    username: process.env.IOT_MQTT_USERNAME,
    password: process.env.IOT_MQTT_PASSWORD,
    ca: caFile ? readFileSync(caFile) : undefined,
    cert: certFile ? readFileSync(certFile) : undefined,
    key: keyFile ? readFileSync(keyFile) : undefined,
    qos: qos as 0 | 1 | 2,
    mongoUri: requireEnv('IOT_MONGO_URI'),
    database: requireEnv('IOT_MONGO_DATABASE'),
    connectionMs: positiveInteger('IOT_CONNECT_TIMEOUT_MS', 10_000),
    operationMs: positiveInteger('IOT_OPERATION_TIMEOUT_MS', 10_000),
    observeMs: positiveInteger('IOT_OBSERVE_MS', 90_000),
    pollMs: positiveInteger('IOT_POLL_MS', 1_000),
    spacingSeconds: positiveInteger('IOT_SPACING_SECONDS', 65),
    increment: positiveInteger('IOT_COUNTER_INCREMENT', 1),
  };
}
export type IotConfig = ReturnType<typeof readIotConfig>;
