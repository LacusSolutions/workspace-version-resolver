import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import type { RootManifest } from './types';

/**
 * Ensures rootDir is a directory and has a package.json with a "workspaces"
 * array of strings.
 *
 * @param rootDir - Absolute or relative path to the monorepo root.
 * @returns Root manifest with workspaces array.
 * @throws If path is not a directory, package.json is missing, or workspaces is
 *   invalid.
 */
export function validateRoot(rootDir: string): RootManifest {
  const resolved = path.resolve(rootDir);
  let stat: ReturnType<typeof statSync>;

  try {
    stat = statSync(resolved);
  } catch {
    throw new Error(`Path does not exist: ${resolved}`);
  }

  if (!stat.isDirectory()) {
    throw new Error(`Path is not a directory: ${resolved}`);
  }

  const pkgPath = path.join(resolved, 'package.json');
  let raw: string;

  try {
    raw = readFileSync(pkgPath, 'utf-8');
  } catch {
    throw new Error(`package.json not found at: ${pkgPath}`);
  }

  let data: unknown;

  try {
    data = JSON.parse(raw) as unknown;
  } catch {
    throw new Error(`Invalid JSON in package.json: ${pkgPath}`);
  }
  if (data === null || typeof data !== 'object' || !('workspaces' in data)) {
    throw new Error(`package.json at ${pkgPath} must have a "workspaces" property`);
  }
  const workspaces = (data as { workspaces: unknown }).workspaces;

  if (!Array.isArray(workspaces)) {
    throw new Error(`"workspaces" in package.json must be an array`);
  }

  const invalid = workspaces.some((w) => typeof w !== 'string');

  if (invalid) {
    throw new Error(`"workspaces" must be an array of strings`);
  }

  return { workspaces: workspaces as string[] };
}
