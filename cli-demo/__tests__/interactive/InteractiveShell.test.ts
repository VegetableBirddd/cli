import { describe, expect, test } from 'bun:test';
import { InteractiveShell } from '../../src/interactive/InteractiveShell';

describe('InteractiveShell', () => {
  test('can be instantiated', () => {
    const shell = new InteractiveShell();
    expect(shell).toBeDefined();
  });
});
