// mobile/generate-icons.js
const sharp = require('sharp');
const path = require('path');

const leafPaths = `
  <path d="M272 752C272 432 464 240 752 240C752 560 560 752 272 752Z"
    stroke="#D4AF37" stroke-width="46" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <path d="M272 752L640 384"
    stroke="#F5F2EB" stroke-width="34" stroke-linecap="round" stroke-dasharray="56 56" fill="none"/>
`;

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="#16171A"/>
  ${leafPaths}
</svg>`;

// Adaptive foreground keeps artwork inside safe center 66% zone
const fgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <g transform="translate(154,154) scale(0.7)">
    ${leafPaths}
  </g>
</svg>`;

const bgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="#16171A"/>
</svg>`;

const monoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <g transform="translate(154,154) scale(0.7)">
    <path d="M272 752C272 432 464 240 752 240C752 560 560 752 272 752Z"
      stroke="#FFFFFF" stroke-width="46" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M272 752L640 384"
      stroke="#FFFFFF" stroke-width="34" stroke-linecap="round" stroke-dasharray="56 56" fill="none"/>
  </g>
</svg>`;

const splashSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="#16171A"/>
  <g transform="translate(192,120) scale(0.62)">
    ${leafPaths}
  </g>
  <text x="512" y="760" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="64" letter-spacing="14" fill="#F5F2EB">VERDANT HIDE</text>
  <text x="512" y="820" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="24" letter-spacing="8" fill="#D4AF37">PLANT-BASED CARRY</text>
</svg>`;

async function run() {
  const out = (name) => path.join(__dirname, 'assets', name);
  await sharp(Buffer.from(iconSvg)).png().toFile(out('icon.png'));
  await sharp(Buffer.from(fgSvg)).png().toFile(out('android-icon-foreground.png'));
  await sharp(Buffer.from(bgSvg)).png().toFile(out('android-icon-background.png'));
  await sharp(Buffer.from(monoSvg)).png().toFile(out('android-icon-monochrome.png'));
  await sharp(Buffer.from(splashSvg)).png().toFile(out('splash-icon.png'));
  await sharp(Buffer.from(iconSvg)).resize(48, 48).png().toFile(out('favicon.png'));
  console.log('✅ Generated all branded Verdant Hide icons & splash screen!');
}
run();