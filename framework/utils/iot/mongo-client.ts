import { MongoClient, type Db } from 'mongodb';
import type { IotConfig } from './config';
import type { Point } from './types';

export class IotMongoClient {
  private readonly client: MongoClient;
  private db?: Db;
  constructor(private readonly config: IotConfig) {
    this.client = new MongoClient(config.mongoUri, {
      serverSelectionTimeoutMS: config.connectionMs,
      connectTimeoutMS: config.connectionMs,
      socketTimeoutMS: config.operationMs,
      timeoutMS: config.operationMs,
      maxPoolSize: 2,
    });
  }

  async connect() {
    await this.client.connect();
    this.db = this.client.db(this.config.database);
    await this.db.command({ ping: 1 });
  }

  async points(collection: string, deviceId: string, timestamp: number): Promise<Point[]> {
    if (!this.db) throw new Error('MongoDB is not connected');
    const date = new Date(timestamp * 1000);
    const startDate = new Date(date);
    startDate.setUTCMinutes(0, 0, 0);
    const docs = await this.db.collection(collection).aggregate<{ Data: Point }>([
      { $match: { DeviceId: deviceId, StartDate: startDate, 'Data.DateTime': date } },
      { $unwind: '$Data' },
      { $match: { 'Data.DateTime': date } },
      { $project: { _id: 0, Data: 1 } },
      { $limit: 3 },
    ], { maxTimeMS: this.config.operationMs }).toArray();
    return docs.map((doc) => doc.Data);
  }

  async latest(collection: string, deviceId: string): Promise<Point | undefined> {
    if (!this.db) throw new Error('MongoDB is not connected');
    const doc = await this.db.collection(collection).findOne(
      { DeviceId: deviceId },
      { sort: { StartDate: -1 }, projection: { Data: 1 }, maxTimeMS: this.config.operationMs },
    );
    const points: Point[] = doc?.Data ?? [];
    return points.reduce<Point | undefined>((latest, point) =>
      !latest || Number(point.DateTime) > Number(latest.DateTime) ? point : latest, undefined);
  }

  async close() { await this.client.close(); }
}
