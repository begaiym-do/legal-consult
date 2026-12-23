// Lawyer log out (button in CabinetHeader, «Назад к паролю»): ends the session on this device only.
import { redirect } from '@sveltejs/kit';
import { setKeepDevice } from '#lib/server/auth/lawyer-auth.js';

/** @type {import('./$types').RequestHandler} */
export async function POST(event) {
  if (event.locals.supabase) await event.locals.supabase.auth.signOut({ scope: 'local' });
  setKeepDevice(event, false);
  redirect(303, '/cabinet/login');
}
