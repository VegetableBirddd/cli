import { describe, expect, test, vi } from 'bun:test';
import { logSuccess, logError, logWarning, logInfo } from '../src/utils/logger';

describe('logger', () => {
  test('logSuccess outputs to console.log', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    logSuccess('Done');
    expect(spy).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('Done'));
  });
});