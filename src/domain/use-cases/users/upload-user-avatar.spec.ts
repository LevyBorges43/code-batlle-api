import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { InvalidFileError } from '../../../errors/invalid-file-error'
import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import { FakeStorageProvider } from '../../../test/providers/fake-storage-provider'
import { InMemoryUsersRepository } from '../../../test/repositories/in-memory-users-repository'
import { UploadUserAvatarUseCase } from './upload-user-avatar'

describe('UploadUserAvatarUseCase', () => {
  let usersRepository: InMemoryUsersRepository
  let storageProvider: FakeStorageProvider
  let sut: UploadUserAvatarUseCase

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    storageProvider = new FakeStorageProvider()
    sut = new UploadUserAvatarUseCase(usersRepository, storageProvider)
  })

  it('should upload avatar and update user profile', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: 'hashed-password',
    })

    const { user: updatedUser } = await sut.execute({
      userId: user.id,
      file: Buffer.from('fake-image-content'),
      fileName: 'avatar.png',
      mimeType: 'image/png',
    })

    assert.equal(
      updatedUser.avatar,
      `https://storage.fake.local/users/avatars/${user.id}`,
    )
    assert.equal(storageProvider.uploadedFiles.length, 1)
    assert.equal(storageProvider.uploadedFiles[0].folder, 'users/avatars')
    assert.equal(storageProvider.uploadedFiles[0].publicId, `users/avatars/${user.id}`)
  })

  it('should throw ResourceNotFoundError when user does not exist', async () => {
    await assert.rejects(
      () =>
        sut.execute({
          userId: 'non-existent-user-id',
          file: Buffer.from('fake-image-content'),
          fileName: 'avatar.png',
          mimeType: 'image/png',
        }),
      (err) => err instanceof ResourceNotFoundError,
    )
  })

  it('should throw InvalidFileError when file is empty', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: 'hashed-password',
    })

    await assert.rejects(
      () =>
        sut.execute({
          userId: user.id,
          file: Buffer.alloc(0),
          fileName: 'avatar.png',
          mimeType: 'image/png',
        }),
      (err) => err instanceof InvalidFileError,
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
          file: Buffer.from('not-an-image'),
          fileName: 'doc.pdf',
          mimeType: 'application/pdf',
        }),
      (err) => err instanceof InvalidFileError,
    )
  })

  it('should throw InvalidFileError when avatar exceeds 5MB', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: 'hashed-password',
    })

    const oversizedBuffer = Buffer.alloc(5 * 1024 * 1024 + 1)

    await assert.rejects(
      () =>
        sut.execute({
          userId: user.id,
          file: oversizedBuffer,
          fileName: 'big-avatar.jpg',
          mimeType: 'image/jpeg',
        }),
      (err) => err instanceof InvalidFileError,
    )
  })
})
