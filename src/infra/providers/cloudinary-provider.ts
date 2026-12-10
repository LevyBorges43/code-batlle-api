import {
  v2 as cloudinary,
  type UploadApiErrorResponse,
  type UploadApiOptions,
  type UploadApiResponse,
} from 'cloudinary'
import type { Writable } from 'node:stream'
import type {
  IStorageProvider,
  UploadFileDTO,
  UploadFileResponse,
} from '../../domain/providers/storage-provider'
import { env } from '../config/env'

export interface CloudinaryUploader {
  upload_stream(
    options: UploadApiOptions,
    callback: (
      error?: UploadApiErrorResponse,
      result?: UploadApiResponse,
    ) => void,
  ): Writable
  destroy(publicId: string): Promise<unknown>
}

export interface CloudinaryProviderConfig {
  cloudName?: string
  apiKey?: string
  apiSecret?: string
  uploader?: CloudinaryUploader
}

export class CloudinaryProvider implements IStorageProvider {
  private readonly uploader: CloudinaryUploader

  constructor(config: CloudinaryProviderConfig = {}) {
    if (config.uploader) {
      this.uploader = config.uploader
      return
    }

    const cloudName = config.cloudName ?? env.CLOUDINARY_CLOUD_NAME
    const apiKey = config.apiKey ?? env.CLOUDINARY_API_KEY
    const apiSecret = config.apiSecret ?? env.CLOUDINARY_API_SECRET

    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error(
        'Missing Cloudinary configuration. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
      )
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    })

    this.uploader = cloudinary.uploader
  }

  async upload({
    file,
    folder,
    publicId,
  }: UploadFileDTO): Promise<UploadFileResponse> {
    return new Promise((resolve, reject) => {
      const options: UploadApiOptions = {
        resource_type: 'image',
        overwrite: true,
        ...(folder ? { folder } : {}),
        ...(publicId ? { public_id: publicId } : {}),
      }

      const uploadStream = this.uploader.upload_stream(
        options,
        (error, result) => {
          if (error) {
            return reject(
              new Error(`Cloudinary upload failed: ${error.message}`),
            )
          }

          if (!result) {
            return reject(
              new Error('Cloudinary upload failed: empty response.'),
            )
          }

          return resolve({
            url: result.secure_url,
            publicId: result.public_id,
          })
        },
      )

      uploadStream.end(file)
    })
  }

  async delete(publicId: string): Promise<void> {
    await this.uploader.destroy(publicId)
  }
}
