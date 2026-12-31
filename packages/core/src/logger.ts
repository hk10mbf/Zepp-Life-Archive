/**
 * Simple logger utility
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

let currentLevel: number = LOG_LEVELS.info;

export function setLevel(level: LogLevel): void {
  currentLevel = LOG_LEVELS[level] ?? LOG_LEVELS.info;
}

export function debug(...args: unknown[]): void {
  if (currentLevel <= LOG_LEVELS.debug) {
    console.log('[DEBUG]', ...args);
  }
}

export function info(...args: unknown[]): void {
  if (currentLevel <= LOG_LEVELS.info) {
    console.log('[INFO]', ...args);
  }
}

export function warn(...args: unknown[]): void {
  if (currentLevel <= LOG_LEVELS.warn) {
    console.warn('[WARN]', ...args);
  }
}

export function error(...args: unknown[]): void {
  if (currentLevel <= LOG_LEVELS.error) {
    console.error('[ERROR]', ...args);
  }
}

export function success(...args: unknown[]): void {
  if (currentLevel <= LOG_LEVELS.info) {
    console.log('✓', ...args);
  }
}

export function step(message: string): void {
  if (currentLevel <= LOG_LEVELS.info) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(message);
    console.log('='.repeat(60));
  }
}

/** Logger namespace matching the old `logger` object export */
export const logger = {
  setLevel,
  debug,
  info,
  warn,
  error,
  success,
  step,
};
