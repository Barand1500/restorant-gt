import { type CSSProperties, FormEvent, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/baglamlar/AuthContext';
import { BACKEND_YOK } from '@/yapilandirma/uygulama';
import markaLogo from '@/assets/logo.png';
import { AdminIkon } from '@/admin/ortak/AdminIkon';
import { FormAlani, formInputSinifi } from '@/formlar/FormAlani';
import {
  kenarlikAyariOku,
  kenarlikRenkCssDegiskeni,
} from '@/admin/baslat-menusu/sistem/ayarlar/kenarlikRenkYardimci';
import '@/stiller/adminTema.css';

const SAATLIK_AKIS = [34, 48, 42, 66, 84, 72, 95, 78, 88, 62] as const;

const CANLI_OLAYLAR = [
  { ikon: 'masa' as const, metin: 'Masa 12 · Yeni adisyon açıldı', zaman: 'Az önce' },
  { ikon: 'kurye' as const, metin: 'Paket #408 · Kuryeye teslim edildi', zaman: '1 dk' },
  { ikon: 'mutfak' as const, metin: 'Mutfak KDS · 3 sipariş hazır', zaman: '2 dk' },
  { ikon: 'para' as const, metin: 'Kasa · Tahsilat onaylandı', zaman: '3 dk' },
] as const;

export function GirisSayfasi() {
  const { girisYap } = useAuth();
  const [email, setEmail] = useState('admin@restorant.local');
  const [sifre, setSifre] = useState('');
  const [sifreGoster, setSifreGoster] = useState(false);
  const [hata, setHata] = useState('');
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [aktifOlayIdx, setAktifOlayIdx] = useState(0);
  const [kenarlikStil, setKenarlikStil] = useState<CSSProperties>(
    () => kenarlikRenkCssDegiskeni(kenarlikAyariOku(), 'koyu') as CSSProperties
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setAktifOlayIdx((i) => (i + 1) % CANLI_OLAYLAR.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, []);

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

  const aktifOlay = CANLI_OLAYLAR[aktifOlayIdx];

  async function formGonder(e: FormEvent) {
    e.preventDefault();
    setHata('');
    setGonderiliyor(true);
    try {
      await girisYap(email, sifre);
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Giriş başarısız');
    } finally {
      setGonderiliyor(false);
    }
  }

  return (
    <div className="admin-panel ap-giris-sayfa" data-tema="koyu" style={kenarlikStil}>
      {/* Sol 3/4 Mimari Bento Vitrin Alani */}
      <section className="ap-giris-hero" aria-label="Restoran yönetim vitrini">
        <div className="ap-giris-izgara" aria-hidden />
        <div className="ap-giris-isik ap-giris-isik--ust" aria-hidden />
        <div className="ap-giris-isik ap-giris-isik--alt" aria-hidden />

        <header className="ap-giris-hero-ust">
          <div className="ap-giris-marka">
            <img src={markaLogo} alt="Restoran" className="ap-giris-marka-logo" />
            <span className="ap-giris-marka-ad">Restoran</span>
          </div>
        </header>

        <div className="ap-giris-hero-orta">
          <div className="ap-giris-hero-metin">
            <div className="ap-giris-rozet">
              <span className="ap-giris-rozet-nokta" aria-hidden />
              <span>POS · Mutfak · Anlık Raporlama</span>
            </div>

            <h1 className="ap-giris-ana-baslik">
              Restoranınızı
              <br />
              Tek Ekrandan
              <br />
              <span className="ap-giris-vurgu-metin">Yönetin.</span>
            </h1>

            <p className="ap-giris-ana-aciklama">
              Menü tanımları, kasa mutabakatı, paket servis akışı ve ekip yetkileri tek bir akıcı panelde buluşur.
            </p>

            <div className="ap-giris-ozellik-serit">
              <span className="ap-giris-ozellik-hap">
                <AdminIkon ad="masa" boyut={13} />
                Anlık Masa Takibi
              </span>
              <span className="ap-giris-ozellik-hap">
                <AdminIkon ad="ay" boyut={13} />
                Hızlı Gün Sonu
              </span>
              <span className="ap-giris-ozellik-hap">
                <AdminIkon ad="yetki" boyut={13} />
                Yetki Matrisi
              </span>
            </div>
          </div>

          <div className="ap-giris-bento" aria-hidden>
            <div className="ap-giris-bento-kart ap-giris-bento-kart--genis">
              <div className="ap-giris-bento-baslik">
                <div>
                  <p className="ap-giris-bento-ust-ad">CANLI CİRO &amp; KANAL AKIŞI</p>
                  <p className="ap-giris-bento-alt-ad">Salon, Paket Servis ve Gel-Al dengesi</p>
                </div>
                <span className="ap-giris-bento-canli">Senkron</span>
              </div>

              <div className="ap-giris-grafik">
                <span className="ap-giris-grafik-tarama" />
                {SAATLIK_AKIS.map((deger, idx) => (
                  <div key={idx} className="ap-giris-grafik-sutun-wrap">
                    <span
                      className={`ap-giris-grafik-sutun${idx === 6 ? ' ap-giris-grafik-sutun--aktif' : ''}`}
                      style={{ height: `${deger}%`, animationDelay: `${idx * 140}ms` }}
                    />
                  </div>
                ))}
              </div>

              <div className="ap-giris-kanal-satir">
                <span className="ap-giris-kanal-hap">Salon</span>
                <span className="ap-giris-kanal-hap">Paket Servis</span>
                <span className="ap-giris-kanal-hap">Rezervasyon</span>
              </div>

              <div key={aktifOlayIdx} className="ap-giris-akis-satir">
                <span className="ap-giris-akis-ikon">
                  <AdminIkon ad={aktifOlay.ikon} boyut={13} />
                </span>
                <span className="ap-giris-akis-metin">{aktifOlay.metin}</span>
                <span className="ap-giris-akis-zaman">{aktifOlay.zaman}</span>
              </div>
            </div>

            <div className="ap-giris-bento-kart">
              <div className="ap-giris-bento-mini-ust">
                <span className="ap-giris-bento-ikon">
                  <AdminIkon ad="mutfak" boyut={15} />
                </span>
                <span className="ap-giris-bento-durum">
                  <span className="ap-giris-nabiz-nokta" />
                  Hazır
                </span>
              </div>
              <p className="ap-giris-bento-mini-baslik">Mutfak &amp; Yazıcılar</p>
              <p className="ap-giris-bento-mini-aciklama">Pusula, KDS ve adisyon yönlendirme kuralları</p>
              <div className="ap-giris-senkron-bar">
                <span className="ap-giris-senkron-bar-dolgu" />
              </div>
            </div>

            <div className="ap-giris-bento-kart">
              <div className="ap-giris-bento-mini-ust">
                <span className="ap-giris-bento-ikon">
                  <AdminIkon ad="kalkan" boyut={15} />
                </span>
                <span className="ap-giris-bento-durum ap-giris-bento-durum--vurgu">Matris</span>
              </div>
              <p className="ap-giris-bento-mini-baslik">Rol &amp; Güvenlik</p>
              <p className="ap-giris-bento-mini-aciklama">Kullanıcı gruplarına özel modül erişimi</p>
              <div className="ap-giris-yetki-cips">
                <span className="ap-giris-yetki-cip">Görüntüle</span>
                <span className="ap-giris-yetki-cip">Düzenle</span>
                <span className="ap-giris-yetki-cip">Onayla</span>
              </div>
            </div>
          </div>
        </div>

        <footer className="ap-giris-hero-alt">
          <span>Güzel Teknoloji · Restoran Yönetim Altyapısı</span>
          <span className="ap-giris-hero-guven">
            <AdminIkon ad="kilit" boyut={13} />
            Şifreli Oturum
          </span>
        </footer>
      </section>

      {/* Sag 1/4 Giris Formu */}
      <aside className="ap-giris-form-panel">
        <div className="ap-giris-form-kutu">
          <div className="ap-giris-mobil-marka">
            <img src={markaLogo} alt="Restoran" className="ap-giris-marka-logo" />
            <span className="ap-giris-marka-ad">Restoran</span>
          </div>

          <div className="mb-7">
            <div className="ap-giris-form-ikon" aria-hidden>
              <AdminIkon ad="restoran" boyut={18} />
            </div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-white">Oturum Açın</h2>
            <p className="mt-1.5 text-xs text-slate-400">
              {BACKEND_YOK ? 'Geliştirme modu (offline)' : 'Yönetim paneline devam etmek için bilgilerinizi girin'}
            </p>
          </div>

          <form onSubmit={formGonder} className="space-y-4">
            <FormAlani etiket="E-Posta Adresi">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className={formInputSinifi}
              />
            </FormAlani>

            <FormAlani etiket="Şifre">
              <div className="relative flex items-center">
                <input
                  type={sifreGoster ? 'text' : 'password'}
                  value={sifre}
                  onChange={(e) => setSifre(e.target.value)}
                  required
                  autoComplete="current-password"
                  className={`${formInputSinifi} pr-8`}
                />
                <button
                  type="button"
                  onClick={() => setSifreGoster((v) => !v)}
                  className="absolute right-2 inline-flex items-center justify-center text-slate-400 transition hover:text-white"
                  aria-label={sifreGoster ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  tabIndex={-1}
                >
                  <AdminIkon ad={sifreGoster ? 'goster' : 'gizle'} boyut={15} />
                </button>
              </div>
            </FormAlani>

            {hata && <p className="text-xs font-medium text-rose-400">{hata}</p>}

            <button type="submit" disabled={gonderiliyor} className="ap-giris-gonder-btn">
              <span>{gonderiliyor ? 'Giriş yapılıyor...' : 'Giriş Yap'}</span>
              <ArrowRight size={15} className="ap-giris-ok" />
            </button>
          </form>

          <div className="ap-giris-alt-bilgi">
            {BACKEND_YOK
              ? 'Offline mod — herhangi bir şifre ile giriş yapabilirsiniz.'
              : 'Varsayılan: admin@restorant.local / admin123'}
          </div>
        </div>
      </aside>
    </div>
  );
}
