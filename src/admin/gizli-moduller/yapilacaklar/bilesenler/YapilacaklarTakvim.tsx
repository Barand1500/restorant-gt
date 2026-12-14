import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { ozelGunAnahtardanBul, useYilOzelGunleri } from '@/admin/ortak/ozelGunler';
import {
  aylikTakvimIzgarasi,
  TAKVIM_AYLAR,
  TAKVIM_GUNLER_PAZAR,
  tarihAnahtariOlustur,
  tarihAraligindaMi,
  type GorevKaydi,
} from '../yapilacaklarDepo';

interface YapilacaklarTakvimProps {
  gorevler: GorevKaydi[];
  onGunTikla: (tarihAnahtar: string) => void;
  onGorevTikla: (gorev: GorevKaydi) => void;
}

export function YapilacaklarTakvim({ gorevler, onGunTikla, onGorevTikla }: YapilacaklarTakvimProps) {
  const bugun = useMemo(() => new Date(), []);
  const bugunAnahtar = useMemo(
    () => tarihAnahtariOlustur(bugun.getFullYear(), bugun.getMonth(), bugun.getDate()),
    [bugun]
  );

  const [gorunenAy, setGorunenAy] = useState<{ yil: number; ay: number }>({
    yil: bugun.getFullYear(),
    ay: bugun.getMonth(),
  });
  useYilOzelGunleri(gorunenAy.yil);

  const hucreler = useMemo(
    () => aylikTakvimIzgarasi(gorunenAy.yil, gorunenAy.ay, 'pazar'),
    [gorunenAy.yil, gorunenAy.ay]
  );

  const tarihsizGorevler = useMemo(() => gorevler.filter((g) => !g.baslangicTarih), [gorevler]);

  const ayDegistir = (delta: number) => {
    setGorunenAy((onceki) => {
      const d = new Date(onceki.yil, onceki.ay + delta, 1);
      return { yil: d.getFullYear(), ay: d.getMonth() };
    });
  };

  return (
    <div className="ap-yapilacaklar-takvim-kapsam">
      <div className="ap-yapilacaklar-takvim-ust">
        <button type="button" className="ap-yapilacaklar-takvim-nav" onClick={() => ayDegistir(-1)} aria-label="Önceki ay">
          <ChevronLeft size={14} />
        </button>
        <h2 className="ap-heading text-base font-bold">
          {TAKVIM_AYLAR[gorunenAy.ay]} {gorunenAy.yil}
        </h2>
        <button type="button" className="ap-yapilacaklar-takvim-nav" onClick={() => ayDegistir(1)} aria-label="Sonraki ay">
          <ChevronRight size={14} />
        </button>
      </div>

      <div className="ap-yapilacaklar-takvim-tablo">
        <div className="ap-yapilacaklar-takvim-gunler">
          {TAKVIM_GUNLER_PAZAR.map((g) => (
            <div key={g} className="ap-yapilacaklar-takvim-gun-baslik">
              {g}
            </div>
          ))}
        </div>

        <div className="ap-yapilacaklar-takvim-izgara">
          {hucreler.map((h) => {
            const ozelGun = ozelGunAnahtardanBul(h.anahtar);
            const gunGorevleri = gorevler.filter((g) =>
              tarihAraligindaMi(h.anahtar, g.baslangicTarih, g.bitisTarih)
            );
            const bugunMu = h.anahtar === bugunAnahtar;

            return (
              <div
                key={h.anahtar}
                role="button"
                tabIndex={0}
                onClick={() => onGunTikla(h.anahtar)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onGunTikla(h.anahtar);
                  }
                }}
                className={[
                  'ap-yapilacaklar-takvim-hucre',
                  !h.ayIcinde ? 'ap-yapilacaklar-takvim-hucre--dis' : '',
                  bugunMu ? 'ap-yapilacaklar-takvim-hucre--bugun' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span
                  className={[
                    'ap-yapilacaklar-takvim-gun-no',
                    ozelGun ? 'ap-yapilacaklar-takvim-gun-no--ozel' : '',
                    bugunMu ? 'ap-yapilacaklar-takvim-gun-no--bugun' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {h.gun}
                </span>

                <div className="ap-yapilacaklar-takvim-olaylar">
                  {ozelGun && (
                    <span className="ap-yapilacaklar-ozel-pill" title={ozelGun.ad}>
                      {ozelGun.kisaAd}
                    </span>
                  )}

                  {gunGorevleri.slice(0, ozelGun ? 2 : 3).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onGorevTikla(g);
                      }}
                      className={`ap-yapilacaklar-gorev-pill${g.tamamlandi ? ' ap-yapilacaklar-gorev-pill--tamam' : ''}`}
                      title={g.baslik}
                    >
                      {g.onemli && <Star size={10} fill="currentColor" className="shrink-0" />}
                      <span className="truncate">{g.baslik}</span>
                    </button>
                  ))}

                  {gunGorevleri.length > (ozelGun ? 2 : 3) && (
                    <span className="ap-muted px-1 text-[10px] font-medium">
                      +{gunGorevleri.length - (ozelGun ? 2 : 3)} daha
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="ap-yapilacaklar-tarihsiz-bolum">
        <p className="ap-yapilacaklar-tarihsiz-baslik">TARİHSİZ GÖREVLER</p>
        {tarihsizGorevler.length === 0 ? (
          <p className="ap-muted text-xs">Tarihsiz görev bulunmuyor.</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {tarihsizGorevler.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onGorevTikla(g)}
                className={`ap-yapilacaklar-tarihsiz-kart${g.tamamlandi ? ' opacity-60 line-through' : ''}`}
              >
                {g.onemli && <Star size={12} fill="currentColor" className="text-[var(--ap-accent)]" />}
                <span>{g.baslik}</span>
                {g.etiket && <span className="ap-yapilacaklar-etiket">{g.etiket}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
