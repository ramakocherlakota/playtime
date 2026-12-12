// Offline support: what to keep for this app. The rest is shared, in common/sw.js.
const PREFIX = 'playtime-jungle-';
const CACHE = PREFIX + 'v8';
const ASSETS = [
  './',
  'index.html',
  'js/jungle.js',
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
