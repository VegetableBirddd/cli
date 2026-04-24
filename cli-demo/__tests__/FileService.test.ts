import { describe, expect, test } from 'bun:test';
import { copyFile, moveFile, renameFile, deleteFile } from '../src/services/FileService';
import { isExists } from '../src/utils/fileUtils';

describe('copyFile', () => {
  test('copies file from source to destination', async () => {
    await Bun.write('/tmp/test-source.txt', 'hello');
    await copyFile({ source: '/tmp/test-source.txt', destination: '/tmp/test-dest.txt' });
    const content = await Bun.file('/tmp/test-dest.txt').text();
    expect(content).toBe('hello');
  }, 10000);

  test('throws error when source does not exist', async () => {
    await expect(copyFile({ source: '/tmp/nonexistent.txt', destination: '/tmp/dest.txt' }))
      .rejects.toThrow('Source file not found');
  });

  test('throws error when destination exists and overwrite is false', async () => {
    await Bun.write('/tmp/test-exists-src.txt', 'hello');
    await Bun.write('/tmp/test-exists-dest.txt', 'world');
    await expect(copyFile({ source: '/tmp/test-exists-src.txt', destination: '/tmp/test-exists-dest.txt' }))
      .rejects.toThrow('Destination already exists');
  });

  test('overwrites destination when overwrite is true', async () => {
    await Bun.write('/tmp/test-overwrite-src.txt', 'new content');
    await Bun.write('/tmp/test-overwrite-dest.txt', 'old content');
    await copyFile({ source: '/tmp/test-overwrite-src.txt', destination: '/tmp/test-overwrite-dest.txt', overwrite: true });
    const content = await Bun.file('/tmp/test-overwrite-dest.txt').text();
    expect(content).toBe('new content');
  });
});

describe('moveFile', () => {
  test('moves file from source to destination', async () => {
    await Bun.write('/tmp/test-move-src.txt', 'move me');
    await moveFile({ source: '/tmp/test-move-src.txt', destination: '/tmp/test-move-dest.txt' });
    const content = await Bun.file('/tmp/test-move-dest.txt').text();
    expect(content).toBe('move me');
    expect(await isExists('/tmp/test-move-src.txt')).toBe(false);
  });

  test('throws error when source does not exist', async () => {
    await expect(moveFile({ source: '/tmp/nonexistent.txt', destination: '/tmp/dest.txt' }))
      .rejects.toThrow('Source file not found');
  });

  test('throws error when destination exists and overwrite is false', async () => {
    await Bun.write('/tmp/test-move-exists-src.txt', 'hello');
    await Bun.write('/tmp/test-move-exists-dest.txt', 'world');
    await expect(moveFile({ source: '/tmp/test-move-exists-src.txt', destination: '/tmp/test-move-exists-dest.txt' }))
      .rejects.toThrow('Destination already exists');
  });
});

describe('renameFile', () => {
  test('renames file to new name', async () => {
    await Bun.write('/tmp/test-rename.txt', 'rename me');
    await renameFile({ oldPath: '/tmp/test-rename.txt', newName: 'test-renamed.txt' });
    const content = await Bun.file('/tmp/test-renamed.txt').text();
    expect(content).toBe('rename me');
    expect(await isExists('/tmp/test-rename.txt')).toBe(false);
  });

  test('throws error when file does not exist', async () => {
    await expect(renameFile({ oldPath: '/tmp/nonexistent.txt', newName: 'new.txt' }))
      .rejects.toThrow('File not found');
  });
});

describe('deleteFile', () => {
  test('deletes file', async () => {
    await Bun.write('/tmp/test-delete.txt', 'delete me');
    await deleteFile({ path: '/tmp/test-delete.txt' });
    expect(await isExists('/tmp/test-delete.txt')).toBe(false);
  });

  test('throws error when file does not exist', async () => {
    await expect(deleteFile({ path: '/tmp/nonexistent.txt' }))
      .rejects.toThrow('File not found');
  });
});
