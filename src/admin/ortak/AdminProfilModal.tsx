import { useCallback, useEffect, useState } from 'react';
import { AdminIkon } from '@/admin/ortak/AdminIkon';
import { RehberDonenKenarlik } from '@/admin/kabuk/ortak/RehberDonenKenarlik';
import { sifreSifirlamaKoduGonder } from '@/admin/ortak/api/authApi';
import { useAuth } from '@/baglamlar/AuthContext';

interface AdminProfilModalProps {
  acik: boolean;
  onKapat: () => void;
}

type ProfilSekmesi = 'bilgilerim' | 'sifre';

export function AdminProfilModal({ acik, onKapat }: AdminProfilModalProps) {
  const { kullanici, profilKaydet, cikisYap } = useAuth();
  const [aktifSekme, setAktifSekme] = useState<ProfilSekmesi>('bilgilerim');
  const [ad, setAd] = useState('');
  const [email, setEmail] = useState('');
  const [mevcutSifre, setMevcutSifre] = useState('');
  const [yeniSifre, setYeniSifre] = useState('');
  const [yeniSifreTekrar, setYeniSifreTekrar] = useState('');
  const [mevcutGoster, setMevcutGoster] = useState(false);
  const [yeniGoster, setYeniGoster] = useState(false);
  const [tekrarGoster, setTekrarGoster] = useState(false);
  const [sifirlamaEmail, setSifirlamaEmail] = useState('');
  const [kodGonderiliyor, setKodGonderiliyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState('');
  const [basari, setBasari] = useState('');

  const kapat = useCallback(() => onKapat(), [onKapat]);

  useEffect(() => {
    if (!acik || !kullanici) return;
    setAktifSekme('bilgilerim');
    setAd(kullanici.ad);
    setEmail(kullanici.email);
    setMevcutSifre('');
    setYeniSifre('');
    setYeniSifreTekrar('');
    setMevcutGoster(false);
    setYeniGoster(false);
    setTekrarGoster(false);
    setSifirlamaEmail(kullanici.email);
    setHata('');
    setBasari('');
  }, [acik, kullanici]);

  useEffect(() => {
    if (!acik) return;

    function tusHandler(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        kapat();
      }
    }

    document.addEventListener('keydown', tusHandler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', tusHandler);
      document.body.style.overflow = '';
    };
  }, [acik, kapat]);

  function sekmeDegistir(sekme: ProfilSekmesi) {
    setAktifSekme(sekme);
    setHata('');
    setBasari('');
  }

  async function kodGonder() {
    setHata('');
    setBasari('');
    const hedef = sifirlamaEmail.trim();
    if (!hedef || !hedef.includes('@') || !hedef.includes('.')) {
      setHata('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }

    setKodGonderiliyor(true);
    try {
      await sifreSifirlamaKoduGonder(hedef);
      setBasari(`Sıfırlama kodu ${hedef} adresine gönderildi.`);
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Sıfırlama kodu gönderilemedi');
    } finally {
      setKodGonderiliyor(false);
    }
  }

  async function kaydet(e: React.FormEvent) {
    e.preventDefault();
    setHata('');
    setBasari('');

    if (aktifSekme === 'sifre') {
      if (!mevcutSifre || !yeniSifre) {
        setHata('Lütfen mevcut ve yeni şifrenizi girin.');
        return;
      }
      if (yeniSifre.length < 6) {
        setHata('Yeni şifre en az 6 karakter olmalıdır.');
        return;
      }
      if (yeniSifre !== yeniSifreTekrar) {
        setHata('Yeni şifreler birbiriyle eşleşmiyor.');
        return;
      }
    }

    setKaydediliyor(true);
    try {
      await profilKaydet({
        ad,
        email,
        mevcutSifre: aktifSekme === 'sifre' ? mevcutSifre : undefined,
        yeniSifre: aktifSekme === 'sifre' ? yeniSifre : undefined,
      });
      if (aktifSekme === 'sifre') {
        setMevcutSifre('');
        setYeniSifre('');
        setYeniSifreTekrar('');
        setBasari('Şifreniz güncellendi.');
      } else {
        setBasari('Profil bilgileriniz güncellendi.');
      }
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Kayıt başarısız');
    } finally {
      setKaydediliyor(false);
    }
  }

  if (!acik || !kullanici) return null;

  return (
    <div className="ap-admin-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="profil-modal-baslik">
      <div className="ap-admin-modal-backdrop" aria-hidden="true" />
      <div className="ap-modal-donen-wrap ap-modal-donen-wrap--profil">
        <RehberDonenKenarlik />
        <div className="ap-admin-modal ap-profil-modal">
          <header className="ap-profil-modal-header">
            <div className="ap-profil-modal-baslik-grup">
              <span className="ap-profil-modal-ikon" aria-hidden="true">
                <AdminIkon ad="kullanici" boyut={18} />
              </span>
              <h2 id="profil-modal-baslik" className="ap-profil-modal-baslik">
                Profilim
              </h2>
            </div>
            <button type="button" className="ap-profil-modal-kapat" onClick={kapat}>
              <AdminIkon ad="kapat" boyut={12} />
              <span>ESC</span>
            </button>
          </header>

          <div className="ap-profil-sekmeler" role="tablist" aria-label="Profil sekmeleri">
            <button
              type="button"
              role="tab"
              aria-selected={aktifSekme === 'bilgilerim'}
              className={`ap-profil-sekme${aktifSekme === 'bilgilerim' ? ' ap-profil-sekme--aktif' : ''}`}
              onClick={() => sekmeDegistir('bilgilerim')}
            >
              <AdminIkon ad="pano" boyut={15} />
              <span>Bilgilerim</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={aktifSekme === 'sifre'}
              className={`ap-profil-sekme${aktifSekme === 'sifre' ? ' ap-profil-sekme--aktif' : ''}`}
              onClick={() => sekmeDegistir('sifre')}
            >
              <AdminIkon ad="anahtar" boyut={15} />
              <span>Şifre</span>
            </button>
          </div>

          <form id="admin-profil-form" onSubmit={(e) => void kaydet(e)} className="ap-scroll ap-profil-govde">
            {hata && <p className="ap-admin-modal-hata mb-0">{hata}</p>}
            {basari && <p className="ap-admin-modal-basari mb-0">{basari}</p>}

            {aktifSekme === 'bilgilerim' ? (
              <>
                <fieldset className="ap-profil-fieldset">
                  <legend className="ap-profil-legend">
                    Ad Soyad<span className="ap-profil-zorunlu">*</span>
                  </legend>
                  <div className="ap-profil-input-satir">
                    <input
                      className="ap-profil-input"
                      value={ad}
                      onChange={(e) => setAd(e.target.value)}
                      required
                      minLength={2}
                      autoComplete="name"
                      autoFocus
                    />
                  </div>
                </fieldset>

                <fieldset className="ap-profil-fieldset ap-profil-fieldset--salt">
                  <legend className="ap-profil-legend">Rol (değiştirilemez)</legend>
                  <div className="ap-profil-input-satir">
                    <input className="ap-profil-input" value={kullanici.rol.replace(/_/g, ' ')} disabled />
                  </div>
                </fieldset>

                <fieldset className="ap-profil-fieldset">
                  <legend className="ap-profil-legend">E-posta</legend>
                  <div className="ap-profil-input-satir">
                    <input
                      type="email"
                      className="ap-profil-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>
                </fieldset>
              </>
            ) : (
              <>
                <p className="ap-profil-alt-baslik">Mevcut Şifre ile Değiştir</p>

                <fieldset className="ap-profil-fieldset">
                  <legend className="ap-profil-legend">Mevcut Şifre</legend>
                  <div className="ap-profil-input-satir">
                    <input
                      type={mevcutGoster ? 'text' : 'password'}
                      className="ap-profil-input"
                      value={mevcutSifre}
                      onChange={(e) => setMevcutSifre(e.target.value)}
                      autoComplete="current-password"
                      autoFocus
                    />
                    <button
                      type="button"
                      className="ap-profil-goz-btn"
                      onClick={() => setMevcutGoster((g) => !g)}
                      aria-label={mevcutGoster ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    >
                      <AdminIkon ad={mevcutGoster ? 'gizle' : 'goster'} boyut={16} />
                    </button>
                  </div>
                </fieldset>

                <fieldset className="ap-profil-fieldset">
                  <legend className="ap-profil-legend">Yeni Şifre</legend>
                  <div className="ap-profil-input-satir">
                    <input
                      type={yeniGoster ? 'text' : 'password'}
                      className="ap-profil-input"
                      value={yeniSifre}
                      onChange={(e) => setYeniSifre(e.target.value)}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="ap-profil-goz-btn"
                      onClick={() => setYeniGoster((g) => !g)}
                      aria-label={yeniGoster ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    >
                      <AdminIkon ad={yeniGoster ? 'gizle' : 'goster'} boyut={16} />
                    </button>
                  </div>
                </fieldset>

                <fieldset className="ap-profil-fieldset">
                  <legend className="ap-profil-legend">Yeni Şifre (Tekrar)</legend>
                  <div className="ap-profil-input-satir">
                    <input
                      type={tekrarGoster ? 'text' : 'password'}
                      className="ap-profil-input"
                      value={yeniSifreTekrar}
                      onChange={(e) => setYeniSifreTekrar(e.target.value)}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="ap-profil-goz-btn"
                      onClick={() => setTekrarGoster((g) => !g)}
                      aria-label={tekrarGoster ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    >
                      <AdminIkon ad={tekrarGoster ? 'gizle' : 'goster'} boyut={16} />
                    </button>
                  </div>
                </fieldset>

                <hr className="ap-profil-ayirici" />

                <p className="ap-profil-alt-baslik">E-posta ile Sıfırla</p>

                <fieldset className="ap-profil-fieldset">
                  <legend className="ap-profil-legend">E-posta</legend>
                  <div className="ap-profil-input-satir">
                    <input
                      type="email"
                      className="ap-profil-input"
                      value={sifirlamaEmail}
                      onChange={(e) => setSifirlamaEmail(e.target.value)}
                      autoComplete="email"
                    />
                  </div>
                </fieldset>

                <button
                  type="button"
                  className="ap-profil-kod-btn"
                  onClick={() => void kodGonder()}
                  disabled={kodGonderiliyor}
                >
                  {kodGonderiliyor ? 'Gönderiliyor...' : 'Kod Gönder'}
                </button>
              </>
            )}
          </form>

          <footer className="ap-profil-footer">
            <button
              type="button"
              className="ap-profil-cikis-btn"
              onClick={() => {
                cikisYap();
                kapat();
              }}
            >
              Çıkış Yap
            </button>
            <button
              type="submit"
              form="admin-profil-form"
              className="ap-profil-kaydet-btn"
              disabled={kaydediliyor}
            >
              <span>
                {kaydediliyor ? 'Kaydediliyor...' : aktifSekme === 'sifre' ? 'Şifreyi Değiştir' : 'Kaydet'}
              </span>
              <span className="ap-profil-kaydet-alt">(ENTER)</span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
