import { randomUUID } from 'node:crypto'
import type { User } from '../../domain/entities/user'
import type {
  CreateUserData,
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
}
