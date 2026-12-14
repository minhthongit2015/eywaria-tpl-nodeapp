import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node22',
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  // `@eywaria-tpl-nodeapp/*` and `@eywaria/*` are workspace packages whose `main`/`types` point at
  // raw .ts source with no build step of their own — Node's runtime ESM loader cannot execute
  // those. Bundling them here resolves everything at build time; real npm dependencies stay
  // external and load normally at runtime.
  // `@eywaria-libs/eywarian-vite` is carved out: development tooling, imported dynamically on a source run only.
  noExternal: [/^@eywaria-tpl-nodeapp\//, /^@eywaria\//, /^@eywaria-libs\/(?!eywarian-vite)/],
  // `@eywaria-libs/eywarian-vite/dev-mode` is development tooling the entry imports dynamically on a
  // source run only. tsup bundles devDependencies unless told otherwise, so without this the
  // production bundle would carry it as an unreachable chunk.
  external: [/^@eywaria-libs\/eywarian-vite(?:\/|$)/],
  // `@eywaria-libs/*` export their source under the `development` condition; their `import`
  // entry is a `dist` only their own production build writes.
  esbuildOptions(options) {
    options.conditions = ['development'];
  },
  // Bundled CommonJS (`ws`, under the `@eywaria/*` sources) calls `require` for Node's own modules,
  // which an ES module lacks: without this the build exits at start (`Dynamic require of "events"`).
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
});
