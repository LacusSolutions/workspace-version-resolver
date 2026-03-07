import { describe, expect, it } from 'bun:test';

import { buildDependencyGraph } from '../src/dependency-graph';
import type { PackageInfo } from '../src/types';

function pkg(name: string, dirPath: string, workspaceDeps: Record<string, string>): PackageInfo {
  return {
    dirPath,
    name,
    version: '1.0.0',
    dependencies: {},
    devDependencies: {},
    peerDependencies: {},
    workspaceDeps,
  };
}

describe('buildDependencyGraph', () => {
  it('builds graph with no deps', () => {
    const packages = [pkg('a', '/a', {}), pkg('b', '/b', {})];

    const graph = buildDependencyGraph(packages);

    expect(graph.get('a')).toEqual(new Set());
    expect(graph.get('b')).toEqual(new Set());
  });

  it('builds graph with workspace deps', () => {
    const packages = [pkg('a', '/a', {}), pkg('b', '/b', { a: 'workspace:*' })];

    const graph = buildDependencyGraph(packages);

    expect(graph.get('a')).toEqual(new Set());
    expect(graph.get('b')).toEqual(new Set(['a']));
  });

  it('ignores non-workspace deps', () => {
    const packages = [pkg('a', '/a', {}), pkg('b', '/b', { lodash: '^1.0.0' })];

    const graph = buildDependencyGraph(packages);

    expect(graph.get('b')).toEqual(new Set());
  });

  it('ignores workspace deps that are not in package list', () => {
    const packages = [pkg('a', '/a', { external: 'workspace:*' })];

    const graph = buildDependencyGraph(packages);

    expect(graph.get('a')).toEqual(new Set());
  });
});
