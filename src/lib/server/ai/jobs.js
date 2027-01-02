// AI jobs (table ai_jobs, spec 3.12): made by the server when something happened (the consultation ended),
// run when the lawyer opens the page that needs the result (no worker is needed), retried by «Повторить».
// A job only records its status; the result is saved by the one who runs it. Never throws into a page.
import { getFeature } from '#lib/ai-features/registry.js';
import { dbConfigured, serverDb } from '../db/connection.js';
import { featureSettings } from './settings.js';

// A «running» job older than this is taken as lost (the page was closed mid-call) and may run again.
const STALE_MS = 3 * 60 * 1000;

/**
 * Makes a job for the consultation if the feature is on and there is none yet. Returns whether one exists now.
 * @param {string} feature @param {string} consultationId
 */
export async function ensureJob(feature, consultationId, deps = {}) {
  const settings = deps.settings ?? featureSettings;
  try {
    if (!dbConfigured() || !(await settings(feature)).enabled) return false;
    const db = serverDb();
    const { data } = await db.from('ai_jobs').select('id').eq('feature', feature).eq('consultation_id', consultationId).limit(1);
    if (data?.length) return true;
    const { error } = await db.from('ai_jobs').insert({ feature, consultation_id: consultationId });
    return !error;
  } catch {
    return false;
  }
}

/**
 * Whether a job may run now: queued, failed (a retry), or lost; and not over the feature's attempts limit.
 * @param {{ status: string, attempts: number, updatedAt: string }} job @param {string} feature
 */
export function canRun(job, feature, now = Date.now()) {
  const max = getFeature(feature)?.limits.perConsultation ?? 3;
  if (job.attempts >= max) return false;
  if (job.status === 'queued' || job.status === 'failed') return true;
  return job.status === 'running' && now - new Date(job.updatedAt).getTime() > STALE_MS;
}

/**
 * Runs a job once: takes it (so two tabs do not run it twice), calls work(), records done or failed.
 * work() returns true when the result was saved.
 * @param {{ id: string, status: string, attempts: number, updatedAt: string }} job @param {string} feature
 * @param {() => Promise<boolean>} work
 * @returns {Promise<'done' | 'failed' | 'busy'>}
 */
export async function runJob(job, feature, work) {
  if (!canRun(job, feature)) return 'busy';
  const db = serverDb();
  const { data: taken } = await db.from('ai_jobs').update({ status: 'running', attempts: job.attempts + 1, error_code: null })
    .eq('id', job.id).eq('attempts', job.attempts).select('id');
  if (!taken?.length) return 'busy';
  let ok = false;
  try {
    ok = await work();
  } catch {
    ok = false;
  }
  await db.from('ai_jobs').update({ status: ok ? 'done' : 'failed', error_code: ok ? null : 'AI_OFF' }).eq('id', job.id)
    .then(() => {}, () => {});
  return ok ? 'done' : 'failed';
}
