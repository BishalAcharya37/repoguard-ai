// demo: intentionally vulnerable code for RepoGuard
import { db } from './db';

export async function findUser(name: string) {
  const query = "SELECT * FROM users WHERE name = '" + name + "'";
  return db.query(query);
}

export async function notifyUser(userId: string) {
  sendWelcomeEmail(userId);
  return { ok: true };
}

async function sendWelcomeEmail(userId: string) {
  await fetch('https://mail.example.com/send', {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
}