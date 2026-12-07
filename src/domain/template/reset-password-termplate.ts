export interface ResetPasswordTemplateProps {
  username: string
  resetUrl: string
  expiresInMinutes: number
}

export function resetPasswordTemplate({
  username,
  resetUrl,
  expiresInMinutes,
}: ResetPasswordTemplateProps): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Redefinição de senha</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: Arial, Helvetica, sans-serif; color: #18181b;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding: 40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 520px; background-color: #ffffff; border-radius: 8px; padding: 32px; border: 1px solid #e4e4e7;">
            <tr>
              <td>
                <h1 style="margin: 0 0 16px; font-size: 22px; font-weight: 700; color: #09090b;">
                  Redefina sua senha
                </h1>
                <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #3f3f46;">
                  Olá, ${username}.
                </p>
                <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: #3f3f46;">
                  Recebemos uma solicitação para redefinir sua senha. Clique no botão abaixo para escolher uma nova senha. Este link expira em ${expiresInMinutes} minutos.
                </p>
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin: 0 0 24px;">
                  <tr>
                    <td align="center" style="border-radius: 6px; background-color: #18181b;">
                      <a
                        href="${resetUrl}"
                        target="_blank"
                        style="display: inline-block; padding: 12px 24px; font-size: 15px; font-weight: 600; color: #ffffff; text-decoration: none;"
                      >
                        Redefinir senha
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="margin: 0 0 12px; font-size: 13px; line-height: 1.5; color: #71717a;">
                  Se o botão não funcionar, copie e cole este link no seu navegador:
                </p>
                <p style="margin: 0 0 24px; font-size: 13px; line-height: 1.5; word-break: break-all; color: #2563eb;">
                  <a href="${resetUrl}" target="_blank" style="color: #2563eb; text-decoration: underline;">${resetUrl}</a>
                </p>
                <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 24px 0;" />
                <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #a1a1aa;">
                  Se você não solicitou a redefinição de senha, pode ignorar este e-mail com segurança.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}
