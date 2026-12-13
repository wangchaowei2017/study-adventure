const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'www');
const FILES = [
  'index.html',
  'style.css',
  'questions.js',
  'audio.js',
  'game.js'
];

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

for (const file of FILES) {
  const src = path.join(ROOT, file);
  const dest = path.join(OUT_DIR, file);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required web asset: ${file}`);
  }
  fs.copyFileSync(src, dest);
}

console.log(`Copied ${FILES.length} web assets to www/`);
