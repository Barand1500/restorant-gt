import { adminHeaders } from '@/admin/ortak/api/adminFetch';
import { jsonYanitOku } from '@/araclar/jsonFetch';
import { BACKEND_YOK } from '@/yapilandirma/uygulama';

const API_URL = import.meta.env.VITE_API_URL ?? '/api';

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

export interface AdminLisansBilgi extends HariciLisansDurum {
  expectedKey: string;
}

const OFFLINE_DURUM: AdminLisansBilgi = {
  enabled: false,
  valid: true,
  reason: 'DISABLED',
  message: 'Offline geliştirme modu (BACKEND_YOK=true)',
  companyName: 'Güzel Teknoloji',
  packageName: null,
  productName: 'Restorant Admin',
  domain: null,
  startsAt: null,
  expiresAt: null,
  unlimited: true,
  checkedAt: new Date().toISOString(),
  graceMode: false,
  expectedKey: '',
};

export async function publicLisansDurumuGetir(yenile = false): Promise<HariciLisansDurum> {
  if (BACKEND_YOK) {
    return {
      ...OFFLINE_DURUM,
      domain: typeof window !== 'undefined' ? window.location.hostname : null,
      checkedAt: new Date().toISOString(),
    };
  }

  const qs = yenile ? '?yenile=1' : '';
  const yanit = await fetch(`${API_URL}/public/license${qs}`);
  const veri = await jsonYanitOku<{ message?: string; mesaj?: string } & HariciLisansDurum>(yanit);
  if (!yanit.ok) {
    throw new Error(veri.message ?? veri.mesaj ?? 'Lisans durumu alınamadı');
  }
  return veri;
}

export async function publicLisansAktifEt(girdi: {
  expectedKey: string;
}): Promise<HariciLisansDurum> {
  if (BACKEND_YOK) {
    return publicLisansDurumuGetir();
  }

  const yanit = await fetch(`${API_URL}/public/license/activate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ expectedKey: girdi.expectedKey }),
  });
  const veri = await jsonYanitOku<{ message?: string; mesaj?: string } & HariciLisansDurum>(yanit);
  if (!yanit.ok) {
    throw new Error(veri.message ?? veri.mesaj ?? 'Lisans doğrulanamadı');
  }
  return veri;
}

export async function adminLisansBilgiGetir(yenile = false): Promise<AdminLisansBilgi> {
  if (BACKEND_YOK) {
    return {
      ...OFFLINE_DURUM,
      domain: typeof window !== 'undefined' ? window.location.hostname : null,
      checkedAt: new Date().toISOString(),
    };
  }

  const qs = yenile ? '?yenile=1' : '';
  const yanit = await fetch(`${API_URL}/license/info${qs}`, {
    headers: adminHeaders(false),
  });
  const veri = await jsonYanitOku<{ message?: string; mesaj?: string } & AdminLisansBilgi>(yanit);
  if (!yanit.ok) {
    throw new Error(veri.message ?? veri.mesaj ?? 'Lisans bilgisi alınamadı');
  }
  return veri;
}

export async function adminLisansAnahtariGuncelle(expectedKey: string): Promise<AdminLisansBilgi> {
  if (BACKEND_YOK) {
    return { ...OFFLINE_DURUM, expectedKey };
  }

  const yanit = await fetch(`${API_URL}/license/info`, {
    method: 'PUT',
    headers: adminHeaders(true),
    body: JSON.stringify({ expectedKey }),
  });
  const veri = await jsonYanitOku<{ message?: string; mesaj?: string } & AdminLisansBilgi>(yanit);
  if (!yanit.ok) {
    throw new Error(veri.message ?? veri.mesaj ?? 'Lisans anahtarı doğrulanamadı');
  }
  return veri;
}
