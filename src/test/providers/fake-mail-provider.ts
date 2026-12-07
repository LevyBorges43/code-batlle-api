import type {
  IMailProvider,
  SendEmailDTO,
} from '../../domain/providers/mail-provider'

export class FakeMailProvider implements IMailProvider {
  public sentEmails: SendEmailDTO[] = []

  async sendEmail(data: SendEmailDTO): Promise<void> {
    this.sentEmails.push(data)
  }
}
