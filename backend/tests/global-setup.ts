import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const testDbPath = path.join(__dirname, '..', 'prisma', 'test.db');

export default function setup(): () => void {
  fs.rmSync(testDbPath, { force: true });
  const env = { ...process.env, DATABASE_URL: 'file:./test.db' };
  execSync('npx prisma generate --schema=prisma/schema.sqlite.prisma', { env, stdio: 'ignore' });
  execSync('npx prisma db push --schema=prisma/schema.sqlite.prisma --skip-generate', {
    env,
    stdio: 'ignore',
  });
  execSync('npx prisma db seed', { env, stdio: 'ignore' });

  return () => {
    execSync('npx prisma generate --schema=prisma/schema.prisma', { stdio: 'ignore' });
  };
}
