import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const src = (pkg: string) =>
  fileURLToPath(new URL(`../${pkg}/src/index.ts`, import.meta.url));

export default defineConfig({
  plugins: [react()],
  // Specs run against sibling sources, so no package has to be built first.
  resolve: {
    alias: [
      {
        find: /^@gremorie\/headless\/(.*)$/,
        replacement: fileURLToPath(
          new URL('../headless/src/$1/index.ts', import.meta.url),
        ),
      },
      ...['rx-core', 'rx-forms', 'rx-overlays'].map((pkg) => ({
        find: `@gremorie/${pkg}`,
        replacement: src(pkg),
      })),
    ],
  },
  test: {
    environment: 'node',
    include: ['src/**/*.spec.{ts,tsx}'],
  },
});
