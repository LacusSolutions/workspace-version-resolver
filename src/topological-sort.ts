import type { DependencyGraph, TopologicalSortReturn } from './types';

/**
 * Finds cycles using DFS (back edges). Returns list of cycles, each cycle as
 * array of node names.
 */
function findCycles(graph: DependencyGraph): string[][] {
  const cycles: string[][] = [];
  const stackList: string[] = [];
  const onStack = new Set<string>();
  const indexMap = new Map<string, number>();
  const lowLinkMap = new Map<string, number>();
  let index = 0;

  function strongConnect(node: string): void {
    indexMap.set(node, index);
    lowLinkMap.set(node, index);
    stackList.push(node);
    onStack.add(node);
    index++;

    const deps = graph.get(node);

    if (deps) {
      for (const dep of deps) {
        if (!indexMap.has(dep)) {
          strongConnect(dep);
          lowLinkMap.set(node, Math.min(lowLinkMap.get(node)!, lowLinkMap.get(dep)!));
        } else if (onStack.has(dep)) {
          lowLinkMap.set(node, Math.min(lowLinkMap.get(node)!, indexMap.get(dep)!));
        }
      }
    }

    if (lowLinkMap.get(node) === indexMap.get(node)) {
      const cycle: string[] = [];
      let w: string;

      do {
        w = stackList.pop()!;
        onStack.delete(w);
        cycle.push(w);
      } while (w !== node);

      if (cycle.length > 1) {
        cycles.push(cycle);
      }
    }
  }

  for (const node of graph.keys()) {
    if (!indexMap.has(node)) {
      strongConnect(node);
    }
  }

  return cycles;
}

/**
 * Topological sort via Kahn's algorithm. Packages with no workspace deps first.
 * If cycles exist, returns a best-effort order and reports cycles (do not
 * throw).
 */
export function topologicalSort(graph: DependencyGraph): TopologicalSortReturn {
  const cycles = findCycles(graph);
  const inDegree = new Map<string, number>();
  const dependents = new Map<string, Set<string>>();

  for (const node of graph.keys()) {
    dependents.set(node, new Set());
  }

  for (const [node, deps] of graph) {
    inDegree.set(node, deps.size);

    for (const dep of deps) {
      dependents.get(dep)!.add(node);
    }
  }

  const queue: string[] = [];

  for (const [node, deg] of inDegree) {
    if (deg === 0) {
      queue.push(node);
    }
  }

  const ordered: string[] = [];

  while (queue.length > 0) {
    const node = queue.shift()!;

    ordered.push(node);

    const dependentsOfN = dependents.get(node);

    if (dependentsOfN) {
      for (const m of dependentsOfN) {
        const newDeg = (inDegree.get(m) ?? 1) - 1;

        inDegree.set(m, newDeg);

        if (newDeg === 0) {
          queue.push(m);
        }
      }
    }
  }

  const remaining = Array.from(graph.keys()).filter((n) => !ordered.includes(n));

  ordered.push(...remaining);

  return { ordered, cycles };
}
