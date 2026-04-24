export type FileOperation = 'copy' | 'move' | 'rename' | 'delete' | 'search' | 'batch-rename' | 'preview';

export interface CopyOptions {
  source: string;
  destination: string;
  overwrite?: boolean;
}

export interface MoveOptions {
  source: string;
  destination: string;
  overwrite?: boolean;
}

export interface RenameOptions {
  oldPath: string;
  newName: string;
}

export interface DeleteOptions {
  path: string;
  recursive?: boolean;
}

export interface FileInfo {
  path: string;
  name: string;
  size: number;
  isDirectory: boolean;
  isFile: boolean;
  createdAt: Date;
  modifiedAt: Date;
}