import { describe, expect, test, beforeAll, afterAll } from 'bun:test';
import { searchFiles } from '../../src/services/SearchService';
import { mkdir, rm } from 'fs/promises';
import { join } from 'path';

const testDir = '/tmp/cli-integration-test-search';

describe('Search operations integration', () => {
  beforeAll(async () => {
    await mkdir(testDir, { recursive: true });
  });

  afterAll(async () => {
    await rm(testDir, { recursive: true });
  });

  test('search finds created files', async () => {
    await Bun.write(join(testDir, 'test1.txt'), 'content');
    const results = await searchFiles({ pattern: '*.txt', cwd: testDir });
    expect(results.length).toBeGreaterThan(0);
  });
});
