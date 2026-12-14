import { useCallback, useEffect } from 'react';
import { AdminIkon } from '@/admin/ortak/AdminIkon';
import { RehberDonenKenarlik } from '@/admin/kabuk/ortak/RehberDonenKenarlik';

interface SilOnayModalProps {
  acik: boolean;
  baslik: string;
  vurguMetin: string;
  aciklama?: string;
  onKapat: () => void;
  onOnayla: () => void;
}

export function SilOnayModal({
  acik,
  baslik,
  vurguMetin,
  aciklama = 'kalıcı olarak silinecektir. Bu işlem geri alınamaz.',
  onKapat,
  onOnayla,
}: SilOnayModalProps) {
  const kapat = useCallback(() => onKapat(), [onKapat]);
  const onayla = useCallback(() => onOnayla(), [onOnayla]);

  useEffect(() => {
    if (!acik) return;
    function tusHandler(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        kapat();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onayla();
      }
    }
    document.addEventListener('keydown', tusHandler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', tusHandler);
      document.body.style.overflow = '';
    };
  }, [acik, kapat, onayla]);

  if (!acik) return null;

  return (
    <div className="ap-admin-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="sil-onay-baslik">
      <div className="ap-admin-modal-backdrop" aria-hidden="true" />
      <div className="ap-modal-donen-wrap ap-modal-donen-wrap--profil">
        <RehberDonenKenarlik />
        <div className="ap-admin-modal ap-profil-modal">
          <header className="ap-sil-modal-header">
            <div className="ap-profil-modal-baslik-grup">
              <span className="ap-sil-modal-ikon" aria-hidden="true">
                !
              </span>
              <h2 id="sil-onay-baslik" className="ap-profil-modal-baslik">
                {baslik}
              </h2>
            </div>
            <button type="button" className="ap-profil-modal-kapat shrink-0" onClick={kapat}>
              <AdminIkon ad="kapat" boyut={12} />
              <span>ESC</span>
            </button>
          </header>

          <div className="ap-sil-modal-govde">
            <p className="ap-sil-modal-metin">
              <strong className="ap-heading">{vurguMetin}</strong> {aciklama}
            </p>
          </div>

          <footer className="ap-profil-footer">
            <button
              type="button"
              className="ap-modal-iptal-tam-btn ap-modal-iptal-tam-btn--iki-satir"
              onClick={kapat}
            >
              <span>Vazgeç</span>
              <span className="ap-modal-btn-alt">(ESC)</span>
            </button>
            <button type="button" className="ap-profil-kaydet-btn" onClick={onayla}>
              <span>Evet, Sil</span>
              <span className="ap-profil-kaydet-alt">(ENTER)</span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
