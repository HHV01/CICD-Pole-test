import crypto from 'node:crypto';
import { LIBRARY_URL } from '../utils/env';
import { getHomeAuthCredentials } from './becawork-uat-home.data';

export { getHomeAuthCredentials };

function buildCompactTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

export const UAT_LIBRARY_URLS = {
  home: LIBRARY_URL,
  myDrive: `${LIBRARY_URL}/library/mydrive`,
} as const;

export const UAT_LIBRARY_TEST_DATA = {
  folderPrefix: 'auto_lib_dir',
  filePrefix: 'auto_lib_file',
  editedSuffix: '_edited',
  sidebarItems: [
    'Drive của tôi',
    'Được chia sẻ với tôi',
    'Gần đây',
    'Có gắn dấu sao',
    'Cài đặt',
  ] as const,
} as const;

export function buildLibraryTraceableName(testName: string, prefix: string = UAT_LIBRARY_TEST_DATA.folderPrefix): string {
  const randomHex = crypto.randomBytes(2).toString('hex');
  return `${prefix}_${testName}_${buildCompactTimestamp()}_${randomHex}`;
}

