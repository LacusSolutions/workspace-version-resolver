import { describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { resolveWorkspaceVersions } from '../src/main';

describe('CLI', () => {
  it('--help prints usage and options', async () => {
    const proc = Bun.spawn(
      ['node', join(import.meta.dir, '..', 'bin', 'workspace-version-resolver.js'), '--help'],
      { cwd: join(import.meta.dir, '..'), stdout: 'pipe', stderr: 'pipe' },
    );
    const out = await new Response(proc.stdout).text();
    const err = await new Response(proc.stderr).text();
    const code = await proc.exited;
    expect(code).toBe(0);
    expect(out + err).toContain('Options');
    expect(out + err).toContain('[path]');
    expect(out + err).toContain('--warn-on-circular');
  });
});

describe('resolveWorkspaceVersions', () => {
  describe('integration', () => {
    it('resolves workspace versions and writes back', async () => {
      const root = mkdtempSync(join(tmpdir(), 'wvr-int-'));
      const packagesDir = join(root, 'packages');
      const pkgADir = join(packagesDir, 'a');
      const pkgBDir = join(packagesDir, 'b');
      mkdirSync(pkgADir, { recursive: true });
      mkdirSync(pkgBDir, { recursive: true });

      writeFileSync(
        join(root, 'package.json'),
        JSON.stringify({ name: 'root', workspaces: ['packages/*'] }),
      );
      writeFileSync(
        join(pkgADir, 'package.json'),
        JSON.stringify({
          name: 'pkg-a',
          version: '1.2.3',
          dependencies: {},
        }),
      );
      writeFileSync(
        join(pkgBDir, 'package.json'),
        JSON.stringify({
          name: 'pkg-b',
          version: '0.0.1',
          dependencies: { 'pkg-a': 'workspace:*' },
        }),
      );

      try {
        await resolveWorkspaceVersions(root, { warnOnCircular: false });

        const bPkg = JSON.parse(readFileSync(join(pkgBDir, 'package.json'), 'utf-8'));
        expect(bPkg.dependencies['pkg-a']).toBe('1.2.3');
      } finally {
        rmSync(root, { recursive: true });
      }
    });

    it('preserves package.json formatting', async () => {
      const root = mkdtempSync(join(tmpdir(), 'wvr-int-'));
      const packagesDir = join(root, 'packages');
      const pkgADir = join(packagesDir, 'a');
      const pkgBDir = join(packagesDir, 'b');
      mkdirSync(pkgADir, { recursive: true });
      mkdirSync(pkgBDir, { recursive: true });

      writeFileSync(join(root, 'package.json'), '{"name":"root","workspaces":["packages/*"]}');
      writeFileSync(join(pkgADir, 'package.json'), '{"name":"pkg-a","version":"1.0.0"}');
      const bContent =
        '{\n  "name": "pkg-b",\n  "dependencies": {\n    "pkg-a": "workspace:^"\n  }\n}\n';
      writeFileSync(join(pkgBDir, 'package.json'), bContent);

      try {
        await resolveWorkspaceVersions(root, { warnOnCircular: false });
        const result = readFileSync(join(pkgBDir, 'package.json'), 'utf-8');
        expect(result).toContain('"pkg-a": "^1.0.0"');
        expect(result).not.toContain('workspace:');
      } finally {
        rmSync(root, { recursive: true });
      }
    });
  });
});
