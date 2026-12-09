import type { User } from '../../../../domain/entities/user'
import type {
  CreateUserData,
  UpdateUserProfileData,
  UsersRepository,
} from '../../../../repositories/users-repository'
import type { PrismaClient } from '../../../../generated/prisma/client'
import { prisma } from '../client'

export class PrismaUsersRepository implements UsersRepository {
  constructor(private readonly prismaClient: PrismaClient = prisma) {}

  async findById(id: string): Promise<User | null> {
    const user = await this.prismaClient.user.findUnique({
      where: {
        id,
      },
    })

    return user
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prismaClient.user.findUnique({
      where: {
        email,
      },
    })

    return user
  }

  async create(data: CreateUserData): Promise<User> {
    const user = await this.prismaClient.user.create({
      data,
    })

    return user
  }

  async updatePassword(id: string, password: string): Promise<void> {
    await this.prismaClient.user.update({
      where: {
        id,
      },
      data: {
        password,
      },
    })
  }

  async updateProfile(id: string, data: UpdateUserProfileData): Promise<User> {
    const user = await this.prismaClient.user.update({
      where: {
        id,
      },
      data,
    })

    return user
  }
}
