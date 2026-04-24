import { describe, expect, test } from 'bun:test';
import { CommandParser } from '../../src/interactive/CommandParser';
import { CommandExecutor } from '../../src/interactive/CommandExecutor';
import { HistoryManager } from '../../src/interactive/HistoryManager';

describe('Interactive Mode Integration', () => {
  test('full command flow', async () => {
    const parser = new CommandParser();
    const executor = new CommandExecutor();
    const history = new HistoryManager();

    // Parse and execute version command
    const parsed = parser.parse('version');
    expect(parsed.command).toBe('version');
    
    const result = await executor.execute(parsed.command, parsed.args, parsed.options);
    expect(result.success).toBe(true);
    expect(result.message).toContain('1.0.0');

    // Add to history
    history.add('version');
    expect(history.getAll()).toContain('version');
  });

  test('command with options flow', () => {
    const parser = new CommandParser();
    const parsed = parser.parse('search *.txt --recursive');
    
    expect(parsed.command).toBe('search');
    expect(parsed.args).toEqual(['*.txt']);
    expect(parsed.options).toEqual({ recursive: true });
  });
});
