/**
 * Matches workspace protocol specifiers: workspace:* , workspace:^ ,
 * workspace:~ , workspace:1.2.3 , workspace:^1.2.3 , etc.
 */
const WORKSPACE_PROTOCOL_REGEX = /^workspace:/;

function isWorkspaceSpecifier(value: string): boolean {
  return typeof value === 'string' && WORKSPACE_PROTOCOL_REGEX.test(value);
}

function filterWorkspaceDeps(map: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};

  for (const [name, value] of Object.entries(map)) {
    if (isWorkspaceSpecifier(value)) {
      out[name] = value;
    }
  }

  return out;
}

export interface DependencyMapsInput {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}

/**
 * From dependency maps, keep only entries whose value is a workspace protocol
 * specifier. Merges all three maps (deps, devDeps, peerDeps); if the same name
 * appears in multiple, the last one wins (peerDependencies last).
 */
export function extractWorkspaceDeps(maps: DependencyMapsInput): Record<string, string> {
  const out: Record<string, string> = {};
  const deps = maps.dependencies ?? {};
  const devDeps = maps.devDependencies ?? {};
  const peerDeps = maps.peerDependencies ?? {};

  for (const [name, value] of Object.entries(deps)) {
    if (isWorkspaceSpecifier(value)) {
      out[name] = value;
    }
  }

  for (const [name, value] of Object.entries(devDeps)) {
    if (isWorkspaceSpecifier(value)) {
      out[name] = value;
    }
  }

  for (const [name, value] of Object.entries(peerDeps)) {
    if (isWorkspaceSpecifier(value)) {
      out[name] = value;
    }
  }

  return out;
}

export { filterWorkspaceDeps, isWorkspaceSpecifier, WORKSPACE_PROTOCOL_REGEX };
