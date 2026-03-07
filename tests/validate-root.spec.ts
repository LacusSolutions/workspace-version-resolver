import { describe, expect, it } from 'bun:test';
import { mkdtempSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { validateRoot } from '../src/validate-root';

describe('validateRoot', () => {
  describe('when the path is invalid', () => {
    it('throws if path does not exist', () => {
      expect(() => validateRoot('/nonexistent-path-xyz')).toThrow('Path does not exist');
    });

    it('throws if path is not a directory', () => {
      const tmp = join(tmpdir(), `wvr-${Date.now()}-file`);

      writeFileSync(tmp, '');

      try {
        expect(() => validateRoot(tmp)).toThrow('Path is not a directory');
      } finally {
        unlinkSync(tmp);
      }
    });
  });

  describe('when package.json is missing or invalid', () => {
    it('throws if package.json is missing', () => {
      const dir = mkdtempSync(join(tmpdir(), 'wvr-'));

      try {
        expect(() => validateRoot(dir)).toThrow('package.json not found');
      } finally {
        rmSync(dir, { recursive: true });
      }
    });

    it('throws if package.json has no workspaces', () => {
      const dir = mkdtempSync(join(tmpdir(), 'wvr-'));

      try {
        writeFileSync(join(dir, 'package.json'), '{}');

        expect(() => validateRoot(dir)).toThrow('must have a "workspaces" property');
      } finally {
        rmSync(dir, { recursive: true });
      }
    });

    it('throws if workspaces is not an array', () => {
      const dir = mkdtempSync(join(tmpdir(), 'wvr-'));

      try {
        writeFileSync(join(dir, 'package.json'), '{"workspaces": "packages/*"}');

        expect(() => validateRoot(dir)).toThrow('must be an array');
      } finally {
        rmSync(dir, { recursive: true });
      }
    });

    it('throws if workspaces contains non-string', () => {
      const dir = mkdtempSync(join(tmpdir(), 'wvr-'));

      try {
        writeFileSync(join(dir, 'package.json'), '{"workspaces": ["a", 1]}');

        expect(() => validateRoot(dir)).toThrow('array of strings');
      } finally {
        rmSync(dir, { recursive: true });
      }
    });
  });

  describe('when package.json is valid', () => {
    it('returns root manifest with workspaces array', () => {
      const dir = mkdtempSync(join(tmpdir(), 'wvr-'));

      try {
        writeFileSync(join(dir, 'package.json'), '{"workspaces": ["packages/*"]}');

        const result = validateRoot(dir);

        expect(result.workspaces).toEqual(['packages/*']);
      } finally {
        rmSync(dir, { recursive: true });
      }
    });
  });
});
