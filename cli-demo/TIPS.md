# CLI File Manager - 使用技巧

## 快速开始

```bash
# 进入项目目录
cd cli-demo

# 查看帮助
bun run src/cli.ts --help
bun run src/cli.ts file --help
```

## 文件操作

### 复制文件
```bash
# 基本复制
bun run src/cli.ts file copy source.txt dest.txt

# 强制覆盖
bun run src/cli.ts file copy source.txt dest.txt --overwrite
```

### 移动文件
```bash
# 基本移动
bun run src/cli.ts file move old.txt new.txt

# 强制覆盖
bun run src/cli.ts file move old.txt new.txt --overwrite
```

### 重命名文件
```bash
bun run src/cli.ts file rename old.txt new.txt
```

### 删除文件
```bash
# 删除文件（会提示确认）
bun run src/cli.ts file delete file.txt

# 递归删除目录
bun run src/cli.ts file delete mydir --recursive
```

## 搜索文件

### 基本搜索
```bash
# 搜索所有 txt 文件
bun run src/cli.ts file search "*.txt"

# 递归搜索
bun run src/cli.ts file search "*.js" --recursive
```

### 高级搜索
```bash
# 按扩展名搜索
bun run src/cli.ts file search --extension .ts

# 按文件大小搜索（大于 1KB）
bun run src/cli.ts file search "*.txt" --min-size 1024

# 按文件大小搜索（小于 1MB）
bun run src/cli.ts file search "*.txt" --max-size 1048576

# 组合条件
bun run src/cli.ts file search "*.ts" --min-size 100 --max-size 10000
```

## 批量重命名

### 添加前缀
```bash
bun run src/cli.ts file batch-rename "*.txt" --prefix "new_"
# file.txt -> new_file.txt
```

### 添加后缀
```bash
bun run src/cli.ts file batch-rename "*.txt" --suffix "_backup"
# file.txt -> file_backup.txt
```

### 递归处理
```bash
bun run src/cli.ts file batch-rename "*.js" --prefix "v2_" --recursive
```

## 文件预览

### 预览文本文件
```bash
# 显示内容（带行号）和元数据
bun run src/cli.ts file preview readme.txt
```

### 预览代码文件
```bash
bun run src/cli.ts file preview src/index.ts
```

### 预览图片（显示元数据）
```bash
bun run src/cli.ts file preview photo.png
```

## 实用技巧

### 1. 使用别名简化命令
在 `package.json` 中添加脚本：
```json
{
  "scripts": {
    "cli": "bun run src/cli.ts",
    "file": "bun run src/cli.ts file"
  }
}
```

然后可以简化为：
```bash
bun run file copy a.txt b.txt
```

### 2. 通配符使用
- `*` 匹配任意字符：`*.txt` 匹配所有 txt 文件
- `?` 匹配单个字符：`file?.txt` 匹配 file1.txt, file2.txt 等

### 3. 路径处理
- 支持相对路径：`./file.txt`, `../file.txt`
- 支持绝对路径：`/home/user/file.txt`
- 自动创建目标目录（如果不存在）

### 4. 安全提示
- 删除操作会要求确认
- 覆盖操作需要 `--overwrite` 标志
- 批量重命名前建议先搜索确认文件列表

### 5. 错误处理
- 文件不存在时会显示友好错误信息
- 权限不足时会提示具体错误
- 所有错误都使用红色高亮显示

## 测试

```bash
# 运行所有测试
bun test

# 运行特定测试文件
bun test __tests__/FileService.test.ts

# 运行集成测试
bun test __tests__/integration/
```

## 开发提示

### 添加新命令
在 `src/commands/fileCommands.ts` 中使用 Commander.js API：
```typescript
fileCmd
  .command('mycommand <arg>')
  .description('描述')
  .option('-f, --flag', '选项说明')
  .action(async (arg, options) => {
    // 实现逻辑
  });
```

### 扩展搜索功能
修改 `src/services/SearchService.ts` 中的 `matchesCriteria` 函数：
```typescript
// 添加新的过滤条件
if (options.myFilter && !matchesMyFilter(filePath)) return false;
```

## 常见问题

**Q: 为什么删除文件需要确认？**  
A: 为了防止误删，删除操作默认需要确认。可以使用 `--recursive` 删除目录。

**Q: 如何搜索隐藏文件？**  
A: 使用 `.*` 模式：`bun run src/cli.ts file search ".*"`

**Q: 批量重命名可以撤销吗？**  
A: 目前不支持撤销，建议操作前先备份或使用 `--prefix` 测试。

**Q: 支持哪些文件类型的预览？**  
A: 文本文件（.txt, .md, .json, .yaml, .js, .ts, .html, .css）和图片（.png, .jpg, .jpeg, .gif, .webp）

## 性能优化

- 大目录搜索时使用 `--recursive=false` 限制搜索范围
- 批量操作会显示进度条
- 使用 `bun` 运行时性能优于 Node.js

---

**项目位置：** `D:\project\AI\cli\cli-demo\`

**技术栈：** Bun + Commander.js + TypeScript + chalk + cli-progress + prompts