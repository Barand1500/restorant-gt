import { type CSSProperties, type FormEvent, type ReactNode, useCallback, useEffect, useState } from 'react';
import {
  kenarlikAyariOku,
  kenarlikRenkCssDegiskeni,
} from '@/admin/baslat-menusu/sistem/ayarlar/kenarlikRenkYardimci';
import { AdminIkon } from '@/admin/ortak/AdminIkon';
import {
  publicLisansAktifEt,
  publicLisansDurumuGetir,
  type HariciLisansDurum,
} from '@/admin/ortak/api/hariciLisansApi';
import { LISANS_GECERSIZ_OLAY } from '@/araclar/jsonFetch';
import { FormAlani, formInputSinifi } from '@/formlar/FormAlani';

export function LicenseGate({ children }: { children: ReactNode }) {
  const [durum, setDurum] = useState<HariciLisansDurum | null>(null);
  const [kilitli, setKilitli] = useState(false);
  const [expectedKey, setExpectedKey] = useState('');
  const [hata, setHata] = useState('');
  const [gonderiliyor, setGonderiliyor] = useState(false);

  const [kenarlikStil, setKenarlikStil] = useState<CSSProperties>(
    () => kenarlikRenkCssDegiskeni(kenarlikAyariOku(), 'koyu') as CSSProperties
  );

  useEffect(() => {
    const guncelle = () => {
      setKenarlikStil(kenarlikRenkCssDegiskeni(kenarlikAyariOku(), 'koyu') as CSSProperties);
    };
    window.addEventListener('ap-kenarlik-renk-guncellendi', guncelle);
    window.addEventListener('storage', guncelle);
    return () => {
      window.removeEventListener('ap-kenarlik-renk-guncellendi', guncelle);
      window.removeEventListener('storage', guncelle);
    };
  }, []);

  const durumYukle = useCallback(async () => {
    try {
      const sonuc = await publicLisansDurumuGetir();
      setDurum(sonuc);
      setKilitli(Boolean(sonuc.enabled && !sonuc.valid));
    } catch {
      // İlk yüklemede lisans sunucusu yanıtı alınamazsa mevcut akışı kilitleme
    }
  }, []);

  useEffect(() => {
    void durumYukle();
  }, [durumYukle]);

  useEffect(() => {
    const olayYakala = (e: Event) => {
      const detay = (e as CustomEvent<{ message?: string }>).detail;
      setKilitli(true);
      if (detay?.message) setHata(detay.message);
      void durumYukle();
    };
    window.addEventListener(LISANS_GECERSIZ_OLAY, olayYakala);
    return () => window.removeEventListener(LISANS_GECERSIZ_OLAY, olayYakala);
  }, [durumYukle]);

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
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Lisans doğrulaması başarısız');
    } finally {
      setGonderiliyor(false);
    }
  }

  if (!kilitli) {
    return <>{children}</>;
  }

  return (
    <div className="admin-panel ap-lisans-kilit-sayfa" data-tema="koyu" style={kenarlikStil}>
      <div className="ap-lisans-kilit-kart">
        <div className="ap-lisans-kilit-ust">
          <span className="ap-lisans-kilit-ikon" aria-hidden>
            <AdminIkon ad="kalkan" boyut={22} />
          </span>
          <div>
            <h1 className="ap-lisans-kilit-baslik">Lisans Doğrulaması Gerekli</h1>
            <p className="ap-lisans-kilit-alt">
              Devam etmek için geçerli lisans anahtarını girerek aktivasyon yapın.
            </p>
          </div>
        </div>

        {(hata || durum?.message) && (
          <div className="ap-lisans-kilit-uyari" role="alert">
            <AdminIkon ad="uyari" boyut={15} />
            <span>{hata || durum?.message}</span>
          </div>
        )}

        <form onSubmit={gonder} className="ap-lisans-kilit-form">
          <FormAlani etiket="Lisans Anahtarı">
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
      </div>
    </div>
  );
}
