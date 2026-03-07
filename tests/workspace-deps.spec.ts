import { describe, expect, it } from 'bun:test';

import { extractWorkspaceDeps, isWorkspaceSpecifier } from '../src/workspace-deps';

describe('workspace-deps', () => {
  describe('isWorkspaceSpecifier', () => {
    it('returns true for `workspace:*`', () => {
      const result = isWorkspaceSpecifier('workspace:*');

      expect(result).toBe(true);
    });

    it('returns true for `workspace:^`', () => {
      const result = isWorkspaceSpecifier('workspace:^');

      expect(result).toBe(true);
    });

    it('returns true for `workspace:~`', () => {
      const result = isWorkspaceSpecifier('workspace:~');

      expect(result).toBe(true);
    });
  });

  describe('extractWorkspaceDeps', () => {
    it('returns only workspace protocol entries', () => {
      const result = extractWorkspaceDeps({
        dependencies: { foo: 'workspace:*', bar: '^2.0.0' },
        devDependencies: { baz: 'workspace:^' },
        peerDependencies: {},
      });

      expect(result).toEqual({ foo: 'workspace:*', baz: 'workspace:^' });
    });

    it('merges all three maps, later wins', () => {
      const result = extractWorkspaceDeps({
        dependencies: { pkg: 'workspace:*' },
        devDependencies: { pkg: 'workspace:^' },
        peerDependencies: { pkg: 'workspace:~' },
      });

      expect(result).toEqual({ pkg: 'workspace:~' });
    });
  });
});
