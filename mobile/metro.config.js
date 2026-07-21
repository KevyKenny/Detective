const { getDefaultConfig } = require('expo/metro-config');

// SDK 52+ auto-configures Metro for npm workspaces — no manual monorepo hacks needed.
module.exports = getDefaultConfig(__dirname);
