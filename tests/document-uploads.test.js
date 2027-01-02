// Documents before the consultation: type by bytes, size limit, photos saved without metadata, safe names.
import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { sniffType } from '#lib/server/files/sniff.js';
import { MAX_BYTES, checkDocumentInfo, readDirectUpload, safeName, sealDocumentUpload } from '#lib/server/files/upload-form.js';

const C = '5f1d2c3b-1111-4222-8333-444455556666';
/** The browser has put these bytes into the storage; the server reads them back. */
const readUpload = (bytes, fileName = 'file', consultation = C) => {
  const form = new FormData();
  form.set('upload', sealDocumentUpload(C, 'n1'));
  form.set('fileName', fileName);
  return readDirectUpload(form, consultation, async () => bytes);
};
const strip = (r) => (r.ok ? r : { ok: false, error: r.error });

const jpegWithGps = () => sharp({ create: { width: 20, height: 10, channels: 3, background: '#888' } })
  .jpeg().withExif({ IFD0: { Make: 'Phone' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '42/1 52/1 0/1' } }).toBuffer();

describe('document uploads', () => {
  it('knows JPG, PNG and PDF by their first bytes, nothing else', () => {
    expect(sniffType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
    expect(sniffType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe('image/png');
    expect(sniffType(new TextEncoder().encode('%PDF-1.7'))).toBe('application/pdf');
    expect(sniffType(new TextEncoder().encode('<html><script>'))).toBeNull();
    expect(sniffType(new TextEncoder().encode('GIF89a'))).toBeNull();
  });
  it('refuses a renamed file, an empty file and a file over the limit', async () => {
    expect(strip(await readUpload(new TextEncoder().encode('<svg onload=alert(1)>'), 'photo.jpg'))).toEqual({ ok: false, error: 'docs.error.type' });
    expect(strip(await readUpload(new Uint8Array(0), 'a.pdf'))).toEqual({ ok: false, error: 'docs.error.empty' });
    expect(strip(await readUpload(null, 'a.pdf'))).toEqual({ ok: false, error: 'docs.error.empty' });
    expect(strip(await readUpload(new Uint8Array(MAX_BYTES + 1), 'big.pdf'))).toEqual({ ok: false, error: 'docs.error.tooBig' });
  });
  it('asks before the link: size and type the browser reports', () => {
    expect(checkDocumentInfo(0, 'image/jpeg')).toBe('empty');
    expect(checkDocumentInfo(MAX_BYTES + 1, 'application/pdf')).toBe('tooBig');
    expect(checkDocumentInfo(1000, 'image/gif')).toBe('type');
    expect(checkDocumentInfo(1000, 'image/png')).toBeNull();
  });
  it('an upload note of another consultation is refused', async () => {
    const pdf = new TextEncoder().encode('%PDF-1.4\n%%EOF');
    expect(await readUpload(pdf, 'a.pdf', '00000000-0000-4000-8000-000000000000')).toEqual({ ok: false, error: 'docs.error.unavailable' });
  });
  it('saves a phone photo again without its metadata (place, phone)', async () => {
    const original = await jpegWithGps();
    expect((await sharp(original).metadata()).exif).toBeDefined();
    const r = await readUpload(new Uint8Array(original), 'IMG_1.jpg');
    expect(r.ok).toBe(true);
    const meta = await sharp(/** @type {any} */ (r).bytes).metadata();
    expect(meta.exif).toBeUndefined();
    expect(meta.format).toBe('jpeg');
  });
  it('keeps a PDF as it is and a broken photo is refused', async () => {
    const pdf = new TextEncoder().encode('%PDF-1.4\n%%EOF');
    const r = await readUpload(pdf, 'dogovor.pdf');
    expect(r).toMatchObject({ ok: true, type: 'application/pdf', fileName: 'dogovor.pdf' });
    expect(strip(await readUpload(new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3]), 'x.jpg'))).toEqual({ ok: false, error: 'docs.error.broken' });
  });
  it('cleans file names', () => {
    expect(safeName('C:\\Users\\me\\Договор <1>.pdf')).toBe('Договор 1.pdf');
    expect(safeName('../../etc/passwd')).toBe('passwd');
    expect(safeName('')).toBe('document');
  });
});
