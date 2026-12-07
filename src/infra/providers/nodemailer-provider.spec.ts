import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { SendMailOptions, Transporter } from 'nodemailer'
import { NodemailerProvider } from './nodemailer-provider'

describe('NodemailerProvider', () => {
  it('should send an email using the configured transporter and sender', async () => {
    const sentMessages: SendMailOptions[] = []

    const fakeTransporter = {
      sendMail: async (options: SendMailOptions) => {
        sentMessages.push(options)
        return { messageId: 'test-message-id' }
      },
    } as unknown as Transporter

    const sut = new NodemailerProvider({
      from: 'no-reply@codebattle.dev',
      transporter: fakeTransporter,
    })

    await sut.sendEmail({
      to: 'johndoe@example.com',
      subject: 'Redefinição de senha',
      text: 'Use o link para redefinir sua senha.',
      html: '<p>Use o link para redefinir sua senha.</p>',
    })

    assert.equal(sentMessages.length, 1)
    assert.deepEqual(sentMessages[0], {
      from: 'no-reply@codebattle.dev',
      to: 'johndoe@example.com',
      subject: 'Redefinição de senha',
      text: 'Use o link para redefinir sua senha.',
      html: '<p>Use o link para redefinir sua senha.</p>',
    })
  })

  it('should throw when sender address is missing', () => {
    const fakeTransporter = {
      sendMail: async () => ({ messageId: 'test-message-id' }),
    } as unknown as Transporter

    assert.throws(
      () => new NodemailerProvider({ transporter: fakeTransporter }),
      /Missing mail sender address/,
    )
  })

  it('should throw when SMTP host or port is missing without a custom transporter', () => {
    assert.throws(
      () => new NodemailerProvider({ from: 'no-reply@codebattle.dev' }),
      /Missing SMTP configuration/,
    )
  })
})
