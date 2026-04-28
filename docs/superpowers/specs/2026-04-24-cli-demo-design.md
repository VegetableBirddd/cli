# CLI Demo Design Document

**Date:** 2026-04-24  
**Topic:** File Management CLI Tool  
**Status:** Approved

## Overview

A comprehensive CLI tool for file management operations, built with Bun and Commander.js. This tool serves as a learning project covering CLI development fundamentals including command structure, file operations, interactive interfaces, and testing.

## Architecture

### Technology Stack
- **Runtime:** Bun
- **CLI Framework:** Commander.js
- **Interactive Prompts:** prompts
- **Progress Display:** cli-progress
- **Color Output:** chalk
- **Testing:** Bun test

### Command Structure

```
cli
├── file
│   ├── copy <source> <destination>
│   ├── move <source> <destination>
│   ├── rename <old> <new>
│   ├── delete <path>
│   ├── search [options] <pattern>
│   ├── batch-rename [options] <pattern>
│   └── preview <path>
├── api (future)
├── generate (future)
└── convert (future)
```

### Project Structure

```
cli-demo/
├── src/
│   ├── cli.ts                 # Main entry point
│   ├── commands/
│   │   └── fileCommands.ts    # File-related command handlers
│   ├── services/
│   │   ├── FileService.ts     # Basic file operations
│   │   ├── SearchService.ts   # File search logic
│   │   ├── BatchService.ts    # Batch operations
│   │   └── PreviewService.ts  # File preview logic
│   ├── utils/
│   │   ├── pathUtils.ts       # Path handling utilities
│   │   ├── fileUtils.ts       # File info utilities
│   │   └── logger.ts          # Logging and output formatting
│   └── types/
│       ├── file.ts            # File-related types
│       └── search.ts          # Search option types
├── tests/
│   ├── unit/                  # Unit tests
│   └── integration/           # Integration tests
├── package.json
├── tsconfig.json
└── README.md
```

## Components

### Command Layer (`src/commands/`)
- **Responsibility:** Register CLI commands and handle user input
- **Key Functions:**
  - Parse and validate command arguments
  - Call appropriate service methods
  - Handle errors and display user-friendly messages
- **File:** `fileCommands.ts` - Registers all file-related subcommands

### Service Layer (`src/services/`)
- **Responsibility:** Implement business logic for file operations
- **Components:**
  - `FileService.ts` - Copy, move, rename, delete operations
  - `SearchService.ts` - Search by name, type, size, date
  - `BatchService.ts` - Batch rename with prefix/suffix
  - `PreviewService.ts` - Preview text, images, and code files

### Utils Layer (`src/utils/`)
- **Responsibility:** Provide reusable utility functions
- **Components:**
  - `pathUtils.ts` - Path resolution and normalization
  - `fileUtils.ts` - File metadata extraction
  - `logger.ts` - Colored output and message formatting

### Types Layer (`src/types/`)
- **Responsibility:** Define TypeScript interfaces and types
- **Components:**
  - `file.ts` - File operation types
  - `search.ts` - Search criteria types

## Data Flow

### Command Execution Flow
1. User inputs command → Commander.js parses arguments
2. Command layer validates parameters → Calls service layer
3. Service layer executes business logic → Uses utils layer
4. Results formatted by logger → User sees formatted output

### Error Handling
- **Parameter errors:** Commander.js displays help information
- **File not found:** Service throws error, command layer catches and shows friendly message
- **Permission errors:** Display specific error with suggestions

## Interactive Features

### Confirmation Prompts
- Delete operations require user confirmation
- File overwrite requires user confirmation
- Implementation: `prompts` library

### Progress Display
- Batch operations show progress bar
- Search operations show scan progress
- Implementation: `cli-progress` library

### Colored Output
- Success: Green
- Errors: Red
- Warnings: Yellow
- Implementation: `chalk` library

## Features

### File Operations
- **Copy:** Copy files or directories with progress indication
- **Move:** Move files or directories with overwrite confirmation
- **Rename:** Rename files or directories
- **Delete:** Delete files or directories with confirmation

### Search
- **By name:** Support wildcards (*, ?)
- **By type:** Filter by file extension
- **By size:** Greater than, less than, equal to
- **By date:** Time range filter
- **Recursive:** Search in subdirectories

### Batch Operations
- **Add prefix:** Add text to beginning of filenames
- **Add suffix:** Add text to end of filenames
- **Progress:** Show progress for batch operations

### Preview
- **Text files:** Display content with line numbers
- **Images:** Show metadata (dimensions, size, format)
- **Code files:** Display with syntax highlighting
- **File info:** Show size, permissions, modification date

## Testing Strategy

### Unit Tests
- **Framework:** Bun test
- **Coverage targets:**
  - Service layer: 80%+
  - Utils layer: 90%+
  - Command layer: Critical paths only
- **Approach:** Mock file system to avoid actual file operations

### Integration Tests
- **Scope:** Complete command execution flows
- **Setup:** Create temporary test directories and files
- **Verification:** Validate command output and file state

### Test Organization
```
tests/
├── unit/
│   ├── services/
│   │   ├── FileService.test.ts
│   │   ├── SearchService.test.ts
│   │   ├── BatchService.test.ts
│   │   └── PreviewService.test.ts
│   └── utils/
│       ├── pathUtils.test.ts
│       ├── fileUtils.test.ts
│       └── logger.test.ts
└── integration/
    ├── fileCopy.test.ts
    ├── fileMove.test.ts
    ├── fileSearch.test.ts
    └── batchRename.test.ts
```

## Future Extensions

### API Client Module
- Send HTTP requests
- Display formatted responses
- Support multiple methods (GET, POST, PUT, DELETE)

### Project Generator Module
- Create project templates
- Interactive configuration
- Support multiple frameworks

### Data Converter Module
- Convert between JSON, YAML, CSV
- Validate data formats
- Pretty-print output

## Success Criteria

- All file operations work correctly
- Search returns accurate results
- Batch operations handle errors gracefully
- Preview displays appropriate content
- Interactive prompts work as expected
- Tests meet coverage targets
- Code follows TypeScript best practices
- User-friendly error messages
- Clear and helpful command documentation
