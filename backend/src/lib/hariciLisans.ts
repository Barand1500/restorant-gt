import { config } from '../config.js';
import { hariciLisansKayitKaydet, hariciLisansKayitOku } from './ayarlar.js';
import {
  bugunGunAnahtari,
  domainNormalizeEt,
  licKokUrlCoz,
  suresizMiCoz,
  tarihGunAnahtari,
  type HariciLisansAyar,
  type HariciLisansDbKayit,
  type HariciLisansDurum,
  type HariciLisansSonGecerliKayit,
} from './hariciLisansYardimci.js';

type FetchBenzeri = typeof fetch;

type HariciLisansKayitGuncelleme = {
  expectedKey?: string;
  sonGecerli?: HariciLisansSonGecerliKayit | null;
};

interface HariciLisansBagimlilik {
  ayarlar?: HariciLisansAyar;
  anahtarOku?: () => Promise<string>;
  anahtarKaydet?: (anahtar: string) => Promise<void>;
  kayitOku?: () => Promise<HariciLisansDbKayit>;
  kayitKaydet?: (guncelleme: HariciLisansKayitGuncelleme) => Promise<void>;
  fetchFn?: FetchBenzeri;
  nowFn?: () => number;
}

class LisansSunucuErisimHatasi extends Error {
  constructor(mesaj: string) {
    super(mesaj);
    this.name = 'LisansSunucuErisimHatasi';
  }
}

class LisansReddedildiHatasi extends Error {
  readonly reason: string;
  constructor(reason: string, mesaj: string) {
    super(mesaj);
    this.name = 'LisansReddedildiHatasi';
    this.reason = reason;
  }
}

const JWT_ONBELLEK_MS = 20 * 60 * 60 * 1000;
const ISTEK_ZAMAN_ASIMI_MS = 8000;
const DB_GRACE_YAZIM_ARALIGI_MS = 15 * 60 * 1000;

function sonGecerliKayitGecerliMi(k: unknown): k is HariciLisansSonGecerliKayit {
  if (!k || typeof k !== 'object') return false;
  const aday = k as Partial<HariciLisansSonGecerliKayit>;
  return (
    typeof aday.checkedAtMs === 'number' &&
    Number.isFinite(aday.checkedAtMs) &&
    typeof aday.expectedKey === 'string' &&
    typeof aday.domain === 'string' &&
    Boolean(aday.durum && typeof aday.durum === 'object')
  );
}

interface LicKayit {
  id?: unknown;
  durum?: unknown;
  baslangic_tarihi?: unknown;
  bitis_tarihi?: unknown;
  startsAt?: unknown;
  expiresAt?: unknown;
  suresiz?: unknown;
  domain?: unknown;
  alan_adi?: unknown;
  urun_id?: unknown;
  urunId?: unknown;
  paket_id?: unknown;
  paketId?: unknown;
  lisans_anahtari?: unknown;
  anahtar?: unknown;
  firma?: { unvan?: unknown; ad?: unknown; domain?: unknown } | null;
  musteri?: { unvan?: unknown; ad?: unknown; ad_soyad?: unknown; domain?: unknown } | null;
  urun?: { id?: unknown; ad?: unknown } | null;
  paket?: { id?: unknown; ad?: unknown } | null;
  urun_adi?: unknown;
  paket_adi?: unknown;
  firma_adi?: unknown;
}

function metinSec(deger: unknown): string | null {
  if (typeof deger !== 'string') return null;
  const temiz = deger.trim();
  return temiz || null;
}

function esitId(a: unknown, beklenen: string): boolean {
  if (!beklenen) return true;
  if (a === null || a === undefined) return false;
  return String(a).trim() === beklenen.trim();
}

function durumNormalizeEt(ham: unknown): string {
  return String(ham ?? '')
    .trim()
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[\s_]+/g, '-');
}

function modBRedNedeniCoz(
  veri: Record<string, unknown>,
  varsayilanMesaj: string
): { reason: string; message: string } {
  const apiMesaj = metinSec(veri.mesaj) ?? metinSec(veri.message);
  const adayKod = durumNormalizeEt(veri.kod ?? veri.code ?? veri.reason ?? veri.durum);

  if (adayKod === 'durduruldu' || adayKod === 'paused') {
    return { reason: 'PAUSED', message: apiMesaj ?? 'Lisansınız geçici olarak durdurulmuştur.' };
  }
  if (adayKod === 'askida' || adayKod === 'suspended') {
    return { reason: 'SUSPENDED', message: apiMesaj ?? 'Lisansınız geçici olarak askıya alınmıştır.' };
  }
  if (adayKod === 'iptal' || adayKod === 'silindi' || adayKod === 'cancelled') {
    return { reason: 'CANCELLED', message: apiMesaj ?? 'Lisansınız iptal edilmiştir.' };
  }
  if (adayKod === 'suresi-dolmus' || adayKod === 'expired') {
    return {
      reason: 'EXPIRED',
      message: apiMesaj ?? 'Lisans süreniz dolmuştur. Devam etmek için lisansınızı yenileyin.',
    };
  }
  if (adayKod === 'not-started' || adayKod === 'baslamadi') {
    return { reason: 'NOT_STARTED', message: apiMesaj ?? 'Lisans başlangıç tarihi henüz gelmedi.' };
  }
  if (adayKod === 'service-disabled') {
    return { reason: 'SERVICE_DISABLED', message: apiMesaj ?? 'Lisans servisi şu anda devre dışı.' };
  }
  if (adayKod === 'api-key-invalid') {
    return { reason: 'API_KEY_INVALID', message: apiMesaj ?? 'Lisans sunucusu API anahtarı geçersiz.' };
  }

  return {
    reason: 'NO_ACTIVE_LICENSE',
    message: apiMesaj ?? varsayilanMesaj,
  };
}

export class HariciLisansServisi {
  private readonly ayarlar: HariciLisansAyar;
  private readonly kayitOku: () => Promise<HariciLisansDbKayit>;
  private readonly kayitKaydet: (guncelleme: HariciLisansKayitGuncelleme) => Promise<void>;
  private readonly fetchFn: FetchBenzeri;
  private readonly nowFn: () => number;

  private jwtOnbellek: { token: string; sonKullanmaMs: number } | null = null;
  private sonDurum: {
    durum: HariciLisansDurum;
    zamanMs: number;
    anahtar: string;
    domain: string;
  } | null = null;
  private sonGecerli: {
    durum: HariciLisansDurum;
    zamanMs: number;
    anahtar: string;
    domain: string;
  } | null = null;
  private sonDbYazimMs: number | null = null;
  private sonDbYazimAnahtar = '';
  private sonDbYazimDomain = '';
  private devamEden: Promise<HariciLisansDurum> | null = null;

  constructor(bagimlilik: HariciLisansBagimlilik = {}) {
    this.ayarlar = bagimlilik.ayarlar ?? config.lisans;
    this.kayitOku =
      bagimlilik.kayitOku ??
      (bagimlilik.anahtarOku
        ? async () => ({ expectedKey: await bagimlilik.anahtarOku!() })
        : () => hariciLisansKayitOku());
    this.kayitKaydet =
      bagimlilik.kayitKaydet ??
      (bagimlilik.anahtarKaydet
        ? async (g) => {
            if (g.expectedKey !== undefined) {
              await bagimlilik.anahtarKaydet!(g.expectedKey);
            }
          }
        : (g) => hariciLisansKayitKaydet(g));
    this.fetchFn = bagimlilik.fetchFn ?? fetch;
    this.nowFn = bagimlilik.nowFn ?? (() => Date.now());
  }

  private bosDurum(
    alan: Partial<HariciLisansDurum> & Pick<HariciLisansDurum, 'valid' | 'reason' | 'message'>
  ): HariciLisansDurum {
    return {
      enabled: this.ayarlar.enabled,
      companyName: null,
      packageName: null,
      productName: null,
      domain: this.ayarlar.domain || null,
      startsAt: null,
      expiresAt: null,
      unlimited: false,
      checkedAt: new Date(this.nowFn()).toISOString(),
      graceMode: false,
      ...alan,
    };
  }

  private async zamanAsimliFetch(url: string, init: RequestInit): Promise<globalThis.Response> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ISTEK_ZAMAN_ASIMI_MS);
    try {
      return await this.fetchFn(url, { ...init, signal: ctrl.signal });
    } catch (err) {
      throw new LisansSunucuErisimHatasi(
        err instanceof Error ? `Lisans sunucusuna ulaşılamadı: ${err.message}` : 'Lisans sunucusuna ulaşılamadı'
      );
    } finally {
      clearTimeout(timer);
    }
  }

  private async jsonOkuSaf(yanit: globalThis.Response): Promise<Record<string, unknown>> {
    const text = await yanit.text();
    if (!text.trim()) return {};
    try {
      return JSON.parse(text) as Record<string, unknown>;
    } catch {
      return {};
    }
  }

  private async dbDurumYukle(): Promise<string> {
    try {
      const kayit = await this.kayitOku();
      if (sonGecerliKayitGecerliMi(kayit.sonGecerli)) {
        const sg = kayit.sonGecerli;
        if (!this.sonGecerli || sg.checkedAtMs > this.sonGecerli.zamanMs) {
          this.sonGecerli = {
            durum: sg.durum,
            zamanMs: sg.checkedAtMs,
            anahtar: sg.expectedKey,
            domain: sg.domain,
          };
        }
        if (this.sonDbYazimMs === null || sg.checkedAtMs > this.sonDbYazimMs) {
          this.sonDbYazimMs = sg.checkedAtMs;
          this.sonDbYazimAnahtar = sg.expectedKey;
          this.sonDbYazimDomain = sg.domain;
        }
      }

      const dbAnahtar = typeof kayit.expectedKey === 'string' ? kayit.expectedKey.trim() : '';
      if (dbAnahtar) return dbAnahtar;
    } catch {
      if (this.sonGecerli?.anahtar) return this.sonGecerli.anahtar;
    }
    return this.ayarlar.expectedKey.trim();
  }

  async aktifAnahtarGetir(): Promise<string> {
    return this.dbDurumYukle();
  }

  private async modAJwtAl(yenile = false): Promise<string> {
    const simdi = this.nowFn();
    if (!yenile && this.jwtOnbellek && simdi < this.jwtOnbellek.sonKullanmaMs) {
      return this.jwtOnbellek.token;
    }

    const origin = licKokUrlCoz(this.ayarlar.apiUrl);
    const yanit = await this.zamanAsimliFetch(`${origin}/api/yetki/giris`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eposta: this.ayarlar.authEmail,
        sifre: this.ayarlar.authPassword,
      }),
    });

    if (yanit.status >= 500) {
      throw new LisansSunucuErisimHatasi(`Lisans giriş sunucusu hatası (${yanit.status})`);
    }

    const veri = await this.jsonOkuSaf(yanit);
    const token = metinSec(veri.token);
    if (!yanit.ok || !veri.basarili || !token) {
      this.jwtOnbellek = null;
      throw new LisansReddedildiHatasi(
        'AUTH_FAILED',
        metinSec(veri.mesaj) ?? metinSec(veri.message) ?? 'Lisans sunucusu oturumu açılamadı'
      );
    }

    this.jwtOnbellek = { token, sonKullanmaMs: simdi + JWT_ONBELLEK_MS };
    return token;
  }

  private kayitMetaCikar(kayit: LicKayit, musteriYedek?: LicKayit['musteri']) {
    const kayitAnahtar = String(kayit.lisans_anahtari ?? kayit.anahtar ?? '').trim();
    const domain = domainNormalizeEt(
      String(
        kayit.domain ??
          kayit.alan_adi ??
          kayit.musteri?.domain ??
          musteriYedek?.domain ??
          kayit.firma?.domain ??
          ''
      )
    );
    const urunId = kayit.urun_id ?? kayit.urunId ?? kayit.urun?.id;
    const paketId = kayit.paket_id ?? kayit.paketId ?? kayit.paket?.id;
    const baslangic = tarihGunAnahtari(kayit.baslangic_tarihi ?? kayit.startsAt, new Date(this.nowFn()));
    const bitis = tarihGunAnahtari(kayit.bitis_tarihi ?? kayit.expiresAt, new Date(this.nowFn()));
    const suresiz = suresizMiCoz(kayit.suresiz);

    const firmaAdi =
      metinSec(kayit.firma_adi) ??
      metinSec(kayit.musteri?.unvan) ??
      metinSec(kayit.musteri?.ad_soyad) ??
      metinSec(kayit.musteri?.ad) ??
      metinSec(musteriYedek?.unvan) ??
      metinSec(musteriYedek?.ad_soyad) ??
      metinSec(musteriYedek?.ad) ??
      metinSec(kayit.firma?.unvan) ??
      metinSec(kayit.firma?.ad);

    const urunAdi = metinSec(kayit.urun_adi) ?? metinSec(kayit.urun?.ad);
    const paketAdi = metinSec(kayit.paket_adi) ?? metinSec(kayit.paket?.ad);

    return {
      kayitAnahtar,
      domain,
      urunId,
      paketId,
      baslangic,
      bitis,
      suresiz,
      firmaAdi,
      urunAdi,
      paketAdi,
    };
  }

  private kaydiDegerlendir(
    kayit: LicKayit,
    expectedKey: string,
    bugun: string,
    musteriYedek?: LicKayit['musteri']
  ): { uygun: boolean; reason: string; message: string; durum: HariciLisansDurum } {
    const meta = this.kayitMetaCikar(kayit, musteriYedek);
    const keyEslesir = meta.kayitAnahtar === expectedKey;
    const domainEslesir = Boolean(this.ayarlar.domain) && meta.domain === this.ayarlar.domain;
    const urunEslesir = esitId(meta.urunId, this.ayarlar.productId);
    const paketEslesir = esitId(meta.paketId, this.ayarlar.packageId);

    if (!domainEslesir || !urunEslesir || !paketEslesir) {
      return {
        uygun: false,
        reason: 'NO_ACTIVE_LICENSE',
        message: 'Bu alan adı için kayıtlı lisans bulunamadı.',
        durum: this.bosDurum({
          valid: false,
          reason: 'NO_ACTIVE_LICENSE',
          message: 'Bu alan adı için kayıtlı lisans bulunamadı.',
        }),
      };
    }

    const metaAlanlar = {
      companyName: meta.firmaAdi,
      productName: meta.urunAdi,
      packageName: meta.paketAdi,
      domain: meta.domain || this.ayarlar.domain || null,
      startsAt: meta.baslangic,
      expiresAt: meta.suresiz ? null : meta.bitis,
      unlimited: meta.suresiz,
      graceMode: false,
    };

    if (!keyEslesir) {
      const message = 'Girilen lisans anahtarı bu alan adındaki kayıtla eşleşmiyor.';
      return {
        uygun: false,
        reason: 'KEY_MISMATCH',
        message,
        durum: this.bosDurum({
          valid: false,
          reason: 'KEY_MISMATCH',
          message,
          ...metaAlanlar,
        }),
      };
    }

    const durumKod = durumNormalizeEt(kayit.durum);
    if (durumKod === 'durduruldu') {
      const message = 'Lisansınız geçici olarak durdurulmuştur.';
      return {
        uygun: false,
        reason: 'PAUSED',
        message,
        durum: this.bosDurum({ valid: false, reason: 'PAUSED', message, ...metaAlanlar }),
      };
    }

    if (durumKod === 'askida') {
      const message = 'Lisansınız geçici olarak askıya alınmıştır.';
      return {
        uygun: false,
        reason: 'SUSPENDED',
        message,
        durum: this.bosDurum({ valid: false, reason: 'SUSPENDED', message, ...metaAlanlar }),
      };
    }

    if (durumKod === 'iptal' || durumKod === 'silindi') {
      const message = 'Lisansınız iptal edilmiştir.';
      return {
        uygun: false,
        reason: 'CANCELLED',
        message,
        durum: this.bosDurum({ valid: false, reason: 'CANCELLED', message, ...metaAlanlar }),
      };
    }

    if (durumKod === 'suresi-dolmus') {
      const message = 'Lisans süreniz dolmuştur. Devam etmek için lisansınızı yenileyin.';
      return {
        uygun: false,
        reason: 'EXPIRED',
        message,
        durum: this.bosDurum({ valid: false, reason: 'EXPIRED', message, ...metaAlanlar }),
      };
    }

    if (durumKod !== 'aktif') {
      const message = 'Lisans pasif durumda.';
      return {
        uygun: false,
        reason: 'INACTIVE',
        message,
        durum: this.bosDurum({ valid: false, reason: 'INACTIVE', message, ...metaAlanlar }),
      };
    }

    if (meta.baslangic && meta.baslangic > bugun) {
      const message = 'Lisans başlangıç tarihi henüz gelmedi.';
      return {
        uygun: false,
        reason: 'NOT_STARTED',
        message,
        durum: this.bosDurum({ valid: false, reason: 'NOT_STARTED', message, ...metaAlanlar }),
      };
    }

    if (!meta.suresiz && (!meta.bitis || meta.bitis < bugun)) {
      const message = 'Lisans süreniz dolmuştur. Devam etmek için lisansınızı yenileyin.';
      return {
        uygun: false,
        reason: 'EXPIRED',
        message,
        durum: this.bosDurum({ valid: false, reason: 'EXPIRED', message, ...metaAlanlar }),
      };
    }

    return {
      uygun: true,
      reason: 'VALID',
      message: 'Lisans geçerli',
      durum: this.bosDurum({
        valid: true,
        reason: 'VALID',
        message: 'Lisans geçerli',
        ...metaAlanlar,
      }),
    };
  }

  private async modAIleDogrula(expectedKey: string): Promise<HariciLisansDurum> {
    const origin = licKokUrlCoz(this.ayarlar.apiUrl);
    let token = await this.modAJwtAl(false);

    let yanit = await this.zamanAsimliFetch(`${origin}/api/lisanslar`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (yanit.status === 401) {
      this.jwtOnbellek = null;
      token = await this.modAJwtAl(true);
      yanit = await this.zamanAsimliFetch(`${origin}/api/lisanslar`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
    }

    if (yanit.status >= 500) {
      throw new LisansSunucuErisimHatasi(`Lisans listesi sunucu hatası (${yanit.status})`);
    }

    const veri = await this.jsonOkuSaf(yanit);
    if (!yanit.ok || !veri.basarili || !Array.isArray(veri.veri)) {
      throw new LisansReddedildiHatasi(
        'LIC_REJECTED',
        metinSec(veri.mesaj) ?? metinSec(veri.message) ?? 'Lisans listesi doğrulanamadı'
      );
    }

    const bugun = bugunGunAnahtari(new Date(this.nowFn()));
    const liste = veri.veri as LicKayit[];

    const adaylar = liste
      .map((kayit) => ({ kayit, meta: this.kayitMetaCikar(kayit) }))
      .filter(
        ({ meta }) =>
          Boolean(this.ayarlar.domain) &&
          meta.domain === this.ayarlar.domain &&
          esitId(meta.urunId, this.ayarlar.productId) &&
          esitId(meta.paketId, this.ayarlar.packageId)
      );

    if (adaylar.length === 0) {
      return this.bosDurum({
        valid: false,
        reason: 'NO_ACTIVE_LICENSE',
        message: 'Bu alan adı için kayıtlı lisans bulunamadı.',
      });
    }

    const anahtarEslesenler = adaylar.filter(({ meta }) => meta.kayitAnahtar === expectedKey);
    if (anahtarEslesenler.length > 0) {
      const degerlendirmeler = anahtarEslesenler.map(({ kayit }) =>
        this.kaydiDegerlendir(kayit, expectedKey, bugun)
      );
      const gecerli = degerlendirmeler.find((d) => d.uygun);
      if (gecerli) return gecerli.durum;

      const oncelik = ['PAUSED', 'SUSPENDED', 'NOT_STARTED', 'EXPIRED', 'INACTIVE', 'CANCELLED'];
      degerlendirmeler.sort((a, b) => {
        const ai = oncelik.indexOf(a.reason);
        const bi = oncelik.indexOf(b.reason);
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      });
      return degerlendirmeler[0].durum;
    }

    const durumOncelik = ['aktif', 'durduruldu', 'askida', 'suresi-dolmus', 'iptal', 'silindi'];
    const siraliAdaylar = [...adaylar].sort((a, b) => {
      const ai = durumOncelik.indexOf(durumNormalizeEt(a.kayit.durum));
      const bi = durumOncelik.indexOf(durumNormalizeEt(b.kayit.durum));
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });

    return this.kaydiDegerlendir(siraliAdaylar[0].kayit, expectedKey, bugun).durum;
  }

  private async modBIleDogrula(expectedKey: string): Promise<HariciLisansDurum> {
    const body: Record<string, string> = { domain: this.ayarlar.domain };
    if (this.ayarlar.productId) body.urun_id = this.ayarlar.productId;
    if (this.ayarlar.packageId) body.paket_id = this.ayarlar.packageId;

    const yanit = await this.zamanAsimliFetch(this.ayarlar.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.ayarlar.apiKey,
      },
      body: JSON.stringify(body),
    });

    if (yanit.status >= 500) {
      throw new LisansSunucuErisimHatasi(`Lisans kontrol sunucusu hatası (${yanit.status})`);
    }

    const veri = await this.jsonOkuSaf(yanit);
    if (yanit.status === 401 || yanit.status === 403) {
      return this.bosDurum({
        valid: false,
        reason: 'API_KEY_INVALID',
        message: metinSec(veri.mesaj) ?? metinSec(veri.message) ?? 'Lisans sunucusu API anahtarı geçersiz.',
      });
    }

    const detay = (veri.veri ?? {}) as { musteri?: LicKayit['musteri']; lisans?: LicKayit };
    const lisans = detay.lisans;
    const bugun = bugunGunAnahtari(new Date(this.nowFn()));

    if (!yanit.ok || !veri.basarili || !veri.erisim_var) {
      if (lisans) {
        const degerlendirme = this.kaydiDegerlendir(
          {
            ...lisans,
            durum: lisans.durum ?? veri.durum ?? 'pasif',
            domain: lisans.domain ?? this.ayarlar.domain,
            urun_id: lisans.urun_id ?? lisans.urunId ?? lisans.urun?.id ?? (this.ayarlar.productId || undefined),
            paket_id: lisans.paket_id ?? lisans.paketId ?? lisans.paket?.id ?? (this.ayarlar.packageId || undefined),
          },
          expectedKey,
          bugun,
          detay.musteri
        );
        if (!degerlendirme.uygun) {
          return degerlendirme.durum;
        }
        return this.bosDurum({
          ...degerlendirme.durum,
          valid: false,
          reason: 'NO_ACTIVE_LICENSE',
          message:
            metinSec(veri.mesaj) ??
            metinSec(veri.message) ??
            'Bu alan adı için geçerli paket erişimi yok',
        });
      }

      const cozulmus = modBRedNedeniCoz(veri, 'Bu alan adı için geçerli paket erişimi yok');
      const firmaAdi =
        metinSec(detay.musteri?.unvan) ??
        metinSec(detay.musteri?.ad_soyad) ??
        metinSec(detay.musteri?.ad);
      return this.bosDurum({
        valid: false,
        reason: cozulmus.reason,
        message: cozulmus.message,
        companyName: firmaAdi,
      });
    }

    if (!lisans) {
      return this.bosDurum({
        valid: false,
        reason: 'NO_ACTIVE_LICENSE',
        message: 'Lisans detayı sunucudan alınamadı',
      });
    }

    const degerlendirme = this.kaydiDegerlendir(
      {
        ...lisans,
        durum: lisans.durum ?? 'aktif',
        domain: lisans.domain ?? this.ayarlar.domain,
        urun_id: lisans.urun_id ?? lisans.urunId ?? lisans.urun?.id ?? (this.ayarlar.productId || undefined),
        paket_id: lisans.paket_id ?? lisans.paketId ?? lisans.paket?.id ?? (this.ayarlar.packageId || undefined),
      },
      expectedKey,
      bugun,
      detay.musteri
    );

    return degerlendirme.durum;
  }

  private async hariciKontrolEt(expectedKey: string): Promise<HariciLisansDurum> {
    if (!this.ayarlar.domain) {
      return this.bosDurum({
        valid: false,
        reason: 'DOMAIN_MISSING',
        message: 'Lisans alan adı (LICENSE_DOMAIN veya FRONTEND_URL) yapılandırılmamış',
      });
    }

    if (!expectedKey) {
      return this.bosDurum({
        valid: false,
        reason: 'KEY_MISSING',
        message: 'Lisans anahtarı girilmemiş',
      });
    }

    if (this.ayarlar.authEmail && this.ayarlar.authPassword) {
      return this.modAIleDogrula(expectedKey);
    }

    if (this.ayarlar.apiKey) {
      return this.modBIleDogrula(expectedKey);
    }

    return this.bosDurum({
      valid: false,
      reason: 'NOT_CONFIGURED',
      message: 'Lisans sunucusu kimlik bilgileri (.env) tanımlı değil',
    });
  }

  private graceModuDene(expectedKey: string, hataMesaji: string): HariciLisansDurum | null {
    if (this.ayarlar.graceHours <= 0 || !this.sonGecerli) return null;
    if (this.sonGecerli.anahtar !== expectedKey || this.sonGecerli.domain !== this.ayarlar.domain) {
      return null;
    }

    const gecenMs = this.nowFn() - this.sonGecerli.zamanMs;
    const limitMs = this.ayarlar.graceHours * 60 * 60 * 1000;
    if (gecenMs > limitMs) return null;

    return {
      ...this.sonGecerli.durum,
      valid: true,
      graceMode: true,
      reason: 'GRACE_MODE',
      message: `Lisans sunucusuna geçici erişilemiyor (${hataMesaji}). Son geçerli doğrulama üzerinden tolerans aktif.`,
      checkedAt: new Date(this.nowFn()).toISOString(),
    };
  }

  async durumGetir(secenek: { zorlaYenile?: boolean } = {}): Promise<HariciLisansDurum> {
    if (!this.ayarlar.enabled) {
      return this.bosDurum({
        enabled: false,
        valid: true,
        reason: 'DISABLED',
        message: 'Lisans doğrulaması devre dışı',
      });
    }

    const expectedKey = await this.dbDurumYukle();
    const simdi = this.nowFn();
    const ttlMs = this.ayarlar.cacheTtlSeconds * 1000;

    if (
      !secenek.zorlaYenile &&
      this.sonDurum &&
      this.sonDurum.anahtar === expectedKey &&
      this.sonDurum.domain === this.ayarlar.domain &&
      simdi - this.sonDurum.zamanMs < ttlMs
    ) {
      return this.sonDurum.durum;
    }

    if (this.devamEden && !secenek.zorlaYenile) {
      return this.devamEden;
    }

    const calis = (async (): Promise<HariciLisansDurum> => {
      let sonuc: HariciLisansDurum;
      try {
        sonuc = await this.hariciKontrolEt(expectedKey);
      } catch (err) {
        if (err instanceof LisansSunucuErisimHatasi) {
          const grace = this.graceModuDene(expectedKey, err.message);
          if (grace) {
            this.sonDurum = {
              durum: grace,
              zamanMs: this.nowFn(),
              anahtar: expectedKey,
              domain: this.ayarlar.domain,
            };
            return grace;
          }
          sonuc = this.bosDurum({
            valid: false,
            reason: 'SERVER_UNREACHABLE',
            message: err.message,
          });
        } else if (err instanceof LisansReddedildiHatasi) {
          sonuc = this.bosDurum({
            valid: false,
            reason: err.reason,
            message: err.message,
          });
        } else {
          sonuc = this.bosDurum({
            valid: false,
            reason: 'UNKNOWN_ERROR',
            message: err instanceof Error ? err.message : 'Lisans doğrulaması başarısız',
          });
        }
      }

      const kayitZamani = this.nowFn();
      this.sonDurum = {
        durum: sonuc,
        zamanMs: kayitZamani,
        anahtar: expectedKey,
        domain: this.ayarlar.domain,
      };
      if (sonuc.valid && !sonuc.graceMode) {
        this.sonGecerli = {
          durum: sonuc,
          zamanMs: kayitZamani,
          anahtar: expectedKey,
          domain: this.ayarlar.domain,
        };

        const dbYazGerekli =
          this.sonDbYazimMs === null ||
          this.sonDbYazimAnahtar !== expectedKey ||
          this.sonDbYazimDomain !== this.ayarlar.domain ||
          kayitZamani - this.sonDbYazimMs >= DB_GRACE_YAZIM_ARALIGI_MS;

        if (dbYazGerekli) {
          try {
            await this.kayitKaydet({
              sonGecerli: {
                checkedAtMs: kayitZamani,
                checkedAt: sonuc.checkedAt,
                expectedKey,
                domain: this.ayarlar.domain,
                durum: sonuc,
              },
            });
            this.sonDbYazimMs = kayitZamani;
            this.sonDbYazimAnahtar = expectedKey;
            this.sonDbYazimDomain = this.ayarlar.domain;
          } catch {
            // DB yazim hatasi canli lisans cevabini dusurmesin
          }
        }
      }
      return sonuc;
    })();

    if (!secenek.zorlaYenile) {
      this.devamEden = calis;
    }

    try {
      return await calis;
    } finally {
      if (this.devamEden === calis) {
        this.devamEden = null;
      }
    }
  }

  async anahtariDogrulaVeKaydet(
    yeniAnahtar: string
  ): Promise<{ ok: boolean; durum: HariciLisansDurum }> {
    const temizAnahtar = yeniAnahtar.trim();
    if (!temizAnahtar) {
      return {
        ok: false,
        durum: this.bosDurum({
          valid: false,
          reason: 'KEY_MISSING',
          message: 'Lisans anahtarı boş olamaz',
        }),
      };
    }

    let sonuc: HariciLisansDurum;
    try {
      sonuc = await this.hariciKontrolEt(temizAnahtar);
    } catch (err) {
      const reason = err instanceof LisansReddedildiHatasi ? err.reason : 'SERVER_UNREACHABLE';
      const message = err instanceof Error ? err.message : 'Lisans doğrulaması başarısız';
      return {
        ok: false,
        durum: this.bosDurum({ valid: false, reason, message }),
      };
    }

    if (!sonuc.valid) {
      return { ok: false, durum: sonuc };
    }

    const simdi = this.nowFn();
    await this.kayitKaydet({
      expectedKey: temizAnahtar,
      sonGecerli: {
        checkedAtMs: simdi,
        checkedAt: sonuc.checkedAt,
        expectedKey: temizAnahtar,
        domain: this.ayarlar.domain,
        durum: sonuc,
      },
    });
    this.sonDbYazimMs = simdi;
    this.sonDbYazimAnahtar = temizAnahtar;
    this.sonDbYazimDomain = this.ayarlar.domain;
    this.sonDurum = {
      durum: sonuc,
      zamanMs: simdi,
      anahtar: temizAnahtar,
      domain: this.ayarlar.domain,
    };
    this.sonGecerli = {
      durum: sonuc,
      zamanMs: simdi,
      anahtar: temizAnahtar,
      domain: this.ayarlar.domain,
    };

    return { ok: true, durum: sonuc };
  }
}

export const hariciLisansServisi = new HariciLisansServisi();
