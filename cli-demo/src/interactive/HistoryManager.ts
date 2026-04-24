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
