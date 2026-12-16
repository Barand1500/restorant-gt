export const VARSAYILAN_LISANS_CACHE_TTL_SANIYE = 60;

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

export interface HariciLisansSonGecerliKayit {
  checkedAtMs: number;
  checkedAt: string;
  expectedKey: string;
  domain: string;
  durum: HariciLisansDurum;
}

export interface HariciLisansDbKayit {
  expectedKey?: string;
  guncellemeTarihi?: string;
  sonGecerli?: HariciLisansSonGecerliKayit | null;
}

export function lisansCacheTtlCoz(ham?: string): number {
  return Math.max(
    1,
    Number(ham ?? VARSAYILAN_LISANS_CACHE_TTL_SANIYE) || VARSAYILAN_LISANS_CACHE_TTL_SANIYE
  );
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

const ISTANBUL_GUN_BICIM = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Istanbul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function bugunGunAnahtari(simdi: Date): string {
  const parcalar = ISTANBUL_GUN_BICIM.formatToParts(simdi);
  const yil = parcalar.find((p) => p.type === 'year')?.value;
  const ay = parcalar.find((p) => p.type === 'month')?.value;
  const gun = parcalar.find((p) => p.type === 'day')?.value;
  if (yil && ay && gun) return `${yil}-${ay}-${gun}`;
  return new Date(simdi.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function tarihGunAnahtari(deger: unknown, varsayilanSaat = new Date()): string | null {
  if (deger === null || deger === undefined || deger === '') return null;
  const ham = String(deger).trim();
  const isoPrefix = ham.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoPrefix) return isoPrefix[1];

  const dt = new Date(ham);
  if (Number.isNaN(dt.getTime())) return null;
  return bugunGunAnahtari(dt) || bugunGunAnahtari(varsayilanSaat);
}

export function suresizMiCoz(deger: unknown): boolean {
  return deger === true || deger === 1 || deger === '1' || deger === 'true';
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
