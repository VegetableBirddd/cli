import { describe, expect, test } from 'bun:test';
import { HistoryManager } from '../../src/interactive/HistoryManager';

describe('HistoryManager', () => {
  test('add command to history', () => {
    const history = new HistoryManager();
    history.add('copy a.txt b.txt');
    expect(history.getAll()).toEqual(['copy a.txt b.txt']);
  });

  test('get previous command', () => {
    const history = new HistoryManager();
    history.add('cmd1');
    history.add('cmd2');
    expect(history.getPrevious()).toBe('cmd2');
    expect(history.getPrevious()).toBe('cmd1');
  });

  test('get next command', () => {
    const history = new HistoryManager();
    history.add('cmd1');
    history.add('cmd2');
    history.getPrevious();
    history.getPrevious();
    expect(history.getNext()).toBe('cmd2');
  });

  test('clear history', () => {
    const history = new HistoryManager();
    history.add('cmd1');
    history.clear();
    expect(history.getAll()).toEqual([]);
  });
});
