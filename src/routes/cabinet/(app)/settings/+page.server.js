// «Настройки» opens the first tab. Other tabs (связь, расписание, реквизиты) come in stages 5–7.
import { redirect } from '@sveltejs/kit';

export function load() {
  redirect(307, '/cabinet/settings/security');
}
