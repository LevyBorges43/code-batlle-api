import { SendResetPasswordEmailUseCase } from '../../../domain/use-cases/users/send-reset-password-email'
import { PrismaUsersRepository } from '../../../infra/database/prisma/repositories/prisma-users-repository'
import { PrismaVerificationsRepository } from '../../../infra/database/prisma/repositories/prisma-verifications-repository'
import { NodemailerProvider } from '../../../infra/providers/nodemailer-provider'

export function makeSendResetPasswordEmailUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const verificationsRepository = new PrismaVerificationsRepository()
  const mailProvider = new NodemailerProvider()

  const sendResetPasswordEmailUseCase = new SendResetPasswordEmailUseCase(
    usersRepository,
    verificationsRepository,
    mailProvider,
  )

  return sendResetPasswordEmailUseCase
}
