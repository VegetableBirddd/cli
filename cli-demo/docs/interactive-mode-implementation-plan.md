# CLI 交互式系统模式实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将现有 CLI 升级为支持交互式系统模式，用户运行 `cli` 后进入持续会话环境，可输入自定义指令执行文件管理操作。

**Architecture:** 新增 InteractiveShell 主类管理交互会话，CommandParser 解析用户输入，集成现有 Service 层执行业务逻辑，保持与直接命令模式的兼容性。

**Tech Stack:** Bun, TypeScript, readline (Node.js 内置), chalk (已使用)

---

## File Structure

```
cli-demo/
├── src/
│   ├── cli.ts                        # 修改：入口判断模式
│   ├── commands/
│   │   └── fileCommands.ts           # 现有
│   ├── interactive/
│   │   ├── InteractiveShell.ts       # 交互式 Shell 主类
│   │   ├── CommandParser.ts          # 命令解析器
│   │   ├── CommandExecutor.ts        # 命令执行器
│   │   └── HistoryManager.ts         # 历史记录管理
│   ├── services/
│   │   └── FileService.ts            # 现有
│   └── utils/
│       └── logger.ts                 # 现有
├── __tests__/
│   ├── interactive/
│   │   ├── InteractiveShell.test.ts
│   │   ├── CommandParser.test.ts
│   │   └── HistoryManager.test.ts
└── package.json                      # 修改：添加脚本
```

---

### Task 1: 修改入口文件支持双模式

**Files:**
- Modify: `cli-demo/src/cli.ts`

- [ ] **Step 1: 修改 cli.ts 入口逻辑**

```typescript
import { Command } from 'commander';
import { registerFileCommands } from './commands/fileCommands';
import { InteractiveShell } from './interactive/InteractiveShell';

const program = new Command();

program
  .name('cli')
  .description('A CLI tool for file management')
  .version('1.0.0');

registerFileCommands(program);

// 如果有参数，使用直接命令模式
if (process.argv.length > 2) {
  program.parse(process.argv);
} else {
  // 进入交互式模式
  const shell = new InteractiveShell();
  shell.start();
}
```

- [ ] **Step 2: 测试直接模式仍然工作**

Run: `cd cli-demo && bun run src/cli.ts file --help`
Expected: 显示 file 命令帮助

- [ ] **Step 3: 测试交互模式启动**

Run: `cd cli-demo && bun run src/cli.ts`
Expected: 进入交互式 shell（此时会报错因为 InteractiveShell 还不存在）

- [ ] **Step 4: Commit**

```bash
cd cli-demo
git add src/cli.ts
git commit -m "feat: modify entry to support interactive mode"
```

---

### Task 2: 创建 HistoryManager

**Files:**
- Create: `cli-demo/src/interactive/HistoryManager.ts`
- Create: `cli-demo/__tests__/interactive/HistoryManager.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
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
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd cli-demo && bun test __tests__/interactive/HistoryManager.test.ts`
Expected: FAIL with "Cannot find module"

- [ ] **Step 3: Write HistoryManager implementation**

```typescript
export class HistoryManager {
  private commands: string[] = [];
  private index: number = -1;
  private maxSize: number = 1000;

  add(command: string): void {
    if (!command.trim()) return;
    this.commands.push(command);
    if (this.commands.length > this.maxSize) {
      this.commands.shift();
    }
    this.index = this.commands.length;
  }

  getPrevious(): string | null {
    if (this.index > 0) {
      this.index--;
      return this.commands[this.index];
    }
    return null;
  }

  getNext(): string | null {
    if (this.index < this.commands.length - 1) {
      this.index++;
      return this.commands[this.index];
    }
    return null;
  }

  getAll(): string[] {
    return [...this.commands];
  }

  clear(): void {
    this.commands = [];
    this.index = -1;
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd cli-demo && bun test __tests__/interactive/HistoryManager.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/interactive/HistoryManager.ts __tests__/interactive/HistoryManager.test.ts
git commit -m "feat: add HistoryManager for interactive mode"
```

---

### Task 3: 创建 CommandParser

**Files:**
- Create: `cli-demo/src/interactive/CommandParser.ts`
- Create: `cli-demo/__tests__/interactive/CommandParser.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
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

  test('get available commands', () => {
    const parser = new CommandParser();
    const commands = parser.getAvailableCommands();
    expect(commands).toContain('copy');
    expect(commands).toContain('search');
    expect(commands).toContain('exit');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd cli-demo && bun test __tests__/interactive/CommandParser.test.ts`
Expected: FAIL

- [ ] **Step 3: Write CommandParser implementation**

```typescript
export interface ParsedCommand {
  command: string;
  args: string[];
  options: Record<string, string | boolean>;
}

export class CommandParser {
  private availableCommands = [
    'copy', 'move', 'rename', 'delete', 'search', 
    'batch-rename', 'preview', 'help', 'exit', 
    'quit', 'clear', 'version', 'pwd', 'cd', 'ls', 'history'
  ];

  parse(input: string): ParsedCommand {
    const tokens = this.tokenize(input);
    if (tokens.length === 0) {
      return { command: '', args: [], options: {} };
    }

    const command = tokens[0];
    const args: string[] = [];
    const options: Record<string, string | boolean> = {};

    for (let i = 1; i < tokens.length; i++) {
      const token = tokens[i];
      if (token.startsWith('--')) {
        const optionName = token.slice(2);
        if (i + 1 < tokens.length && !tokens[i + 1].startsWith('-')) {
          options[optionName] = tokens[i + 1];
          i++;
        } else {
          options[optionName] = true;
        }
      } else if (token.startsWith('-')) {
        const optionName = token.slice(1);
        if (i + 1 < tokens.length && !tokens[i + 1].startsWith('-')) {
          options[optionName] = tokens[i + 1];
          i++;
        } else {
          options[optionName] = true;
        }
      } else {
        args.push(token);
      }
    }

    return { command, args, options };
  }

  private tokenize(input: string): string[] {
    const tokens: string[] = [];
    let current = '';
    let inQuotes = false;
    let quoteChar = '';

    for (const char of input) {
      if ((char === '"' || char === "'") && !inQuotes) {
        inQuotes = true;
        quoteChar = char;
      } else if (char === quoteChar && inQuotes) {
        inQuotes = false;
        quoteChar = '';
      } else if (char === ' ' && !inQuotes) {
        if (current) {
          tokens.push(current);
          current = '';
        }
      } else {
        current += char;
      }
    }

    if (current) {
      tokens.push(current);
    }

    return tokens;
  }

  getAvailableCommands(): string[] {
    return [...this.availableCommands];
  }

  isValidCommand(command: string): boolean {
    return this.availableCommands.includes(command);
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd cli-demo && bun test __tests__/interactive/CommandParser.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/interactive/CommandParser.ts __tests__/interactive/CommandParser.test.ts
git commit -m "feat: add CommandParser for interactive mode"
```

---

### Task 4: 创建 CommandExecutor

**Files:**
- Create: `cli-demo/src/interactive/CommandExecutor.ts`

- [ ] **Step 1: Write the failing test**

```typescript
import { describe, expect, test } from 'bun:test';
import { CommandExecutor } from '../../src/interactive/CommandExecutor';

describe('CommandExecutor', () => {
  test('execute help command', async () => {
    const executor = new CommandExecutor();
    const result = await executor.execute('help', [], {});
    expect(result.success).toBe(true);
  });

  test('execute version command', async () => {
    const executor = new CommandExecutor();
    const result = await executor.execute('version', [], {});
    expect(result.success).toBe(true);
  });

  test('execute invalid command', async () => {
    const executor = new CommandExecutor();
    const result = await executor.execute('invalid', [], {});
    expect(result.success).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd cli-demo && bun test __tests__/interactive/CommandExecutor.test.ts`
Expected: FAIL

- [ ] **Step 3: Write CommandExecutor implementation**

```typescript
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
    } catch (err) {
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd cli-demo && bun test __tests__/interactive/CommandExecutor.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/interactive/CommandExecutor.ts __tests__/interactive/CommandExecutor.test.ts
git commit -m "feat: add CommandExecutor for interactive mode"
```

---

### Task 5: 创建 InteractiveShell（核心）

**Files:**
- Create: `cli-demo/src/interactive/InteractiveShell.ts`
- Create: `cli-demo/__tests__/interactive/InteractiveShell.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
import { describe, expect, test } from 'bun:test';
import { InteractiveShell } from '../../src/interactive/InteractiveShell';

describe('InteractiveShell', () => {
  test('can be instantiated', () => {
    const shell = new InteractiveShell();
    expect(shell).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd cli-demo && bun test __tests__/interactive/InteractiveShell.test.ts`
Expected: FAIL

- [ ] **Step 3: Write InteractiveShell implementation**

```typescript
import * as readline from 'readline';
import { stdin, stdout } from 'process';
import chalk from 'chalk';
import { CommandParser } from './CommandParser';
import { CommandExecutor } from './CommandExecutor';
import { HistoryManager } from './HistoryManager';
import { logError, logSuccess } from '../utils/logger';

export class InteractiveShell {
  private rl: readline.Interface;
  private parser: CommandParser;
  private executor: CommandExecutor;
  private history: HistoryManager;
  private running: boolean = false;

  constructor() {
    this.parser = new CommandParser();
    this.executor = new CommandExecutor();
    this.history = new HistoryManager();
    this.rl = readline.createInterface({
      input: stdin,
      output: stdout,
      prompt: chalk.cyan('cli-system> '),
      completer: (line: string) => this.completer(line),
    });
  }

  async start(): Promise<void> {
    this.running = true;
    this.displayWelcome();
    this.rl.prompt();

    this.rl.on('line', async (input: string) => {
      await this.processInput(input.trim());
      if (this.running) {
        this.rl.prompt();
      }
    });

    this.rl.on('close', () => {
      if (this.running) {
        console.log(chalk.yellow('\n👋 Goodbye!'));
        process.exit(0);
      }
    });

    // Handle Ctrl+C
    process.on('SIGINT', () => {
      console.log(chalk.yellow('\n👋 Goodbye!'));
      process.exit(0);
    });
  }

  private async processInput(input: string): Promise<void> {
    if (!input) return;

    this.history.add(input);

    const parsed = this.parser.parse(input);
    
    if (!parsed.command) return;

    if (!this.parser.isValidCommand(parsed.command)) {
      logError(`Unknown command: ${parsed.command}. Type 'help' for available commands.`);
      return;
    }

    const result = await this.executor.execute(
      parsed.command, 
      parsed.args, 
      parsed.options
    );

    if (result.message === 'exit') {
      console.log(chalk.yellow('👋 Goodbye!'));
      this.running = false;
      this.rl.close();
      return;
    }

    if (result.message) {
      if (result.success) {
        console.log(result.message);
      } else {
        logError(result.message);
      }
    }
  }

  private completer(line: string): [string[], string] {
    const commands = this.parser.getAvailableCommands();
    const hits = commands.filter((c) => c.startsWith(line));
    return [hits.length ? hits : commands, line];
  }

  private displayWelcome(): void {
    console.log(chalk.blue('┌─────────────────────────────────────┐'));
    console.log(chalk.blue('│  CLI File Manager v1.0.0            │'));
    console.log(chalk.blue('│  Type \'help\' for available commands │'));
    console.log(chalk.blue('│  Type \'exit\' to quit                │'));
    console.log(chalk.blue('└─────────────────────────────────────┘'));
    console.log();
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd cli-demo && bun test __tests__/interactive/InteractiveShell.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd cli-demo
git add src/interactive/InteractiveShell.ts __tests__/interactive/InteractiveShell.test.ts
git commit -m "feat: add InteractiveShell for interactive mode"
```

---

### Task 6: 创建交互式模块入口

**Files:**
- Create: `cli-demo/src/interactive/index.ts`

- [ ] **Step 1: Write index.ts**

```typescript
export { InteractiveShell } from './InteractiveShell';
export { CommandParser } from './CommandParser';
export { CommandExecutor } from './CommandExecutor';
export { HistoryManager } from './HistoryManager';
```

- [ ] **Step 2: Commit**

```bash
cd cli-demo
git add src/interactive/index.ts
git commit -m "feat: add interactive module entry point"
```

---

### Task 7: 更新 package.json 脚本

**Files:**
- Modify: `cli-demo/package.json`

- [ ] **Step 1: 添加交互模式脚本**

```json
{
  "scripts": {
    "start": "bun run src/cli.ts",
    "cli": "bun run src/cli.ts",
    "file": "bun run src/cli.ts file",
    "interactive": "bun run src/cli.ts",
    "build": "bun build src/cli.ts --outfile dist/cli.js --target node",
    "build:standalone": "bun build src/cli.ts --outfile dist/cli --compile",
    "package": "bun run build && bun run build:standalone"
  }
}
```

- [ ] **Step 2: Commit**

```bash
cd cli-demo
git add package.json
git commit -m "feat: add interactive mode script"
```

---

### Task 8: 集成测试

**Files:**
- Create: `cli-demo/__tests__/interactive/integration.test.ts`

- [ ] **Step 1: Write integration test**

```typescript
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

  test('command with options flow', async () => {
    const parser = new CommandParser();
    const parsed = parser.parse('search *.txt --recursive');
    
    expect(parsed.command).toBe('search');
    expect(parsed.args).toEqual(['*.txt']);
    expect(parsed.options).toEqual({ recursive: true });
  });
});
```

- [ ] **Step 2: Run test**

Run: `cd cli-demo && bun test __tests__/interactive/integration.test.ts`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
cd cli-demo
git add __tests__/interactive/integration.test.ts
git commit -m "test: add interactive mode integration tests"
```

---

### Task 9: 最终验证

**Files:**
- Verify: 所有功能正常工作

- [ ] **Step 1: 运行所有测试**

Run: `cd cli-demo && bun test`
Expected: 所有测试通过

- [ ] **Step 2: 验证直接模式**

Run: `cd cli-demo && bun run src/cli.ts file --help`
Expected: 显示 file 命令帮助

- [ ] **Step 3: 验证交互模式启动**

Run: `cd cli-demo && bun run src/cli.ts`
Expected: 显示欢迎界面和提示符 `cli-system>`

- [ ] **Step 4: 打包**

Run: `cd cli-demo && bun run package`
Expected: 生成 dist/cli.js 和 dist/cli.exe

- [ ] **Step 5: 最终 commit**

```bash
cd cli-demo
git add .
git commit -m "feat: complete interactive mode implementation"
```

---

## Plan Complete

**Plan saved to:** `docs/interactive-mode-implementation-plan.md`

**Two execution options:**

1. **Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

2. **Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**