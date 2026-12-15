import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { createPortal } from 'react-dom';
import { Clock } from 'lucide-react';
import { formInputSinifi } from '@/formlar/FormAlani';

interface FormSaatSeciciProps {
  value: string;
  onChange: (deger: string) => void;
  disabled?: boolean;
  className?: string;
  kapsayiciSinif?: string;
  id?: string;
  'aria-label'?: string;
}

const KENAR_BOSLUK = 8;
const PANEL_GENISLIK = 152;
const SAATLER = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const DAKIKALAR = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

function portalHedefiBul(): HTMLElement {
  return (document.querySelector('.admin-panel') as HTMLElement | null) ?? document.body;
}

function saatParcala(deger: string): { saat: string; dakika: string } {
  const m = (deger ?? '').trim().match(/^(\d{1,2}):(\d{1,2})/);
  if (!m) return { saat: '00', dakika: '00' };
  const s = Math.min(23, Math.max(0, Number(m[1]) || 0));
  const d = Math.min(59, Math.max(0, Number(m[2]) || 0));
  return {
    saat: String(s).padStart(2, '0'),
    dakika: String(d).padStart(2, '0'),
  };
}

function konumHesapla(tetik: HTMLButtonElement): CSSProperties {
  const anchor = tetik.closest('.ap-form-fieldset') ?? tetik;
  const rect = anchor.getBoundingClientRect();
  const genislik = Math.max(PANEL_GENISLIK, Math.min(200, rect.width));
  let left = rect.right - genislik;
  if (left < KENAR_BOSLUK) left = rect.left;
  if (left + genislik > window.innerWidth - KENAR_BOSLUK) {
    left = window.innerWidth - genislik - KENAR_BOSLUK;
  }
  if (left < KENAR_BOSLUK) left = KENAR_BOSLUK;

  const tahminiYukseklik = 264;
  const altAlan = window.innerHeight - rect.bottom - 6 - KENAR_BOSLUK;
  const ustAlan = rect.top - 6 - KENAR_BOSLUK;
  const yukariAc = altAlan < tahminiYukseklik && ustAlan > altAlan;

  if (yukariAc) {
    return {
      position: 'fixed',
      bottom: window.innerHeight - rect.top + 6,
      left,
      width: genislik,
      zIndex: 10070,
    };
  }

  return {
    position: 'fixed',
    top: rect.bottom + 6,
    left,
    width: genislik,
    zIndex: 10070,
  };
}

export function FormSaatSecici({
  value,
  onChange,
  disabled = false,
  className = '',
  kapsayiciSinif = '',
  id,
  'aria-label': ariaLabel = 'Saat',
}: FormSaatSeciciProps) {
  const { saat, dakika } = useMemo(() => saatParcala(value), [value]);

  const tetikRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const saatListeRef = useRef<HTMLDivElement>(null);
  const dakikaListeRef = useRef<HTMLDivElement>(null);

  const [acik, setAcik] = useState(false);
  const [panelStil, setPanelStil] = useState<CSSProperties>({});

  const kapat = useCallback((odakla = false) => {
    setAcik(false);
    if (odakla) tetikRef.current?.focus();
  }, []);

  const konumGuncelle = useCallback(() => {
    if (!tetikRef.current) return;
    setPanelStil(konumHesapla(tetikRef.current));
  }, []);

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
    requestAnimationFrame(() => {
      saatListeRef.current
        ?.querySelector<HTMLElement>('[data-secili="true"]')
        ?.scrollIntoView({ block: 'center' });
      dakikaListeRef.current
        ?.querySelector<HTMLElement>('[data-secili="true"]')
        ?.scrollIntoView({ block: 'center' });
    });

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

  const simdiSec = () => {
    const simdi = new Date();
    const s = String(simdi.getHours()).padStart(2, '0');
    const d = String(simdi.getMinutes()).padStart(2, '0');
    onChange(`${s}:${d}`);
    kapat(true);
  };

  return (
    <div className={`ap-saat-secici ${kapsayiciSinif}`.trim()}>
      <button
        ref={tetikRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setAcik((v) => !v)}
        aria-label={ariaLabel}
        aria-expanded={acik}
        aria-haspopup="dialog"
        className={`${formInputSinifi} ap-saat-secici-tetik${acik ? ' ap-saat-secici-tetik--acik' : ''} ${className}`.trim()}
      >
        <span className="ap-heading tabular-nums">{`${saat}:${dakika}`}</span>
        <Clock size={14} className="ap-saat-secici-ikon" aria-hidden />
      </button>

      {acik &&
        createPortal(
          <div
            ref={panelRef}
            style={panelStil}
            role="dialog"
            aria-label={ariaLabel}
            className="ap-saat-secici-popup"
          >
            <div className="ap-saat-secici-basliklar">
              <span>Saat</span>
              <span>Dakika</span>
            </div>

            <div className="ap-saat-secici-sutunlar">
              <div ref={saatListeRef} className="ap-scroll ap-saat-secici-sutun" role="listbox" aria-label="Saatler">
                {SAATLER.map((s) => {
                  const secili = s === saat;
                  return (
                    <button
                      key={s}
                      type="button"
                      role="option"
                      aria-selected={secili}
                      data-secili={secili ? 'true' : undefined}
                      onClick={() => onChange(`${s}:${dakika}`)}
                      className={`ap-saat-secici-oge${secili ? ' ap-saat-secici-oge--secili' : ''}`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>

              <div ref={dakikaListeRef} className="ap-scroll ap-saat-secici-sutun" role="listbox" aria-label="Dakikalar">
                {DAKIKALAR.map((d) => {
                  const secili = d === dakika;
                  return (
                    <button
                      key={d}
                      type="button"
                      role="option"
                      aria-selected={secili}
                      data-secili={secili ? 'true' : undefined}
                      onClick={() => onChange(`${saat}:${d}`)}
                      className={`ap-saat-secici-oge${secili ? ' ap-saat-secici-oge--secili' : ''}`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="ap-saat-secici-alt">
              <button
                type="button"
                onClick={simdiSec}
                className="ap-tarih-secici-alt-btn ap-tarih-secici-alt-btn--temizle"
              >
                Şimdi
              </button>
              <button
                type="button"
                onClick={() => kapat(true)}
                className="ap-tarih-secici-alt-btn ap-tarih-secici-alt-btn--bugun"
              >
                Tamam
              </button>
            </div>
          </div>,
          portalHedefiBul()
        )}
    </div>
  );
}
