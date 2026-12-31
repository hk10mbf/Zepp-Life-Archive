const path = require('path');

// Root directory (2 levels up from packages/backend/lib)
const ROOT_DIR = path.resolve(__dirname, '../../..');

module.exports = {
  ROOT_DIR,
  CONFIG_DIR: path.join(ROOT_DIR, 'config'),
  DATA_DIR: path.join(ROOT_DIR, 'data'),
  DATABASE_DIR: path.join(ROOT_DIR, 'data/database'),
  INCOMING_DIR: path.join(ROOT_DIR, 'data/incoming'),
  EXPORTS_DIR: path.join(ROOT_DIR, 'data/exports')
};
