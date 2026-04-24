import { describe, expect, test } from 'bun:test';
import { spawn } from 'child_process';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');
const cliPath = resolve(projectRoot, 'src/cli.ts');

function runCLI(args: string[]): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return new Promise((resolve) => {
    const child = spawn('bun', [cliPath, ...args], {
      cwd: projectRoot,
    });
    
    let stdout = '';
    let stderr = '';
    
    child.stdout?.on('data', (data) => {
      stdout += data.toString();
    });
    
    child.stderr?.on('data', (data) => {
      stderr += data.toString();
    });
    
    child.on('close', (exitCode) => {
      resolve({ stdout, stderr, exitCode: exitCode || 0 });
    });
  });
}

describe('CLI commands', () => {
  test('cli file --help shows all file subcommands', async () => {
    const { stdout, exitCode } = await runCLI(['file', '--help']);
    
    expect(exitCode).toBe(0);
    expect(stdout).toContain('copy');
    expect(stdout).toContain('move');
    expect(stdout).toContain('rename');
    expect(stdout).toContain('delete');
    expect(stdout).toContain('search');
    expect(stdout).toContain('batch-rename');
    expect(stdout).toContain('preview');
  });

  test('cli file copy --help shows usage', async () => {
    const { stdout, exitCode } = await runCLI(['file', 'copy', '--help']);
    
    expect(exitCode).toBe(0);
    expect(stdout).toContain('Copy a file or directory');
    expect(stdout).toContain('overwrite');
  });

  test('cli file move --help shows usage', async () => {
    const { stdout, exitCode } = await runCLI(['file', 'move', '--help']);
    
    expect(exitCode).toBe(0);
    expect(stdout).toContain('Move a file or directory');
  });

  test('cli file rename --help shows usage', async () => {
    const { stdout, exitCode } = await runCLI(['file', 'rename', '--help']);
    
    expect(exitCode).toBe(0);
    expect(stdout).toContain('Rename a file or directory');
  });

  test('cli file delete --help shows usage', async () => {
    const { stdout, exitCode } = await runCLI(['file', 'delete', '--help']);
    
    expect(exitCode).toBe(0);
    expect(stdout).toContain('Delete a file or directory');
    expect(stdout).toContain('recursive');
  });

  test('cli file search --help shows usage', async () => {
    const { stdout, exitCode } = await runCLI(['file', 'search', '--help']);
    
    expect(exitCode).toBe(0);
    expect(stdout).toContain('Search for files');
    expect(stdout).toContain('recursive');
    expect(stdout).toContain('type');
    expect(stdout).toContain('extension');
  });

  test('cli file batch-rename --help shows usage', async () => {
    const { stdout, exitCode } = await runCLI(['file', 'batch-rename', '--help']);
    
    expect(exitCode).toBe(0);
    expect(stdout).toContain('Batch rename files');
    expect(stdout).toContain('prefix');
    expect(stdout).toContain('suffix');
  });

  test('cli file preview --help shows usage', async () => {
    const { stdout, exitCode } = await runCLI(['file', 'preview', '--help']);
    
    expect(exitCode).toBe(0);
    expect(stdout).toContain('Preview a file');
  });
});
