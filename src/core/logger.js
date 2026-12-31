/**
 * Simple logger utility
 */

const LOG_LEVELS = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3
};

let currentLevel = LOG_LEVELS.info;

function setLevel(level) {
  currentLevel = LOG_LEVELS[level] || LOG_LEVELS.info;
}

function debug(...args) {
  if (currentLevel <= LOG_LEVELS.debug) {
    console.log('[DEBUG]', ...args);
  }
}

function info(...args) {
  if (currentLevel <= LOG_LEVELS.info) {
    console.log('[INFO]', ...args);
  }
}

function warn(...args) {
  if (currentLevel <= LOG_LEVELS.warn) {
    console.warn('[WARN]', ...args);
  }
}

function error(...args) {
  if (currentLevel <= LOG_LEVELS.error) {
    console.error('[ERROR]', ...args);
  }
}

function success(...args) {
  if (currentLevel <= LOG_LEVELS.info) {
    console.log('✓', ...args);
  }
}

function step(message) {
  if (currentLevel <= LOG_LEVELS.info) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(message);
    console.log('='.repeat(60));
  }
}

module.exports = {
  setLevel,
  debug,
  info,
  warn,
  error,
  success,
  step
};
