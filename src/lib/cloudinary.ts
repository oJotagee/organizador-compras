import 'server-only'

import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary'

import { cloudinaryEnv } from './env'

export async function uploadImage(bytes: Uint8Array, userId: string) {
  const env = cloudinaryEnv()

  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  })

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: `compras/${userId}`,
          resource_type: 'image',
          allowed_formats: ['jpg', 'png', 'webp'],
          transformation: { width: 1600, height: 1600, crop: 'limit' },
        },
        (error, response) => (response ? resolve(response) : reject(new Error(error?.message))),
      )
      .end(bytes)
  })

  return result.secure_url
}
