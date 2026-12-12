// Offline support: what to keep for this app. The rest is shared, in common/sw.js.
const PREFIX = 'playtime-forest-';
const CACHE = PREFIX + 'v18';
const ASSETS = [
  './',
  'index.html',
  'js/forest.js',
  'js/app.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  '../common/scene.css',
  '../common/playtime.css',
  '../common/draw.js',
  '../common/ui.js',
  '../common/share.js',
];

importScripts('../common/sw.js');
