import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { AdminIkon } from '@/admin/ortak/AdminIkon';
import { RehberDonenKenarlik } from '@/admin/kabuk/ortak/RehberDonenKenarlik';
import { ozelGunAnahtardanBul, useYilOzelGunleri } from '@/admin/ortak/ozelGunler';
import {
  aylikTakvimIzgarasi,
  kisaTarihEtiketi,
  TAKVIM_AYLAR,
  TAKVIM_GUNLER_PAZARTESI,
  tarihAnahtariOlustur,
  type GorevKaydi,
} from '../yapilacaklarDepo';

export interface GorevFormSonucu {
  baslik: string;
  baslangicTarih?: string;
  bitisTarih?: string;
  etiket?: string;
  onemli: boolean;
}

interface GorevModalProps {
  acik: boolean;
  duzenlenenGorev?: GorevKaydi | null;
  baslangicTarihOnSecim?: string;
  etiketler: string[];
  onEtiketEkle: (etiket: string) => void;
  onKapat: () => void;
  onKaydet: (veri: GorevFormSonucu) => void;
}

export function GorevModal({
  acik,
  duzenlenenGorev,
  baslangicTarihOnSecim,
  etiketler,
  onEtiketEkle,
  onKapat,
  onKaydet,
}: GorevModalProps) {
  const bugun = useMemo(() => new Date(), []);
  const bugunAnahtar = useMemo(
    () => tarihAnahtariOlustur(bugun.getFullYear(), bugun.getMonth(), bugun.getDate()),
    [bugun]
  );

  const [baslik, setBaslik] = useState('');
  const [baslangicTarih, setBaslangicTarih] = useState<string | undefined>(undefined);
  const [bitisTarih, setBitisTarih] = useState<string | undefined>(undefined);
  const [seciliEtiket, setSeciliEtiket] = useState<string | undefined>(undefined);
  const [yeniEtiket, setYeniEtiket] = useState('');
  const [onemli, setOnemli] = useState(false);
  const [gorunenAy, setGorunenAy] = useState<{ yil: number; ay: number }>({
    yil: bugun.getFullYear(),
    ay: bugun.getMonth(),
  });
  useYilOzelGunleri(gorunenAy.yil);
  const [suruklemeBaslangic, setSuruklemeBaslangic] = useState<string | null>(null);
  const [hata, setHata] = useState('');
  const suruklendiRef = useRef(false);

  useEffect(() => {
    if (!acik) return;
    if (duzenlenenGorev) {
      setBaslik(duzenlenenGorev.baslik);
      setBaslangicTarih(duzenlenenGorev.baslangicTarih);
      setBitisTarih(duzenlenenGorev.bitisTarih ?? duzenlenenGorev.baslangicTarih);
      setSeciliEtiket(duzenlenenGorev.etiket);
      setOnemli(duzenlenenGorev.onemli);
      const refTarih = duzenlenenGorev.baslangicTarih;
      if (refTarih) {
        const [y, m] = refTarih.split('-').map(Number);
        if (y && m) setGorunenAy({ yil: y, ay: m - 1 });
      } else {
        setGorunenAy({ yil: bugun.getFullYear(), ay: bugun.getMonth() });
      }
    } else {
      setBaslik('');
      setBaslangicTarih(baslangicTarihOnSecim);
      setBitisTarih(baslangicTarihOnSecim);
      setSeciliEtiket(undefined);
      setOnemli(false);
      if (baslangicTarihOnSecim) {
        const [y, m] = baslangicTarihOnSecim.split('-').map(Number);
        if (y && m) setGorunenAy({ yil: y, ay: m - 1 });
      } else {
        setGorunenAy({ yil: bugun.getFullYear(), ay: bugun.getMonth() });
      }
    }
    setYeniEtiket('');
    setHata('');
  }, [acik, duzenlenenGorev, baslangicTarihOnSecim, bugun]);

  useEffect(() => {
    if (!suruklemeBaslangic) return;
    const bitir = () => setSuruklemeBaslangic(null);
    window.addEventListener('mouseup', bitir);
    return () => window.removeEventListener('mouseup', bitir);
  }, [suruklemeBaslangic]);

  const kapat = useCallback(() => onKapat(), [onKapat]);

  useEffect(() => {
    if (!acik) return;
    const tus = (e: KeyboardEvent) => {
      if (e.key === 'Escape') kapat();
    };
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, [acik, kapat]);

  if (!acik) return null;

  const hucreler = aylikTakvimIzgarasi(gorunenAy.yil, gorunenAy.ay, 'pazartesi');

  const ayDegistir = (delta: number) => {
    setGorunenAy((onceki) => {
      const d = new Date(onceki.yil, onceki.ay + delta, 1);
      return { yil: d.getFullYear(), ay: d.getMonth() };
    });
  };

  const gunBasildi = (anahtar: string) => {
    suruklendiRef.current = false;
    setSuruklemeBaslangic(anahtar);
  };

  const gunUzerineGeldi = (anahtar: string) => {
    if (!suruklemeBaslangic || anahtar === suruklemeBaslangic) return;
    suruklendiRef.current = true;
    if (suruklemeBaslangic <= anahtar) {
      setBaslangicTarih(suruklemeBaslangic);
      setBitisTarih(anahtar);
    } else {
      setBaslangicTarih(anahtar);
      setBitisTarih(suruklemeBaslangic);
    }
  };

  const gunTiklandi = (anahtar: string) => {
    if (suruklendiRef.current) return;
    if (baslangicTarih === anahtar && (!bitisTarih || bitisTarih === anahtar)) {
      setBaslangicTarih(undefined);
      setBitisTarih(undefined);
      return;
    }
    if (baslangicTarih && (!bitisTarih || bitisTarih === baslangicTarih) && anahtar !== baslangicTarih) {
      if (baslangicTarih <= anahtar) {
        setBitisTarih(anahtar);
      } else {
        setBitisTarih(baslangicTarih);
        setBaslangicTarih(anahtar);
      }
      return;
    }
    setBaslangicTarih(anahtar);
    setBitisTarih(anahtar);
  };

  const etiketEkleTetikle = () => {
    const temiz = yeniEtiket.trim();
    if (!temiz) return;
    onEtiketEkle(temiz);
    setSeciliEtiket(temiz);
    setYeniEtiket('');
  };

  const formGonder = (e: FormEvent) => {
    e.preventDefault();
    const temizBaslik = baslik.trim();
    if (!temizBaslik) {
      setHata('Lütfen görev başlığı girin.');
      return;
    }
    onKaydet({
      baslik: temizBaslik,
      baslangicTarih,
      bitisTarih: baslangicTarih ? bitisTarih ?? baslangicTarih : undefined,
      etiket: seciliEtiket,
      onemli,
    });
  };

  return (
    <div className="ap-gorev-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="gorev-modal-baslik">
      <button type="button" className="ap-gorev-modal-backdrop" aria-label="Kapat" onClick={kapat} />
      <div className="ap-modal-donen-wrap ap-modal-donen-wrap--gorev">
        <RehberDonenKenarlik />
        <div className="ap-gorev-modal">
          <header className="ap-gorev-modal-ust">
            <div>
              <h2 id="gorev-modal-baslik" className="ap-heading text-base font-bold">
                {duzenlenenGorev ? 'Görevi düzenle' : 'Yeni görev'}
              </h2>
              <p className="ap-muted mt-0.5 text-xs">Tarih yoksa tarihsiz görevler arasında görünür.</p>
            </div>
            <button type="button" className="ap-gorev-modal-kapat" onClick={kapat} aria-label="Kapat">
              <AdminIkon ad="kapat" boyut={13} />
            </button>
          </header>

          <form id="gorev-modal-form" noValidate onSubmit={formGonder} className="ap-scroll ap-gorev-modal-govde">
            {hata && <p className="text-xs font-medium text-red-400">{hata}</p>}

            <fieldset className="ap-profil-fieldset">
              <legend className="ap-profil-legend">
                Görev<span className="ap-profil-zorunlu">*</span>
              </legend>
              <div className="ap-profil-input-satir">
                <input
                  className="ap-profil-input"
                  value={baslik}
                  onChange={(e) => {
                    setBaslik(e.target.value);
                    if (hata) setHata('');
                  }}
                  autoFocus
                  required
                />
              </div>
            </fieldset>

            <fieldset className="ap-profil-fieldset ap-gorev-tarih-fieldset">
              <legend className="ap-profil-legend">Tarih</legend>
              <div className="ap-gorev-mini-takvim">
                <div className="ap-gorev-mini-takvim-ust">
                  <button
                    type="button"
                    className="ap-gorev-mini-nav"
                    onClick={() => ayDegistir(-1)}
                    aria-label="Önceki ay"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <span className="ap-heading text-sm font-bold">
                    {TAKVIM_AYLAR[gorunenAy.ay]} {gorunenAy.yil}
                  </span>
                  <button
                    type="button"
                    className="ap-gorev-mini-nav"
                    onClick={() => ayDegistir(1)}
                    aria-label="Sonraki ay"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>

                <div className="ap-gorev-mini-grid">
                  {TAKVIM_GUNLER_PAZARTESI.map((g) => (
                    <span key={g} className="ap-gorev-mini-gun-baslik">
                      {g}
                    </span>
                  ))}
                  {hucreler.map((h) => {
                    const bas = baslangicTarih;
                    const son = bitisTarih ?? baslangicTarih;
                    const secili = Boolean(bas && son && h.anahtar >= bas && h.anahtar <= son);
                    const sinir = Boolean(bas && (h.anahtar === bas || h.anahtar === son));
                    const ozel = ozelGunAnahtardanBul(h.anahtar);
                    const bugunMu = h.anahtar === bugunAnahtar;

                    return (
                      <button
                        key={h.anahtar}
                        type="button"
                        onMouseDown={() => gunBasildi(h.anahtar)}
                        onMouseEnter={() => gunUzerineGeldi(h.anahtar)}
                        onClick={() => gunTiklandi(h.anahtar)}
                        title={ozel ? ozel.ad : undefined}
                        className={[
                          'ap-gorev-mini-gun',
                          !h.ayIcinde ? 'ap-gorev-mini-gun--dis' : '',
                          secili ? 'ap-gorev-mini-gun--secili' : '',
                          sinir ? 'ap-gorev-mini-gun--sinir' : '',
                          bugunMu && !secili ? 'ap-gorev-mini-gun--bugun' : '',
                          ozel ? 'ap-gorev-mini-gun--ozel' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        {h.gun}
                      </button>
                    );
                  })}
                </div>

                <div className="ap-gorev-mini-alt">
                  <span className="ap-muted text-[11px]">
                    {baslangicTarih
                      ? `Seçili: ${kisaTarihEtiketi(baslangicTarih)}${bitisTarih && bitisTarih !== baslangicTarih ? ` – ${kisaTarihEtiketi(bitisTarih)}` : ''}`
                      : 'Başlangıç ve bitiş gününü tıklayın veya sürükleyerek seçin'}
                  </span>
                  {baslangicTarih && (
                    <button
                      type="button"
                      className="text-[11px] font-medium text-[var(--ap-accent)] hover:underline"
                      onClick={() => {
                        setBaslangicTarih(undefined);
                        setBitisTarih(undefined);
                      }}
                    >
                      Temizle
                    </button>
                  )}
                </div>
              </div>
            </fieldset>

            <fieldset className="ap-profil-fieldset">
              <legend className="ap-profil-legend">Etiket</legend>
              <div className="ap-gorev-etiket-alan">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSeciliEtiket(undefined)}
                    className={`ap-gorev-etiket-pill${!seciliEtiket ? ' ap-gorev-etiket-pill--aktif' : ''}`}
                  >
                    Yok
                  </button>
                  {etiketler.map((et) => (
                    <button
                      key={et}
                      type="button"
                      onClick={() => setSeciliEtiket(et)}
                      className={`ap-gorev-etiket-pill${seciliEtiket === et ? ' ap-gorev-etiket-pill--aktif' : ''}`}
                    >
                      {et}
                    </button>
                  ))}
                </div>
                <div className="ap-gorev-etiket-ekle-satir">
                  <input
                    className="ap-profil-input text-xs"
                    placeholder="Yeni etiket yaz..."
                    value={yeniEtiket}
                    onChange={(e) => setYeniEtiket(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        etiketEkleTetikle();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={etiketEkleTetikle}
                    disabled={!yeniEtiket.trim()}
                    className="ap-gorev-etiket-ekle-btn"
                  >
                    Ekle
                  </button>
                </div>
              </div>
            </fieldset>

            <fieldset className="ap-profil-fieldset">
              <legend className="ap-profil-legend">Önemli</legend>
              <button
                type="button"
                onClick={() => setOnemli((v) => !v)}
                className={`ap-gorev-onemli-btn${onemli ? ' ap-gorev-onemli-btn--aktif' : ''}`}
              >
                <Star size={14} fill={onemli ? 'currentColor' : 'none'} />
                <span>{onemli ? 'Önemli' : 'Önemli değil'}</span>
              </button>
            </fieldset>
          </form>

          <footer className="ap-gorev-modal-alt">
            <button type="button" onClick={kapat} className="ap-gorev-modal-btn-iptal">
              Kapat
            </button>
            <button type="submit" form="gorev-modal-form" className="ap-gorev-modal-btn-kaydet">
              Kaydet
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
