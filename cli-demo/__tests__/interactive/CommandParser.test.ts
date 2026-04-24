import { describe, expect, test } from 'bun:test';
import { CommandParser } from '../../src/interactive/CommandParser';

describe('CommandParser', () => {
  test('parse simple command', () => {
    const parser = new CommandParser();
    const result = parser.parse('copy a.txt b.txt');
    expect(result.command).toBe('copy');
    expect(result.args).toEqual(['a.txt', 'b.txt']);
  });

  test('parse command with options', () => {
    const parser = new CommandParser();
    const result = parser.parse('search *.txt --recursive');
    expect(result.command).toBe('search');
    expect(result.args).toEqual(['*.txt']);
    expect(result.options).toEqual({ recursive: true });
  });

  test('parse command with quoted arguments', () => {
    const parser = new CommandParser();
    const result = parser.parse('copy "my file.txt" "new file.txt"');
    expect(result.command).toBe('copy');
    expect(result.args).toEqual(['my file.txt', 'new file.txt']);
  });

  test('get available commands', () => {
    const parser = new CommandParser();
    const commands = parser.getAvailableCommands();
    expect(commands).toContain('copy');
    expect(commands).toContain('search');
    expect(commands).toContain('exit');
  });

  test('validate command', () => {
    const parser = new CommandParser();
    expect(parser.isValidCommand('copy')).toBe(true);
    expect(parser.isValidCommand('invalid')).toBe(false);
  });
});
