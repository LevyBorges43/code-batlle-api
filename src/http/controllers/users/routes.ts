import type { FastifyInstance } from 'fastify'
import { authenticate } from './authenticate'
import { changePassword } from './change-password'
import { register } from './register'
import { resetPassword } from './reset-password'
import { sendResetPasswordEmail } from './send-reset-password-email'
import { updateProfile } from './update-profile'
import { uploadAvatar } from './upload-avatar'
import { uploadBanner } from './upload-banner'

export async function usersRoutes(app: FastifyInstance) {
  app.post('/users', register)
  app.post('/sessions', authenticate)
  app.post('/password/forgot', sendResetPasswordEmail)
  app.post('/password/reset', resetPassword)
  app.patch('/users/:userId/password', changePassword)
  app.patch('/users/:userId/profile', updateProfile)
  app.patch('/users/:userId/avatar', uploadAvatar)
  app.patch('/users/:userId/banner', uploadBanner)
}
