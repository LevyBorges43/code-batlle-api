export interface SendEmailDTO {
  to: string
  subject: string
  text: string
  html: string
}

export interface IMailProvider {
  sendEmail(data: SendEmailDTO): Promise<void>
}
