// Nightly cleanup by the retention periods (spec 4.8, stage 13). The database removes old rows and names the
// files whose time is up; here they are deleted from storage, then forgotten in the tables, and the run is logged
// (numbers only). A file that storage did not delete stays listed and is tried again next night.
import { rpc, serverDb } from './db/connection.js';

const CHUNK = 100;

/**
 * @param {any} db the server's client
 * @param {string} bucket @param {string[]} paths
 * @returns {Promise<string[]>} the paths that are gone now
 */
async function removeFiles(db, bucket, paths) {
  const gone = [];
  for (let i = 0; i < paths.length; i += CHUNK) {
    const part = paths.slice(i, i + CHUNK);
    const { error } = await db.storage.from(bucket).remove(part);
    if (!error) gone.push(...part);
  }
  return gone;
}

/** @param {any} [db] */
export async function runCleanup(db = serverDb()) {
  const r = /** @type {any} */ (await rpc(db, 'run_retention_cleanup', {}));
  if (r?.skipped) {
    await rpc(db, 'record_cleanup', { p_result: { skipped: r.skipped } });
    return { skipped: r.skipped };
  }
  const receipts = await removeFiles(db, 'receipts', r.receiptFiles ?? []);
  const documents = await removeFiles(db, 'client-documents', r.documentFiles ?? []);
  if (receipts.length || documents.length) await rpc(db, 'forget_files', { p_receipts: receipts, p_documents: documents });
  const result = {
    transcriptSegments: r.transcriptSegments ?? 0, aiLog: r.aiLog ?? 0, technical: r.technical ?? 0,
    receiptFiles: receipts.length, documentFiles: documents.length,
    filesLeft: (r.receiptFiles?.length ?? 0) + (r.documentFiles?.length ?? 0) - receipts.length - documents.length
  };
  await rpc(db, 'record_cleanup', { p_result: result });
  return result;
}
