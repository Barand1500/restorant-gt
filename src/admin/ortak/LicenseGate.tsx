import { type CSSProperties, type FormEvent, type ReactNode, useCallback, useEffect, useState } from 'react';
import {
  kenarlikAyariOku,
  kenarlikRenkCssDegiskeni,
} from '@/admin/baslat-menusu/sistem/ayarlar/kenarlikRenkYardimci';
import { AdminIkon, type AdminIkonAdi } from '@/admin/ortak/AdminIkon';
import {
  publicLisansAktifEt,
  publicLisansDurumuGetir,
  type HariciLisansDurum,
} from '@/admin/ortak/api/hariciLisansApi';
import { LISANS_GECERSIZ_OLAY } from '@/araclar/jsonFetch';
import { FormAlani, formInputSinifi } from '@/formlar/FormAlani';
import '@/stiller/adminTema.css';

type KilitTon = 'amber' | 'turuncu' | 'mavi' | 'kirmizi' | 'vurgu';
type KilitMod = 'anahtar-acik' | 'kontrol-ve-link' | 'sadece-kontrol';

interface KilitGorunum {
  ton: KilitTon;
  ikon: AdminIkonAdi;
  baslik: string;
  rozet: string;
  varsayilanAciklama: string;
  mod: KilitMod;
}

const TEMA_ANAHTAR = 'gt_admin_tema';

function kayitliTemaOku(): 'koyu' | 'acik' {
  try {
    return localStorage.getItem(TEMA_ANAHTAR) === 'acik' ? 'acik' : 'koyu';
  } catch {
    return 'koyu';
  }
}

function tarihFormatla(deger: string | null | undefined): string | null {
  if (!deger) return null;
  const dt = new Date(deger.length === 10 ? `${deger}T00:00:00` : deger);
  if (Number.isNaN(dt.getTime())) return deger;
  return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long' }).format(dt);
}

function durumGorunumuCoz(reason?: string): KilitGorunum {
  switch (reason) {
    case 'PAUSED':
      return {
        ton: 'amber',
        ikon: 'duraklat',
        baslik: 'Lisans Durduruldu',
        rozet: 'Durduruldu',
        varsayilanAciklama: 'Lisansınız geçici olarak durdurulmuştur.',
        mod: 'kontrol-ve-link',
      };
    case 'SUSPENDED':
      return {
        ton: 'turuncu',
        ikon: 'saat',
        baslik: 'Lisans Askıya Alındı',
        rozet: 'Askıya Alındı',
        varsayilanAciklama: 'Lisansınız geçici olarak askıya alınmıştır.',
        mod: 'kontrol-ve-link',
      };
    case 'NOT_STARTED':
      return {
        ton: 'mavi',
        ikon: 'takvim-saat',
        baslik: 'Lisans Henüz Başlamadı',
        rozet: 'Başlamadı',
        varsayilanAciklama: 'Lisans başlangıç tarihi henüz gelmedi.',
        mod: 'sadece-kontrol',
      };
    case 'SERVER_UNREACHABLE':
      return {
        ton: 'kirmizi',
        ikon: 'baglanti-yok',
        baslik: 'Lisans Sunucusuna Ulaşılamıyor',
        rozet: 'Bağlantı Hatası',
        varsayilanAciklama: 'Lisans doğrulama sunucusu ile bağlantı kurulamadı.',
        mod: 'sadece-kontrol',
      };
    case 'SERVICE_DISABLED':
      return {
        ton: 'kirmizi',
        ikon: 'kalkan-uyari',
        baslik: 'Lisans Servisi Devre Dışı',
        rozet: 'Servis Kapalı',
        varsayilanAciklama: 'Lisans doğrulama servisi şu anda devre dışı.',
        mod: 'sadece-kontrol',
      };
    case 'API_KEY_INVALID':
    case 'AUTH_FAILED':
      return {
        ton: 'kirmizi',
        ikon: 'kalkan-uyari',
        baslik: 'Lisans Yetkilendirme Hatası',
        rozet: 'Yetki Hatası',
        varsayilanAciklama: 'Lisans sunucusu kimlik doğrulaması başarısız oldu.',
        mod: 'sadece-kontrol',
      };
    case 'EXPIRED':
      return {
        ton: 'kirmizi',
        ikon: 'saat',
        baslik: 'Lisans Süresi Doldu',
        rozet: 'Süresi Doldu',
        varsayilanAciklama: 'Lisans süreniz dolmuştur. Devam etmek için lisansınızı yenileyin.',
        mod: 'anahtar-acik',
      };
    case 'CANCELLED':
      return {
        ton: 'kirmizi',
        ikon: 'engelle',
        baslik: 'Lisans İptal Edildi',
        rozet: 'İptal Edildi',
        varsayilanAciklama: 'Lisansınız iptal edilmiştir.',
        mod: 'anahtar-acik',
      };
    case 'KEY_MISMATCH':
      return {
        ton: 'kirmizi',
        ikon: 'anahtar',
        baslik: 'Lisans Anahtarı Eşleşmiyor',
        rozet: 'Anahtar Hatalı',
        varsayilanAciklama: 'Girilen lisans anahtarı bu alan adındaki kayıtla eşleşmiyor.',
        mod: 'anahtar-acik',
      };
    case 'NOT_CONFIGURED':
      return {
        ton: 'amber',
        ikon: 'kalkan-uyari',
        baslik: 'Lisans Yapılandırması Eksik',
        rozet: 'Yapılandırma Eksik',
        varsayilanAciklama: 'Lisans sunucusu bağlantı ayarları henüz tanımlanmamış.',
        mod: 'anahtar-acik',
      };
    case 'NO_ACTIVE_LICENSE':
    case 'KEY_MISSING':
    default:
      return {
        ton: 'vurgu',
        ikon: 'anahtar',
        baslik: 'Lisans Doğrulaması Gerekli',
        rozet: 'Lisans Gerekli',
        varsayilanAciklama: 'Devam etmek için geçerli lisans anahtarını girerek aktivasyon yapın.',
        mod: 'anahtar-acik',
      };
  }
}

export function LicenseGate({ children }: { children: ReactNode }) {
  const [durum, setDurum] = useState<HariciLisansDurum | null>(null);
  const [kilitli, setKilitli] = useState(false);
  const [expectedKey, setExpectedKey] = useState('');
  const [anahtarFormuAcik, setAnahtarFormuAcik] = useState(false);
  const [hata, setHata] = useState('');
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [kontrolEdiliyor, setKontrolEdiliyor] = useState(false);
  const [tema, setTema] = useState<'koyu' | 'acik'>(kayitliTemaOku);

  const [kenarlikStil, setKenarlikStil] = useState<CSSProperties>(
    () => kenarlikRenkCssDegiskeni(kenarlikAyariOku(), kayitliTemaOku()) as CSSProperties
  );

  useEffect(() => {
    const guncelle = () => {
      const yeniTema = kayitliTemaOku();
      setTema(yeniTema);
      setKenarlikStil(kenarlikRenkCssDegiskeni(kenarlikAyariOku(), yeniTema) as CSSProperties);
    };
    window.addEventListener('ap-kenarlik-renk-guncellendi', guncelle);
    window.addEventListener('storage', guncelle);
    return () => {
      window.removeEventListener('ap-kenarlik-renk-guncellendi', guncelle);
      window.removeEventListener('storage', guncelle);
    };
  }, []);

  const durumYukle = useCallback(async (yenile = false) => {
    try {
      const sonuc = await publicLisansDurumuGetir(yenile);
      setDurum(sonuc);
      setKilitli(Boolean(sonuc.enabled && !sonuc.valid));
      if (sonuc.valid) {
        setHata('');
        setAnahtarFormuAcik(false);
      }
    } catch (err) {
      if (yenile) {
        setHata(err instanceof Error ? err.message : 'Lisans durumu kontrol edilemedi');
      }
    }
  }, []);

  useEffect(() => {
    void durumYukle(false);
  }, [durumYukle]);

  useEffect(() => {
    setAnahtarFormuAcik(false);
  }, [durum?.reason]);

  useEffect(() => {
    const olayYakala = (e: Event) => {
      const detay = (e as CustomEvent<{ message?: string }>).detail;
      setKilitli(true);
      if (detay?.message) setHata(detay.message);
      void durumYukle(true);
    };
    window.addEventListener(LISANS_GECERSIZ_OLAY, olayYakala);
    return () => window.removeEventListener(LISANS_GECERSIZ_OLAY, olayYakala);
  }, [durumYukle]);

  async function durumuYenidenKontrolEt() {
    setHata('');
    setKontrolEdiliyor(true);
    try {
      await durumYukle(true);
    } finally {
      setKontrolEdiliyor(false);
    }
  }

  async function gonder(e: FormEvent) {
    e.preventDefault();
    setHata('');
    setGonderiliyor(true);
    try {
      const sonuc = await publicLisansAktifEt({
        expectedKey: expectedKey.trim(),
      });
      setDurum(sonuc);
      setKilitli(Boolean(sonuc.enabled && !sonuc.valid));
      setExpectedKey('');
      setAnahtarFormuAcik(false);
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Lisans doğrulaması başarısız');
    } finally {
      setGonderiliyor(false);
    }
  }

  if (!kilitli) {
    return <>{children}</>;
  }

  const gorunum = durumGorunumuCoz(durum?.reason);
  const formGorunur =
    gorunum.mod === 'anahtar-acik' || (gorunum.mod === 'kontrol-ve-link' && anahtarFormuAcik);

  const urunPaket = [durum?.productName, durum?.packageName].filter(Boolean).join(' · ');
  const baslangicYazi = tarihFormatla(durum?.startsAt);
  const bitisYazi = tarihFormatla(durum?.expiresAt);

  const bilgiSatirlari: Array<{ etiket: string; deger: string; vurgulu?: boolean }> = [];
  if (durum?.companyName) bilgiSatirlari.push({ etiket: 'Firma', deger: durum.companyName });
  if (urunPaket) bilgiSatirlari.push({ etiket: 'Ürün / Paket', deger: urunPaket });
  if (durum?.domain) bilgiSatirlari.push({ etiket: 'Alan Adı', deger: durum.domain });
  if (baslangicYazi) {
    bilgiSatirlari.push({
      etiket: 'Başlangıç Tarihi',
      deger: baslangicYazi,
      vurgulu: durum?.reason === 'NOT_STARTED',
    });
  }
  if (bitisYazi) {
    bilgiSatirlari.push({
      etiket: 'Bitiş Tarihi',
      deger: bitisYazi,
      vurgulu: durum?.reason === 'EXPIRED',
    });
  }

  const gosterilenMesaj = hata || durum?.message || gorunum.varsayilanAciklama;

  return (
    <div
      className={`admin-panel ap-lisans-kilit-sayfa ap-lisans-kilit-ton--${gorunum.ton}`}
      data-tema={tema}
      style={kenarlikStil}
    >
      <div className="ap-lisans-kilit-kart">
        <div className="ap-lisans-kilit-ust">
          <span className="ap-lisans-kilit-ikon" aria-hidden>
            <AdminIkon ad={gorunum.ikon} boyut={22} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="ap-lisans-kilit-baslik-satir">
              <h1 className="ap-lisans-kilit-baslik">{gorunum.baslik}</h1>
              <span className="ap-lisans-kilit-rozet">{gorunum.rozet}</span>
            </div>
            <p className="ap-lisans-kilit-alt">{gosterilenMesaj}</p>
          </div>
        </div>

        {bilgiSatirlari.length > 0 && (
          <dl className="ap-lisans-kilit-bilgi">
            {bilgiSatirlari.map((satir) => (
              <div
                key={satir.etiket}
                className={`ap-lisans-kilit-bilgi-satir${
                  satir.vurgulu ? ' ap-lisans-kilit-bilgi-satir--vurgulu' : ''
                }`}
              >
                <dt>{satir.etiket}</dt>
                <dd>{satir.deger}</dd>
              </div>
            ))}
          </dl>
        )}

        {hata && hata !== durum?.message && (
          <div className="ap-lisans-kilit-uyari" role="alert">
            <AdminIkon ad="uyari" boyut={15} />
            <span>{hata}</span>
          </div>
        )}

        {gorunum.mod !== 'anahtar-acik' && (
          <div className="ap-lisans-kilit-eylemler">
            <button
              type="button"
              onClick={durumuYenidenKontrolEt}
              disabled={kontrolEdiliyor || gonderiliyor}
              className="ap-lisans-kilit-kontrol-btn"
            >
              <AdminIkon
                ad="yenile"
                boyut={15}
                className={kontrolEdiliyor ? 'animate-spin' : ''}
              />
              <span>{kontrolEdiliyor ? 'Kontrol ediliyor...' : 'Durumu Kontrol Et'}</span>
            </button>

            {gorunum.mod === 'kontrol-ve-link' && (
              <button
                type="button"
                onClick={() => {
                  setHata('');
                  setAnahtarFormuAcik((acik) => !acik);
                }}
                className="ap-lisans-kilit-link"
              >
                {anahtarFormuAcik
                  ? 'Anahtar girişini gizle'
                  : 'Farklı bir lisans anahtarı gir'}
              </button>
            )}
          </div>
        )}

        {formGorunur && (
          <form onSubmit={gonder} className="ap-lisans-kilit-form">
            <FormAlani etiket="Lisans Anahtarı *">
              <input
                type="text"
                value={expectedKey}
                onChange={(e) => setExpectedKey(e.target.value)}
                required
                autoFocus
                placeholder="XXXX-XXXX-XXXX-XXXX"
                className={formInputSinifi}
              />
            </FormAlani>

            <button type="submit" disabled={gonderiliyor} className="ap-lisans-kilit-btn">
              {gonderiliyor ? 'Doğrulanıyor...' : 'Doğrula ve Aktif Et'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
