import { describe, expect, test } from 'bun:test';
import { CommandExecutor } from '../../src/interactive/CommandExecutor';

describe('CommandExecutor', () => {
  test('execute help command', async () => {
    const executor = new CommandExecutor();
    const result = await executor.execute('help', [], {});
    expect(result.success).toBe(true);
    expect(result.message).toContain('Available Commands');
  });

  test('execute version command', async () => {
    const executor = new CommandExecutor();
    const result = await executor.execute('version', [], {});
    expect(result.success).toBe(true);
    expect(result.message).toContain('1.0.0');
  });

  test('execute exit command', async () => {
    const executor = new CommandExecutor();
    const result = await executor.execute('exit', [], {});
    expect(result.success).toBe(true);
    expect(result.message).toBe('exit');
  });

  test('execute invalid command', async () => {
    const executor = new CommandExecutor();
    const result = await executor.execute('invalid', [], {});
    expect(result.success).toBe(false);
  });

  test('execute pwd command', async () => {
    const executor = new CommandExecutor();
    const result = await executor.execute('pwd', [], {});
    expect(result.success).toBe(true);
    expect(result.message).toBeString();
  });
});
