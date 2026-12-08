import type { UsersRepository } from '../../../repositories/users-repository'
import type { VerificationsRepository } from '../../../repositories/verifications-repository'
import type { TokenGenerator } from '../../../services/cryptography/token-generator'
import type { IMailProvider } from '../../providers/mail-provider'
import { DEFAULT_RESET_PASSWORD_EXPIRES_IN_MINUTES } from '../../constants/reset-password'
import { resetPasswordTemplate } from '../../template/reset-password-termplate'

export interface SendResetPasswordEmailUseCaseRequest {
  email: string
  resetUrl: string
  expiresInMinutes?: number
}

export class SendResetPasswordEmailUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly verificationsRepository: VerificationsRepository,
    private readonly mailProvider: IMailProvider,
    private readonly tokenGenerator: TokenGenerator,
  ) {}

  async execute({
    email,
    resetUrl,
    expiresInMinutes = DEFAULT_RESET_PASSWORD_EXPIRES_IN_MINUTES,
  }: SendResetPasswordEmailUseCaseRequest): Promise<void> {
    const user = await this.usersRepository.findByEmail(email)

    if (!user) {
      return
    }

    const token = await this.tokenGenerator.generate()
    const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000)

    await this.verificationsRepository.create({
      identifier: user.id,
      value: token,
      expires_at: expiresAt,
    })

    const url = new URL(resetUrl)
    url.searchParams.set('token', token)
    const resetLink = url.toString()

    const html = resetPasswordTemplate({
      username: user.name,
      resetUrl: resetLink,
      expiresInMinutes,
    })

    await this.mailProvider.sendEmail({
      to: user.email,
      subject: 'Redefinição de senha',
      text: `Olá, ${user.name}. Use este link para redefinir sua senha (expira em ${expiresInMinutes} minutos): ${resetLink}`,
      html,
    })
  }
}
