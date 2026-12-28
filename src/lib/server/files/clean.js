// Photos are saved again without metadata: a phone photo can carry the place where it was taken (spec stack).
// PDF stays as it is (it is only ever given back as a download).
import sharp from 'sharp';

/**
 * @param {Uint8Array} bytes
 * @param {'image/jpeg' | 'image/png' | 'application/pdf'} type
 * @returns {Promise<Buffer>}
 */
export async function cleanFile(bytes, type) {
  if (type === 'application/pdf') return Buffer.from(bytes);
  // rotate() applies the phone's orientation before it is dropped with the rest of the metadata
  const img = sharp(bytes, { limitInputPixels: 50_000_000 }).rotate();
  return type === 'image/png' ? img.png().toBuffer() : img.jpeg({ quality: 85, mozjpeg: true }).toBuffer();
}
