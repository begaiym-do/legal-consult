// Client log out: the session is closed in the database, the cookie removed.
import { redirect } from '@sveltejs/kit';
import { endClientSession } from '#lib/server/auth/session.js';

/** @type {import('./$types').RequestHandler} */
export async function POST({ cookies }) {
  await endClientSession(cookies);
  redirect(303, '/');
}
