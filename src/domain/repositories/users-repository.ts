import { User } from "../entities/user"

export interface CreateUserData {
  name: string
  email: string
  password: string
}

export interface UsersRepository {
  findByEmail(email: string): Promise<User | null>
  create(data: CreateUserData): Promise<User>
}
