import { readdir, rename, stat } from 'fs/promises';
import { join, dirname, basename, extname } from 'path';
import cliProgress from 'cli-progress';
import { logSuccess, logInfo } from '../utils/logger';
import { searchFiles } from './SearchService';
import type { SearchOptions } from '../types/search';

export interface BatchRenameOptions extends SearchOptions {
  prefix?: string;
  suffix?: string;
  replace?: string;
}

export async function batchRename(options: BatchRenameOptions): Promise<void> {
  const { prefix, suffix, replace } = options;
  
  if (!prefix && !suffix && !replace) {
    throw new Error('Must specify prefix, suffix, or replace');
  }
  
  const files = await searchFiles(options);
  
  if (files.length === 0) {
    logInfo('No files found to rename');
    return;
  }
  
  const bar = new cliProgress.SingleBar({}, cliProgress.Presets.shades_classic);
  bar.start(files.length, 0);
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const dir = dirname(file.path);
    const ext = extname(file.name);
    const nameWithoutExt = basename(file.name, ext);
    
    let newName: string;
    if (prefix) {
      newName = prefix + nameWithoutExt + ext;
    } else if (suffix) {
      newName = nameWithoutExt + suffix + ext;
    } else if (replace) {
      newName = nameWithoutExt.replace(/.*/, replace) + ext;
    } else {
      newName = file.name;
    }
    
    const newPath = join(dir, newName);
    await rename(file.path, newPath);
    bar.update(i + 1);
  }
  
  bar.stop();
  logSuccess(`Renamed ${files.length} files`);
}
