// The sealed link of «Вы записаны» (?t=…): it is the client's proof that this booking is theirs.
import { slotComponent } from '#lib/ai-features/registry.js';
import { openToken } from '../auth/tokens.js';
import { enabledFeatureIds } from '../ai/settings.js';
import { DONE_TOKEN } from './booking-form.js';

/** @param {URL} url */
export const booked = (url) => openToken(DONE_TOKEN, url.searchParams.get('t'));

/** The booking of this link, only while an enabled feature fills the booking.confirmed slot; else null. */
export async function ownBooking(url) {
  const data = booked(url);
  if (!data?.consultationId) return null;
  return slotComponent('booking.confirmed', await enabledFeatureIds()) ? data : null;
}
