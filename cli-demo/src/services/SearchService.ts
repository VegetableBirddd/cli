import { readdir, stat } from 'fs/promises';
import { join, extname, basename } from 'path';
import type { SearchOptions, SearchResult } from '../types/search';
import { logInfo } from '../utils/logger';

export async function searchFiles(options: SearchOptions): Promise<SearchResult[]> {
  const { 
    pattern = '*', 
    type, 
    extension, 
    minSize, 
    maxSize, 
    modifiedAfter, 
    modifiedBefore,
    recursive = true,
    caseSensitive = false,
    cwd = process.cwd()
  } = options;
  
  const results: SearchResult[] = [];
  
  await searchDir(cwd, results, options);
  
  logInfo(`Found ${results.length} matching files`);
  return results;
}

async function searchDir(
  dirPath: string, 
  results: SearchResult[], 
  options: SearchOptions
): Promise<void> {
  const entries = await readdir(dirPath, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = join(dirPath, entry.name);
    
    if (entry.isDirectory() && options.recursive) {
      await searchDir(fullPath, results, options);
    } else if (entry.isFile()) {
      const match = await matchesCriteria(fullPath, entry.name, options);
      if (match) {
        const stats = await stat(fullPath);
        results.push({
          path: fullPath,
          name: entry.name,
          size: stats.size,
          isDirectory: false,
          modifiedAt: stats.mtime,
        });
      }
    }
  }
}

async function matchesCriteria(
  filePath: string, 
  fileName: string, 
  options: SearchOptions
): Promise<boolean> {
  const { pattern, extension, minSize, maxSize, modifiedAfter, modifiedBefore } = options;
  
  // Pattern matching (simple wildcard)
  if (pattern && pattern !== '*') {
    const regex = new RegExp(
      pattern.replace(/\*/g, '.*').replace(/\?/g, '.'),
      'i'
    );
    if (!regex.test(fileName)) return false;
  }
  
  // Extension filter
  if (extension) {
    if (extname(filePath) !== extension) return false;
  }
  
  // Size filters
  const stats = await stat(filePath);
  if (minSize !== undefined && stats.size < minSize) return false;
  if (maxSize !== undefined && stats.size > maxSize) return false;
  
  // Date filters
  if (modifiedAfter && stats.mtime < modifiedAfter) return false;
  if (modifiedBefore && stats.mtime > modifiedBefore) return false;
  
  return true;
}
