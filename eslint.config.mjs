import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

// eslint-config-next 15.x ships legacy (eslintrc) configs, so load them through FlatCompat.
// The `eslint-config-next/core-web-vitals` flat-config imports only exist from Next 16.
const __dirname = dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    // Untyped third-party API payloads (DefiLlama, RSS) still use `any`; flag them without failing builds.
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  {
    // Root-level maintenance scripts are plain CommonJS Node scripts.
    files: ["*.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  {
    ignores: [".next/**", "out/**", "build/**", "next-env.d.ts", "node_modules/**"],
  },
];

export default eslintConfig;
