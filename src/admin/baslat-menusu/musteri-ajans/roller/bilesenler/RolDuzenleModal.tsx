import { useCallback, useEffect, useState } from 'react';
import { AdminIkon } from '@/admin/ortak/AdminIkon';
import { RehberDonenKenarlik } from '@/admin/kabuk/ortak/RehberDonenKenarlik';
import type { RolTanimi } from '@/admin/baslat-menusu/musteri-ajans/roller/api';

export interface RolFormDegeri {
  baslik: string;
  aciklama: string;
}

interface RolDuzenleModalProps {
  acik: boolean;
  rol: RolTanimi | null;
  onKapat: () => void;
  onKaydet: (kod: string, deger: RolFormDegeri) => void;
}

export function RolDuzenleModal({ acik, rol, onKapat, onKaydet }: RolDuzenleModalProps) {
  const [form, setForm] = useState<RolFormDegeri>({ baslik: '', aciklama: '' });
  const [hata, setHata] = useState('');

  useEffect(() => {
    if (!acik || !rol) return;
    setForm({ baslik: rol.baslik, aciklama: rol.aciklama });
    setHata('');
  }, [acik, rol]);

  const kapat = useCallback(() => onKapat(), [onKapat]);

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

  if (!acik || !rol) return null;

  const sistemRolu =
    rol.sistemRolu !== false &&
    ['SUPER_ADMIN', 'AJANS_ADMIN', 'MUSTERI_ADMIN', 'EDITOR', 'SEO_EDITOR', 'GORUNTULEME'].includes(
      rol.kod
    );

  function kaydet(e: React.FormEvent) {
    e.preventDefault();
    if (!form.baslik.trim()) {
      setHata('Rol adı zorunludur.');
      return;
    }
    if (!rol) return;
    onKaydet(rol.kod, { baslik: form.baslik.trim(), aciklama: form.aciklama.trim() });
    kapat();
  }

  return (
    <div className="ap-admin-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="rol-duzenle-baslik">
      <div className="ap-admin-modal-backdrop" aria-hidden="true" />
      <div className="ap-modal-donen-wrap ap-modal-donen-wrap--profil">
        <RehberDonenKenarlik />
        <div className="ap-admin-modal ap-profil-modal">
          <header className="ap-profil-modal-header">
            <div className="ap-profil-modal-baslik-grup">
              <span className="ap-profil-modal-ikon" aria-hidden="true">
                <AdminIkon ad="duzenle" boyut={18} />
              </span>
              <h2 id="rol-duzenle-baslik" className="ap-profil-modal-baslik">
                Rol Düzenle
              </h2>
            </div>
            <button type="button" className="ap-profil-modal-kapat" onClick={kapat}>
              <AdminIkon ad="kapat" boyut={12} />
              <span>ESC</span>
            </button>
          </header>

          <form id="rol-duzenle-form" onSubmit={kaydet} className="ap-scroll ap-profil-govde">
            {hata && <p className="ap-admin-modal-hata mb-0">{hata}</p>}

            <fieldset className="ap-profil-fieldset ap-profil-fieldset--salt">
              <legend className="ap-profil-legend">Rol kodu (değiştirilemez)</legend>
              <div className="ap-profil-input-satir">
                <input className="ap-profil-input" value={rol.kod} disabled />
              </div>
            </fieldset>

            <fieldset className="ap-profil-fieldset">
              <legend className="ap-profil-legend">
                Rol adı<span className="ap-profil-zorunlu">*</span>
              </legend>
              <div className="ap-profil-input-satir">
                <input
                  className="ap-profil-input"
                  value={form.baslik}
                  onChange={(e) => setForm({ ...form, baslik: e.target.value })}
                  required
                  autoFocus
                />
              </div>
            </fieldset>

            <fieldset className="ap-profil-fieldset">
              <legend className="ap-profil-legend">Açıklama</legend>
              <div className="ap-profil-input-satir">
                <textarea
                  className="ap-profil-input min-h-[84px] resize-y"
                  value={form.aciklama}
                  onChange={(e) => setForm({ ...form, aciklama: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                />
              </div>
            </fieldset>

            {sistemRolu && (
              <p className="ap-muted m-0 text-xs">Sistem rolü: kod değiştirilemez, silinemez.</p>
            )}
          </form>

          <footer className="ap-profil-footer">
            <button type="button" className="ap-modal-iptal-tam-btn" onClick={kapat}>
              İptal
            </button>
            <button type="submit" form="rol-duzenle-form" className="ap-profil-kaydet-btn">
              <span>Uygula</span>
              <span className="ap-profil-kaydet-alt">(ENTER)</span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
