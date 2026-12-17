import assert from 'node:assert/strict';
import test from 'node:test';
import type { NextFunction, Request, Response } from 'express';
import {
  bugunGunAnahtari,
  domainNormalizeEt,
  lisansCacheTtlCoz,
  lisansEtkinMiCoz,
  type HariciLisansAyar,
  type HariciLisansDbKayit,
} from '../src/lib/hariciLisansYardimci.js';

process.env.DATABASE_URL ??= 'mysql://test:test@127.0.0.1:3306/test';

const { HariciLisansServisi } = await import('../src/lib/hariciLisans.js');
const { lisansKorumasiOlustur } = await import('../src/middleware/lisans.js');
const { publicActivateHandlerOlustur } = await import('../src/routes/public-license.js');

function ornekAyar(ek: Partial<HariciLisansAyar> = {}): HariciLisansAyar {
  return {
    enabled: true,
    apiUrl: 'https://lic.guzelteknoloji.com/api/erisim/paket-kontrol',
    apiKey: '',
    authEmail: '',
    authPassword: '',
    domain: 'restoran.guzelteknoloji.com',
    productId: '1',
    packageId: '',
    expectedKey: 'RST-2026-VALID',
    cacheTtlSeconds: 15,
    graceHours: 24,
    ...ek,
  };
}

function sahteYanit(status: number, body: unknown): globalThis.Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

test('domainNormalizeEt protokol, www, port ve path temizler', () => {
  assert.equal(domainNormalizeEt('https://WWW.Restoran.GuzelTeknoloji.com:8443/gt-admin'), 'restoran.guzelteknoloji.com');
  assert.equal(domainNormalizeEt('http://localhost:5174'), 'localhost');
  assert.equal(domainNormalizeEt('*'), '');
  assert.equal(domainNormalizeEt(''), '');
});

test('lisansEtkinMiCoz NODE_ENV ve LICENSE_ENABLED override kurallarina uyar', () => {
  assert.equal(lisansEtkinMiCoz(undefined, 'production'), true);
  assert.equal(lisansEtkinMiCoz(undefined, 'development'), false);
  assert.equal(lisansEtkinMiCoz(undefined, 'test'), false);
  assert.equal(lisansEtkinMiCoz('true', 'development'), true);
  assert.equal(lisansEtkinMiCoz('false', 'production'), false);
});

test('Mod A: JWT onbellekleme, 401 yenileme ve suresiz aktif lisans dogrulamasi', async () => {
  let girisSayisi = 0;
  let listeSayisi = 0;
  let saatMs = Date.UTC(2026, 11, 15, 10, 0, 0);

  const servis = new HariciLisansServisi({
    ayarlar: ornekAyar({
      authEmail: 'bot@lic.local',
      authPassword: 'secret',
    }),
    anahtarOku: async () => '',
    anahtarKaydet: async () => undefined,
    nowFn: () => saatMs,
    fetchFn: async (url, init) => {
      const u = String(url);
      if (u.endsWith('/api/yetki/giris')) {
        girisSayisi += 1;
        return sahteYanit(200, { basarili: true, token: `jwt-${girisSayisi}` });
      }
      if (u.endsWith('/api/lisanslar')) {
        listeSayisi += 1;
        const auth = (init?.headers as Record<string, string>)?.Authorization;
        // 3. liste cagrisinda 401 donup 1 kez yenileme tetikle
        if (listeSayisi === 3 && auth === 'Bearer jwt-1') {
          return sahteYanit(401, { basarili: false, mesaj: 'Token suresi doldu' });
        }
        return sahteYanit(200, {
          basarili: true,
          veri: [
            {
              durum: 'aktif',
              baslangic_tarihi: '2026-01-01',
              suresiz: 1,
              domain: 'https://www.restoran.guzelteknoloji.com',
              urun_id: 1,
              lisans_anahtari: 'RST-2026-VALID',
              firma: { unvan: 'Guzel Restoran A.S.' },
              urun: { ad: 'Restorant POS' },
              paket: { ad: 'Pro' },
            },
          ],
        });
      }
      throw new Error(`Beklenmeyen URL: ${u}`);
    },
  });

  const ilk = await servis.durumGetir();
  assert.equal(ilk.valid, true);
  assert.equal(ilk.unlimited, true);
  assert.equal(ilk.companyName, 'Guzel Restoran A.S.');
  assert.equal(girisSayisi, 1);
  assert.equal(listeSayisi, 1);

  // 10 sn sonra TTL (15 sn) dolmadi -> API'ye gitmez
  saatMs += 10_000;
  const onbellek = await servis.durumGetir();
  assert.equal(onbellek.valid, true);
  assert.equal(listeSayisi, 1);

  // 10 sn daha sonra TTL doldu -> ayni JWT (jwt-1) ile tekrar sorar
  saatMs += 10_000;
  const yenilenen = await servis.durumGetir();
  assert.equal(yenilenen.valid, true);
  assert.equal(girisSayisi, 1);
  assert.equal(listeSayisi, 2);

  // TTL dolunca 401 alir -> 1 kez jwt-2 ile yeniden giris yapar ve basarili olur
  saatMs += 20_000;
  const tokenYenile = await servis.durumGetir();
  assert.equal(tokenYenile.valid, true);
  assert.equal(girisSayisi, 2);
  assert.equal(listeSayisi, 4);
});

test('Mod B: x-api-key ile paket kontrol ve anahtar eslesmesi', async () => {
  const servis = new HariciLisansServisi({
    ayarlar: ornekAyar({ apiKey: 'gizli-api-key' }),
    anahtarOku: async () => 'DB-KEY-999',
    anahtarKaydet: async () => undefined,
    nowFn: () => Date.UTC(2026, 11, 15, 10, 0, 0),
    fetchFn: async (_url, init) => {
      const headers = init?.headers as Record<string, string>;
      assert.equal(headers['x-api-key'], 'gizli-api-key');
      return sahteYanit(200, {
        basarili: true,
        erisim_var: true,
        veri: {
          musteri: { unvan: 'Anadolu Sofrasi', domain: 'restoran.guzelteknoloji.com' },
          lisans: {
            durum: 'aktif',
            lisans_anahtari: 'DB-KEY-999',
            baslangic_tarihi: '2026-10-01',
            bitis_tarihi: '2027-01-01',
            suresiz: 0,
            urun_adi: 'Restorant GT',
            paket_adi: 'Kurumsal',
          },
        },
      });
    },
  });

  const durum = await servis.durumGetir();
  assert.equal(durum.valid, true);
  assert.equal(durum.unlimited, false);
  assert.equal(durum.companyName, 'Anadolu Sofrasi');
  assert.equal(durum.packageName, 'Kurumsal');
});

test('Grace mode: gecici sunucu kesintisinde 24 saat tolerans verir, yanlis anahtarda vermez', async () => {
  let saatMs = Date.UTC(2026, 11, 15, 10, 0, 0);
  let sunucuCoktu = false;
  let yanlisAnahtarDon = false;

  const servis = new HariciLisansServisi({
    ayarlar: ornekAyar({ apiKey: 'api-key', cacheTtlSeconds: 15, graceHours: 24 }),
    anahtarOku: async () => '',
    anahtarKaydet: async () => undefined,
    nowFn: () => saatMs,
    fetchFn: async () => {
      if (sunucuCoktu) {
        return sahteYanit(503, { mesaj: 'Bakim' });
      }
      return sahteYanit(200, {
        basarili: true,
        erisim_var: true,
        veri: {
          musteri: { unvan: 'Test Firma' },
          lisans: {
            durum: 'aktif',
            lisans_anahtari: yanlisAnahtarDon ? 'YANLIS-KEY' : 'RST-2026-VALID',
            suresiz: 1,
          },
        },
      });
    },
  });

  const ilk = await servis.durumGetir();
  assert.equal(ilk.valid, true);
  assert.equal(ilk.graceMode, false);

  // 2 saat sonra sunucu 503 verirse -> grace mode valid=true
  saatMs += 2 * 60 * 60 * 1000;
  sunucuCoktu = true;
  const grace = await servis.durumGetir();
  assert.equal(grace.valid, true);
  assert.equal(grace.graceMode, true);
  assert.equal(grace.reason, 'GRACE_MODE');

  // 24 saat limitini asinca -> gecersiz
  saatMs += 23 * 60 * 60 * 1000;
  const suresiBitti = await servis.durumGetir();
  assert.equal(suresiBitti.valid, false);
  assert.equal(suresiBitti.reason, 'SERVER_UNREACHABLE');

  // Sunucu duzelip acikca farkli anahtar donerse grace calismaz
  sunucuCoktu = false;
  yanlisAnahtarDon = true;
  saatMs += 30_000;
  const red = await servis.durumGetir();
  assert.equal(red.valid, false);
  assert.equal(red.reason, 'KEY_MISMATCH');
});

test('anahtariDogrulaVeKaydet gecersiz anahtari DB ye yazmaz, gecerliyi yazar', async () => {
  let kaydedilen = '';
  const servis = new HariciLisansServisi({
    ayarlar: ornekAyar({ apiKey: 'k' }),
    anahtarOku: async () => kaydedilen,
    anahtarKaydet: async (k) => {
      kaydedilen = k;
    },
    fetchFn: async () =>
      sahteYanit(200, {
        basarili: true,
        erisim_var: true,
        veri: {
          lisans: {
            durum: 'aktif',
            lisans_anahtari: 'YENI-DOGRU-ANAHTAR',
            suresiz: 1,
          },
        },
      }),
  });

  const basarisiz = await servis.anahtariDogrulaVeKaydet('HATALI-ANAHTAR');
  assert.equal(basarisiz.ok, false);
  assert.equal(kaydedilen, '');

  const basarili = await servis.anahtariDogrulaVeKaydet('YENI-DOGRU-ANAHTAR');
  assert.equal(basarili.ok, true);
  assert.equal(kaydedilen, 'YENI-DOGRU-ANAHTAR');
});

test('lisansKorumasi health ve public/license disindaki istekleri 403 LICENSE_INVALID ile engeller', async () => {
  const middleware = lisansKorumasiOlustur({
    durumGetir: async () =>
      ornekAyar() && {
        enabled: true,
        valid: false,
        reason: 'KEY_MISMATCH',
        message: 'Lisans gecersiz',
        companyName: null,
        packageName: null,
        productName: null,
        domain: 'restoran.guzelteknoloji.com',
        startsAt: null,
        expiresAt: null,
        unlimited: false,
        checkedAt: new Date().toISOString(),
        graceMode: false,
      },
  });

  async function calistir(originalUrl: string) {
    let status = 200;
    let body: unknown = null;
    let nextCalled = false;
    const req = { method: 'GET', originalUrl } as Request;
    const res = {
      status(kod: number) {
        status = kod;
        return this;
      },
      json(payload: unknown) {
        body = payload;
        return this;
      },
    } as unknown as Response;
    const next: NextFunction = () => {
      nextCalled = true;
    };
    await middleware(req, res, next);
    return { status, body, nextCalled };
  }

  const health = await calistir('/api/health');
  assert.equal(health.nextCalled, true);

  const pub = await calistir('/api/public/license');
  assert.equal(pub.nextCalled, true);

  const pubActivate = await calistir('/api/public/license/activate');
  assert.equal(pubActivate.nextCalled, true);

  const korunan = await calistir('/api/admin/kullanicilar');
  assert.equal(korunan.nextCalled, false);
  assert.equal(korunan.status, 403);
  assert.equal((korunan.body as { code: string }).code, 'LICENSE_INVALID');
});

test('varsayilan cache TTL 60 saniyedir', () => {
  assert.equal(lisansCacheTtlCoz(undefined), 60);
  assert.equal(lisansCacheTtlCoz(''), 60);
  assert.equal(lisansCacheTtlCoz('30'), 30);
});

test('Europe/Istanbul saat dilimine gore gun siniri dogru hesaplanir', async () => {
  assert.equal(bugunGunAnahtari(new Date('2026-12-15T21:30:00.000Z')), '2026-12-16');

  let saatMs = Date.parse('2026-12-15T20:30:00.000Z');
  const servis = new HariciLisansServisi({
    ayarlar: ornekAyar({ apiKey: 'k', cacheTtlSeconds: 1 }),
    kayitOku: async () => ({}),
    kayitKaydet: async () => undefined,
    nowFn: () => saatMs,
    fetchFn: async () =>
      sahteYanit(200, {
        basarili: true,
        erisim_var: true,
        veri: {
          lisans: {
            durum: 'aktif',
            lisans_anahtari: 'RST-2026-VALID',
            baslangic_tarihi: '2026-12-01',
            bitis_tarihi: '2026-12-15',
            suresiz: 0,
          },
        },
      }),
  });

  const geceOnce = await servis.durumGetir();
  assert.equal(geceOnce.valid, true);

  saatMs = Date.parse('2026-12-15T21:30:00.000Z');
  const geceSonra = await servis.durumGetir();
  assert.equal(geceSonra.valid, false);
  assert.equal(geceSonra.reason, 'EXPIRED');
});

test('DB grace kaliciligi, 15 dk yazim kisitlamasi ve yeniden baslatma sonrasi tolerans', async () => {
  let saatMs = Date.UTC(2026, 11, 15, 10, 0, 0);
  let dbKayit: HariciLisansDbKayit = {};
  let yazimSayisi = 0;

  const kayitOku = async (): Promise<HariciLisansDbKayit> => structuredClone(dbKayit);
  const kayitKaydet = async (guncelleme: {
    expectedKey?: string;
    sonGecerli?: HariciLisansDbKayit['sonGecerli'];
  }) => {
    yazimSayisi += 1;
    dbKayit = {
      ...dbKayit,
      ...(guncelleme.expectedKey !== undefined ? { expectedKey: guncelleme.expectedKey } : {}),
      ...(guncelleme.sonGecerli !== undefined ? { sonGecerli: structuredClone(guncelleme.sonGecerli) } : {}),
    };
  };

  const ayar = ornekAyar({ apiKey: 'k', cacheTtlSeconds: 60, graceHours: 24 });
  const servis1 = new HariciLisansServisi({
    ayarlar: ayar,
    kayitOku,
    kayitKaydet,
    nowFn: () => saatMs,
    fetchFn: async () =>
      sahteYanit(200, {
        basarili: true,
        erisim_var: true,
        veri: {
          lisans: {
            durum: 'aktif',
            lisans_anahtari: 'RST-2026-VALID',
            suresiz: 1,
          },
        },
      }),
  });

  const ilk = await servis1.durumGetir();
  assert.equal(ilk.valid, true);
  assert.equal(yazimSayisi, 1);

  saatMs += 5 * 60 * 1000;
  await servis1.durumGetir();
  assert.equal(yazimSayisi, 1);

  saatMs += 11 * 60 * 1000;
  await servis1.durumGetir();
  assert.equal(yazimSayisi, 2);

  saatMs += 60 * 1000;
  const guncel = await servis1.anahtariDogrulaVeKaydet('RST-2026-VALID');
  assert.equal(guncel.ok, true);
  assert.equal(yazimSayisi, 3);
  assert.equal(dbKayit.expectedKey, 'RST-2026-VALID');
  assert.equal(dbKayit.sonGecerli?.expectedKey, 'RST-2026-VALID');

  // Sunucu restart simülasyonu: yeni servis örneği, lic 503 dönüyor
  saatMs += 2 * 60 * 60 * 1000;
  const servis2 = new HariciLisansServisi({
    ayarlar: ayar,
    kayitOku,
    kayitKaydet,
    nowFn: () => saatMs,
    fetchFn: async () => sahteYanit(503, { mesaj: 'Bakim' }),
  });

  const restartSonrasi = await servis2.durumGetir();
  assert.equal(restartSonrasi.valid, true);
  assert.equal(restartSonrasi.graceMode, true);
  assert.equal(restartSonrasi.reason, 'GRACE_MODE');

  saatMs += 23 * 60 * 60 * 1000;
  const suresiDoldu = await servis2.durumGetir();
  assert.equal(suresiDoldu.valid, false);
  assert.equal(suresiDoldu.reason, 'SERVER_UNREACHABLE');
});

test('POST /public/license/activate lisans aktifken 409 LICENSE_ALREADY_ACTIVE doner', async () => {
  let aktivasyonCagrildi = false;
  let mevcutValid = true;

  const handler = publicActivateHandlerOlustur({
    durumGetir: async () => ({
      enabled: true,
      valid: mevcutValid,
      reason: mevcutValid ? 'VALID' : 'KEY_MISSING',
      message: mevcutValid ? 'Lisans geçerli' : 'Lisans anahtarı girilmemiş',
      companyName: null,
      packageName: null,
      productName: null,
      domain: 'restoran.guzelteknoloji.com',
      startsAt: null,
      expiresAt: null,
      unlimited: true,
      checkedAt: new Date().toISOString(),
      graceMode: false,
    }),
    anahtariDogrulaVeKaydet: async () => {
      aktivasyonCagrildi = true;
      return {
        ok: true,
        durum: {
          enabled: true,
          valid: true,
          reason: 'VALID',
          message: 'Lisans geçerli',
          companyName: null,
          packageName: null,
          productName: null,
          domain: 'restoran.guzelteknoloji.com',
          startsAt: null,
          expiresAt: null,
          unlimited: true,
          checkedAt: new Date().toISOString(),
          graceMode: false,
        },
      };
    },
  });

  async function cagir(expectedKey: string) {
    let status = 200;
    let body: unknown = null;
    const req = { body: { expectedKey } } as Request;
    const res = {
      status(kod: number) {
        status = kod;
        return this;
      },
      json(payload: unknown) {
        body = payload;
        return this;
      },
    } as unknown as Response;
    await handler(req, res);
    return { status, body };
  }

  const aktifken = await cagir('YENI-KEY');
  assert.equal(aktifken.status, 409);
  assert.equal((aktifken.body as { code: string }).code, 'LICENSE_ALREADY_ACTIVE');
  assert.equal(aktivasyonCagrildi, false);

  mevcutValid = false;
  const gecersizken = await cagir('YENI-KEY');
  assert.equal(gecersizken.status, 200);
  assert.equal(aktivasyonCagrildi, true);
});

test('Mod A: PAUSED, SUSPENDED, CANCELLED, EXPIRED ve NOT_STARTED durumlarini detaylarla dondurur', async () => {
  const senaryolar: Array<{
    durum: string;
    baslangic?: string;
    bitis?: string;
    beklenenReason: string;
    beklenenMesajParca: string;
  }> = [
    {
      durum: 'durduruldu',
      beklenenReason: 'PAUSED',
      beklenenMesajParca: 'durdurulmuştur',
    },
    {
      durum: 'askida',
      beklenenReason: 'SUSPENDED',
      beklenenMesajParca: 'askıya alınmıştır',
    },
    {
      durum: 'iptal',
      beklenenReason: 'CANCELLED',
      beklenenMesajParca: 'iptal edilmiştir',
    },
    {
      durum: 'silindi',
      beklenenReason: 'CANCELLED',
      beklenenMesajParca: 'iptal edilmiştir',
    },
    {
      durum: 'suresi-dolmus',
      bitis: '2026-12-01',
      beklenenReason: 'EXPIRED',
      beklenenMesajParca: 'süreniz dolmuştur',
    },
    {
      durum: 'aktif',
      baslangic: '2026-12-25',
      bitis: '2027-01-25',
      beklenenReason: 'NOT_STARTED',
      beklenenMesajParca: 'henüz gelmedi',
    },
  ];

  for (const s of senaryolar) {
    const servis = new HariciLisansServisi({
      ayarlar: ornekAyar({ authEmail: 'bot@lic.local', authPassword: 'secret' }),
      kayitOku: async () => ({ expectedKey: 'RST-2026-VALID' }),
      kayitKaydet: async () => undefined,
      nowFn: () => Date.parse('2026-12-17T10:00:00+03:00'),
      fetchFn: async (url) => {
        if (String(url).endsWith('/api/yetki/giris')) {
          return sahteYanit(200, { basarili: true, token: 'jwt-test' });
        }
        return sahteYanit(200, {
          basarili: true,
          veri: [
            {
              durum: s.durum,
              baslangic_tarihi: s.baslangic ?? '2026-01-01',
              bitis_tarihi: s.bitis ?? '2027-01-01',
              suresiz: 0,
              domain: 'restoran.guzelteknoloji.com',
              urun_id: 1,
              lisans_anahtari: 'RST-2026-VALID',
              firma: { unvan: 'Lezzet Durağı Ltd.' },
              urun: { ad: 'Restorant GT' },
              paket: { ad: 'Kurumsal' },
            },
          ],
        });
      },
    });

    const sonuc = await servis.durumGetir({ zorlaYenile: true });
    assert.equal(sonuc.valid, false);
    assert.equal(sonuc.reason, s.beklenenReason);
    assert.ok(sonuc.message.includes(s.beklenenMesajParca));
    assert.equal(sonuc.companyName, 'Lezzet Durağı Ltd.');
    assert.equal(sonuc.productName, 'Restorant GT');
    assert.equal(sonuc.packageName, 'Kurumsal');
    assert.equal(sonuc.domain, 'restoran.guzelteknoloji.com');
    assert.equal(sonuc.startsAt, s.baslangic ?? '2026-01-01');
    assert.equal(sonuc.expiresAt, s.bitis ?? '2027-01-01');
  }
});

test('Mod A: anahtar eslesmezse KEY_MISMATCH ve kayit yoksa NO_ACTIVE_LICENSE dondurur', async () => {
  const servisYanlisAnahtar = new HariciLisansServisi({
    ayarlar: ornekAyar({ authEmail: 'bot@lic.local', authPassword: 'secret' }),
    kayitOku: async () => ({ expectedKey: 'HATALI-ANAHTAR' }),
    kayitKaydet: async () => undefined,
    fetchFn: async (url) => {
      if (String(url).endsWith('/api/yetki/giris')) {
        return sahteYanit(200, { basarili: true, token: 'jwt-test' });
      }
      return sahteYanit(200, {
        basarili: true,
        veri: [
          {
            durum: 'durduruldu',
            baslangic_tarihi: '2026-01-01',
            suresiz: 1,
            domain: 'restoran.guzelteknoloji.com',
            urun_id: 1,
            lisans_anahtari: 'GERCEK-ANAHTAR',
            firma: { unvan: 'Guzel Restoran' },
            paket: { ad: 'Pro' },
          },
        ],
      });
    },
  });

  const mismatch = await servisYanlisAnahtar.durumGetir();
  assert.equal(mismatch.valid, false);
  assert.equal(mismatch.reason, 'KEY_MISMATCH');
  assert.equal(mismatch.companyName, 'Guzel Restoran');
  assert.equal(mismatch.packageName, 'Pro');

  const servisKayitYok = new HariciLisansServisi({
    ayarlar: ornekAyar({ authEmail: 'bot@lic.local', authPassword: 'secret' }),
    kayitOku: async () => ({ expectedKey: 'HERHANGI-ANAHTAR' }),
    kayitKaydet: async () => undefined,
    fetchFn: async (url) => {
      if (String(url).endsWith('/api/yetki/giris')) {
        return sahteYanit(200, { basarili: true, token: 'jwt-test' });
      }
      return sahteYanit(200, { basarili: true, veri: [] });
    },
  });

  const kayitYok = await servisKayitYok.durumGetir();
  assert.equal(kayitYok.valid, false);
  assert.equal(kayitYok.reason, 'NO_ACTIVE_LICENSE');
});

test('Mod B: 401/403 API_KEY_INVALID ve erisim_var=false icindeki PAUSED lisans detayini cozer', async () => {
  const servisApiHatali = new HariciLisansServisi({
    ayarlar: ornekAyar({ apiKey: 'gecersiz-key' }),
    kayitOku: async () => ({ expectedKey: 'RST-2026-VALID' }),
    kayitKaydet: async () => undefined,
    fetchFn: async () => sahteYanit(401, { basarili: false, mesaj: 'API anahtari gecersiz' }),
  });

  const apiHata = await servisApiHatali.durumGetir();
  assert.equal(apiHata.valid, false);
  assert.equal(apiHata.reason, 'API_KEY_INVALID');

  const servisDurdurulmus = new HariciLisansServisi({
    ayarlar: ornekAyar({ apiKey: 'gecerli-key' }),
    kayitOku: async () => ({ expectedKey: 'RST-2026-VALID' }),
    kayitKaydet: async () => undefined,
    fetchFn: async () =>
      sahteYanit(200, {
        basarili: true,
        erisim_var: false,
        veri: {
          musteri: { unvan: 'Anadolu Sofrasi', domain: 'restoran.guzelteknoloji.com' },
          lisans: {
            durum: 'durduruldu',
            lisans_anahtari: 'RST-2026-VALID',
            baslangic_tarihi: '2026-01-01',
            bitis_tarihi: '2027-01-01',
            urun_adi: 'Restorant GT',
            paket_adi: 'Plus',
          },
        },
      }),
  });

  const paused = await servisDurdurulmus.durumGetir();
  assert.equal(paused.valid, false);
  assert.equal(paused.reason, 'PAUSED');
  assert.equal(paused.companyName, 'Anadolu Sofrasi');
  assert.equal(paused.packageName, 'Plus');
});
