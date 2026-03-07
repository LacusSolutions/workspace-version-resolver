import { describe, expect, it } from 'bun:test';

import { topologicalSort } from '../src/topological-sort';
import type { DependencyGraph } from '../src/types';

function graph(entries: [string, string[]][]): DependencyGraph {
  const g = new Map<string, Set<string>>();

  for (const [node, deps] of entries) {
    g.set(node, new Set(deps));
  }

  return g;
}

describe('topologicalSort', () => {
  it('returns empty order for empty graph', () => {
    const result = topologicalSort(graph([]));

    expect(result.ordered).toEqual([]);
    expect(result.cycles).toEqual([]);
  });

  it('returns single node', () => {
    const result = topologicalSort(graph([['a', []]]));

    expect(result.ordered).toEqual(['a']);
    expect(result.cycles).toEqual([]);
  });

  it('orders no deps first then dependents', () => {
    const result = topologicalSort(
      graph([
        ['a', []],
        ['b', ['a']],
        ['c', ['b']],
      ]),
    );

    expect(result.ordered).toEqual(['a', 'b', 'c']);
    expect(result.cycles).toEqual([]);
  });

  it('handles multiple roots', () => {
    const result = topologicalSort(
      graph([
        ['a', []],
        ['b', []],
        ['c', ['a', 'b']],
      ]),
    );

    expect(result.ordered).toContain('a');
    expect(result.ordered).toContain('b');
    expect(result.ordered).toContain('c');
    expect(result.ordered.indexOf('c')).toBeGreaterThan(result.ordered.indexOf('a'));
    expect(result.ordered.indexOf('c')).toBeGreaterThan(result.ordered.indexOf('b'));
    expect(result.cycles).toEqual([]);
  });

  it('detects cycle and returns best-effort order', () => {
    const result = topologicalSort(
      graph([
        ['a', ['c']],
        ['b', ['a']],
        ['c', ['b']],
      ]),
    );

    expect(result.cycles.length).toBeGreaterThan(0);
    expect(result.ordered).toContain('a');
    expect(result.ordered).toContain('b');
    expect(result.ordered).toContain('c');
  });
});
