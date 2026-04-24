import { Command } from 'commander';
import prompts from 'prompts';
import { copyFile, moveFile, renameFile, deleteFile } from '../services/FileService';
import { searchFiles } from '../services/SearchService';
import { batchRename } from '../services/BatchService';
import { previewFile, displayPreview } from '../services/PreviewService';
import { logError } from '../utils/logger';

export function registerFileCommands(program: Command): void {
  const fileCmd = program
    .command('file')
    .description('File management commands');

  // copy
  fileCmd
    .command('copy <source> <destination>')
    .description('Copy a file or directory')
    .option('-o, --overwrite', 'Overwrite if destination exists')
    .action(async (source, dest, options) => {
      try {
        await copyFile({ source, destination: dest, overwrite: options.overwrite });
      } catch (err) {
        logError(err.message);
        process.exit(1);
      }
    });

  // move
  fileCmd
    .command('move <source> <destination>')
    .description('Move a file or directory')
    .option('-o, --overwrite', 'Overwrite if destination exists')
    .action(async (source, dest, options) => {
      try {
        await moveFile({ source, destination: dest, overwrite: options.overwrite });
      } catch (err) {
        logError(err.message);
        process.exit(1);
      }
    });

  // rename
  fileCmd
    .command('rename <old> <new>')
    .description('Rename a file or directory')
    .action(async (oldPath, newName) => {
      try {
        await renameFile({ oldPath, newName });
      } catch (err) {
        logError(err.message);
        process.exit(1);
      }
    });

  // delete
  fileCmd
    .command('delete <path>')
    .description('Delete a file or directory')
    .option('-r, --recursive', 'Delete recursively')
    .action(async (path, options) => {
      const confirmed = await prompts({
        type: 'confirm',
        name: 'confirm',
        message: `Delete ${path}?`,
        initial: false,
      });
      
      if (confirmed.confirm) {
        try {
          await deleteFile({ path, recursive: options.recursive });
        } catch (err) {
          logError(err.message);
          process.exit(1);
        }
      }
    });

  // search
  fileCmd
    .command('search [pattern]')
    .description('Search for files')
    .option('-r, --recursive', 'Search recursively')
    .option('-t, --type <type>', 'Filter by type (file/directory)')
    .option('-e, --extension <ext>', 'Filter by extension')
    .option('--min-size <bytes>', 'Minimum size', parseInt)
    .option('--max-size <bytes>', 'Maximum size', parseInt)
    .action(async (pattern, options) => {
      try {
        const results = await searchFiles({
          pattern,
          recursive: options.recursive,
          type: options.type,
          extension: options.extension,
          minSize: options.minSize,
          maxSize: options.maxSize,
        });
        
        results.forEach(r => console.log(r.path));
      } catch (err) {
        logError(err.message);
        process.exit(1);
      }
    });

  // batch-rename
  fileCmd
    .command('batch-rename [pattern]')
    .description('Batch rename files')
    .option('-p, --prefix <prefix>', 'Add prefix')
    .option('-s, --suffix <suffix>', 'Add suffix')
    .option('-r, --recursive', 'Process recursively')
    .action(async (pattern, options) => {
      try {
        await batchRename({
          pattern,
          prefix: options.prefix,
          suffix: options.suffix,
          recursive: options.recursive,
        });
      } catch (err) {
        logError(err.message);
        process.exit(1);
      }
    });

  // preview
  fileCmd
    .command('preview <path>')
    .description('Preview a file')
    .action(async (path) => {
      try {
        const preview = await previewFile(path);
        displayPreview(preview);
      } catch (err) {
        logError(err.message);
        process.exit(1);
      }
    });
}
