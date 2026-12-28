// Documents before the consultation: type by bytes, size limit, photos saved without metadata, safe names.
import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { sniffType } from '#lib/server/files/sniff.js';
import { MAX_BYTES, readUpload, safeName } from '#lib/server/files/upload-form.js';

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
    expect(await readUpload(new File(['<svg onload=alert(1)>'], 'photo.jpg', { type: 'image/jpeg' }))).toEqual({ ok: false, error: 'docs.error.type' });
    expect(await readUpload(new File([], 'a.pdf'))).toEqual({ ok: false, error: 'docs.error.empty' });
    expect(await readUpload(new File([new Uint8Array(MAX_BYTES + 1)], 'big.pdf'))).toEqual({ ok: false, error: 'docs.error.tooBig' });
    expect(await readUpload('not a file')).toEqual({ ok: false, error: 'docs.error.empty' });
  });
  it('saves a phone photo again without its metadata (place, phone)', async () => {
    const original = await jpegWithGps();
    expect((await sharp(original).metadata()).exif).toBeDefined();
    const r = await readUpload(new File([original], 'IMG_1.jpg'));
    expect(r.ok).toBe(true);
    const meta = await sharp(/** @type {any} */ (r).bytes).metadata();
    expect(meta.exif).toBeUndefined();
    expect(meta.format).toBe('jpeg');
  });
  it('keeps a PDF as it is and a broken photo is refused', async () => {
    const pdf = new TextEncoder().encode('%PDF-1.4\n%%EOF');
    const r = await readUpload(new File([pdf], 'dogovor.pdf'));
    expect(r).toMatchObject({ ok: true, type: 'application/pdf', fileName: 'dogovor.pdf' });
    expect(await readUpload(new File([new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3])], 'x.jpg'))).toEqual({ ok: false, error: 'docs.error.broken' });
  });
  it('cleans file names', () => {
    expect(safeName('C:\\Users\\me\\Договор <1>.pdf')).toBe('Договор 1.pdf');
    expect(safeName('../../etc/passwd')).toBe('passwd');
    expect(safeName('')).toBe('document');
  });
});
