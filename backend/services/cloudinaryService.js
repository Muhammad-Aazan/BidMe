import { cloudinary } from '../config/cloudinary.js';
import { logger } from '../config/logger.js';
import { env } from '../config/env.js';

/**
 * Upload buffer to Cloudinary
 */
export const uploadBufferToCloudinary = async (buffer, folder = 'bidme', resourceType = 'auto') => {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    logger.warn('Cloudinary not configured. Returning mock asset descriptor.');
    return {
      url: `https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80`,
      publicId: `mock_${Date.now()}`
    };
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType
      },
      (error, result) => {
        if (error) {
          logger.error(`Cloudinary upload failed: ${error.message}`);
          return reject(error);
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id
        });
      }
    );
    uploadStream.end(buffer);
  });
};

/**
 * Delete asset from Cloudinary
 */
export const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  if (!publicId || publicId.startsWith('mock_')) return true;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    return true;
  } catch (error) {
    logger.error(`Cloudinary deletion error: ${error.message}`);
    return false;
  }
};
