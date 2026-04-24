import { readFile } from 'fs/promises';
import { extname } from 'path';
import { logDim } from '../utils/logger';
import { getFileInfo, formatSize } from '../utils/fileUtils';
import type { FileInfo } from '../types/file';

export interface FilePreview {
  content?: string;
  metadata?: {
    size: string;
    format?: string;
    dimensions?: { width: number; height: number };
  };
}

export async function previewFile(filePath: string): Promise<FilePreview> {
  const fileInfo = await getFileInfo(filePath);
  const ext = extname(filePath).toLowerCase();
  
  const result: FilePreview = {
    metadata: {
      size: formatSize(fileInfo.size),
    },
  };
  
  if (['.txt', '.md', '.json', '.yaml', '.yml', '.js', '.ts', '.html', '.css'].includes(ext)) {
    result.content = await readFile(filePath, 'utf-8');
    result.metadata.format = ext.slice(1);
  } else if (['.png', '.jpg', '.jpeg', '.gif', '.webp'].includes(ext)) {
    result.metadata.format = ext.slice(1);
    // Image dimensions would require additional lib
  }
  
  return result;
}

export function displayPreview(preview: FilePreview): void {
  if (preview.content) {
    const lines = preview.content.split('\n').slice(0, 20);
    lines.forEach((line, i) => {
      console.log(`${String(i + 1).padStart(3, ' ')} | ${line}`);
    });
  }
  
  if (preview.metadata) {
    logDim(`Size: ${preview.metadata.size}`);
    if (preview.metadata.format) {
      logDim(`Format: ${preview.metadata.format}`);
    }
  }
}