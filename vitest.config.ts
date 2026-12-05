import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
  esbuild: { jsx: "automatic" },
  test: {
    environment: "node", // UI tests opt in to jsdom with a file comment
    coverage: {
      provider: "v8",
      // Core logic and the tutor UI the judges exercise; browser-only stores are covered by e2e checks.
      include: ["lib/**", "components/tutor/**"],
      exclude: ["lib/practiceStore.ts", "lib/lessonStore.ts", "lib/useActiveTimer.ts"],
      reporter: ["text-summary", "html"],
    },
  },
});
