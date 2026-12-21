import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError, badRequest } from '../lib/errors.js';

const VALID_MINUTES = 30;
const BAD_LINK = 'This link is too old or was already used. Ask for a new one.';

export function createPasswordReset({ JWT_SECRET, appUrl }, mail) {
  // A key of its own, so a link can never be used as a login session, or the other way round.
  const secret = `${JWT_SECRET}:password-reset`;

  /** Says nothing about whether the account exists. */
  async function sendLink(email) {
    if (!mail.enabled) throw new AppError(503, 'Emails are not set up on this server yet.');
    const user = await User.findOne({ email });
    if (!user) return;

    // tokenVersion goes up with every new password, so a link works once.
    const token = jwt.sign({ id: user.id, v: user.tokenVersion }, secret, {
      algorithm: 'HS256',
      expiresIn: `${VALID_MINUTES}m`,
    });
    await mail.send({
      to: user.email,
      subject: 'Choose a new TripMate password',
      // After "#" the browser keeps it to itself: it is in no server log and is not sent to other sites.
      // Without the name: someone could sign up with another person's email and put anything there.
      text: `Hello,

Open this link to choose a new password for TripMate:
${appUrl}/reset-password#${token}

The link works once, for ${VALID_MINUTES} minutes.
If you did not ask for this, ignore this email. Your password stays the same.`,
    });
  }

  async function setPassword(token, password) {
    let payload;
    try {
      payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
    } catch {
      throw badRequest(BAD_LINK, { token: BAD_LINK });
    }
    const user = await User.findById(payload.id);
    if (!user || user.tokenVersion !== payload.v) throw badRequest(BAD_LINK, { token: BAD_LINK });
    user.password = password;
    user.tokenVersion += 1;
    return user.save();
  }

  return { sendLink, setPassword };
}
