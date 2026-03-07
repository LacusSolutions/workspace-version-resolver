import type { PackageInfo } from './types';

export interface ResolvedUpdates {
  /**
   * Package dir path -> map of dependency name to resolved version string.
   */
  byPackage: Map<string, Map<string, string>>;
}

/**
 * Resolves a workspace specifier to the actual version string.
 *
 * - Workspace:* → exact version (e.g. "1.2.3")
 * - Workspace:^ or workspace:~ → prefix + version (e.g. "^1.2.3", "~1.2.3")
 * - Workspace:<rest> (e.g. "1.2.3" or "^1.2.3") → strip "workspace:" and keep
 *   rest.
 */
export function resolveVersionSpec(specifier: string, targetVersion: string): string {
  if (!specifier.startsWith('workspace:')) {
    return specifier;
  }

  const rest = specifier.slice('workspace:'.length);

  if (rest === '*') {
    return targetVersion;
  }

  if (rest === '^' || rest === '~') {
    return rest + targetVersion;
  }

  return rest;
}

/**
 * For each package (in topo order), resolve each workspace dep to the
 * depended-on package's version. Returns a map of package dirPath -> (dep name
 * -> resolved version).
 */
export function resolveVersions(ordered: string[], packages: PackageInfo[]): ResolvedUpdates {
  const byName = new Map<string, PackageInfo>();

  for (const pkg of packages) {
    byName.set(pkg.name, pkg);
  }

  const byPackage = new Map<string, Map<string, string>>();

  for (const name of ordered) {
    const pkg = byName.get(name);

    if (!pkg) {
      continue;
    }

    const updates = new Map<string, string>();

    for (const [depName, specifier] of Object.entries(pkg.workspaceDeps)) {
      const depPkg = byName.get(depName);

      if (!depPkg) {
        continue;
      }

      const resolved = resolveVersionSpec(specifier, depPkg.version);

      updates.set(depName, resolved);
    }

    byPackage.set(pkg.dirPath, updates);
  }

  return { byPackage };
}
