// Core module exports
module.exports = {
  ...require('./hasher'),
  ...require('./parser'),
  ...require('./scanner'),
  logger: require('./logger')
};
