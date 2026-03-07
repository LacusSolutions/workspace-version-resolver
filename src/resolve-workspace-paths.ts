import fg from 'fast-glob';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';

/**
 * Resolves workspace globs to absolute directory paths and keeps only
 * directories that contain a package.json.
 *
 * @param rootPath - Absolute path to monorepo root.
 * @param workspaces - Array of globs (e.g. ["packages/*", "apps/foo"])
 * @returns Sorted list of absolute paths to package directories.
 */
export function resolveWorkspacePaths(rootPath: string, workspaces: string[]): string[] {
  const resolvedRoot = path.resolve(rootPath);
  const dirs = new Set<string>();

  for (const pattern of workspaces) {
    const fullPattern = path.join(resolvedRoot, pattern);
    const matches = fg.sync(fullPattern, {
      onlyDirectories: true,
      absolute: true,
      dot: false,
    });

    for (const dir of matches) {
      const pkgPath = path.join(dir, 'package.json');

      if (existsSync(pkgPath) && statSync(dir).isDirectory()) {
        dirs.add(dir);
      }
    }
  }

  return Array.from(dirs).sort();
}
