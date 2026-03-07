/**
 * CLI entry point. Built to `bin/workspace-version-resolver.js` (CommonJS).
 * Resolves workspace protocol versions in a monorepo.
 */
import { createRequire } from 'node:module';
import path from 'node:path';

declare const __dirname: string;
declare const __filename: string;

const req = createRequire(__filename);
const resolveWorkspaceVersions = req(path.join(__dirname, '..', 'dist', 'index.cjs')) as (
  rootDir: string,
  options?: { warnOnCircular?: boolean },
) => Promise<void>;

async function run(): Promise<void> {
  const yargs = (await import('yargs')).default;
  const { hideBin } = await import('yargs/helpers');

  const argv = yargs(hideBin(process.argv))
    .usage(
      '$0 [path]',
      'Resolve workspace protocol versions in a monorepo. Replaces workspace:* and similar specifiers in dependencies with the actual package versions.',
    )
    .option('warn-on-circular', {
      type: 'boolean',
      default: true,
      describe: 'Emit a warning when circular workspace dependencies are detected',
    })
    .alias('h', 'help')
    .alias('v', 'version')
    .help()
    .parseSync();

  const pathArg = typeof argv._[0] === 'string' ? argv._[0] : '.';
  const rootDir = path.resolve(process.cwd(), pathArg);

  await resolveWorkspaceVersions(rootDir, {
    warnOnCircular: argv.warnOnCircular,
  });
}

run().catch((err: Error) => {
  console.error(err.message ?? err);
  process.exit(1);
});
