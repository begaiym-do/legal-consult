// «Настройки» opens the first tab, as in the mockup: Связь.
import { redirect } from '@sveltejs/kit';

export function load() {
  redirect(307, '/cabinet/settings/connection');
}
