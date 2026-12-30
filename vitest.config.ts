import { defineConfig } from 'vitest/config';

// Unit tests cover plain modules only, so they run without the Astro pipeline.
export default defineConfig({
  test: { include: ['tests/**/*.test.ts'] },
});
