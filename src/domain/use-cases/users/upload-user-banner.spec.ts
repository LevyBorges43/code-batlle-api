import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { InvalidFileError } from '../../../errors/invalid-file-error'
import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import { FakeStorageProvider } from '../../../test/providers/fake-storage-provider'
import { InMemoryUsersRepository } from '../../../test/repositories/in-memory-users-repository'
import { UploadUserBannerUseCase } from './upload-user-banner'

describe('UploadUserBannerUseCase', () => {
  let usersRepository: InMemoryUsersRepository
  let storageProvider: FakeStorageProvider
  let sut: UploadUserBannerUseCase

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    storageProvider = new FakeStorageProvider()
    sut = new UploadUserBannerUseCase(usersRepository, storageProvider)
  })

  it('should upload banner and update user profile', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: 'hashed-password',
    })

    const { user: updatedUser } = await sut.execute({
      userId: user.id,
      file: Buffer.from('fake-banner-content'),
      fileName: 'banner.webp',
      mimeType: 'image/webp',
    })

    assert.equal(
      updatedUser.banner,
      `https://storage.fake.local/users/banners/${user.id}`,
    )
    assert.equal(storageProvider.uploadedFiles.length, 1)
    assert.equal(storageProvider.uploadedFiles[0].folder, 'users/banners')
    assert.equal(storageProvider.uploadedFiles[0].publicId, `users/banners/${user.id}`)
  })

  it('should throw ResourceNotFoundError when user does not exist', async () => {
    await assert.rejects(
      () =>
        sut.execute({
          userId: 'non-existent-user-id',
          file: Buffer.from('fake-banner-content'),
          fileName: 'banner.png',
          mimeType: 'image/png',
        }),
      (err) => err instanceof ResourceNotFoundError,
    )
  })

  it('should throw InvalidFileError when mime type is not an allowed image', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: 'hashed-password',
    })

    await assert.rejects(
      () =>
        sut.execute({
          userId: user.id,
          file: Buffer.from('plain-text'),
          fileName: 'notes.txt',
          mimeType: 'text/plain',
        }),
      (err) => err instanceof InvalidFileError,
    )
  })

  it('should throw InvalidFileError when banner exceeds 10MB', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: 'hashed-password',
    })

    const oversizedBuffer = Buffer.alloc(10 * 1024 * 1024 + 1)

    await assert.rejects(
      () =>
        sut.execute({
          userId: user.id,
          file: oversizedBuffer,
          fileName: 'big-banner.jpg',
          mimeType: 'image/jpeg',
        }),
      (err) => err instanceof InvalidFileError,
    )
  })
})
