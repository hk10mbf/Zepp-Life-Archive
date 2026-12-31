const fs = require('fs');
const path = require('path');

/**
 * Scan for CSV files in a dataset folder
 */
function scanDatasetFolder(basePath, datasetFolder) {
  const folderPath = path.join(basePath, datasetFolder);
  
  if (!fs.existsSync(folderPath)) {
    return [];
  }
  
  const files = fs.readdirSync(folderPath)
    .filter(file => file.endsWith('.csv'))
    .map(file => ({
      filename: file,
      filepath: path.join(folderPath, file),
      size: fs.statSync(path.join(folderPath, file)).size,
      mtime: fs.statSync(path.join(folderPath, file)).mtime
    }));
  
  return files;
}

/**
 * Scan all datasets
 */
function scanAllDatasets(basePath, datasets) {
  const results = {};
  
  for (const dataset of datasets) {
    results[dataset.name] = scanDatasetFolder(basePath, dataset.folder);
  }
  
  return results;
}

/**
 * Check if file exists
 */
function fileExists(filepath) {
  return fs.existsSync(filepath);
}

/**
 * Get file stats
 */
function getFileStats(filepath) {
  const stats = fs.statSync(filepath);
  return {
    size: stats.size,
    mtime: stats.mtime,
    ctime: stats.ctime
  };
}

module.exports = {
  scanDatasetFolder,
  scanAllDatasets,
  fileExists,
  getFileStats
};
