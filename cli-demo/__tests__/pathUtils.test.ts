import { describe, expect, test } from 'bun:test';
import { resolvePath, normalizePath, getFileName, getExtension } from '../src/utils/pathUtils';

describe('resolvePath', () => {
  test('resolves relative path', () => {
    const result = resolvePath('./test.txt');
    expect(result).toBeString();
  });
});

describe('getFileName', () => {
  test('extracts filename', () => {
    expect(getFileName('/path/to/file.txt')).toBe('file.txt');
  });
});

describe('getExtension', () => {
  test('extracts extension', () => {
    expect(getExtension('/path/to/file.txt')).toBe('.txt');
  });
});
