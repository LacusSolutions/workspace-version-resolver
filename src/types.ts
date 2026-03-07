/**
 * Shape of dependency maps in `package.json` (name -> version specifier).
 */
export type DependencyMap = Record<string, string>;

/**
 * Root `package.json` must have a workspaces array.
 */
export interface RootManifest {
  workspaces: string[];
}

/**
 * Package info after reading from disk (path + manifest + workspace-only deps).
 */
export interface PackageInfo {
  dependencies: DependencyMap;
  devDependencies: DependencyMap;
  dirPath: string;
  name: string;
  peerDependencies: DependencyMap;
  version: string;
  /**
   * Workspace protocol entries only: dep name -> specifier (e.g. "workspace:*")
   */
  workspaceDeps: DependencyMap;
}

/**
 * Directed graph: package name -> set of package names it depends on (workspace
 * deps only).
 */
export type DependencyGraph = Map<string, Set<string>>;
