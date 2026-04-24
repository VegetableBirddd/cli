export interface SearchCriteria {
  pattern?: string;
  type?: 'file' | 'directory';
  extension?: string;
  minSize?: number;
  maxSize?: number;
  modifiedAfter?: Date;
  modifiedBefore?: Date;
}

export interface SearchOptions extends SearchCriteria {
  recursive?: boolean;
  caseSensitive?: boolean;
  cwd?: string;
}

export interface SearchResult {
  path: string;
  name: string;
  size: number;
  isDirectory: boolean;
  modifiedAt: Date;
}