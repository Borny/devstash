import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

// Unit tests for server actions and utilities only (no component tests).
// Tests live next to the code they cover as *.test.ts.
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/actions/**/*.test.ts", "src/lib/**/*.test.ts"],
    restoreMocks: true,
  },
});
