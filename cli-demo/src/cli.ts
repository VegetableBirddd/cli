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