# CLI File Manager Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a file management CLI tool with basic operations, search, batch rename, and preview features using Bun + Commander.js.

**Architecture:** Multi-tier CLI with Command (arg parsing/validation), Service (business logic), Utils (helpers), and Types (interfaces) layers. TDD throughout.

**Tech Stack:** Bun, Commander.js, TypeScript, chalk, cli-progress, prompts

---

## File Structure

```
cli-demo/
├── package.json
├── tsconfig.json
├── src/
│   ├── cli.ts                 # Main entry point
│   ├── commands/
│   │   └── fileCommands.ts   # Command handlers
│   ├── services/
│   │   ├── FileService.ts    # Copy, move, rename, delete
│   │   ├── SearchService.ts  # File search
│   │   ├── BatchService.ts   # Batch rename
│   │   └── PreviewService.ts # File preview
│   ├── utils/
│   │   ├── pathUtils.ts      # Path utilities
│   │   ├── fileUtils.ts     # File info utilities
│   │   └── logger.ts        # Colored output
│   └── types/
│       ├── file.ts          # File operation types
│       └── search.ts        # Search types
└── tests/
    ├── unit/
    └── integration/
```

---

### Task 1: Project Scaffold

**Files:**
- Create: `cli-demo/package.json`
- Create: `cli-demo/tsconfig.json`
- Create: `cli-demo/src/cli.ts`

- [ ] **Step 1: Initialize project**

```bash
mkdir -p cli-demo
cd cli-demo
bun init -y
bun add commander chalk@4.1.2 cli-progress prompts
bun add -d @types/cli-progress @types/prompts typescript
```

- [ ] **Step 2: Write tsconfig.json**

```json
{
  "compilerOptions": {
    "lib": ["ESNext"],
    "target": "ESNext",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Write minimal cli.ts entry point**

```typescript
import { Command } from 'commander';

const program = new Command();

program
  .name('cli')
  .description('A CLI tool for file management')
  .version('1.0.0');

program.parse(process.argv);
```

- [ ] **Step 4: Verify project runs**

Run: `bun run src/cli.ts --help`
Expected: Shows help text with name, description, version

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git init
git add .
git commit -m "feat: initial project scaffold with commander"
```

---

### Task 2: Types Layer

**Files:**
- Create: `cli-demo/src/types/file.ts`
- Create: `cli-demo/src/types/search.ts`
- Create: `cli-demo/tests/unit/types.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
import { describe, expect, test } from 'bun:test';
import type { FileOperation, CopyOptions, MoveOptions, RenameOptions, DeleteOptions } from '../src/types/file';
import type { SearchCriteria, SearchOptions } from '../src/types/search';

describe('FileOperation type', () => {
  test('Copy type exists', () => {
    const op: FileOperation = 'copy';
    expect(op).toBe('copy');
  });
});

describe('CopyOptions type', () => {
  test('has required properties', () => {
    const opts: CopyOptions = { source: '/src', destination: '/dst' };
    expect(opts.source).toBe('/src');
    expect(opts.destination).toBe('/dst');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd cli-demo && bun test tests/unit/types.test.ts`
Expected: FAIL with "Cannot find module"

- [ ] **Step 3: Write type definitions**

`src/types/file.ts`:
```typescript
export type FileOperation = 'copy' | 'move' | 'rename' | 'delete' | 'search' | 'batch-rename' | 'preview';

export interface CopyOptions {
  source: string;
  destination: string;
  overwrite?: boolean;
}

export interface MoveOptions {
  source: string;
  destination: string;
  overwrite?: boolean;
}

export interface RenameOptions {
  oldPath: string;
  newName: string;
}

export interface DeleteOptions {
  path: string;
  recursive?: boolean;
}

export interface FileInfo {
  path: string;
  name: string;
  size: number;
  isDirectory: boolean;
  isFile: boolean;
  createdAt: Date;
  modifiedAt: Date;
}
```

`src/types/search.ts`:
```typescript
export interface SearchCriteria {
  pattern?: string;
  type?: 'file' | 'directory';
  extension?: string;
  minSize?: number;
  maxSize?: number;
  modifiedAfter?: Date;
  modifiedBefore?: Date;
}

export interface SearchOptions extends SearchCriteria {
  recursive?: boolean;
  caseSensitive?: boolean;
}

export interface SearchResult {
  path: string;
  name: string;
  size: number;
  isDirectory: boolean;
  modifiedAt: Date;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd cli-demo && bun test tests/unit/types.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/types tests/unit/types.test.ts
git commit -m "feat: add type definitions for file and search operations"
```

---

### Task 3: Utils Layer - Logger

**Files:**
- Create: `cli-demo/src/utils/logger.ts`
- Create: `cli-demo/tests/unit/logger.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
import { describe, expect, test } from 'bun:test';
import { logSuccess, logError, logWarning, logInfo } from '../src/utils/logger';

describe('logger', () => {
  test('logSuccess returns green string', () => {
    expect(logSuccess('Done')).toContain('Done');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd cli-demo && bun test tests/unit/logger.test.ts`
Expected: FAIL with "Cannot find module"

- [ ] **Step 3: Write logger implementation**

`src/utils/logger.ts`:
```typescript
import chalk from 'chalk';

export function logSuccess(message: string): void {
  console.log(chalk.green('✓ ') + message);
}

export function logError(message: string): void {
  console.error(chalk.red('✗ ') + message);
}

export function logWarning(message: string): void {
  console.log(chalk.yellow('⚠ ') + message);
}

export function logInfo(message: string): void {
  console.log(chalk.blue('ℹ ') + message);
}

export function logDim(message: string): void {
  console.log(chalk.dim(message));
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd cli-demo && bun test tests/unit/logger.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/utils/logger.ts tests/unit/logger.test.ts
git commit -m "feat: add logger utility with colored output"
```

---

### Task 4: Utils Layer - Path Utils

**Files:**
- Create: `cli-demo/src/utils/pathUtils.ts`
- Create: `cli-demo/tests/unit/pathUtils.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
import { describe, expect, test } from 'bun:test';
import { resolvePath, normalizePath, getFileName, getExtension } from '../src/utils/pathUtils';

describe('resolvePath', () => {
  test('resolves relative path', () => {
    const result = resolvePath('./test.txt');
    expect(result).toBeString();
  });
});

describe('getFileName', () => {
  test('extracts filename', () => {
    expect(getFileName('/path/to/file.txt')).toBe('file.txt');
  });
});

describe('getExtension', () => {
  test('extracts extension', () => {
    expect(getExtension('/path/to/file.txt')).toBe('.txt');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd cli-demo && bun test tests/unit/pathUtils.test.ts`
Expected: FAIL with "Cannot find module"

- [ ] **Step 3: Write pathUtils implementation**

`src/utils/pathUtils.ts`:
```typescript
import { resolve, normalize, dirname, extname, basename } from 'path';

export function resolvePath(path: string): string {
  return resolve(path);
}

export function normalizePath(path: string): string {
  return normalize(path);
}

export function getFileName(path: string): string {
  return basename(path);
}

export function getExtension(path: string): string {
  return extname(path);
}

export function getDirName(path: string): string {
  return dirname(path);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd cli-demo && bun test tests/unit/pathUtils.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/utils/pathUtils.ts tests/unit/pathUtils.test.ts
git commit -m "feat: add path utilities"
```

---

### Task 5: Utils Layer - File Utils

**Files:**
- Create: `cli-demo/src/utils/fileUtils.ts`
- Create: `cli-demo/tests/unit/fileUtils.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
import { describe, expect, test } from 'bun:test';
import { getFileInfo, isExists, formatSize } from '../src/utils/fileUtils';

describe('formatSize', () => {
  test('formats bytes', () => {
    expect(formatSize(1024)).toBe('1.00 KB');
  });
  test('formats zero', () => {
    expect(formatSize(0)).toBe('0 B');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd cli-demo && bun test tests/unit/fileUtils.test.ts`
Expected: FAIL

- [ ] **Step 3: Write fileUtils implementation**

`src/utils/fileUtils.ts`:
```typescript
import { stat, access } from 'fs/promises';
import type { FileInfo } from '../types/file';

export async function getFileInfo(path: string): Promise<FileInfo> {
  const stats = await stat(path);
  return {
    path,
    name: basename(path),
    size: stats.size,
    isDirectory: stats.isDirectory(),
    isFile: stats.isFile(),
    createdAt: stats.birthtime,
    modifiedAt: stats.mtime,
  };
}

export async function isExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

export function formatSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let unitIndex = 0;
  let size = bytes;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  return `${size.toFixed(2)} ${units[unitIndex]}`;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd cli-demo && bun test tests/unit/fileUtils.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/utils/fileUtils.ts tests/unit/fileUtils.test.ts
git commit -m "feat: add file utilities"
```

---

### Task 6: Service Layer - FileService

**Files:**
- Create: `cli-demo/src/services/FileService.ts`
- Test: `cli-demo/tests/unit/FileService.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
import { describe, expect, test, beforeEach } from 'bun:test';
import { copyFile, moveFile, renameFile, deleteFile } from '../src/services/FileService';

describe('copyFile', () => {
  test('copies file from source to destination', async () => {
    await writeFile('/tmp/test-source.txt', 'hello');
    await copyFile({ source: '/tmp/test-source.txt', destination: '/tmp/test-dest.txt' });
    const content = await readFile('/tmp/test-dest.txt', 'utf-8');
    expect(content).toBe('hello');
  }, 10000);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd cli-demo && bun test tests/unit/FileService.test.ts`
Expected: FAIL

- [ ] **Step 3: Write FileService implementation**

`src/services/FileService.ts`:
```typescript
import { copyFile as fsCopyFile, mkdir, rename, unlink, rm } from 'fs/promises';
import { dirname } from 'path';
import { isExists } from '../utils/fileUtils';
import type { CopyOptions, MoveOptions, RenameOptions, DeleteOptions } from '../types/file';
import { logSuccess, logError } from '../utils/logger';

export async function copyFile(options: CopyOptions): Promise<void> {
  const { source, destination, overwrite = false } = options;
  
  if (!await isExists(source)) {
    throw new Error(`Source file not found: ${source}`);
  }
  
  if (await isExists(destination) && !overwrite) {
    throw new Error(`Destination already exists: ${destination}`);
  }
  
  await mkdir(dirname(destination), { recursive: true });
  await fsCopyFile(source, destination);
  
  logSuccess(`Copied ${source} to ${destination}`);
}

export async function moveFile(options: MoveOptions): Promise<void> {
  const { source, destination, overwrite = false } = options;
  
  if (!await isExists(source)) {
    throw new Error(`Source file not found: ${source}`);
  }
  
  if (await isExists(destination) && !overwrite) {
    throw new Error(`Destination already exists: ${destination}`);
  }
  
  await mkdir(dirname(destination), { recursive: true });
  await fsCopyFile(source, destination);
  await unlink(source);
  
  logSuccess(`Moved ${source} to ${destination}`);
}

export async function renameFile(options: RenameOptions): Promise<void> {
  const { oldPath, newName } = options;
  
  if (!await isExists(oldPath)) {
    throw new Error(`File not found: ${oldPath}`);
  }
  
  const dir = dirname(oldPath);
  const newPath = join(dir, newName);
  
  await rename(oldPath, newPath);
  logSuccess(`Renamed ${oldPath} to ${newPath}`);
}

export async function deleteFile(options: DeleteOptions): Promise<void> {
  const { path: filePath, recursive = false } = options;
  
  if (!await isExists(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  
  if (recursive) {
    await rm(filePath, { recursive: true });
  } else {
    await unlink(filePath);
  }
  
  logSuccess(`Deleted ${filePath}`);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd cli-demo && bun test tests/unit/FileService.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/services/FileService.ts tests/unit/FileService.test.ts
git commit -m "feat: add FileService with copy, move, rename, delete"
```

---

### Task 7: Service Layer - SearchService

**Files:**
- Create: `cli-demo/src/services/SearchService.ts`
- Test: `cli-demo/tests/unit/SearchService.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
import { describe, expect, test } from 'bun:test';
import { searchFiles } from '../src/services/SearchService';

describe('searchFiles', () => {
  test('finds files by pattern', async () => {
    const results = await searchFiles({ pattern: '*.txt', recursive: false });
    expect(results).toBeArray();
  }, 10000);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd cli-demo && bun test tests/unit/SearchService.test.ts`
Expected: FAIL

- [ ] **Step 3: Write SearchService implementation**

`src/services/SearchService.ts`:
```typescript
import { readdir, stat } from 'fs/promises';
import { join, extname, basename } from 'path';
import type { SearchOptions, SearchResult } from '../types/search';
import { logInfo } from '../utils/logger';

export async function searchFiles(options: SearchOptions): Promise<SearchResult[]> {
  const { 
    pattern = '*', 
    type, 
    extension, 
    minSize, 
    maxSize, 
    modifiedAfter, 
    modifiedBefore,
    recursive = true,
    caseSensitive = false
  } = options;
  
  const results: SearchResult[] = [];
  const cwd = process.cwd();
  
  await searchDir(cwd, results, options);
  
  logInfo(`Found ${results.length} matching files`);
  return results;
}

async function searchDir(
  dirPath: string, 
  results: SearchResult[], 
  options: SearchOptions
): Promise<void> {
  const entries = await readdir(dirPath, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = join(dirPath, entry.name);
    
    if (entry.isDirectory() && options.recursive) {
      await searchDir(fullPath, results, options);
    } else if (entry.isFile()) {
      const match = await matchesCriteria(fullPath, entry.name, options);
      if (match) {
        const stats = await stat(fullPath);
        results.push({
          path: fullPath,
          name: entry.name,
          size: stats.size,
          isDirectory: false,
          modifiedAt: stats.mtime,
        });
      }
    }
  }
}

async function matchesCriteria(
  filePath: string, 
  fileName: string, 
  options: SearchOptions
): Promise<boolean> {
  const { pattern, extension, minSize, maxSize, modifiedAfter, modifiedBefore } = options;
  
  // Pattern matching (simple wildcard)
  if (pattern && pattern !== '*') {
    const regex = new RegExp(
      pattern.replace(/\*/g, '.*').replace(/\?/g, '.'),
      'i'
    );
    if (!regex.test(fileName)) return false;
  }
  
  // Extension filter
  if (extension) {
    if (extname(filePath) !== extension) return false;
  }
  
  // Size filters
  const stats = await stat(filePath);
  if (minSize !== undefined && stats.size < minSize) return false;
  if (maxSize !== undefined && stats.size > maxSize) return false;
  
  // Date filters
  if (modifiedAfter && stats.mtime < modifiedAfter) return false;
  if (modifiedBefore && stats.mtime > modifiedBefore) return false;
  
  return true;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd cli-demo && bun test tests/unit/SearchService.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/services/SearchService.ts tests/unit/SearchService.test.ts
git commit -m "feat: add SearchService with pattern, size, and date filters"
```

---

### Task 8: Service Layer - BatchService

**Files:**
- Create: `cli-demo/src/services/BatchService.ts`
- Test: `cli-demo/tests/unit/BatchService.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
import { describe, expect, test } from 'bun:test';
import { batchRename } from '../src/services/BatchService';

describe('batchRename', () => {
  test('adds prefix to files', async () => {
    await writeFile('/tmp/test1.txt', 'content');
    await batchRename({ pattern: '*.txt', prefix: 'new_' });
    // Check file was renamed
  }, 10000);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd cli-demo && bun test tests/unit/BatchService.test.ts`
Expected: FAIL

- [ ] **Step 3: Write BatchService implementation**

`src/services/BatchService.ts`:
```typescript
import { readdir, rename, stat } from 'fs/promises';
import { join, dirname, basename, extname } from 'path';
import cliProgress from 'cli-progress';
import { logSuccess, logInfo } from '../utils/logger';
import { searchFiles } from './SearchService';
import type { SearchOptions } from '../types/search';

export interface BatchRenameOptions extends SearchOptions {
  prefix?: string;
  suffix?: string;
  replace?: string;
}

export async function batchRename(options: BatchRenameOptions): Promise<void> {
  const { prefix, suffix, replace } = options;
  
  if (!prefix && !suffix && !replace) {
    throw new Error('Must specify prefix, suffix, or replace');
  }
  
  const files = await searchFiles(options);
  
  const bar = new cliProgress.SingleBar({}, cliProgress.Presets.shades_classic);
  bar.start(files.length, 0);
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const dir = dirname(file.path);
    const ext = extname(file.name);
    const nameWithoutExt = basename(file.name, ext);
    
    let newName: string;
    if (prefix) {
      newName = prefix + nameWithoutExt + ext;
    } else if (suffix) {
      newName = nameWithoutExt + suffix + ext;
    } else if (replace) {
      newName = nameWithoutExt.replace(/.*/, replace) + ext;
    } else {
      newName = file.name;
    }
    
    const newPath = join(dir, newName);
    await rename(file.path, newPath);
    bar.update(i + 1);
  }
  
  bar.stop();
  logSuccess(`Renamed ${files.length} files`);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd cli-demo && bun test tests/unit/BatchService.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/services/BatchService.ts tests/unit/BatchService.test.ts
git commit -m "feat: add BatchService with prefix/suffix rename"
```

---

### Task 9: Service Layer - PreviewService

**Files:**
- Create: `cli-demo/src/services/PreviewService.ts`
- Test: `cli-demo/tests/unit/PreviewService.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
import { describe, expect, test } from 'bun:test';
import { previewFile } from '../src/services/PreviewService';

describe('previewFile', () => {
  test('previews text file', async () => {
    await writeFile('/tmp/test.txt', 'line 1\nline 2\nline 3');
    const preview = await previewFile('/tmp/test.txt');
    expect(preview.content).toContain('line 1');
  }, 10000);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd cli-demo && bun test tests/unit/PreviewService.test.ts`
Expected: FAIL

- [ ] **Step 3: Write PreviewService implementation**

`src/services/PreviewService.ts`:
```typescript
import { readFile, stat } from 'fs/promises';
import { extname } from 'path';
import { logInfo, logDim } from '../utils/logger';
import { getFileInfo, formatSize } from '../utils/fileUtils';
import type { FileInfo } from '../types/file';

export interface FilePreview {
  content?: string;
  metadata?: {
    size: string;
    format?: string;
    dimensions?: { width: number; height: number };
  };
}

export async function previewFile(filePath: string): Promise<FilePreview> {
  const fileInfo = await getFileInfo(filePath);
  const ext = extname(filePath).toLowerCase();
  
  const result: FilePreview = {
    metadata: {
      size: formatSize(fileInfo.size),
    },
  };
  
  if (['.txt', '.md', '.json', '.yaml', '.yml', '.js', '.ts', '.html', '.css'].includes(ext)) {
    result.content = await readFile(filePath, 'utf-8');
    result.metadata.format = ext.slice(1);
  } else if (['.png', '.jpg', '.jpeg', '.gif', '.webp'].includes(ext)) {
    result.metadata.format = ext.slice(1);
    // Image dimensions would require additional lib
  }
  
  return result;
}

export function displayPreview(preview: FilePreview): void {
  if (preview.content) {
    const lines = preview.content.split('\n').slice(0, 20);
    lines.forEach((line, i) => {
      console.log(`${String(i + 1).padStart(3, ' ')} | ${line}`);
    });
  }
  
  if (preview.metadata) {
    logDim(`Size: ${preview.metadata.size}`);
    if (preview.metadata.format) {
      logDim(`Format: ${preview.metadata.format}`);
    }
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd cli-demo && bun test tests/unit/PreviewService.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/services/PreviewService.ts tests/unit/PreviewService.test.ts
git commit -m "feat: add PreviewService for text and image files"
```

---

### Task 10: Command Layer - File Commands

**Files:**
- Create: `cli-demo/src/commands/fileCommands.ts`
- Modify: `cli-demo/src/cli.ts`

- [ ] **Step 1: Write the failing test (integration test of command parse)**

```typescript
import { describe, expect, test } from 'bun:test';

describe('CLI commands', () => {
  test('cli file copy --help shows usage', async () => {
    const result = await new Promise((resolve) => {
      // Would test command parsing
    });
  });
});
```

- [ ] **Step 2: Write fileCommands.ts**

`src/commands/fileCommands.ts`:
```typescript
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
```

- [ ] **Step 3: Update cli.ts to use fileCommands**

`src/cli.ts`:
```typescript
import { Command } from 'commander';
import { registerFileCommands } from './commands/fileCommands';

const program = new Command();

program
  .name('cli')
  .description('A CLI tool for file management')
  .version('1.0.0');

registerFileCommands(program);

program.parse(process.argv);
```

- [ ] **Step 4: Test the CLI**

Run: `cd cli-demo && bun run src/cli.ts file --help`
Expected: Shows all file subcommands

Run: `cd cli-demo && bun run src/cli.ts file --help`
Expected: Shows file copy, move, rename, delete, search, batch-rename, preview

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/cli.ts src/commands/fileCommands.ts
git commit -m "feat: add CLI command layer with all file commands"
```

---

### Task 11: Integration Tests

**Files:**
- Create: `cli-demo/tests/integration/fileCopy.test.ts`
- Create: `cli-demo/tests/integration/fileSearch.test.ts`

- [ ] **Step 1: Write integration tests**

```typescript
import { describe, expect, test, beforeAll, afterAll } from 'bun:test';
import { copyFile } from '../src/services/FileService';
import { searchFiles } from '../src/services/SearchService';

const testDir = '/tmp/cli-integration-test';

beforeAll(async () => {
  await mkdir(testDir, { recursive: true });
});

afterAll(async () => {
  await rm(testDir, { recursive: true });
});

describe('File operations integration', () => {
  test('copy preserves content', async () => {
    await writeFile(join(testDir, 'source.txt'), 'test content');
    await copyFile({
      source: join(testDir, 'source.txt'),
      destination: join(testDir, 'dest.txt'),
    });
    const content = await readFile(join(testDir, 'dest.txt'), 'utf-8');
    expect(content).toBe('test content');
  });

  test('search finds created files', async () => {
    await writeFile(join(testDir, 'test1.txt'), 'content');
    const results = await searchFiles({ pattern: '*.txt' });
    expect(results.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run integration tests**

Run: `cd cli-demo && bun test tests/integration/`
Expected: All tests pass

- [ ] **Step 3: Commit**

```bash
cd cli-demo
git add tests/integration/
git commit -m "test: add integration tests"
```

---

### Task 12: Final Verification

**Files:**
- Verify: All commands work

- [ ] **Step 1: Verify all commands**

```bash
cd cli-demo
# Help
bun run src/cli.ts --help
bun run src/cli.ts file --help

# Test search (creates test files first)
echo "test" > test.txt
bun run src/cli.ts file search "*.txt"

# Test preview
bun run src/cli.ts file preview test.txt

# Cleanup
rm test.txt
```

- [ ] **Step 2: Run all tests**

Run: `cd cli-demo && bun test`
Expected: All tests pass

- [ ] **Step 3: Final commit**

```bash
cd cli-demo
git add .
git commit -m "feat: complete CLI file manager with all features"
```

---

## Plan Complete

**Plan saved to:** `docs/superpowers/plans/2026-04-24-cli-file-manager.md`

**Two execution options:**

1. **Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

2. **Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**