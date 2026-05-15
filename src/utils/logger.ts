import { Platform } from 'react-native';

type LogLevel = 'info' | 'warn' | 'error' | 'debug' | 'success';

interface LogContext {
  [key: string]: string | unknown;
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: LogContext;
}

class Logger {
  private static instance: Logger;
  private readonly isDev: boolean = __DEV__;
  private readonly appName: string = 'RiderApp';
  private logHistory: LogEntry[] = [];
  private readonly MAX_HISTORY = 100;
  private timers: Map<string, number> = new Map();

  private readonly COLORS = {
    info: '\x1b[34m',    // Blue
    success: '\x1b[32m', // Green
    warn: '\x1b[33m',    // Yellow
    error: '\x1b[31m',   // Red
    debug: '\x1b[35m',   // Magenta
    reset: '\x1b[0m',
  };

  private constructor() { }

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private log(level: LogLevel, message: string, context?: LogContext, ...args: any[]): void {
    if (!this.isDev && level !== 'error') return;

    const timestamp = new Date().toISOString();
    const entry: LogEntry = { timestamp, level, message, context };

    // Maintain local history for export/debugging
    this.logHistory.push(entry);
    if (this.logHistory.length > this.MAX_HISTORY) this.logHistory.shift();

    const color = Platform.OS === 'android' ? '' : this.COLORS[level];
    const reset = Platform.OS === 'android' ? '' : this.COLORS.reset;
    const prefix = `${color}[${timestamp}] [${this.appName}] [${level.toUpperCase()}]${reset}`;

    const consoleMethod = level === 'debug' || level === 'success' ? 'log' : level;

    if (context) {
      console[consoleMethod](`${prefix} ${message}`, context, ...args);
    } else {
      console[consoleMethod](`${prefix} ${message}`, ...args);
    }
  }

  public info(msg: string, ctx?: LogContext, ...args: any[]) { this.log('info', msg, ctx, ...args); }
  public warn(msg: string, ctx?: LogContext, ...args: any[]) { this.log('warn', msg, ctx, ...args); }
  public error(msg: string, ctx?: LogContext, ...args: any[]) { this.log('error', msg, ctx, ...args); }
  public debug(msg: string, ctx?: LogContext, ...args: any[]) { this.log('debug', msg, ctx, ...args); }
  public success(msg: string, ctx?: LogContext, ...args: any[]) { this.log('success', msg, ctx, ...args); }

  /**
   * Performance Monitoring
   */
  public startTimer(label: string): void {
    this.timers.set(label, Date.now());
  }

  public endTimer(label: string): void {
    const start = this.timers.get(label);
    if (start) {
      const duration = Date.now() - start;
      this.success(`Timer [${label}]: ${duration}ms`);
      this.timers.delete(label);
    }
  }

  /**
   * Log Exporting
   */
  public getHistory(): LogEntry[] {
    return [...this.logHistory];
  }

  public exportLogs(): string {
    return this.logHistory
      .map(e => `[${e.timestamp}] [${e.level.toUpperCase()}] ${e.message} ${e.context ? JSON.stringify(e.context) : ''}`)
      .join('\n');
  }

  public clearHistory(): void {
    this.logHistory = [];
  }
}

export const logger = Logger.getInstance();
