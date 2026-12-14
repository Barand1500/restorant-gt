import { useEffect, useState } from 'react';

export interface OzelGun {
  ad: string;
  kisaAd: string;
  tur: 'resmi' | 'dini' | 'anma';
}

interface NagerHolidayDto {
  date: string;
  localName: string;
  name?: string;
}

const API_ONBELLEK_ONEK = 'ap-ozel-gunler-api-v1-';
const API_ONBELLEK_SURE_MS = 30 * 24 * 60 * 60 * 1000;
const OLAY_ADI = 'ap-ozel-gunler-guncellendi';

const SABIT_OZEL_GUNLER: Record<string, OzelGun> = {
  '01-01': { ad: 'Yılbaşı', kisaAd: 'Yılbaşı', tur: 'resmi' },
  '04-23': { ad: '23 Nisan Ulusal Egemenlik ve Çocuk Bayramı', kisaAd: '23 Nisan', tur: 'resmi' },
  '05-01': { ad: '1 Mayıs Emek ve Dayanışma Günü', kisaAd: '1 Mayıs', tur: 'resmi' },
  '05-19': { ad: "19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı", kisaAd: '19 Mayıs', tur: 'resmi' },
  '07-15': { ad: '15 Temmuz Demokrasi ve Millî Birlik Günü', kisaAd: '15 Temmuz', tur: 'resmi' },
  '08-30': { ad: '30 Ağustos Zafer Bayramı', kisaAd: '30 Ağustos', tur: 'resmi' },
  '10-29': { ad: '29 Ekim Cumhuriyet Bayramı', kisaAd: '29 Ekim', tur: 'resmi' },
  '11-10': { ad: "10 Kasım Atatürk'ü Anma Günü", kisaAd: '10 Kasım', tur: 'anma' },
};

const DINI_OZEL_GUNLER_YEDEK: Record<string, OzelGun> = {
  // 2025
  '2025-03-30': { ad: 'Ramazan Bayramı 1. Gün', kisaAd: 'Ramazan Bayramı', tur: 'dini' },
  '2025-03-31': { ad: 'Ramazan Bayramı 2. Gün', kisaAd: 'Ramazan Bayramı', tur: 'dini' },
  '2025-04-01': { ad: 'Ramazan Bayramı 3. Gün', kisaAd: 'Ramazan Bayramı', tur: 'dini' },
  '2025-06-06': { ad: 'Kurban Bayramı 1. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  '2025-06-07': { ad: 'Kurban Bayramı 2. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  '2025-06-08': { ad: 'Kurban Bayramı 3. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  '2025-06-09': { ad: 'Kurban Bayramı 4. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  // 2026
  '2026-03-20': { ad: 'Ramazan Bayramı 1. Gün', kisaAd: 'Ramazan Bayramı', tur: 'dini' },
  '2026-03-21': { ad: 'Ramazan Bayramı 2. Gün', kisaAd: 'Ramazan Bayramı', tur: 'dini' },
  '2026-03-22': { ad: 'Ramazan Bayramı 3. Gün', kisaAd: 'Ramazan Bayramı', tur: 'dini' },
  '2026-05-27': { ad: 'Kurban Bayramı 1. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  '2026-05-28': { ad: 'Kurban Bayramı 2. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  '2026-05-29': { ad: 'Kurban Bayramı 3. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  '2026-05-30': { ad: 'Kurban Bayramı 4. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  // 2027
  '2027-03-09': { ad: 'Ramazan Bayramı 1. Gün', kisaAd: 'Ramazan Bayramı', tur: 'dini' },
  '2027-03-10': { ad: 'Ramazan Bayramı 2. Gün', kisaAd: 'Ramazan Bayramı', tur: 'dini' },
  '2027-03-11': { ad: 'Ramazan Bayramı 3. Gün', kisaAd: 'Ramazan Bayramı', tur: 'dini' },
  '2027-05-16': { ad: 'Kurban Bayramı 1. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  '2027-05-17': { ad: 'Kurban Bayramı 2. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  '2027-05-18': { ad: 'Kurban Bayramı 3. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  '2027-05-19': { ad: 'Kurban Bayramı 4. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  // 2028
  '2028-02-27': { ad: 'Ramazan Bayramı 1. Gün', kisaAd: 'Ramazan Bayramı', tur: 'dini' },
  '2028-02-28': { ad: 'Ramazan Bayramı 2. Gün', kisaAd: 'Ramazan Bayramı', tur: 'dini' },
  '2028-02-29': { ad: 'Ramazan Bayramı 3. Gün', kisaAd: 'Ramazan Bayramı', tur: 'dini' },
  '2028-05-05': { ad: 'Kurban Bayramı 1. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  '2028-05-06': { ad: 'Kurban Bayramı 2. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  '2028-05-07': { ad: 'Kurban Bayramı 3. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
  '2028-05-08': { ad: 'Kurban Bayramı 4. Gün', kisaAd: 'Kurban Bayramı', tur: 'dini' },
};

const apiYilHaritasi = new Map<number, Record<string, OzelGun>>();
const yuklenenYillar = new Map<number, Promise<void>>();

function apiKaydiniDonustur(kayit: NagerHolidayDto): OzelGun {
  const ayGun = kayit.date.slice(5);
  const sabit = SABIT_OZEL_GUNLER[ayGun];
  if (sabit) return sabit;

  const hamAd = (kayit.localName || kayit.name || '')
    .replace(/\s*\(Tentative Date\)/gi, '')
    .trim();
  const kucuk = hamAd.toLowerCase();

  if (kucuk.includes('ramazan')) {
    return { ad: hamAd, kisaAd: 'Ramazan Bayramı', tur: 'dini' };
  }
  if (kucuk.includes('kurban')) {
    return { ad: hamAd, kisaAd: 'Kurban Bayramı', tur: 'dini' };
  }
  return { ad: hamAd, kisaAd: hamAd, tur: 'resmi' };
}

function onbellektenOku(yil: number): Record<string, OzelGun> | null {
  try {
    const raw = localStorage.getItem(`${API_ONBELLEK_ONEK}${yil}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { zaman?: number; gunler?: Record<string, OzelGun> };
    if (!parsed?.gunler || typeof parsed.zaman !== 'number') return null;
    if (Date.now() - parsed.zaman > API_ONBELLEK_SURE_MS) return null;
    return parsed.gunler;
  } catch {
    return null;
  }
}

function onbellegeYaz(yil: number, gunler: Record<string, OzelGun>): void {
  try {
    localStorage.setItem(
      `${API_ONBELLEK_ONEK}${yil}`,
      JSON.stringify({ zaman: Date.now(), gunler })
    );
  } catch {
    /* yoksay */
  }
}

function guncellendiOlayiYay() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OLAY_ADI));
  }
}

export function ozelGunleriYukle(yil: number): Promise<void> {
  if (!Number.isFinite(yil) || yil < 1970 || yil > 2100) return Promise.resolve();
  if (apiYilHaritasi.has(yil)) return Promise.resolve();

  const onbellek = onbellektenOku(yil);
  if (onbellek) {
    apiYilHaritasi.set(yil, onbellek);
    guncellendiOlayiYay();
    return Promise.resolve();
  }

  const devamEden = yuklenenYillar.get(yil);
  if (devamEden) return devamEden;

  const istek = fetch(`https://date.nager.at/api/v3/PublicHolidays/${yil}/TR`)
    .then(async (res) => {
      if (!res.ok) return;
      const data = (await res.json()) as NagerHolidayDto[];
      if (!Array.isArray(data)) return;
      const harita: Record<string, OzelGun> = {};
      for (const item of data) {
        if (!item?.date) continue;
        harita[item.date] = apiKaydiniDonustur(item);
      }
      apiYilHaritasi.set(yil, harita);
      onbellegeYaz(yil, harita);
      guncellendiOlayiYay();
    })
    .catch(() => {
      /* Cevrimdisi durumda yerlesik tablo yedek olarak kullanilir */
    })
    .finally(() => {
      yuklenenYillar.delete(yil);
    });

  yuklenenYillar.set(yil, istek);
  return istek;
}

export function useYilOzelGunleri(yil: number): void {
  const [, setVersiyon] = useState(0);

  useEffect(() => {
    const handler = () => setVersiyon((v) => v + 1);
    window.addEventListener(OLAY_ADI, handler);
    void ozelGunleriYukle(yil);
    return () => window.removeEventListener(OLAY_ADI, handler);
  }, [yil]);
}

export function ozelGunAnahtardanBul(anahtar: string): OzelGun | null {
  const ayGun = anahtar.slice(5);
  if (SABIT_OZEL_GUNLER[ayGun]) return SABIT_OZEL_GUNLER[ayGun];

  const yil = Number(anahtar.slice(0, 4));
  const apiHarita = Number.isFinite(yil) ? apiYilHaritasi.get(yil) : undefined;
  if (apiHarita?.[anahtar]) return apiHarita[anahtar];

  return DINI_OZEL_GUNLER_YEDEK[anahtar] ?? null;
}

export function ozelGunBul(yil: number, ay0Tabanli: number, gun: number): OzelGun | null {
  const ayStr = String(ay0Tabanli + 1).padStart(2, '0');
  const gunStr = String(gun).padStart(2, '0');
  return ozelGunAnahtardanBul(`${yil}-${ayStr}-${gunStr}`);
}
