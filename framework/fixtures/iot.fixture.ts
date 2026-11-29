import { test as base, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { readIotConfig } from '../utils/iot/config';
import { IotMqttClient } from '../utils/iot/mqtt-client';
import { IotMongoClient } from '../utils/iot/mongo-client';
import { acquireSession } from '../utils/iot/session';
import { attachEvidence } from '../utils/iot/evidence';

type Resources = {
  mqtt: IotMqttClient;
  mongo: IotMongoClient;
  config: ReturnType<typeof readIotConfig>;
  session: Awaited<ReturnType<typeof acquireSession>>;
};

export const test = base.extend<{ iot: Resources }>({
  iot: async ({}, use, info) => {
    const config = readIotConfig();
    const budget = 3 * (config.observeMs + (config.spacingSeconds + 60) * 1000) + config.connectionMs * 2 + config.operationMs * 10;
    info.setTimeout(Math.max(info.timeout, budget));
    const session = await acquireSession();
    const mqtt = new IotMqttClient(config);
    const mongo = new IotMongoClient(config);
    try {
      await mongo.connect();
      await mqtt.connect();
      await attachEvidence(info, 'iot-run', { runId: `qc_${info.testId}_${randomUUID()}`, database: config.database });
      await use({ mqtt, mongo, config, session });
    } finally {
      try { await mqtt.close(); }
      finally { try { await mongo.close(); } finally { await session.release(); } }
    }
  },
});
export { expect };
