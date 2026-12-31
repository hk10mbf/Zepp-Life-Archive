import type initSqlJs from 'sql.js';
import type { JsonRecord } from '@zepp/core';

export type SqlValue = initSqlJs.SqlValue;
export type QueryExecResult = initSqlJs.QueryExecResult;
export type DbRecord = Record<string, SqlValue>;

/**
 * Convert first sql.js exec() result set to a single object (or null)
 */
export function resultToObject(result: QueryExecResult[]): DbRecord | null {
  if (!result[0] || !result[0].values[0]) return null;

  const columns = result[0].columns;
  const row = result[0].values[0];

  const obj: DbRecord = {};
  columns.forEach((col, idx) => {
    obj[col] = row[idx];
  });

  return obj;
}

/**
 * Convert sql.js exec() results to an array of objects
 */
export function resultsToArray(result: QueryExecResult[]): DbRecord[] {
  if (!result[0]) return [];

  const columns = result[0].columns;
  return result[0].values.map(row => {
    const obj: DbRecord = {};
    columns.forEach((col, idx) => {
      obj[col] = row[idx];
    });
    return obj;
  });
}

/**
 * Convert first sql.js exec() result set to array of JSON-safe objects.
 * Used by the API layer where responses are serialized to JSON anyway.
 */
export function formatResults(result: QueryExecResult[]): JsonRecord[] {
  return resultsToArray(result) as unknown as JsonRecord[];
}
