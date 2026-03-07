import typeScriptPlugin from '@rollup/plugin-typescript';
import { FixDtsDefaultCjsExportsPlugin as fixDtsDefaultCjsExportsPlugin } from 'fix-dts-default-cjs-exports/rollup';
import { defineConfig } from 'rollup';
import deletePlugin from 'rollup-plugin-delete';
import declarationsPlugin from 'rollup-plugin-dts';

import packageMetadata from './package.json' with { type: 'json' };

const packageTitle = packageMetadata.name;
const packageVersion = packageMetadata.version;
const packageAuthor = packageMetadata.author?.name ?? packageMetadata.author;
const packageLicense = packageMetadata.license;
const creationYear = 2026;
const currentYear = new Date().getFullYear();
const copyrightPeriod =
  currentYear === creationYear ? currentYear : `${creationYear}-${currentYear}`;
const banner = `/**
 * ${packageTitle} v${packageVersion}
 *
 * @author ${packageAuthor}.
 * @license ${packageLicense} - ${copyrightPeriod}
 */
`;
const externalDependencies = [
  ...Object.keys(packageMetadata.dependencies || {}),
  ...Object.keys(packageMetadata.peerDependencies || {}),
  'node:module',
  'node:path',
  'node:fs',
  'node:os',
];

if (!packageTitle || !packageVersion || !packageAuthor || !packageLicense || !creationYear) {
  throw new Error('Missing package metadata to build it correctly.');
}

const binEntryPoint = 'src/bin.ts';
const cjsEntryPoint = 'src/index.cjs.ts';
const mjsEntryPoint = 'src/index.mjs.ts';

export default defineConfig([
  // CLI bin
  {
    input: binEntryPoint,
    output: {
      file: 'bin/workspace-version-resolver.js',
      format: 'cjs',
      banner: `#!/usr/bin/env node\n\n${banner}`,
    },
    plugins: [deletePlugin({ targets: ['bin/', 'dist/'] }), typeScriptPlugin()],
    external: externalDependencies,
  },

  // CommonJS bundle
  {
    input: cjsEntryPoint,
    output: {
      file: 'dist/index.cjs',
      format: 'cjs',
      sourcemap: 'inline',
      exports: 'default',
      banner,
    },
    plugins: [typeScriptPlugin()],
    external: externalDependencies,
  },
  {
    input: cjsEntryPoint,
    output: {
      file: 'dist/index.d.cts',
      format: 'es',
      banner,
    },
    plugins: [declarationsPlugin(), fixDtsDefaultCjsExportsPlugin()],
  },

  // ES Module bundle
  {
    input: mjsEntryPoint,
    output: {
      file: 'dist/index.mjs',
      format: 'es',
      sourcemap: 'inline',
      banner,
    },
    plugins: [typeScriptPlugin()],
    external: externalDependencies,
  },
  {
    input: mjsEntryPoint,
    output: {
      file: 'dist/index.d.ts',
      format: 'es',
      banner,
    },
    plugins: [declarationsPlugin()],
  },
]);
