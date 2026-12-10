import assert from 'node:assert/strict'
import { PassThrough } from 'node:stream'
import { describe, it } from 'node:test'
import type { UploadApiOptions, UploadApiResponse } from 'cloudinary'
import {
  CloudinaryProvider,
  type CloudinaryUploader,
} from './cloudinary-provider'

describe('CloudinaryProvider', () => {
  it('should upload a buffer using upload_stream and return url and publicId', async () => {
    let capturedOptions: UploadApiOptions | undefined
    const chunks: Buffer[] = []

    const fakeUploader: CloudinaryUploader = {
      upload_stream(options, callback) {
        capturedOptions = options
        const stream = new PassThrough()
        stream.on('data', (chunk: Buffer) => chunks.push(chunk))
        stream.on('finish', () => {
          callback(undefined, {
            secure_url: 'https://res.cloudinary.com/demo/image/upload/v1/users/avatars/123.png',
            public_id: 'users/avatars/123',
          } as UploadApiResponse)
        })
        return stream
      },
      async destroy() {
        return { result: 'ok' }
      },
    }

    const sut = new CloudinaryProvider({ uploader: fakeUploader })

    const result = await sut.upload({
      file: Buffer.from('image-bytes'),
      fileName: 'avatar.png',
      mimeType: 'image/png',
      folder: 'users/avatars',
      publicId: '123',
    })

    assert.equal(
      result.url,
      'https://res.cloudinary.com/demo/image/upload/v1/users/avatars/123.png',
    )
    assert.equal(result.publicId, 'users/avatars/123')
    assert.deepEqual(capturedOptions, {
      resource_type: 'image',
      overwrite: true,
      folder: 'users/avatars',
      public_id: '123',
    })
    assert.equal(Buffer.concat(chunks).toString(), 'image-bytes')
  })

  it('should reject when Cloudinary returns an error', async () => {
    const fakeUploader: CloudinaryUploader = {
      upload_stream(_options, callback) {
        const stream = new PassThrough()
        stream.on('finish', () => {
          callback({ message: 'Upload error', http_code: 500, name: 'Error' })
        })
        return stream
      },
      async destroy() {
        return { result: 'ok' }
      },
    }

    const sut = new CloudinaryProvider({ uploader: fakeUploader })

    await assert.rejects(
      () =>
        sut.upload({
          file: Buffer.from('image-bytes'),
          fileName: 'avatar.png',
          mimeType: 'image/png',
        }),
      /Cloudinary upload failed: Upload error/,
    )
  })

  it('should delete an image by publicId', async () => {
    const deletedIds: string[] = []

    const fakeUploader: CloudinaryUploader = {
      upload_stream() {
        return new PassThrough()
      },
      async destroy(publicId: string) {
        deletedIds.push(publicId)
        return { result: 'ok' }
      },
    }

    const sut = new CloudinaryProvider({ uploader: fakeUploader })
    await sut.delete('users/avatars/123')

    assert.deepEqual(deletedIds, ['users/avatars/123'])
  })

  it('should throw when Cloudinary credentials are missing without a custom uploader', () => {
    assert.throws(
      () => new CloudinaryProvider({}),
      /Missing Cloudinary configuration/,
    )
  })
})
