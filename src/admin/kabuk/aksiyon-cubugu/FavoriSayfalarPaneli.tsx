import { useState } from 'react';
import { ChevronDown, ChevronUp, GripVertical, Star } from 'lucide-react';
import { AltPanel } from '@/admin/ortak/AltPanel';
import { AdminIkon } from '@/admin/ortak/AdminIkon';
import { modulBul } from '@/admin/veri/adminMenuYapisi';
import { usePanelDil } from '@/baglamlar/PanelDilContext';
import { useFavoriSayfalar } from '@/admin/ortak/favoriSayfalarYardimci';
import type { AdminModul } from '@/admin/ortak/tipler/admin';

interface FavoriSayfalarPaneliProps {
  acik: boolean;
  focusModulId?: string;
  onKapat: () => void;
  onModulSec?: (modul: AdminModul) => void;
}

export function FavoriSayfalarPaneli({
  acik,
  focusModulId,
  onKapat,
  onModulSec,
}: FavoriSayfalarPaneliProps) {
  const { t } = usePanelDil();
  const { favoriIdler, toggle, tasi, sirala } = useFavoriSayfalar();
  const [suruklenenId, setSuruklenenId] = useState<string | null>(null);

  const aktifModul = focusModulId ? modulBul(focusModulId) : undefined;
  const aktifFavoride = Boolean(aktifModul && favoriIdler.includes(aktifModul.id));
  const favoriModuller = favoriIdler
    .map((id) => modulBul(id))
    .filter((m): m is AdminModul => Boolean(m));

  return (
    <AltPanel
      acik={acik}
      onKapat={onKapat}
      baslik="Favori Sayfalar"
      panelSinif="ap-favori-panel"
      ustAksiyon={
        <button
          type="button"
          onClick={onKapat}
          className="ap-favori-kapat-btn"
          aria-label="Favori sayfaları kapat"
        >
          <AdminIkon ad="kapat" boyut={14} />
        </button>
      }
    >
      <div className="ap-favori-panel-icerik">
        {aktifModul && (
          <div className="ap-favori-mevcut-kart">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="ap-favori-modul-ikon" aria-hidden>
                <AdminIkon ad={aktifModul.ikon} boyut={16} />
              </span>
              <span className="ap-heading truncate text-sm font-semibold">
                {t(`modul.${aktifModul.id}`, aktifModul.baslik)}
              </span>
            </div>
            <button
              type="button"
              className={`ap-favori-yildiz-btn${aktifFavoride ? ' ap-favori-yildiz-btn--aktif' : ''}`}
              onClick={() => toggle(aktifModul.id)}
              title={aktifFavoride ? 'Favorilerden çıkar' : 'Favorilere ekle'}
              aria-label={aktifFavoride ? 'Favorilerden çıkar' : 'Favorilere ekle'}
            >
              <Star size={16} fill={aktifFavoride ? 'currentColor' : 'none'} />
            </button>
          </div>
        )}

        <p className="ap-favori-bolum-baslik">FAVORİLER</p>

        {favoriModuller.length === 0 ? (
          <p className="ap-alt-panel-bos">Henüz favori yok. Üstteki yıldız ile ekleyin.</p>
        ) : (
          <ul className="ap-favori-liste">
            {favoriModuller.map((modul, idx) => (
              <li
                key={modul.id}
                draggable
                onDragStart={() => setSuruklenenId(modul.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (suruklenenId && suruklenenId !== modul.id) {
                    sirala(suruklenenId, modul.id);
                  }
                  setSuruklenenId(null);
                }}
                onDragEnd={() => setSuruklenenId(null)}
                className={`ap-favori-satir${suruklenenId === modul.id ? ' opacity-50' : ''}`}
              >
                <span className="ap-favori-tutamac" title="Sürükleyerek sırala" aria-hidden>
                  <GripVertical size={14} />
                </span>
                <button
                  type="button"
                  className="ap-favori-modul-btn"
                  onClick={() => {
                    onModulSec?.(modul);
                    onKapat();
                  }}
                >
                  <span className="ap-favori-modul-ikon" aria-hidden>
                    <AdminIkon ad={modul.ikon} boyut={15} />
                  </span>
                  <span className="truncate">{t(`modul.${modul.id}`, modul.baslik)}</span>
                </button>
                <div className="ap-favori-sira-grup">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => tasi(modul.id, 'yukari')}
                    className="ap-favori-yon-btn"
                    title="Yukarı taşı"
                    aria-label={`${modul.baslik} yukarı taşı`}
                  >
                    <ChevronUp size={11} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === favoriModuller.length - 1}
                    onClick={() => tasi(modul.id, 'asagi')}
                    className="ap-favori-yon-btn"
                    title="Aşağı taşı"
                    aria-label={`${modul.baslik} aşağı taşı`}
                  >
                    <ChevronDown size={11} />
                  </button>
                </div>
                <button
                  type="button"
                  className="ap-favori-yildiz-btn ap-favori-yildiz-btn--aktif"
                  onClick={() => toggle(modul.id)}
                  title="Favorilerden çıkar"
                  aria-label={`${modul.baslik} favorilerden çıkar`}
                >
                  <Star size={15} fill="currentColor" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AltPanel>
  );
}
