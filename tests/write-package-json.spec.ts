import { describe, expect, it } from 'bun:test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { writePackageJson } from '../src/write-package-json';

describe('writePackageJson', () => {
  it('replaces workspace:* with resolved version', () => {
    const dir = mkdtempSync(join(tmpdir(), 'wvr-write-'));
    const pkgPath = join(dir, 'package.json');
    const content = '{"name":"pkg","dependencies":{"foo":"workspace:*"}}\n';

    writeFileSync(pkgPath, content);

    const updates = new Map<string, string>([['foo', '1.2.3']]);
    const workspaceDeps = { foo: 'workspace:*' };

    writePackageJson(dir, updates, workspaceDeps);

    const result = readFileSync(pkgPath, 'utf-8');

    expect(result).toContain('"foo":"1.2.3"');
    expect(result).not.toContain('workspace:*');

    rmSync(dir, { recursive: true });
  });

  it('preserves other keys and order', () => {
    const dir = mkdtempSync(join(tmpdir(), 'wvr-write-'));
    const pkgPath = join(dir, 'package.json');
    const content = '{"name":"pkg","version":"0.0.0","dependencies":{"foo":"workspace:^"}}\n';

    writeFileSync(pkgPath, content);
    writePackageJson(dir, new Map([['foo', '^1.0.0']]), { foo: 'workspace:^' });

    const result = readFileSync(pkgPath, 'utf-8');

    expect(result).toContain('"foo":"^1.0.0"');
    expect(result).not.toContain('workspace:');

    rmSync(dir, { recursive: true });
  });
});
