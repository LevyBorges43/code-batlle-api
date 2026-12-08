import type { FastifyInstance } from 'fastify'
import { authenticate } from './authenticate'
import { register } from './register'
import { resetPassword } from './reset-password'
import { sendResetPasswordEmail } from './send-reset-password-email'

export async function usersRoutes(app: FastifyInstance) {
  app.post('/users', register)
  app.post('/sessions', authenticate)
  app.post('/password/forgot', sendResetPasswordEmail)
  app.post('/password/reset', resetPassword)
}
