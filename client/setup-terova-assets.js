// client/setup-terova-assets.js
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const imgDir = path.join(__dirname, 'public', 'images');
const pwaDir = path.join(__dirname, 'public', 'icons');
const appDir = path.join(__dirname, 'src', 'app');
const mobileAssetsDir = path.join(__dirname, '..', 'mobile', 'assets');

if (!fs.existsSync(pwaDir)) fs.mkdirSync(pwaDir, { recursive: true });

async function run() {
  const rawIcon = path.join(imgDir, 'terova-icon.png');
  if (!fs.existsSync(rawIcon)) {
    throw new Error('Missing client/public/images/terova-icon.png');
  }

  // Trim any white margins around the icon
  const trimmed = await sharp(rawIcon).trim().png().toBuffer();

  // 1. Delete old Next.js default favicon.ico & icon.svg so they don't override icon.png
  for (const oldFile of ['favicon.ico', 'icon.svg']) {
    const oldPath = path.join(appDir, oldFile);
    if (fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
      console.log(`🗑️ Removed old src/app/${oldFile}`);
    }
  }

  // 2. Website Favicon & Apple Touch Icon (Next.js App Router)
  await sharp(trimmed).resize(64, 64).toFile(path.join(appDir, 'icon.png'));
  await sharp(trimmed).resize(180, 180).toFile(path.join(appDir, 'apple-icon.png'));

  // 3. PWA Icons (public/icons/)
  await sharp(trimmed).resize(192, 192).toFile(path.join(pwaDir, 'icon-192.png'));
  await sharp(trimmed).resize(512, 512).toFile(path.join(pwaDir, 'icon-512.png'));
  await sharp(trimmed)
    .resize(400, 400)
    .extend({
      top: 56,
      bottom: 56,
      left: 56,
      right: 56,
      background: { r: 19, g: 38, b: 23, alpha: 1 },
    })
    .toFile(path.join(pwaDir, 'icon-maskable.png'));

  // 4. Mobile App Icons (mobile/assets/ if folder exists)
  if (fs.existsSync(mobileAssetsDir)) {
    await sharp(trimmed).resize(1024, 1024).toFile(path.join(mobileAssetsDir, 'icon.png'));
    await sharp(trimmed).resize(1024, 1024).toFile(path.join(mobileAssetsDir, 'android-icon-foreground.png'));
    await sharp(trimmed).resize(48, 48).toFile(path.join(mobileAssetsDir, 'favicon.png'));

    // Solid #132617 background for Android adaptive icon
    await sharp({
      create: { width: 1024, height: 1024, channels: 4, background: { r: 19, g: 38, b: 23, alpha: 1 } },
    })
      .png()
      .toFile(path.join(mobileAssetsDir, 'android-icon-background.png'));

    console.log('✅ Updated mobile/assets/ icons too!');
  }

  console.log('✅ Updated Website Favicon, Apple Icon & PWA Icons!');
}

run().catch(console.error);