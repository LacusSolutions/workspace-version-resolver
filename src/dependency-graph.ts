import type { DependencyGraph, PackageInfo } from './types';

/**
 * Builds a directed graph of workspace packages: each node is a package name,
 * edges go from dependent to dependency (A depends on B => A -> B).
 */
export function buildDependencyGraph(packages: PackageInfo[]): DependencyGraph {
  const graph = new Map<string, Set<string>>();
  const names = new Set(packages.map((p) => p.name));

  for (const pkg of packages) {
    const deps = new Set<string>();

    for (const depName of Object.keys(pkg.workspaceDeps)) {
      if (names.has(depName)) {
        deps.add(depName);
      }
    }

    graph.set(pkg.name, deps);
  }

  return graph;
}
