import { type FormEvent, useEffect, useState } from 'react';
import {
  adminLisansAnahtariGuncelle,
  adminLisansBilgiGetir,
  type AdminLisansBilgi,
} from '@/admin/ortak/api/hariciLisansApi';
import { YukleniyorDurumu } from '@/admin/ortak/AdminBilesenleri';
import { FormAlani, formInputSinifi } from '@/formlar/FormAlani';
import { useAdminSayfaBildirimi } from '@/kancalar/useAdminSayfaBildirimi';

function tarihFormatla(deger: string | null): string {
  if (!deger) return '—';
  const dt = new Date(deger);
  if (Number.isNaN(dt.getTime())) return deger;
  return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium' }).format(dt);
}

function sonKontrolFormatla(deger: string | null): string {
  if (!deger) return '—';
  const dt = new Date(deger);
  if (Number.isNaN(dt.getTime())) return deger;
  return new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(dt);
}

function kalanSureMetni(bilgi: AdminLisansBilgi): string {
  if (bilgi.unlimited) return 'Süresiz';
  if (!bilgi.expiresAt) return '—';
  const bitis = new Date(bilgi.expiresAt);
  if (Number.isNaN(bitis.getTime())) return bilgi.expiresAt;

  const bugun = new Date();
  bugun.setHours(0, 0, 0, 0);
  const bitisGun = new Date(bitis);
  bitisGun.setHours(0, 0, 0, 0);
  const kalanGun = Math.ceil((bitisGun.getTime() - bugun.getTime()) / (1000 * 60 * 60 * 24));
  const tarihYazi = tarihFormatla(bilgi.expiresAt);

  if (kalanGun < 0) return `Süresi doldu (${tarihYazi})`;
  if (kalanGun === 0) return `Son gün (${tarihYazi})`;
  return `${kalanGun} gün (${tarihYazi})`;
}

export function SistemLisansSekme() {
  const { basariBildir, hataBildir } = useAdminSayfaBildirimi();
  const [bilgi, setBilgi] = useState<AdminLisansBilgi | null>(null);
  const [anahtar, setAnahtar] = useState('');
  const [yukleniyor, setYukleniyor] = useState(true);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  useEffect(() => {
    let iptal = false;
    void (async () => {
      try {
        const veri = await adminLisansBilgiGetir();
        if (iptal) return;
        setBilgi(veri);
        setAnahtar(veri.expectedKey ?? '');
      } catch (err) {
        if (!iptal) {
          hataBildir(err instanceof Error ? err.message : 'Lisans bilgisi alınamadı', 'Lisans');
        }
      } finally {
        if (!iptal) setYukleniyor(false);
      }
    })();
    return () => {
      iptal = true;
    };
  }, [hataBildir]);

  async function kaydetVeDogrula(e: FormEvent) {
    e.preventDefault();
    const temiz = anahtar.trim();
    if (!temiz) {
      hataBildir('Lütfen geçerli bir lisans anahtarı girin.', 'Lisans');
      return;
    }

    setKaydediliyor(true);
    try {
      const guncel = await adminLisansAnahtariGuncelle(temiz);
      setBilgi(guncel);
      setAnahtar(guncel.expectedKey ?? temiz);
      basariBildir('Lisans doğrulandı ve kaydedildi.', 'Lisans');
    } catch (err) {
      hataBildir(err instanceof Error ? err.message : 'Lisans anahtarı doğrulanamadı', 'Lisans');
    } finally {
      setKaydediliyor(false);
    }
  }

  if (yukleniyor) {
    return <YukleniyorDurumu mesaj="Lisans durumu kontrol ediliyor..." />;
  }

  const durumSinif = !bilgi?.enabled
    ? 'ap-sistem-lisans-rozet--kapali'
    : bilgi.valid
      ? 'ap-sistem-lisans-rozet--calisiyor'
      : 'ap-sistem-lisans-rozet--gecersiz';

  const durumMetin = !bilgi?.enabled
    ? 'Kapalı'
    : bilgi.valid
      ? 'Çalışıyor'
      : 'Geçersiz';

  const urunPaket = [bilgi?.productName, bilgi?.packageName].filter(Boolean).join(' · ') || '—';

  return (
    <div className="ap-sistem-lisans">
      <div className="ap-sistem-lisans-durum-bar">
        <span className={`ap-sistem-lisans-rozet ${durumSinif}`}>
          <span className="ap-sistem-lisans-nokta" aria-hidden />
          {durumMetin}
        </span>
        {bilgi?.graceMode && (
          <span className="ap-sistem-lisans-grace">Geçici Tolerans Modu</span>
        )}
        {bilgi?.message && (
          <span className="ap-sistem-lisans-mesaj">{bilgi.message}</span>
        )}
      </div>

      <div className="ap-sistem-lisans-grid">
        <div className="ap-sistem-lisans-kart">
          <span className="ap-sistem-lisans-etiket">Firma</span>
          <span className="ap-sistem-lisans-deger">{bilgi?.companyName || '—'}</span>
        </div>
        <div className="ap-sistem-lisans-kart">
          <span className="ap-sistem-lisans-etiket">Ürün / Paket</span>
          <span className="ap-sistem-lisans-deger">{urunPaket}</span>
        </div>
        <div className="ap-sistem-lisans-kart">
          <span className="ap-sistem-lisans-etiket">Lisanslı Alan Adı</span>
          <span className="ap-sistem-lisans-deger">{bilgi?.domain || '—'}</span>
        </div>
        <div className="ap-sistem-lisans-kart">
          <span className="ap-sistem-lisans-etiket">Başlangıç</span>
          <span className="ap-sistem-lisans-deger">{tarihFormatla(bilgi?.startsAt ?? null)}</span>
        </div>
        <div className="ap-sistem-lisans-kart">
          <span className="ap-sistem-lisans-etiket">Kalan Süre / Bitiş</span>
          <span className="ap-sistem-lisans-deger">{bilgi ? kalanSureMetni(bilgi) : '—'}</span>
        </div>
        <div className="ap-sistem-lisans-kart">
          <span className="ap-sistem-lisans-etiket">Son Kontrol</span>
          <span className="ap-sistem-lisans-deger">{sonKontrolFormatla(bilgi?.checkedAt ?? null)}</span>
        </div>
      </div>

      <form onSubmit={kaydetVeDogrula} className="ap-sistem-lisans-form">
        <FormAlani etiket="Lisans Anahtarı" className="ap-sistem-lisans-alan">
          <input
            type="text"
            value={anahtar}
            onChange={(e) => setAnahtar(e.target.value)}
            placeholder="XXXX-XXXX-XXXX-XXXX"
            className={formInputSinifi}
          />
        </FormAlani>
        <button
          type="submit"
          disabled={kaydediliyor || !anahtar.trim()}
          className="ap-eklenti-islem-btn ap-eklenti-islem-btn-birincil ap-sistem-lisans-btn"
        >
          {kaydediliyor ? 'Doğrulanıyor...' : 'Kaydet ve Doğrula'}
        </button>
      </form>
    </div>
  );
}
