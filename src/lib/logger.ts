/**
 * Logging utility
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVEL: LogLevel = (process.env.LOG_LEVEL as LogLevel) || 'info';

const levelMap = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const isServer = typeof window === 'undefined';

function shouldLog(level: LogLevel): boolean {
  return levelMap[level] >= levelMap[LOG_LEVEL];
}

function formatMessage(level: LogLevel, message: string, data?: unknown): string {
  const timestamp = new Date().toISOString();
  const env = isServer ? '[SERVER]' : '[CLIENT]';
  
  if (data) {
    return `${timestamp} ${env} [${level.toUpperCase()}] ${message} ${JSON.stringify(data)}`;
  }
  
  return `${timestamp} ${env} [${level.toUpperCase()}] ${message}`;
}

export const logger = {
  debug(message: string, data?: unknown) {
    if (shouldLog('debug')) {
      console.debug(formatMessage('debug', message, data));
    }
  },

  info(message: string, data?: unknown) {
    if (shouldLog('info')) {
      console.info(formatMessage('info', message, data));
    }
  },

  warn(message: string, data?: unknown) {
    if (shouldLog('warn')) {
      console.warn(formatMessage('warn', message, data));
    }
  },

  error(message: string, data?: unknown) {
    if (shouldLog('error')) {
      console.error(formatMessage('error', message, data));
    }
  },
};
