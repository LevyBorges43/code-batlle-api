import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { User } from '../../domain/entities/user'
import { UserPresenter } from './user-presenter'

describe('UserPresenter', () => {
  it('should present all public user fields and omit sensitive fields like password', () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z')
    const user: User = {
      id: 'user-1',
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: 'hashed-secret-password',
      avatar: 'https://cdn.example.com/avatar.png',
      banner: 'https://cdn.example.com/banner.png',
      bio: 'Full-stack developer',
      location: 'São Paulo, Brazil',
      github: 'https://github.com/johndoe',
      favorite_language: 'TypeScript',
      created_at: createdAt,
    }

    const presented = UserPresenter.toHTTP(user)

    assert.deepEqual(presented, {
      id: 'user-1',
      name: 'John Doe',
      email: 'johndoe@example.com',
      avatar: 'https://cdn.example.com/avatar.png',
      banner: 'https://cdn.example.com/banner.png',
      bio: 'Full-stack developer',
      location: 'São Paulo, Brazil',
      github: 'https://github.com/johndoe',
      favorite_language: 'TypeScript',
      created_at: createdAt,
    })
    assert.equal('password' in presented, false)
  })

  it('should normalize undefined optional profile fields to null', () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z')
    const user: User = {
      id: 'user-2',
      name: 'Jane Doe',
      email: 'janedoe@example.com',
      password: 'hashed-secret-password',
      created_at: createdAt,
    }

    const presented = UserPresenter.toHTTP(user)

    assert.deepEqual(presented, {
      id: 'user-2',
      name: 'Jane Doe',
      email: 'janedoe@example.com',
      avatar: null,
      banner: null,
      bio: null,
      location: null,
      github: null,
      favorite_language: null,
      created_at: createdAt,
    })
  })
})
