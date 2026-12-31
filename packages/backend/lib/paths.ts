import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const LIB_DIR = path.dirname(fileURLToPath(import.meta.url));

/**
 * Walk up from `start` until `config/default.json` is found.
 * Works from both source (packages/backend/lib) and compiled
 * output (packages/backend/dist/lib).
 */
function findRootDir(start: string): string {
  let dir = start;
  while (true) {
    if (fs.existsSync(path.join(dir, 'config', 'default.json'))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      throw new Error('Cannot locate project root (config/default.json not found)');
    }
    dir = parent;
  }
}

/**
 * Walk up until a directory containing package.json + database/ is found —
 * the backend package root in both source and dist layouts.
 */
function findBackendDir(start: string): string {
  let dir = start;
  while (true) {
    if (
      fs.existsSync(path.join(dir, 'package.json')) &&
      fs.existsSync(path.join(dir, 'database'))
    ) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      throw new Error('Cannot locate backend package root');
    }
    dir = parent;
  }
}

export const ROOT_DIR = findRootDir(LIB_DIR);
export const BACKEND_DIR = findBackendDir(LIB_DIR);

export const CONFIG_DIR = path.join(ROOT_DIR, 'config');
export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const DATABASE_DIR = path.join(DATA_DIR, 'database');
export const INCOMING_DIR = path.join(DATA_DIR, 'incoming');
export const EXPORTS_DIR = path.join(DATA_DIR, 'exports');
