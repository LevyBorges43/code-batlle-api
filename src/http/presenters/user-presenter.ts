import type { User } from '../../domain/entities/user'

export interface HttpUser {
  id: string
  name: string
  email: string
  avatar: string | null
  banner: string | null
  bio: string | null
  location: string | null
  github: string | null
  favorite_language: string | null
  created_at: Date
}

export class UserPresenter {
  static toHTTP(user: User): HttpUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar ?? null,
      banner: user.banner ?? null,
      bio: user.bio ?? null,
      location: user.location ?? null,
      github: user.github ?? null,
      favorite_language: user.favorite_language ?? null,
      created_at: user.created_at,
    }
  }
}
