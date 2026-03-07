import path from 'node:path';

import { buildDependencyGraph } from './dependency-graph';
import { readManifests } from './read-manifests';
import { resolveVersions } from './resolve-versions';
import { resolveWorkspacePaths } from './resolve-workspace-paths';
import { topologicalSort } from './topological-sort';
import type { ResolveWorkspaceVersionsOptions } from './types';
import { validateRoot } from './validate-root';
import { writePackageJson } from './write-package-json';

/**
 * Resolves workspace protocol versions in a monorepo: validates the root,
 * discovers workspace packages, builds a dependency order, resolves each
 * workspace: specifier to the actual package version, and writes updated
 * dependency maps back to each package.json without reordering or
 * reformatting.
 */
export async function resolveWorkspaceVersions(
  rootDir: string,
  options?: ResolveWorkspaceVersionsOptions,
): Promise<void> {
  const resolvedRoot = path.resolve(rootDir);
  const { workspaces } = validateRoot(resolvedRoot);
  const dirPaths = resolveWorkspacePaths(resolvedRoot, workspaces);
  const packages = readManifests(dirPaths);
  const graph = buildDependencyGraph(packages);
  const { ordered, cycles } = topologicalSort(graph);

  const warnOnCircular = options?.warnOnCircular !== false;

  if (warnOnCircular && cycles.length > 0) {
    for (const cycle of cycles) {
      console.warn(
        `[workspace-version-resolver] Circular dependency detected: ${cycle.join(' -> ')}`,
      );
    }
  }

  const { byPackage } = resolveVersions(ordered, packages);

  for (const pkg of packages) {
    const updates = byPackage.get(pkg.dirPath);

    if (!updates || updates.size === 0) {
      continue;
    }

    writePackageJson(pkg.dirPath, updates, pkg.workspaceDeps);
  }
}
