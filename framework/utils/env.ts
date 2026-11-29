import { config as loadEnv } from 'dotenv';
loadEnv({ path: process.env.PROJECT_ENV_FILE || 'project/.env', quiet: true });
loadEnv({ path: '.env', quiet: true });

export function requireEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function requireAnyEnv(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) {
      return value;
    }
  }

  throw new Error(`Missing required environment variable (one of): ${names.join(', ')}`);
}

export const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
export const VITE_WORKFLOW_URL = (process.env.VITE_WORKFLOW_URL || 'https://vite-workflow.becawork.vn').replace(/\/+$/, '');
export const API_BASE_URL = (process.env.API_BASE_URL || BASE_URL).replace(/\/+$/, '');
export const OFFICE_URL = (process.env.OFFICE_URL || 'https://office.vntts.vn').replace(/\/+$/, '');
export const WORK_URL = (process.env.WORK_URL || 'https://work.vntts.vn').replace(/\/+$/, '');
export const CHAT_URL = (process.env.CHAT_URL || 'https://chat.vntts.vn').replace(/\/+$/, '');
export const MAIL_URL = (process.env.MAIL_URL || 'https://message.vntts.vn').replace(/\/+$/, '');
export const CALENDAR_URL = (process.env.CALENDAR_URL || 'https://calendar.vntts.vn').replace(/\/+$/, '');
export const LIBRARY_URL = (process.env.LIBRARY_URL || 'https://library.vntts.vn').replace(/\/+$/, '');
export const DOCUMENTARY_URL = (process.env.DOCUMENTARY_URL || 'https://documentary.vntts.vn').replace(/\/+$/, '');

export function apiPath(path: string): string {
  return `${API_BASE_URL}/${path.replace(/^\/+/, '')}`;
}
