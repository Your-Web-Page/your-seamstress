import { defineConfig } from "eslint/config";
import next from "eslint-config-next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig([
    {
        ignores: [
            "src/payload-types.ts",
            "src/app/(core)/(payload)/admin/importMap.js",
            // Unused stock shadcn registry files, kept exactly as pulled by the CLI.
            "src/components/ui/carousel.tsx",
            "src/hooks/use-mobile.ts",
        ],
    },
    {
        extends: [...next],
    },
]);
