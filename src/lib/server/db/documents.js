// Documents the client uploads before the consultation (client_documents + private storage).
// Server, secret key; the caller has already checked that the consultation is the person's.
import { randomUUID } from 'node:crypto';
import business from '#config/business.js';
import { EXTENSIONS } from '../files/sniff.js';
import { readIncoming, removeIncoming, uploadLink } from '../files/direct-upload.js';
import { serverDb } from './connection.js';
import { DbError, fromPostgres } from './errors.js';

const BUCKET = 'client-documents';
// Signed links live one minute (spec 4.x: short links, never public files).
export const LINK_SECONDS = 60;

/** @returns {Promise<{ id: string, fileName: string, sizeBytes: number, mimeType: string }[]>} */
export async function listDocuments(consultationId) {
  const { data, error } = await serverDb().from('client_documents')
    .select('id, file_name, size_bytes, mime_type').eq('consultation_id', consultationId).order('uploaded_at');
  if (error) throw fromPostgres(error);
  return (data ?? []).map((d) => ({ id: d.id, fileName: d.file_name, sizeBytes: d.size_bytes, mimeType: d.mime_type }));
}

/**
 * @param {{ consultationId: string, clientId: string, fileName: string, bytes: Buffer, type: keyof typeof EXTENSIONS }} f
 */
export async function addDocument(f) {
  const existing = await listDocuments(f.consultationId);
  if (existing.length >= business.documentsMaxFiles) throw new DbError('TOO_MANY_FILES');
  const db = serverDb();
  // Random name: nothing about the client or the file in the path.
  const path = `${f.consultationId}/${randomUUID()}.${EXTENSIONS[f.type]}`;
  const up = await db.storage.from(BUCKET).upload(path, f.bytes, { contentType: f.type, upsert: false });
  if (up.error) throw new DbError('UNAVAILABLE');
  const { error } = await db.from('client_documents').insert({
    consultation_id: f.consultationId, client_id: f.clientId, storage_path: path,
    file_name: f.fileName, size_bytes: f.bytes.length, mime_type: f.type
  });
  if (error) {
    await db.storage.from(BUCKET).remove([path]);
    throw fromPostgres(error);
  }
}

/** A one-time link for the browser to upload a document into the consultation's folder. */
export const documentUploadLink = (consultationId) => uploadLink(BUCKET, consultationId);
export const readIncomingDocument = (consultationId, name) => readIncoming(BUCKET, consultationId, name);
export const removeIncomingDocument = (consultationId, name) => removeIncoming(BUCKET, consultationId, name);

/** Removes one document of this consultation. */
export async function removeDocument(consultationId, id) {
  const db = serverDb();
  const { data, error } = await db.from('client_documents').delete()
    .eq('id', id).eq('consultation_id', consultationId).select('storage_path');
  if (error) throw fromPostgres(error);
  if (!data?.length) throw new DbError('NOT_FOUND');
  await db.storage.from(BUCKET).remove([data[0].storage_path]);
}

/** One-minute link; PDF comes as a download, never opened in the site's page. */
export async function documentLink(consultationId, id) {
  const db = serverDb();
  const { data, error } = await db.from('client_documents').select('storage_path, file_name, mime_type')
    .eq('id', id).eq('consultation_id', consultationId).maybeSingle();
  if (error) throw fromPostgres(error);
  if (!data) throw new DbError('NOT_FOUND');
  const download = data.mime_type === 'application/pdf' ? data.file_name : undefined;
  const signed = await db.storage.from(BUCKET).createSignedUrl(data.storage_path, LINK_SECONDS, download ? { download } : undefined);
  if (signed.error || !signed.data) throw new DbError('UNAVAILABLE');
  return signed.data.signedUrl;
}

/** The lawyer opens a client document with her own client (RLS: lawyer_read on the table and the bucket). */
export async function lawyerDocumentLink(db, id) {
  const { data, error } = await db.from('client_documents').select('storage_path, file_name, mime_type').eq('id', id).maybeSingle();
  if (error) throw fromPostgres(error);
  if (!data) throw new DbError('NOT_FOUND');
  const download = data.mime_type === 'application/pdf' ? data.file_name : undefined;
  const signed = await db.storage.from(BUCKET).createSignedUrl(data.storage_path, LINK_SECONDS, download ? { download } : undefined);
  if (signed.error || !signed.data) throw new DbError('UNAVAILABLE');
  return signed.data.signedUrl;
}
