import * as readline from 'readline';
import { stdin, stdout } from 'process';
import chalk from 'chalk';
import { CommandParser } from './CommandParser';
import { CommandExecutor } from './CommandExecutor';
import { HistoryManager } from './HistoryManager';
import { logError } from '../utils/logger';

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
