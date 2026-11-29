export type Reading = Record<string, number | string | null>;
export type Device = {
  ID_Device: string;
  Reading_Device: Reading | string | null;
  Timestamp_Device: number;
  Type_Device?: string;
};
export type Payload = {
  ID_Gateway: string;
  Timestamp_Gateway: number;
  Data_Gateway: { Topic: string; Data_Devices: Device[] }[];
};
export type Gateway = {
  gateway: string;
  topic: string;
  payload: Payload;
};
export type CaseName = 'normal' | 'partial-readerror' | 'all-readerror' | 'negative' | 'null';
export type DeviceExpectation = {
  collection: string;
  deviceId: string;
  shouldStore: boolean;
  values: Reading;
};
export type Point = Record<string, unknown> & { DateTime?: Date };
