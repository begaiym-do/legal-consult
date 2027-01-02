// Makes the phone icons (stage 14) from static/logo.png: run `node scripts/make-icons.js` after changing the logo.
// The maskable icon puts the logo on the site background, with room around it for round and square masks.
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { tokenColor } from '../src/lib/features/install-app/colors.js';

const css = readFileSync('src/styles/tokens.css', 'utf8');
const bg = tokenColor(css, 'bk-bg');
const logo = 'static/logo.png';

await sharp(logo).resize(192, 192).png().toFile('static/icons/icon-192.png');
await sharp(logo).resize(512, 512).png().toFile('static/icons/icon-512.png');
await sharp(logo).resize(180, 180).flatten({ background: bg }).png().toFile('static/icons/apple-touch-icon.png');
const inner = await sharp(logo).resize(360, 360).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: bg } })
  .composite([{ input: inner, gravity: 'center' }]).png().toFile('static/icons/maskable-512.png');
console.log('icons ready in static/icons/');
