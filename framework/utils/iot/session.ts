import { mkdir, open, readFile, writeFile, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as pollDelay } from 'node:timers/promises';

// Shared across workers/restarts and separate commands in this checkout.
export async function acquireSession() {
  const directory = resolve('artifacts', 'iot-state');
  await mkdir(directory, { recursive: true });
  const lock = resolve(directory, 'live.lock');
  const handle = await open(lock, 'wx').catch(() => { throw new Error(`IoT session locked: ${lock}. Check for another run before removing a stale lock.`); });
  await handle.writeFile(JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() }));
  return {
    async timestamp(spacingSeconds: number, timeoutMs: number) {
      const file = resolve(directory, 'last-timestamp.txt');
      let previous = 0;
      try { previous = Number(await readFile(file, 'utf8')); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
      if (!Number.isFinite(previous)) throw new Error('Invalid persisted IoT timestamp');
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        const now = Math.floor(Date.now() / 1000);
        if (now - previous >= spacingSeconds && now % 60 >= 20 && now % 60 <= 40) {
          await writeFile(file, String(now));
          return now;
        }
        await pollDelay(Math.min(500, Math.max(1, deadline - Date.now())));
      }
      throw new Error('Timed out waiting for a distinct MQTT timestamp in the safe send window');
    },
    async release() { await handle.close(); await unlink(lock); },
  };
}
