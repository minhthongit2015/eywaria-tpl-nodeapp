import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    languageOptions: {
      parserOptions: {
        // The files no package tsconfig `include`s: this config itself and the runtime's tsup
        // config. `packages/test/vitest.config.ts` is already claimed by that package's
        // tsconfig and must not be listed — `projectService` rejects a file claimed twice.
        projectService: {
          allowDefaultProject: ['*.mjs', 'packages/runtime/tsup.config.ts'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  { ignores: ['**/dist/**', '**/node_modules/**'] },
);
