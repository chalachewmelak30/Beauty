import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import type { UploadApiResponse } from 'cloudinary';
import { randomUUID } from 'node:crypto';

@Injectable()
export class CloudinaryService {
  private configured = false;

  async upload(userId: string, buffer: Buffer): Promise<UploadApiResponse> {
    this.configure();
    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: `everly/profiles/${userId}`,
          public_id: randomUUID(),
          resource_type: 'image',
          allowed_formats: ['jpg', 'png', 'webp'],
          overwrite: false,
          transformation: [{ width: 1600, height: 1600, crop: 'limit' }],
        },
        (error, result) => {
          if (error) {
            reject(new ServiceUnavailableException('Image storage is unavailable.'));
            return;
          }
          if (!result?.secure_url || !result.public_id) {
            reject(new ServiceUnavailableException('Image storage returned an incomplete upload result.'));
            return;
          }
          resolve(result);
        },
      ).end(buffer);
    });
  }

  async remove(publicId: string) {
    this.configure();
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
      type: 'upload',
    });
    if (result.result !== 'ok' && result.result !== 'not found') {
      throw new ServiceUnavailableException('Image storage could not remove the photo.');
    }
  }

  private configure() {
    if (this.configured) return;
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      throw new ServiceUnavailableException('Image storage is not configured.');
    }
    cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
    this.configured = true;
  }
}
