export interface ParsedCommand {
  command: string;
  args: string[];
  options: Record<string, string | boolean>;
}

export class CommandParser {
  private availableCommands = [
    'copy', 'move', 'rename', 'delete', 'search', 
    'batch-rename', 'preview', 'help', 'exit', 
    'quit', 'q', 'clear', 'version', 'pwd', 'cd', 'ls', 'history'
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
