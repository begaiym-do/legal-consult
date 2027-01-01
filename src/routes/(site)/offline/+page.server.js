// «Нет интернета» of the phone app: only while the app is switched on.
import { error } from '@sveltejs/kit';
import features from '#config/features.js';

export function load() {
  if (!features.installApp) error(404);
  return {};
}
