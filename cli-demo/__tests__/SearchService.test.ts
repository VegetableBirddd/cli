import { describe, expect, test } from 'bun:test';
import { searchFiles } from '../src/services/SearchService';

describe('searchFiles', () => {
  test('finds files by pattern', async () => {
    const results = await searchFiles({ pattern: '*.txt', recursive: false });
    expect(results).toBeArray();
  }, 10000);
});
