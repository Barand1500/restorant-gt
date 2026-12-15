import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { ozelGunAnahtardanBul, useYilOzelGunleri } from '@/admin/ortak/ozelGunler';
import {
  aylikTakvimIzgarasi,
  TAKVIM_AYLAR,
  TAKVIM_GUNLER_PAZARTESI,
  tarihAnahtariOlustur,
} from '@/admin/gizli-moduller/yapilacaklar/yapilacaklarDepo';
import { formInputSinifi } from '@/formlar/FormAlani';
import { FormSaatSecici } from '@/formlar/FormSaatSecici';

interface FormTarihSeciciProps {
  value: string;
  onChange: (deger: string) => void;
  saatli?: boolean;
  placeholder?: string;
  disabled?: boolean;
  temizlenebilir?: boolean;
  autoFocus?: boolean;
  className?: string;
  kapsayiciSinif?: string;
  id?: string;
  'aria-label'?: string;
}

const KENAR_BOSLUK = 8;
const TAKVIM_GENISLIK = 292;

function portalHedefiBul(): HTMLElement {
  return (document.querySelector('.admin-panel') as HTMLElement | null) ?? document.body;
}

function tarihVeSaatAyir(deger: string): { tarih: string; saat: string } {
  const temiz = (deger ?? '').trim();
  if (!temiz) return { tarih: '', saat: '00:00' };
  const match = temiz.match(/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?/);
  if (!match) return { tarih: '', saat: '00:00' };
  return {
    tarih: match[1],
    saat: match[2] ?? '00:00',
  };
}

function gorunumMetni(deger: string, saatli: boolean): string {
  const { tarih, saat } = tarihVeSaatAyir(deger);
  if (!tarih) return '';
  const [y, m, g] = tarih.split('-');
  if (!y || !m || !g) return deger;
  return saatli ? `${g}.${m}.${y} ${saat}` : `${g}.${m}.${y}`;
}

function takvimKonumuHesapla(
  tetik: HTMLButtonElement,
  tahminiYukseklik: number,
  tiklamaX: number | null
): CSSProperties {
  const anchor = tetik.closest('.ap-form-fieldset') ?? tetik;
  const rect = anchor.getBoundingClientRect();
  const genislik = Math.min(TAKVIM_GENISLIK, window.innerWidth - KENAR_BOSLUK * 2);
  let left = rect.left;

  if (rect.width > genislik + 24 && tiklamaX !== null) {
    left = Math.min(Math.max(rect.left, tiklamaX - genislik + 24), rect.right - genislik);
  }

  if (left + genislik > window.innerWidth - KENAR_BOSLUK) {
    left = window.innerWidth - genislik - KENAR_BOSLUK;
  }
  if (left < KENAR_BOSLUK) left = KENAR_BOSLUK;

  const altAlan = window.innerHeight - rect.bottom - 6 - KENAR_BOSLUK;
  const ustAlan = rect.top - 6 - KENAR_BOSLUK;
  const yukariAc = altAlan < tahminiYukseklik && ustAlan > altAlan;

  if (yukariAc) {
    return {
      position: 'fixed',
      bottom: window.innerHeight - rect.top + 6,
      left,
      width: genislik,
      zIndex: 10060,
    };
  }

  return {
    position: 'fixed',
    top: rect.bottom + 6,
    left,
    width: genislik,
    zIndex: 10060,
  };
}

export function FormTarihSecici({
  value,
  onChange,
  saatli = false,
  placeholder = 'Tarih seçin',
  disabled = false,
  temizlenebilir = true,
  autoFocus = false,
  className = '',
  kapsayiciSinif = '',
  id,
  'aria-label': ariaLabel,
}: FormTarihSeciciProps) {
  const bugun = useMemo(() => new Date(), []);
  const bugunAnahtar = useMemo(
    () => tarihAnahtariOlustur(bugun.getFullYear(), bugun.getMonth(), bugun.getDate()),
    [bugun]
  );

  const { tarih: seciliTarih, saat: seciliSaat } = useMemo(() => tarihVeSaatAyir(value), [value]);

  const tetikRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tiklamaXRef = useRef<number | null>(null);
  const [acik, setAcik] = useState(false);
  const [panelStil, setPanelStil] = useState<CSSProperties>({});
  const [uzerindekiTarih, setUzerindekiTarih] = useState<string | null>(null);
  const [gorunenAy, setGorunenAy] = useState<{ yil: number; ay: number }>(() => {
    if (seciliTarih) {
      const [y, m] = seciliTarih.split('-').map(Number);
      if (y && m) return { yil: y, ay: m - 1 };
    }
    return { yil: bugun.getFullYear(), ay: bugun.getMonth() };
  });

  useYilOzelGunleri(gorunenAy.yil);

  const hucreler = useMemo(
    () => aylikTakvimIzgarasi(gorunenAy.yil, gorunenAy.ay, 'pazartesi'),
    [gorunenAy.yil, gorunenAy.ay]
  );

  const kapat = useCallback((odakla = false) => {
    setAcik(false);
    setUzerindekiTarih(null);
    if (odakla) tetikRef.current?.focus();
  }, []);

  const konumGuncelle = useCallback(() => {
    if (!tetikRef.current) return;
    const tahmini = saatli ? 375 : 325;
    setPanelStil(takvimKonumuHesapla(tetikRef.current, tahmini, tiklamaXRef.current));
  }, [saatli]);

  useLayoutEffect(() => {
    if (!acik) return;
    konumGuncelle();
    window.addEventListener('resize', konumGuncelle);
    window.addEventListener('scroll', konumGuncelle, true);
    return () => {
      window.removeEventListener('resize', konumGuncelle);
      window.removeEventListener('scroll', konumGuncelle, true);
    };
  }, [acik, konumGuncelle]);

  useEffect(() => {
    if (!acik) return;
    const disariTikla = (e: MouseEvent) => {
      const hedef = e.target as Node;
      if (tetikRef.current?.contains(hedef) || panelRef.current?.contains(hedef)) return;
      kapat();
    };
    const tusBas = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        kapat(true);
      }
    };
    document.addEventListener('mousedown', disariTikla);
    document.addEventListener('keydown', tusBas);
    return () => {
      document.removeEventListener('mousedown', disariTikla);
      document.removeEventListener('keydown', tusBas);
    };
  }, [acik, kapat]);

  const acToggle = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    tiklamaXRef.current = e.clientX > 0 ? e.clientX : null;
    setAcik((onceki) => {
      const yeni = !onceki;
      if (yeni) {
        if (seciliTarih) {
          const [y, m] = seciliTarih.split('-').map(Number);
          if (y && m) setGorunenAy({ yil: y, ay: m - 1 });
        } else {
          setGorunenAy({ yil: bugun.getFullYear(), ay: bugun.getMonth() });
        }
      }
      return yeni;
    });
  };

  const ayDegistir = (delta: number) => {
    setGorunenAy((onceki) => {
      const d = new Date(onceki.yil, onceki.ay + delta, 1);
      return { yil: d.getFullYear(), ay: d.getMonth() };
    });
  };

  const gunSec = (anahtar: string) => {
    if (saatli) {
      onChange(`${anahtar}T${seciliSaat}`);
    } else {
      onChange(anahtar);
      kapat(true);
    }
  };

  const saatDegistir = (yeniSaat: string) => {
    const bazTarih = seciliTarih || bugunAnahtar;
    const temizSaat = yeniSaat || '00:00';
    onChange(`${bazTarih}T${temizSaat}`);
  };

  const gosterim = gorunumMetni(value, saatli);
  const gosterilenOzelGun =
    (uzerindekiTarih ? ozelGunAnahtardanBul(uzerindekiTarih) : null) ??
    (seciliTarih ? ozelGunAnahtardanBul(seciliTarih) : null);

  return (
    <div className={`ap-tarih-secici ${kapsayiciSinif}`.trim()}>
      <button
        ref={tetikRef}
        id={id}
        type="button"
        disabled={disabled}
        autoFocus={autoFocus}
        onClick={acToggle}
        aria-label={ariaLabel ?? placeholder}
        aria-expanded={acik}
        aria-haspopup="dialog"
        className={`${formInputSinifi} ap-tarih-secici-tetik${acik ? ' ap-tarih-secici-tetik--acik' : ''} ${className}`.trim()}
      >
        <span className={gosterim ? 'ap-heading truncate' : 'ap-muted truncate'}>
          {gosterim || placeholder}
        </span>
        <Calendar size={14} className="ap-tarih-secici-ikon" aria-hidden />
      </button>

      {acik &&
        createPortal(
          <div
            ref={panelRef}
            style={panelStil}
            role="dialog"
            aria-label={ariaLabel ?? 'Tarih seçici'}
            className="ap-tarih-secici-popup"
          >
            <div className="ap-tarih-secici-ust">
              <button
                type="button"
                className="ap-tarih-secici-nav"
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
                className="ap-tarih-secici-nav"
                onClick={() => ayDegistir(1)}
                aria-label="Sonraki ay"
              >
                <ChevronRight size={14} />
              </button>
            </div>

            <div className="ap-tarih-secici-grid">
              {TAKVIM_GUNLER_PAZARTESI.map((g) => (
                <span key={g} className="ap-tarih-secici-gun-baslik">
                  {g}
                </span>
              ))}

              {hucreler.map((h) => {
                const secili = seciliTarih === h.anahtar;
                const bugunMu = bugunAnahtar === h.anahtar;
                const ozel = ozelGunAnahtardanBul(h.anahtar);

                return (
                  <button
                    key={h.anahtar}
                    type="button"
                    onClick={() => gunSec(h.anahtar)}
                    onMouseEnter={() => setUzerindekiTarih(h.anahtar)}
                    onMouseLeave={() => setUzerindekiTarih(null)}
                    title={ozel ? ozel.ad : undefined}
                    className={[
                      'ap-tarih-secici-gun',
                      !h.ayIcinde ? 'ap-tarih-secici-gun--dis' : '',
                      bugunMu && !secili ? 'ap-tarih-secici-gun--bugun' : '',
                      secili ? 'ap-tarih-secici-gun--secili' : '',
                      ozel ? 'ap-tarih-secici-gun--ozel' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {h.gun}
                  </button>
                );
              })}
            </div>

            {gosterilenOzelGun && (
              <div className="ap-tarih-secici-ozel-bilgi">
                <span className="ap-tarih-secici-ozel-nokta" aria-hidden />
                <span className="truncate">{gosterilenOzelGun.ad}</span>
              </div>
            )}

            {saatli && (
              <div className="ap-tarih-secici-saat-satir">
                <span className="ap-muted flex items-center gap-1.5 text-xs font-medium">
                  <Clock size={13} />
                  Saat
                </span>
                <FormSaatSecici
                  value={seciliSaat}
                  onChange={saatDegistir}
                  kapsayiciSinif="w-auto min-w-[108px]"
                  aria-label="Saat"
                />
              </div>
            )}

            <div className="ap-tarih-secici-alt">
              {temizlenebilir ? (
                <button
                  type="button"
                  disabled={!value}
                  onClick={() => {
                    onChange('');
                    kapat(true);
                  }}
                  className="ap-tarih-secici-alt-btn ap-tarih-secici-alt-btn--temizle"
                >
                  Temizle
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={() => {
                  const hedef = saatli ? `${bugunAnahtar}T${seciliSaat}` : bugunAnahtar;
                  onChange(hedef);
                  setGorunenAy({ yil: bugun.getFullYear(), ay: bugun.getMonth() });
                  if (!saatli) kapat(true);
                }}
                className="ap-tarih-secici-alt-btn ap-tarih-secici-alt-btn--bugun"
              >
                Bugün
              </button>
            </div>
          </div>,
          portalHedefiBul()
        )}
    </div>
  );
}
