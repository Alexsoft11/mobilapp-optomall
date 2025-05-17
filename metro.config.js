// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname, {
  // [Web-only]: Enables CSS support in Metro.
  isCSSEnabled: true,
});

// Reduce the number of workers to prevent memory issues
config.maxWorkers = 2;

// Adjust transformer settings
config.transformer = {
  ...config.transformer,
  minifierPath: require.resolve('metro-minify-terser'),
  minifierConfig: {
    // Terser options
    compress: {
      // Disable some optimizations that might cause issues
      reduce_vars: false,
      inline: false,
    },
  },
};

// Clear cache on start
config.resetCache = true;

// Reduce the number of concurrent tasks
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => {
    return middleware;
  },
};

module.exports = config;