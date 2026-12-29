import nodemailer from 'nodemailer';
import { env } from '../config/env';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
  previewUrl?: string;
}

type MailTransport = (message: EmailMessage) => Promise<void>;

let customTransport: MailTransport | null = null;

/**
 * Permite substituir o transporte de e-mail em testes automatizados.
 */
export function setMailTransportForTests(transport: MailTransport | null): void {
  customTransport = transport;
}

function createSmtpTransporter() {
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth:
      env.smtp.user && env.smtp.pass
        ? { user: env.smtp.user, pass: env.smtp.pass }
        : undefined,
  });
}

export async function sendMail(message: EmailMessage): Promise<void> {
  if (customTransport) {
    await customTransport(message);
    return;
  }

  if (env.smtp.host) {
    const transporter = createSmtpTransporter();
    await transporter.sendMail({
      from: env.smtp.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
    return;
  }

  if (!env.isTest) {
    console.info(`[mailer:dev] Para: ${message.to} | Assunto: ${message.subject}`);
    if (message.previewUrl) {
      console.info(`[mailer:dev] Link: ${message.previewUrl}`);
    }
  }
}

export async function sendPasswordResetEmail(
  to: string,
  name: string,
  resetUrl: string,
): Promise<void> {
  await sendMail({
    to,
    subject: 'Recuperação de senha - Fichar',
    previewUrl: resetUrl,
    text: [
      `Olá, ${name}.`,
      '',
      'Recebemos uma solicitação para redefinir a senha da sua conta no Fichar.',
      `Acesse o link abaixo para criar uma nova senha (válido por 1 hora):`,
      resetUrl,
      '',
      'Se você não solicitou esta alteração, ignore este e-mail.',
    ].join('\n'),
    html: [
      `<p>Olá, <strong>${escapeHtml(name)}</strong>.</p>`,
      '<p>Recebemos uma solicitação para redefinir a senha da sua conta no Fichar.</p>',
      `<p><a href="${escapeHtml(resetUrl)}">Redefinir minha senha</a> (válido por 1 hora)</p>`,
      `<p>Ou copie este link no navegador: <code>${escapeHtml(resetUrl)}</code></p>`,
      '<p>Se você não solicitou esta alteração, ignore este e-mail.</p>',
    ].join(''),
  });
}

export async function sendEmailVerificationEmail(
  to: string,
  name: string,
  verifyUrl: string,
): Promise<void> {
  await sendMail({
    to,
    subject: 'Confirme seu e-mail - Fichar',
    previewUrl: verifyUrl,
    text: [
      `Olá, ${name}.`,
      '',
      'Confirme o endereço de e-mail da sua conta no Fichar acessando o link abaixo (válido por 24 horas):',
      verifyUrl,
      '',
      'Se você não criou esta conta, ignore este e-mail.',
    ].join('\n'),
    html: [
      `<p>Olá, <strong>${escapeHtml(name)}</strong>.</p>`,
      '<p>Confirme o endereço de e-mail da sua conta no Fichar clicando no link abaixo (válido por 24 horas):</p>',
      `<p><a href="${escapeHtml(verifyUrl)}">Confirmar meu e-mail</a></p>`,
      `<p>Ou copie este link no navegador: <code>${escapeHtml(verifyUrl)}</code></p>`,
      '<p>Se você não criou esta conta, ignore este e-mail.</p>',
    ].join(''),
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
