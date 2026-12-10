import type { User } from '../domain/entities/user'

export interface CreateUserData {
  name: string
  email: string
  password: string
}

export interface UpdateUserProfileData {
  avatar?: string | null
  banner?: string | null
  bio?: string | null
  location?: string | null
  github?: string | null
  favorite_language?: string | null
}

export interface UsersRepository {
  findById(id: string): Promise<User | null>
  findByEmail(email: string): Promise<User | null>
  create(data: CreateUserData): Promise<User>
  updatePassword(id: string, password: string): Promise<void>
  updateProfile(id: string, data: UpdateUserProfileData): Promise<User>
}
