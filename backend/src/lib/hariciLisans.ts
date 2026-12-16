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

  private kaydiDegerlendir(
    kayit: LicKayit,
    expectedKey: string,
    bugun: string,
    musteriYedek?: LicKayit['musteri']
  ): { uygun: boolean; reason: string; message: string; durum?: HariciLisansDurum } {
    const kayitAnahtar = String(kayit.lisans_anahtari ?? kayit.anahtar ?? '').trim();
    const keyEslesir = kayitAnahtar === expectedKey;

    const domain = domainNormalizeEt(
      String(kayit.domain ?? kayit.alan_adi ?? kayit.musteri?.domain ?? musteriYedek?.domain ?? kayit.firma?.domain ?? '')
    );
    const domainEslesir = Boolean(this.ayarlar.domain) && domain === this.ayarlar.domain;

    const urunId = kayit.urun_id ?? kayit.urunId ?? kayit.urun?.id;
    const paketId = kayit.paket_id ?? kayit.paketId ?? kayit.paket?.id;
    const urunEslesir = esitId(urunId, this.ayarlar.productId);
    const paketEslesir = esitId(paketId, this.ayarlar.packageId);

    const baslangic = tarihGunAnahtari(kayit.baslangic_tarihi ?? kayit.startsAt, new Date(this.nowFn()));
    const bitis = tarihGunAnahtari(kayit.bitis_tarihi ?? kayit.expiresAt, new Date(this.nowFn()));
    const suresiz = suresizMiCoz(kayit.suresiz);
    const aktifMi = String(kayit.durum ?? '').trim().toLocaleLowerCase('tr') === 'aktif';

    if (!domainEslesir || !keyEslesir || !urunEslesir || !paketEslesir) {
      return {
        uygun: false,
        reason: 'KEY_OR_DOMAIN_MISMATCH',
        message: 'Lisans anahtarı veya alan adı bu kurulumla eşleşmiyor',
      };
    }

    if (!aktifMi) {
      return {
        uygun: false,
        reason: 'INACTIVE',
        message: 'Lisans pasif veya askıya alınmış durumda',
      };
    }

    if (baslangic && baslangic > bugun) {
      return {
        uygun: false,
        reason: 'NOT_STARTED',
        message: 'Lisans başlangıç tarihi henüz gelmedi',
      };
    }

    if (!suresiz && (!bitis || bitis < bugun)) {
      return {
        uygun: false,
        reason: 'EXPIRED',
        message: 'Lisans süresi sona ermiş',
      };
    }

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
      uygun: true,
      reason: 'VALID',
      message: 'Lisans geçerli',
      durum: this.bosDurum({
        valid: true,
        reason: 'VALID',
        message: 'Lisans geçerli',
        companyName: firmaAdi,
        productName: urunAdi,
        packageName: paketAdi,
        domain: domain || this.ayarlar.domain || null,
        startsAt: baslangic,
        expiresAt: suresiz ? null : bitis,
        unlimited: suresiz,
        graceMode: false,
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

    let yakinHata: { reason: string; message: string } | null = null;
    for (const kayit of liste) {
      const sonuc = this.kaydiDegerlendir(kayit, expectedKey, bugun);
      if (sonuc.uygun && sonuc.durum) return sonuc.durum;

      const kayitAnahtar = String(kayit.lisans_anahtari ?? kayit.anahtar ?? '').trim();
      const domain = domainNormalizeEt(
        String(kayit.domain ?? kayit.alan_adi ?? kayit.musteri?.domain ?? kayit.firma?.domain ?? '')
      );
      if (kayitAnahtar === expectedKey && domain === this.ayarlar.domain) {
        yakinHata = { reason: sonuc.reason, message: sonuc.message };
      }
    }

    return this.bosDurum({
      valid: false,
      reason: yakinHata?.reason ?? 'LICENSE_NOT_FOUND',
      message: yakinHata?.message ?? 'Bu alan adı ve lisans anahtarı için geçerli lisans bulunamadı',
    });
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
    if (!yanit.ok || !veri.basarili || !veri.erisim_var) {
      return this.bosDurum({
        valid: false,
        reason: 'NO_ACCESS',
        message: metinSec(veri.mesaj) ?? metinSec(veri.message) ?? 'Bu alan adı için geçerli paket erişimi yok',
      });
    }

    const detay = (veri.veri ?? {}) as { musteri?: LicKayit['musteri']; lisans?: LicKayit };
    const lisans = detay.lisans;
    if (!lisans) {
      return this.bosDurum({
        valid: false,
        reason: 'LICENSE_NOT_FOUND',
        message: 'Lisans detayı sunucudan alınamadı',
      });
    }

    const lisansAnahtari = String(lisans.lisans_anahtari ?? lisans.anahtar ?? '').trim();
    if (lisansAnahtari !== expectedKey) {
      return this.bosDurum({
        valid: false,
        reason: 'KEY_MISMATCH',
        message: 'Girilen lisans anahtarı sunucudaki kayıtla eşleşmiyor',
      });
    }

    const bugun = bugunGunAnahtari(new Date(this.nowFn()));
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

    if (degerlendirme.uygun && degerlendirme.durum) {
      return degerlendirme.durum;
    }

    return this.bosDurum({
      valid: false,
      reason: degerlendirme.reason,
      message: degerlendirme.message,
    });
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
