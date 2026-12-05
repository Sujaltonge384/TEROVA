// client/generate-pwa-icons.js
const fs = require('fs');
const path = require('path');

const iconsDir = path.join(__dirname, 'public', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Check if sharp is available; if not, install temporarily
let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.log('Installing sharp to generate PNG icons...');
  require('child_process').execSync('npm install --no-save sharp', { stdio: 'inherit' });
  sharp = require('sharp');
}

const leafSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="16" fill="#16171A"/>
  <path d="M17 47C17 27 29 15 47 15C47 35 35 47 17 47Z" stroke="#D4AF37" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <path d="M17 47L40 24" stroke="#F5F2EB" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 4" fill="none"/>
</svg>
`;

const maskableSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#16171A"/>
  <g transform="translate(6, 6) scale(0.81)">
    <path d="M17 47C17 27 29 15 47 15C47 35 35 47 17 47Z" stroke="#D4AF37" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M17 47L40 24" stroke="#F5F2EB" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 4" fill="none"/>
  </g>
</svg>
`;

async function build() {
  const buf = Buffer.from(leafSvg);
  const maskBuf = Buffer.from(maskableSvg);

  await sharp(buf).resize(192, 192).png().toFile(path.join(iconsDir, 'icon-192.png'));
  await sharp(buf).resize(512, 512).png().toFile(path.join(iconsDir, 'icon-512.png'));
  await sharp(maskBuf).resize(512, 512).png().toFile(path.join(iconsDir, 'icon-maskable.png'));

  console.log('✅ Generated public/icons/icon-192.png, icon-512.png, and icon-maskable.png');
}

build().catch(console.error);