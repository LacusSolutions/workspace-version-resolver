import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Escapes a string for use in a RegExp (literal match).
 */
function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Escapes backslashes and dollar signs for use in a replacement string.
 */
function escapeReplacement(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/\$/g, '\\$');
}

/**
 * Updates package.json at dirPath: replaces only workspace protocol version
 * values with resolved versions. Preserves all other content (order,
 * formatting).
 */
export function writePackageJson(
  dirPath: string,
  updates: Map<string, string>,
  workspaceDeps: Record<string, string>,
): void {
  const filePath = path.join(dirPath, 'package.json');
  let content = readFileSync(filePath, 'utf-8');

  for (const [depName, newVersion] of updates) {
    const oldSpecifier = workspaceDeps[depName];

    if (oldSpecifier === undefined) {
      continue;
    }

    const keyRe = new RegExp(`"${escapeRe(depName)}"(\\s*):(\\s*)"${escapeRe(oldSpecifier)}"`);
    const replacement = `"${depName}"$1:$2"${escapeReplacement(newVersion)}"`;
    const newContent = content.replace(keyRe, replacement);

    if (newContent === content) {
      continue;
    }

    content = newContent;
  }

  writeFileSync(filePath, content, 'utf-8');
}
