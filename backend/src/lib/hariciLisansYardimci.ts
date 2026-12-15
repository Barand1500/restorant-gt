export interface HariciLisansAyar {
  enabled: boolean;
  apiUrl: string;
  apiKey: string;
  authEmail: string;
  authPassword: string;
  domain: string;
  productId: string;
  packageId: string;
  expectedKey: string;
  cacheTtlSeconds: number;
  graceHours: number;
}

export interface HariciLisansDurum {
  enabled: boolean;
  valid: boolean;
  reason: string;
  message: string;
  companyName: string | null;
  packageName: string | null;
  productName: string | null;
  domain: string | null;
  startsAt: string | null;
  expiresAt: string | null;
  unlimited: boolean;
  checkedAt: string;
  graceMode: boolean;
}

export function domainNormalizeEt(ham?: string | null): string {
  if (!ham) return '';
  let temiz = ham.trim().toLowerCase();
  if (!temiz || temiz === '*') return '';

  temiz = temiz.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
  temiz = temiz.split('/')[0] ?? '';
  temiz = temiz.split('?')[0] ?? '';
  temiz = temiz.split('#')[0] ?? '';

  if (temiz.includes('@')) {
    temiz = temiz.split('@').pop() ?? '';
  }

  temiz = temiz.replace(/:\d+$/, '');
  temiz = temiz.replace(/^www\./, '');
  temiz = temiz.replace(/\.+$/, '');

  return temiz;
}

export function lisansEtkinMiCoz(hamDeger: string | undefined, nodeEnv: string): boolean {
  const norm = hamDeger?.trim().toLowerCase();
  if (norm === 'true' || norm === '1' || norm === 'yes') return true;
  if (norm === 'false' || norm === '0' || norm === 'no') return false;
  return nodeEnv === 'production';
}

export function tarihGunAnahtari(deger: unknown, varsayilanSaat = new Date()): string | null {
  if (deger === null || deger === undefined || deger === '') return null;
  const ham = String(deger).trim();
  const isoPrefix = ham.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoPrefix) return isoPrefix[1];

  const dt = new Date(ham);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toISOString().slice(0, 10) || varsayilanSaat.toISOString().slice(0, 10);
}

export function suresizMiCoz(deger: unknown): boolean {
  return deger === true || deger === 1 || deger === '1' || deger === 'true';
}

export function bugunGunAnahtari(simdi: Date): string {
  return simdi.toISOString().slice(0, 10);
}

export function ilkCozulmusDomain(candidates: Array<string | undefined | null>): string {
  for (const c of candidates) {
    const norm = domainNormalizeEt(c);
    if (norm) return norm;
  }
  return '';
}

export function licKokUrlCoz(apiUrl: string): string {
  try {
    return new URL(apiUrl).origin;
  } catch {
    return 'https://lic.guzelteknoloji.com';
  }
}
