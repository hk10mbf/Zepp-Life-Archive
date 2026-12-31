const crypto = require('crypto');
const fs = require('fs');

/**
 * Calculate SHA-256 hash of a string
 */
function sha256(value) {
  return crypto
    .createHash('sha256')
    .update(value)
    .digest('hex');
}

/**
 * Calculate SHA-256 hash of a file
 */
function sha256File(filepath) {
  const content = fs.readFileSync(filepath);
  return crypto
    .createHash('sha256')
    .update(content)
    .digest('hex');
}

/**
 * Calculate fingerprint of a record (canonical JSON)
 */
function recordFingerprint(record) {
  // Sort keys and create canonical representation
  const canonical = JSON.stringify(
    Object.fromEntries(
      Object.keys(record)
        .sort()
        .map(key => [key, record[key]])
    )
  );
  
  return sha256(canonical);
}

/**
 * Calculate natural key hash from record
 */
function naturalKeyHash(record, keyColumns) {
  const keyValues = keyColumns
    .map(col => String(record[col] || ''))
    .join('||');
  
  return sha256(keyValues);
}

module.exports = {
  sha256,
  sha256File,
  recordFingerprint,
  naturalKeyHash
};
