import { resolve, normalize, dirname, extname, basename } from 'path';

export function resolvePath(path: string): string {
  return resolve(path);
}

export function normalizePath(path: string): string {
  return normalize(path);
}

export function getFileName(path: string): string {
  return basename(path);
}

export function getExtension(path: string): string {
  return extname(path);
}

export function getDirName(path: string): string {
  return dirname(path);
}
