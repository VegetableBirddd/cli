import { copyFile as fsCopyFile, mkdir, rename, unlink, rm } from 'fs/promises';
import { dirname, join } from 'path';
import { isExists } from '../utils/fileUtils';
import type { CopyOptions, MoveOptions, RenameOptions, DeleteOptions } from '../types/file';
import { logSuccess, logError } from '../utils/logger';

export async function copyFile(options: CopyOptions): Promise<void> {
  const { source, destination, overwrite = false } = options;

  if (!await isExists(source)) {
    throw new Error(`Source file not found: ${source}`);
  }

  if (await isExists(destination) && !overwrite) {
    throw new Error(`Destination already exists: ${destination}`);
  }

  await mkdir(dirname(destination), { recursive: true });
  await fsCopyFile(source, destination);

  logSuccess(`Copied ${source} to ${destination}`);
}

export async function moveFile(options: MoveOptions): Promise<void> {
  const { source, destination, overwrite = false } = options;

  if (!await isExists(source)) {
    throw new Error(`Source file not found: ${source}`);
  }

  if (await isExists(destination) && !overwrite) {
    throw new Error(`Destination already exists: ${destination}`);
  }

  await mkdir(dirname(destination), { recursive: true });
  await fsCopyFile(source, destination);
  await unlink(source);

  logSuccess(`Moved ${source} to ${destination}`);
}

export async function renameFile(options: RenameOptions): Promise<void> {
  const { oldPath, newName } = options;

  if (!await isExists(oldPath)) {
    throw new Error(`File not found: ${oldPath}`);
  }

  const dir = dirname(oldPath);
  const newPath = join(dir, newName);

  await rename(oldPath, newPath);
  logSuccess(`Renamed ${oldPath} to ${newPath}`);
}

export async function deleteFile(options: DeleteOptions): Promise<void> {
  const { path: filePath, recursive = false } = options;

  if (!await isExists(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  if (recursive) {
    await rm(filePath, { recursive: true });
  } else {
    await unlink(filePath);
  }

  logSuccess(`Deleted ${filePath}`);
}
