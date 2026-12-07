import nodemailer, { type Transporter } from 'nodemailer'
import type {
  IMailProvider,
  SendEmailDTO,
} from '../../domain/providers/mail-provider'
import { env } from '../config/env'

export interface NodemailerProviderConfig {
  host?: string
  port?: number
  secure?: boolean
  auth?: {
    user: string
    pass: string
  }
  from?: string
  transporter?: Transporter
}

export class NodemailerProvider implements IMailProvider {
  private readonly transporter: Transporter
  private readonly from: string

  constructor(config: NodemailerProviderConfig = {}) {
    const user = config.auth?.user ?? env.SMTP_USER
    const pass = config.auth?.pass ?? env.SMTP_PASS

    this.from = config.from ?? env.MAIL_FROM ?? user ?? ''

    if (!this.from) {
      throw new Error(
        'Missing mail sender address. Set MAIL_FROM, SMTP_USER, or pass "from" in NodemailerProviderConfig.',
      )
    }

    if (config.transporter) {
      this.transporter = config.transporter
      return
    }

    const host = config.host ?? env.SMTP_HOST
    const port = config.port ?? env.SMTP_PORT
    const secure = config.secure ?? env.SMTP_SECURE

    if (!host || !port) {
      throw new Error(
        'Missing SMTP configuration. Set SMTP_HOST and SMTP_PORT or pass a custom transporter.',
      )
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: user && pass ? { user, pass } : undefined,
    })
  }

  async sendEmail({ to, subject, text, html }: SendEmailDTO): Promise<void> {
    await this.transporter.sendMail({
      from: this.from,
      to,
      subject,
      text,
      html,
    })
  }
}
