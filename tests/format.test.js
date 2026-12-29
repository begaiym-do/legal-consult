// Numbers, money, file sizes, payment code and Bishkek time look as in the mockup.
import { describe, expect, it } from 'vitest';
import business from '../src/config/business.js';
import { formatFileSize, formatMoney, formatNumber, formatPaymentCode, formatTime, localeFor } from '../src/lib/logic/format.js';

describe('format', () => {
  it('separates thousands with a space', () => {
    expect(formatNumber(4700)).toBe('4 700');
    expect(formatNumber(1234567)).toBe('1 234 567');
    expect(formatNumber(47)).toBe('47');
  });

  it('adds the currency from config', () => {
    expect(formatMoney(4700)).toBe(`4 700 ${business.currency}`);
  });

  it('shows file sizes in translated units', () => {
    const units = ['Б', 'КБ', 'МБ'];
    expect(formatFileSize(500, 'ru', units)).toBe('500 Б');
    expect(formatFileSize(1536, 'ru', units)).toBe('1,5 КБ');
    expect(formatFileSize(3 * 1024 * 1024, 'ru', units)).toBe('3 МБ');
  });

  it('groups the payment code by three digits', () => {
    expect(formatPaymentCode('583214')).toBe('583 214');
    expect(formatPaymentCode('12345')).toBe('12345');
  });

  it('shows time in Bishkek (UTC+6)', () => {
    expect(formatTime(new Date('2026-12-09T09:00:00Z'))).toBe('15:00');
  });
});

describe('localeFor', () => {
  it('uses Russian dates where the browser has no Kyrgyz ones (not English)', () => {
    expect(localeFor('ky', () => [])).toBe('ru-RU');
    expect(localeFor('ky', (l) => l)).toBe('ky-KG');
    expect(localeFor('ru', () => [])).toBe('ru-RU');
    expect(localeFor('xx')).toBe('ru-RU');
  });
});
