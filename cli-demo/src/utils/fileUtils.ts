import { stat, access } from 'fs/promises';
import { basename } from 'path';
import type { FileInfo } from '../types/file';

export async function getFileInfo(path: string): Promise<FileInfo> {
  const stats = await stat(path);
  return {
    path,
    name: basename(path),
    size: stats.size,
    isDirectory: stats.isDirectory(),
    isFile: stats.isFile(),
    createdAt: stats.birthtime,
    modifiedAt: stats.mtime,
  };
}

export async function isExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

export function formatSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let unitIndex = 0;
  let size = bytes;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  if (unitIndex === 0) {
    return `${size} ${units[unitIndex]}`;
  }
  return `${size.toFixed(2)} ${units[unitIndex]}`;
}
