export class InvalidResetPasswordTokenError extends Error {
  constructor() {
    super('Invalid or expired reset password token.')
    this.name = 'InvalidResetPasswordTokenError'
  }
}
