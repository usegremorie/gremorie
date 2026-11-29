import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const src = (pkg: string) =>
  fileURLToPath(new URL(`../${pkg}/src/index.ts`, import.meta.url));

export default defineConfig({
  plugins: [react()],
  // Specs run against sibling sources, so no package has to be built first.
  resolve: {
    alias: {
      '@gremorie/rx-core': src('rx-core'),
      '@gremorie/headless/color-picker': fileURLToPath(
        new URL('../headless/src/color-picker/index.ts', import.meta.url),
      ),
      '@gremorie/headless/switch': fileURLToPath(
        new URL('../headless/src/switch/index.ts', import.meta.url),
      ),
    },
    // The spike's zag packages live outside the workspace (symlinked), so
    // React must resolve from here, not next to @zag-js/react.
    dedupe: ['react', 'react-dom'],
  },
  test: {
    environment: 'node',
    include: ['src/**/*.spec.{ts,tsx}'],
  },
});
