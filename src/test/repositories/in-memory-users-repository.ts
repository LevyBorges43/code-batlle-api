import { randomUUID } from 'node:crypto'
import type { User } from '../../domain/entities/user'
import type {
  CreateUserData,
  UpdateUserProfileData,
  UsersRepository,
} from '../../repositories/users-repository'

export class InMemoryUsersRepository implements UsersRepository {
  public items: User[] = []

  async findById(id: string): Promise<User | null> {
    const user = this.items.find((item) => item.id === id)

    return user ?? null
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = this.items.find((item) => item.email === email)

    return user ?? null
  }

  async create(data: CreateUserData): Promise<User> {
    const user: User = {
      id: randomUUID(),
      name: data.name,
      email: data.email,
      password: data.password,
      banner: null,
      avatar: null,
      bio: null,
      location: null,
      favorite_language: null,
      github: null,
      created_at: new Date(),
    }

    this.items.push(user)

    return user
  }

  async updatePassword(id: string, password: string): Promise<void> {
    const userIndex = this.items.findIndex((item) => item.id === id)

    if (userIndex >= 0) {
      this.items[userIndex].password = password
    }
  }

  async updateProfile(id: string, data: UpdateUserProfileData): Promise<User> {
    const userIndex = this.items.findIndex((item) => item.id === id)

    if (userIndex < 0) {
      throw new Error(`User with id ${id} not found.`)
    }

    const existingUser = this.items[userIndex]
    const updatedUser: User = {
      ...existingUser,
      ...(data.avatar !== undefined ? { avatar: data.avatar } : {}),
      ...(data.banner !== undefined ? { banner: data.banner } : {}),
      ...(data.bio !== undefined ? { bio: data.bio } : {}),
      ...(data.location !== undefined ? { location: data.location } : {}),
      ...(data.github !== undefined ? { github: data.github } : {}),
      ...(data.favorite_language !== undefined
        ? { favorite_language: data.favorite_language }
        : {}),
    }

    this.items[userIndex] = updatedUser

    return updatedUser
  }
}
