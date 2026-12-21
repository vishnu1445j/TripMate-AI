import nodemailer from 'nodemailer';
import { AppError } from '../lib/errors.js';

const TIMEOUT_MS = 10_000;

/** Sends through a Gmail account with an app password: https://myaccount.google.com/apppasswords */
export function createMail({ GMAIL_USER: user, GMAIL_APP_PASSWORD: pass, appUrl, isProd }) {
  // Without an account the email is shown in the terminal, but never on a live server.
  const showInTerminal = !isProd && !(user && pass);
  const transport =
    user && pass
      ? nodemailer.createTransport({
          service: 'gmail',
          auth: { user, pass },
          connectionTimeout: TIMEOUT_MS,
          greetingTimeout: TIMEOUT_MS,
          socketTimeout: TIMEOUT_MS,
        })
      : null;

  async function send({ to, subject, text }) {
    if (showInTerminal) {
      console.log(`[mail] No Gmail account is set up, so this was not sent.\nTo: ${to}\nSubject: ${subject}\n\n${text}`);
      return;
    }
    try {
      await transport.sendMail({ from: { name: 'TripMate', address: user }, to, subject, text });
    } catch (error) {
      console.error(`[mail] Gmail did not send: ${error.message}`);
      throw new AppError(502, 'We could not send the email. Please try again in a few minutes.');
    }
  }

  return { enabled: Boolean(appUrl && (transport || showInTerminal)), send };
}
