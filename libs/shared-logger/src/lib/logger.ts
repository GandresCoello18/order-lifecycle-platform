export interface LogContext {
  service?: string;
  [key: string]: any;
}

export class Logger {
  constructor(private context: LogContext = {}) {}

  setContext(context: LogContext): void {
    this.context = { ...this.context, ...context };
  }

  private formatMessage(level: string, message: string, data?: any): string {
    const timestamp = new Date().toISOString();
    const contextStr = JSON.stringify(this.context);
    const dataStr = data ? ` | Data: ${JSON.stringify(data)}` : '';
    return `[${timestamp}] [${level}] ${contextStr} | ${message}${dataStr}`;
  }

  log(message: string, data?: any): void {
    console.log(this.formatMessage('LOG', message, data));
  }

  error(message: string, error?: any): void {
    console.error(this.formatMessage('ERROR', message, error));
  }

  warn(message: string, data?: any): void {
    console.warn(this.formatMessage('WARN', message, data));
  }

  debug(message: string, data?: any): void {
    console.debug(this.formatMessage('DEBUG', message, data));
  }

  info(message: string, data?: any): void {
    console.info(this.formatMessage('INFO', message, data));
  }
}

export function createLogger(service: string): Logger {
  return new Logger({ service });
}

