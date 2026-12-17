// server/src/controllers/uploadController.js
const cloudinary = require('cloudinary').v2;
const asyncHandler = require('../utils/asyncHandler');

const isValidImageMagicBytes = (buf) => {
  if (!buf || buf.length < 12) return false;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  // JPEG: FF D8 FF
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  // WebP: RIFF....WEBP
  const isWebp =
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP';
  return isPng || isJpg || isWebp;
};

exports.uploadImage = asyncHandler(async (req, res) => {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw Object.assign(
      new Error('Cloudinary is not configured yet. Add keys in server/.env or paste an image URL.'),
      { statusCode: 400 }
    );
  }

  if (!req.file || !isValidImageMagicBytes(req.file.buffer)) {
    throw Object.assign(
      new Error('Invalid file. Only genuine PNG, JPG, or WebP images are permitted.'),
      { statusCode: 400 }
    );
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'terova/uploads', resource_type: 'image' },
      (error, resUpload) => {
        if (error) reject(error);
        else resolve(resUpload);
      }
    );
    stream.end(req.file.buffer);
  });

  res.status(201).json({ success: true, url: result.secure_url });
});