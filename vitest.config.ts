// Todo:
// -> configure vitest test runner
//     -> target pure unit test suite under src/tests

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/tests/**/*.test.ts"],
  },
});
