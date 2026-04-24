import { describe, expect, test } from 'bun:test';
import { previewFile } from '../src/services/PreviewService';

describe('previewFile', () => {
  test('previews text file', async () => {
    await Bun.write('/tmp/test.txt', 'line 1\nline 2\nline 3');
    const preview = await previewFile('/tmp/test.txt');
    expect(preview.content).toContain('line 1');
  }, 10000);
});