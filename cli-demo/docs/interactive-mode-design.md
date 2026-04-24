# CLI 交互式系统模式设计文档

## 概述

将现有的命令行工具升级为支持**交互式系统模式**的 CLI。用户运行 `cli` 后，进入一个持续的交互式会话环境，可以输入自定义指令执行文件管理操作，而无需每次都重新运行命令。

## 运行模式

### 模式一：直接命令模式（现有）
```bash
cli file copy a.txt b.txt
cli file search "*.txt"
```

### 模式二：交互式系统模式（新增）
```bash
cli
# 进入交互式 CLI 系统
cli-system> 
```

## 交互式系统特性

### 1. 命令提示符
```
┌─────────────────────────────────────┐
│  CLI File Manager v1.0.0            │
│  Type 'help' for available commands │
│  Type 'exit' to quit                │
└─────────────────────────────────────┘

cli-system> 
```

### 2. 支持的交互命令

#### 基础命令
- `help` - 显示所有可用命令
- `exit` / `quit` / `q` - 退出系统
- `clear` - 清屏
- `version` - 显示版本信息

#### 文件操作命令
```
cli-system> copy source.txt dest.txt
cli-system> move old.txt new.txt
cli-system> rename file.txt newname.txt
cli-system> delete file.txt
cli-system> search *.txt
cli-system> batch-rename *.txt --prefix new_
cli-system> preview file.txt
```

#### 系统命令
- `pwd` - 显示当前目录
- `cd <path>` - 切换目录
- `ls` - 列出当前目录文件
- `history` - 显示命令历史

### 3. 智能提示

#### Tab 自动补全
```
cli-system> cop<TAB>
# 自动补全为: copy

cli-system> file.<TAB>
# 显示: copy, move, rename, delete, search, batch-rename, preview
```

#### 命令历史
- 上下箭头键浏览历史命令
- `history` 命令显示完整历史
- 支持历史搜索 (Ctrl+R)

### 4. 交互式确认

#### 危险操作确认
```
cli-system> delete important.txt
⚠  Are you sure you want to delete 'important.txt'? (y/N): y
✓ Deleted important.txt
```

#### 多步向导
```
cli-system> batch-rename
? Select pattern: *.txt
? Add prefix: new_
? Add suffix: 
? Search recursively? Yes
Renaming 5 files...
[████████████████████] 100% | 5/5 files
✓ Renamed 5 files
```

### 5. 输出格式化

#### 表格输出
```
cli-system> search *.txt
┌──────┬────────────────────┬──────────┬─────────────────────┐
│ #    │ Name               │ Size     │ Modified            │
├──────┼────────────────────┼──────────┼─────────────────────┤
│ 1    │ readme.txt         │ 1.23 KB  │ 2026-04-24 10:30:00 │
│ 2    │ notes.txt          │ 456 B    │ 2026-04-24 09:15:00 │
│ 3    │ todo.txt           │ 2.10 KB  │ 2026-04-24 08:00:00 │
└──────┴────────────────────┴──────────┴─────────────────────┘
Total: 3 files
```

#### 进度显示
```
cli-system> copy large-file.zip backup/
Copying large-file.zip...
[████████████░░░░░░░░] 60% | 120MB/200MB | 5MB/s
```

### 6. 配置文件支持

#### 配置文件位置
- Windows: `%APPDATA%\cli-system\config.json`
- Linux/macOS: `~/.config/cli-system/config.json`

#### 配置项
```json
{
  "theme": "default",
  "prompt": "cli-system> ",
  "historySize": 1000,
  "confirmDelete": true,
  "defaultEditor": "vim",
  "aliases": {
    "cp": "copy",
    "mv": "move",
    "rm": "delete",
    "ll": "ls -l"
  }
}
```

## 技术实现方案

### 技术栈
- **readline/promises**: Node.js 内置，用于交互式输入
- **chalk**: 彩色输出（已使用）
- **ora**: 加载动画
- **inquirer**: 复杂交互式提示
- **cli-table3**: 表格输出

### 架构设计

```
cli-demo/
├── src/
│   ├── cli.ts                    # 入口：判断模式（直接/交互）
│   ├── commands/
│   │   └── fileCommands.ts       # 现有命令注册
│   ├── interactive/
│   │   ├── InteractiveShell.ts   # 交互式 Shell 主类
│   │   ├── CommandParser.ts      # 命令解析器
│   │   ├── AutoComplete.ts       # 自动补全引擎
│   │   ├── HistoryManager.ts     # 历史记录管理
│   │   └── ThemeManager.ts       # 主题管理
│   ├── services/
│   │   └── ConfigService.ts      # 配置管理
│   └── utils/
│       └── tableFormatter.ts     # 表格格式化
```

### 核心类设计

#### InteractiveShell
```typescript
class InteractiveShell {
  private rl: readline.Interface;
  private history: HistoryManager;
  private autoComplete: AutoComplete;
  private config: ConfigService;
  
  async start(): Promise<void>;
  private async processCommand(input: string): Promise<void>;
  private displayWelcome(): void;
  private displayPrompt(): void;
}
```

#### CommandParser
```typescript
class CommandParser {
  parse(input: string): ParsedCommand;
  validate(command: string): boolean;
  getSuggestions(partial: string): string[];
}
```

### 入口逻辑

```typescript
// cli.ts
const program = new Command();

// 如果有参数，使用直接命令模式
if (process.argv.length > 2) {
  registerFileCommands(program);
  program.parse(process.argv);
} else {
  // 进入交互式模式
  const shell = new InteractiveShell();
  await shell.start();
}
```

## 交互流程

### 启动流程
```
1. 用户运行: cli
2. 检测无参数
3. 显示欢迎信息
4. 显示当前目录
5. 显示提示符: cli-system> 
6. 等待用户输入
```

### 命令执行流程
```
1. 用户输入: copy a.txt b.txt
2. 解析命令和参数
3. 调用对应的 FileService 方法
4. 显示执行结果
5. 显示新的提示符
6. 等待下一次输入
```

### 退出流程
```
1. 用户输入: exit
2. 保存命令历史
3. 显示退出信息
4. 清理资源
5. 退出进程
```

## 使用示例

### 完整会话示例
```bash
$ cli

┌─────────────────────────────────────┐
│  CLI File Manager v1.0.0            │
│  Type 'help' for available commands │
│  Type 'exit' to quit                │
└─────────────────────────────────────┘

Current directory: /home/user/projects

cli-system> help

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

cli-system> ls
Documents/  Downloads/  Pictures/  file.txt  notes.md

cli-system> search *.txt
Found 1 file:
  file.txt (1.23 KB)

cli-system> preview file.txt
  1 | Hello World
  2 | This is a test file
  3 | End of file

Size: 1.23 KB | Format: txt

cli-system> copy file.txt backup.txt
✓ Copied file.txt to backup.txt

cli-system> exit
👋 Goodbye!

$
```

## 扩展性设计

### 插件系统（未来）
```typescript
interface Plugin {
  name: string;
  commands: Command[];
  activate(): void;
  deactivate(): void;
}
```

### 自定义主题
```typescript
interface Theme {
  prompt: string;
  colors: {
    primary: string;
    success: string;
    error: string;
    warning: string;
    info: string;
  };
  symbols: {
    success: string;
    error: string;
    arrow: string;
  };
}
```

## 实现计划

### 阶段一：基础交互式 Shell
- [ ] 创建 InteractiveShell 类
- [ ] 实现基本输入循环
- [ ] 实现 help/exit/clear 命令
- [ ] 集成现有文件操作命令

### 阶段二：增强交互
- [ ] 命令历史（上下箭头）
- [ ] Tab 自动补全
- [ ] 彩色输出和格式化
- [ ] 交互式确认提示

### 阶段三：高级功能
- [ ] 配置文件支持
- [ ] 命令别名
- [ ] 表格输出
- [ ] 进度条显示

### 阶段四：优化
- [ ] 性能优化
- [ ] 错误处理增强
- [ ] 文档完善
- [ ] 测试覆盖

## 技术依赖

新增依赖：
```json
{
  "dependencies": {
    "ora": "^7.0.0",
    "inquirer": "^9.0.0",
    "cli-table3": "^0.6.3"
  },
  "devDependencies": {
    "@types/inquirer": "^9.0.0"
  }
}
```

## 风险评估

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| Windows 终端兼容性 | 高 | 使用 cross-spawn，充分测试 |
| 性能问题（大目录） | 中 | 分页加载，异步处理 |
| 用户体验不一致 | 中 | 统一错误格式，提供示例 |
| 命令解析复杂性 | 低 | 使用成熟解析库，充分测试 |

---

**待确认事项：**
1. 是否支持管道和重定向？（如：`search *.txt | grep important`）
2. 是否需要支持脚本模式（批量执行命令文件）？
3. 主题系统是否需要支持自定义配色？
4. 是否需要支持多语言？
5. 命令历史是否需要持久化保存？

**确认后进入开发阶段。**