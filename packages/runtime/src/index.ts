import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { resolveAppHome } from '@eywaria-libs/app-platform/home';
import { runServiceCli } from '@eywaria-libs/app-platform/service';
import { eywariaTplNodeappCoreAPI } from '@eywaria-tpl-nodeapp/core';
import { eywariaTplNodeappEywarianRuntimeSummary } from '@eywaria-tpl-nodeapp/eywarian';
import { EywariaTplNodeappWorker } from './EywariaTplNodeappWorker.js';

async function main(): Promise<void> {
  // `service install|uninstall|start|stop|restart|status`: keeps this worker running under the
  // operating system - at login, and again after a crash - instead of in a terminal. It is handled
  // first because the flags below refuse a word they do not know. The service runs this same built
  // file from the folder that holds its `.env`; from source it is refused (`buildOnly`).
  if (process.argv[2] === 'service') {
    const entry = fileURLToPath(import.meta.url);
    process.exitCode = await runServiceCli(
      resolveAppHome(eywariaTplNodeappEywarianRuntimeSummary.id),
      process.argv.slice(3),
      {
        description: eywariaTplNodeappEywarianRuntimeSummary.description,
        program: { executable: process.execPath, args: [...process.execArgv, entry] },
        workingDirectory: path.dirname(path.dirname(entry)),
      },
    );
    return;
  }

  const { values } = parseArgs({
    options: {
      once: { type: 'boolean', default: false },
    },
    strict: true,
  });

  const intervalMs = Number.parseInt(process.env.INTERVAL_MS ?? '5000', 10);

  // CLI mode: run a single iteration and exit. Useful for cron-triggered invocations
  // (e.g. `node dist/index.js --once`) instead of keeping a process alive. It stays
  // deliberately offline: a cron invocation should not pay for a connection handshake.
  if (values.once) {
    console.log('[node-app] running single iteration (--once)');
    await eywariaTplNodeappCoreAPI.runOnce();
    return;
  }

  // Default mode: loop continuously until the process receives a shutdown signal.
  const app = new EywariaTplNodeappWorker(intervalMs);

  // From source (`pnpm dev`): Ctrl+C and signals clean up, Ctrl+R restarts. The import is dynamic
  // so the bundle never carries development tooling.
  if (new URL('.', import.meta.url).pathname.endsWith('/src/')) {
    const { runInDevelopment } = await import('@eywaria-libs/eywarian-vite/dev-mode');
    runInDevelopment(app, { name: 'node-app', hot: Reflect.get(import.meta, 'hot') });
    return;
  }

  await app.start();
  const shutdown = (signal: NodeJS.Signals): void => {
    console.log(`[node-app] received ${signal}, shutting down`);
    void app.stop().finally(() => process.exit(0));
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((error: unknown) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
