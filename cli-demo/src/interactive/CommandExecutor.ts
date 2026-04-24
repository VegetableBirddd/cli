import { copyFile, moveFile, renameFile, deleteFile } from '../services/FileService';
import { searchFiles } from '../services/SearchService';
import { batchRename } from '../services/BatchService';
import { previewFile, displayPreview } from '../services/PreviewService';
import { logSuccess, logError, logInfo } from '../utils/logger';
import { formatSize } from '../utils/fileUtils';
import { resolvePath } from '../utils/pathUtils';
import { readdir, stat } from 'fs/promises';
import { cwd, chdir } from 'process';

export interface ExecutionResult {
  success: boolean;
  message?: string;
}

export class CommandExecutor {
  async execute(
    command: string, 
    args: string[], 
    options: Record<string, string | boolean>
  ): Promise<ExecutionResult> {
    try {
      switch (command) {
        case 'help':
          return this.showHelp();
        case 'exit':
        case 'quit':
        case 'q':
          return { success: true, message: 'exit' };
        case 'clear':
          console.clear();
          return { success: true };
        case 'version':
          return { success: true, message: 'CLI File Manager v1.0.0' };
        case 'pwd':
          return { success: true, message: cwd() };
        case 'cd':
          return await this.changeDirectory(args);
        case 'ls':
          return await this.listDirectory();
        case 'history':
          return { success: true };
        case 'copy':
          return await this.executeCopy(args, options);
        case 'move':
          return await this.executeMove(args, options);
        case 'rename':
          return await this.executeRename(args);
        case 'delete':
          return await this.executeDelete(args, options);
        case 'search':
          return await this.executeSearch(args, options);
        case 'batch-rename':
          return await this.executeBatchRename(args, options);
        case 'preview':
          return await this.executePreview(args);
        default:
          return { success: false, message: `Unknown command: ${command}` };
      }
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }

  private showHelp(): ExecutionResult {
    const helpText = `
Available Commands:
  File Operations:
    copy <source> <dest>       Copy a file
    move <source> <dest>       Move a file
    rename <old> <new>         Rename a file
    delete <path>              Delete a file
    search [pattern]           Search files
    batch-rename [pattern]     Batch rename files
    preview <path>             Preview file content

  System:
    pwd                        Show current directory
    cd <path>                  Change directory
    ls                         List files
    clear                      Clear screen
    history                    Show command history

  General:
    help                       Show this help
    version                    Show version
    exit                       Exit system
`;
    return { success: true, message: helpText };
  }

  private async changeDirectory(args: string[]): Promise<ExecutionResult> {
    if (args.length === 0) {
      return { success: false, message: 'Usage: cd <path>' };
    }
    const targetPath = resolvePath(args[0]);
    chdir(targetPath);
    return { success: true, message: `Changed to: ${cwd()}` };
  }

  private async listDirectory(): Promise<ExecutionResult> {
    const entries = await readdir(cwd(), { withFileTypes: true });
    const lines = entries.map(entry => {
      const prefix = entry.isDirectory() ? '📁' : '📄';
      return `${prefix} ${entry.name}`;
    });
    return { success: true, message: lines.join('\n') };
  }

  private async executeCopy(
    args: string[], 
    options: Record<string, string | boolean>
  ): Promise<ExecutionResult> {
    if (args.length < 2) {
      return { success: false, message: 'Usage: copy <source> <destination>' };
    }
    await copyFile({ 
      source: args[0], 
      destination: args[1], 
      overwrite: !!options.overwrite 
    });
    return { success: true };
  }

  private async executeMove(
    args: string[], 
    options: Record<string, string | boolean>
  ): Promise<ExecutionResult> {
    if (args.length < 2) {
      return { success: false, message: 'Usage: move <source> <destination>' };
    }
    await moveFile({ 
      source: args[0], 
      destination: args[1], 
      overwrite: !!options.overwrite 
    });
    return { success: true };
  }

  private async executeRename(args: string[]): Promise<ExecutionResult> {
    if (args.length < 2) {
      return { success: false, message: 'Usage: rename <old> <new>' };
    }
    await renameFile({ oldPath: args[0], newName: args[1] });
    return { success: true };
  }

  private async executeDelete(
    args: string[], 
    options: Record<string, string | boolean>
  ): Promise<ExecutionResult> {
    if (args.length === 0) {
      return { success: false, message: 'Usage: delete <path>' };
    }
    await deleteFile({ path: args[0], recursive: !!options.recursive });
    return { success: true };
  }

  private async executeSearch(
    args: string[], 
    options: Record<string, string | boolean>
  ): Promise<ExecutionResult> {
    const results = await searchFiles({
      pattern: args[0] || '*',
      recursive: !!options.recursive,
      extension: options.extension as string,
      minSize: options['min-size'] ? parseInt(options['min-size'] as string) : undefined,
      maxSize: options['max-size'] ? parseInt(options['max-size'] as string) : undefined,
    });

    if (results.length === 0) {
      return { success: true, message: 'No files found' };
    }

    const lines = results.map((r, i) => 
      `${String(i + 1).padStart(3)} | ${r.name.padEnd(30)} | ${formatSize(r.size).padEnd(10)} | ${r.modifiedAt.toLocaleString()}`
    );
    
    return { success: true, message: lines.join('\n') };
  }

  private async executeBatchRename(
    args: string[], 
    options: Record<string, string | boolean>
  ): Promise<ExecutionResult> {
    await batchRename({
      pattern: args[0] || '*',
      prefix: options.prefix as string,
      suffix: options.suffix as string,
      recursive: !!options.recursive,
    });
    return { success: true };
  }

  private async executePreview(args: string[]): Promise<ExecutionResult> {
    if (args.length === 0) {
      return { success: false, message: 'Usage: preview <path>' };
    }
    const preview = await previewFile(args[0]);
    displayPreview(preview);
    return { success: true };
  }
}
