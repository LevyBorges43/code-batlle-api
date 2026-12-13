import type { FastifyInstance } from 'fastify'
import { verifyJwt } from '../../middlewares/verify-jwt'
import { authenticate } from './authenticate'
import { changePassword } from './change-password'
import { profile } from './profile'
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

  app.get('/me', { onRequest: [verifyJwt] }, profile)

  app.patch('/users/:userId/password', { onRequest: [verifyJwt] }, changePassword)
  app.patch('/users/:userId/profile', { onRequest: [verifyJwt] }, updateProfile)
  app.patch('/users/:userId/avatar', { onRequest: [verifyJwt] }, uploadAvatar)
  app.patch('/users/:userId/banner', { onRequest: [verifyJwt] }, uploadBanner)
}
