import { describe, expect, test } from 'bun:test';
import { getFileInfo, isExists, formatSize } from '../src/utils/fileUtils';

describe('formatSize', () => {
  test('formats bytes', () => {
    expect(formatSize(1024)).toBe('1.00 KB');
  });
  test('formats zero', () => {
    expect(formatSize(0)).toBe('0 B');
  });
});
