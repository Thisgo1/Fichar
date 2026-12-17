import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globalSetup: './tests/global-setup.ts',
    setupFiles: ['./tests/setup.ts'],
    fileParallelism: false,
    testTimeout: 15000,
    env: {
      DATABASE_URL: 'file:./test.db',
    },
  },
});
