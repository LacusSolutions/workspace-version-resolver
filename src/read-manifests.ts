import { readFileSync } from 'node:fs';
import path from 'node:path';

import type { PackageInfo } from './types';
import { extractWorkspaceDeps } from './workspace-deps';

function readJson(dirPath: string, filename: string): unknown {
  const raw = readFileSync(path.join(dirPath, filename), 'utf-8');

  return JSON.parse(raw) as unknown;
}

function getDependencyMap(obj: unknown, key: string): Record<string, string> {
  if (obj === null || typeof obj !== 'object') {
    return {};
  }

  const val = (obj as Record<string, unknown>)[key];

  if (val === null || typeof val !== 'object' || Array.isArray(val)) {
    return {};
  }

  const out: Record<string, string> = {};

  for (const [k, v] of Object.entries(val)) {
    if (typeof v === 'string') {
      out[k] = v;
    }
  }

  return out;
}

/**
 * Reads each directory's package.json and extracts name, version, and
 * dependency maps. Throws if two packages share the same name.
 */
export function readManifests(dirPaths: string[]): PackageInfo[] {
  const byName = new Map<string, PackageInfo>();
  const result: PackageInfo[] = [];

  for (const dirPath of dirPaths) {
    const data = readJson(dirPath, 'package.json') as Record<string, unknown>;
    const name = typeof data.name === 'string' ? data.name : '';
    const version = typeof data.version === 'string' ? data.version : '0.0.0';
    const dependencies = getDependencyMap(data, 'dependencies');
    const devDependencies = getDependencyMap(data, 'devDependencies');
    const peerDependencies = getDependencyMap(data, 'peerDependencies');

    const workspaceDeps = extractWorkspaceDeps({
      dependencies,
      devDependencies,
      peerDependencies,
    });

    const info: PackageInfo = {
      dirPath,
      name,
      version,
      dependencies,
      devDependencies,
      peerDependencies,
      workspaceDeps,
    };

    if (byName.has(name)) {
      throw new Error(
        `Duplicate package name "${name}" at ${dirPath} and ${byName.get(name)!.dirPath}`,
      );
    }

    byName.set(name, info);
    result.push(info);
  }

  return result;
}
