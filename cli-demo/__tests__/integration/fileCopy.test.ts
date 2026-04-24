import { describe, expect, test, beforeAll, afterAll } from 'bun:test';
import { copyFile } from '../../src/services/FileService';
import { searchFiles } from '../../src/services/SearchService';
import { mkdir, rm } from 'fs/promises';
import { join } from 'path';

const testDir = '/tmp/cli-integration-test';

describe('File operations integration', () => {
  beforeAll(async () => {
    await mkdir(testDir, { recursive: true });
  });

  afterAll(async () => {
    await rm(testDir, { recursive: true });
  });

  test('copy preserves content', async () => {
    await Bun.write(join(testDir, 'source.txt'), 'test content');
    await copyFile({
      source: join(testDir, 'source.txt'),
      destination: join(testDir, 'dest.txt'),
    });
    const content = await Bun.file(join(testDir, 'dest.txt')).text();
    expect(content).toBe('test content');
  });

  test('search finds created files', async () => {
    await Bun.write(join(testDir, 'test1.txt'), 'content');
    const results = await searchFiles({ pattern: '*.txt', cwd: testDir });
    expect(results.length).toBeGreaterThan(0);
  });
});
