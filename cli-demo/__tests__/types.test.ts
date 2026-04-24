import { describe, expect, test } from 'bun:test';
import type { FileOperation, CopyOptions, MoveOptions, RenameOptions, DeleteOptions } from '../src/types/file';
import type { SearchCriteria, SearchOptions } from '../src/types/search';

describe('FileOperation type', () => {
  test('Copy type exists', () => {
    const op: FileOperation = 'copy';
    expect(op).toBe('copy');
  });
});

describe('CopyOptions type', () => {
  test('has required properties', () => {
    const opts: CopyOptions = { source: '/src', destination: '/dst' };
    expect(opts.source).toBe('/src');
    expect(opts.destination).toBe('/dst');
  });
});