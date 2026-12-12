// Offline support: what to keep for this app. The rest is shared, in common/sw.js.
const PREFIX = 'playtime-pizzeria-';
const CACHE = PREFIX + 'v6';
const ASSETS = [
  './',
  'index.html',
  'css/style.css',
  'js/pizza.js',
  'js/app.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  '../common/kitchen.css',
  '../common/playtime.css',
  '../common/draw.js',
  '../common/ui.js',
  '../common/restaurant.js',
  '../common/share.js',
];

importScripts('../common/sw.js');
