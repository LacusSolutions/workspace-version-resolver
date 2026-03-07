import { describe, expect, it } from 'bun:test';

import { resolveVersions, resolveVersionSpec } from '../src/resolve-versions';
import type { PackageInfo } from '../src/types';

describe('resolve-versions', () => {
  describe('resolveVersionSpec', () => {
    it('returns exact version for `workspace:*`', () => {
      expect(resolveVersionSpec('workspace:*', '1.2.3')).toBe('1.2.3');
    });

    it('returns `^` + version for `workspace:^`', () => {
      expect(resolveVersionSpec('workspace:^', '1.2.3')).toBe('^1.2.3');
    });

    it('returns `~` + version for `workspace:~`', () => {
      expect(resolveVersionSpec('workspace:~', '1.2.3')).toBe('~1.2.3');
    });

    it('strips prefix for workspace:1.2.3', () => {
      expect(resolveVersionSpec('workspace:1.2.3', '2.0.0')).toBe('1.2.3');
    });

    it('strips prefix for `workspace:^1.2.3`', () => {
      expect(resolveVersionSpec('workspace:^1.2.3', '2.0.0')).toBe('^1.2.3');
    });
  });

  describe('resolveVersions', () => {
    it('returns updates per package', () => {
      const packages: PackageInfo[] = [
        {
          dirPath: '/pkg-a',
          name: 'pkg-a',
          version: '1.0.0',
          dependencies: {},
          devDependencies: {},
          peerDependencies: {},
          workspaceDeps: {},
        },
        {
          dirPath: '/pkg-b',
          name: 'pkg-b',
          version: '2.0.0',
          dependencies: {},
          devDependencies: {},
          peerDependencies: {},
          workspaceDeps: { 'pkg-a': 'workspace:*' },
        },
      ];
      const { byPackage } = resolveVersions(['pkg-a', 'pkg-b'], packages);

      expect(byPackage.get('/pkg-a')?.size).toBe(0);
      expect(byPackage.get('/pkg-b')?.get('pkg-a')).toBe('1.0.0');
    });
  });
});
