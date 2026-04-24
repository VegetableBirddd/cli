import { describe, expect, test } from 'bun:test';
import { batchRename } from '../src/services/BatchService';
import { readdir, stat, rename, mkdir, rmdir, unlink } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';

describe('batchRename', () => {
  const testDir = join(tmpdir(), 'batch-rename-test-' + Date.now());

  async function setupTestFiles(files: string[]) {
    await mkdir(testDir, { recursive: true });
    for (const file of files) {
      await Bun.write(join(testDir, file), 'content');
    }
  }

  async function cleanupTestFiles() {
    try {
      const entries = await readdir(testDir);
      for (const entry of entries) {
        await unlink(join(testDir, entry));
      }
      await rmdir(testDir);
    } catch {
      // ignore cleanup errors
    }
  }

  test('adds prefix to files', async () => {
    await setupTestFiles(['test1.txt', 'test2.txt']);
    
    await batchRename({ 
      pattern: '*.txt', 
      prefix: 'new_',
      recursive: false,
      cwd: testDir
    });
    
    const files = await readdir(testDir);
    expect(files).toContain('new_test1.txt');
    expect(files).toContain('new_test2.txt');
    expect(files).not.toContain('test1.txt');
    expect(files).not.toContain('test2.txt');
    
    await cleanupTestFiles();
  }, 10000);

  test('adds suffix to files', async () => {
    await setupTestFiles(['test1.txt', 'test2.txt']);
    
    await batchRename({ 
      pattern: '*.txt', 
      suffix: '_backup',
      recursive: false,
      cwd: testDir
    });
    
    const files = await readdir(testDir);
    expect(files).toContain('test1_backup.txt');
    expect(files).toContain('test2_backup.txt');
    expect(files).not.toContain('test1.txt');
    expect(files).not.toContain('test2.txt');
    
    await cleanupTestFiles();
  }, 10000);

  test('throws error when no rename options specified', async () => {
    await expect(batchRename({ pattern: '*.txt' }))
      .rejects.toThrow('Must specify prefix, suffix, or replace');
  }, 10000);

  test('handles empty file list gracefully', async () => {
    await setupTestFiles([]);
    
    await batchRename({ 
      pattern: '*.nonexistent', 
      prefix: 'new_',
      recursive: false,
      cwd: testDir
    });
    
    const files = await readdir(testDir);
    expect(files).toHaveLength(0);
    
    await cleanupTestFiles();
  }, 10000);
}, 30000);
