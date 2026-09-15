import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const testDbPath = path.join(__dirname, '..', 'prisma', 'test.db');

export default function setup(): void {
  fs.rmSync(testDbPath, { force: true });
  execSync('npx prisma db push --skip-generate', {
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'ignore',
  });
}
