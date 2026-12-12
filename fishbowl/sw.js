// Offline support: what to keep for this app. The rest is shared, in common/sw.js.
const PREFIX = 'playtime-fishbowl-';
const CACHE = PREFIX + 'v9';
const ASSETS = [
  './',
  'index.html',
  'css/style.css',
  'js/creatures.js',
  'js/app.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  '../common/playtime.css',
  '../common/draw.js',
  '../common/ui.js',
  '../common/share.js',
];

importScripts('../common/sw.js');
