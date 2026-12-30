import { defineConfig } from 'vitest/config'

// --mode xem: gom cả app vào một tệp HTML để gửi bấm thử (npm run xem).
export default defineConfig(({ mode }) => ({
  base: './',
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  build: mode === 'xem'
    ? { outDir: 'dist-xem', assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false, rolldownOptions: { output: { codeSplitting: false } } }
    : { outDir: 'dist', manifest: true },
  test: { environment: 'happy-dom', include: ['src/**/*.test.{ts,tsx}'], exclude: ['src/core/reminders/**'] },
}))
