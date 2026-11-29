import { chromium } from '@playwright/test';
import { config as loadEnv } from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

loadEnv({ path: 'project/.env', quiet: true });

async function loginOnce() {
  const baseUrl = (process.env.BASE_URL || 'https://workflow.vntts.vn').replace(/\/+$/, '');
  const username = process.env.TEST_USER || process.env.TEST_USERNAME || '';
  const password = process.env.TEST_PASSWORD || '';

  if (!username || !password) {
    throw new Error('Thiếu TEST_USER (hoặc TEST_USERNAME) và TEST_PASSWORD trong project/.env');
  }

  const browser = await chromium.launch({ headless: process.env.HEADED === 'true' ? false : true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();

  console.log('Logging in once...');
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.locator('#username').waitFor({ state: 'visible', timeout: 15000 });
  await page.locator('#username').fill(username);
  await page.locator('#password').fill(password);
  await page.locator('#btn-login').click();
  const baseHost = new URL(baseUrl).host;
  await page.waitForURL((url) => !url.toString().includes('identity.') && url.host === baseHost && /\/workflow/i.test(url.pathname), { timeout: 25000 });
  await page.locator('.profile-content').waitFor({ state: 'visible', timeout: 15000 });

  const artifactsDir = path.resolve('artifacts');
  if (!fs.existsSync(artifactsDir)) fs.mkdirSync(artifactsDir, { recursive: true });
  const authFile = path.join(artifactsDir, '.becawork-shared-auth.json');

  await context.storageState({ path: authFile });
  console.log('Successfully saved storageState to:', authFile);

  await browser.close();
}

loginOnce().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
