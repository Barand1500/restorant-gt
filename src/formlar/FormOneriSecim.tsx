import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { formInputSinifi } from '@/formlar/FormAlani';

interface FormOneriSecimProps {
  value: string;
  onChange: (value: string) => void;
  oneriler: readonly string[];
  placeholder?: string;
  className?: string;
  kapsayiciSinif?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
  'aria-label'?: string;
}

const KENAR_BOSLUK = 8;

function portalHedefiBul(): HTMLElement {
  return (document.querySelector('.admin-panel') as HTMLElement | null) ?? document.body;
}

function panelKonumHesapla(kapsayici: HTMLDivElement, tahminiYukseklik: number) {
  const anchor = kapsayici.closest('.ap-form-fieldset') ?? kapsayici;
  const rect = anchor.getBoundingClientRect();
  const minGenislik = Math.min(window.innerWidth - KENAR_BOSLUK * 2, Math.max(rect.width, 180));
  let left = rect.left;

  if (left + minGenislik > window.innerWidth - KENAR_BOSLUK) {
    left = window.innerWidth - minGenislik - KENAR_BOSLUK;
  }
  if (left < KENAR_BOSLUK) left = KENAR_BOSLUK;

  const altAlan = window.innerHeight - rect.bottom - 4 - KENAR_BOSLUK;
  const ustAlan = rect.top - 4 - KENAR_BOSLUK;
  const yukariAc = altAlan < Math.min(220, tahminiYukseklik) && ustAlan > altAlan;
  const maxHeight = Math.max(120, Math.min(280, yukariAc ? ustAlan : altAlan));

  if (yukariAc) {
    return { left, width: minGenislik, maxHeight, bottom: window.innerHeight - rect.top + 4 };
  }
  return { left, width: minGenislik, maxHeight, top: rect.bottom + 4 };
}

export function FormOneriSecim({
  value,
  onChange,
  oneriler,
  placeholder,
  className = '',
  kapsayiciSinif = '',
  disabled = false,
  id,
  name,
  'aria-label': ariaLabel,
}: FormOneriSecimProps) {
  const listeId = useId();
  const kapsayiciRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listeRef = useRef<HTMLUListElement>(null);

  const [acik, setAcik] = useState(false);
  const [tumunuGoster, setTumunuGoster] = useState(false);
  const [aktifIndeks, setAktifIndeks] = useState(-1);
  const [panelStil, setPanelStil] = useState<CSSProperties>({});

  const gorunenOneriler = useMemo(() => {
    const q = value.trim().toLocaleLowerCase('tr');
    if (tumunuGoster || !q || oneriler.some((o) => o.toLocaleLowerCase('tr') === q)) {
      return [...oneriler];
    }
    return oneriler.filter((o) => o.toLocaleLowerCase('tr').includes(q));
  }, [oneriler, value, tumunuGoster]);

  const gosterilsinMi = acik && gorunenOneriler.length > 0 && !disabled;

  const kapat = useCallback(() => {
    setAcik(false);
    setTumunuGoster(false);
    setAktifIndeks(-1);
  }, []);

  const konumGuncelle = useCallback(() => {
    if (!kapsayiciRef.current) return;
    const tahmini = Math.min(280, gorunenOneriler.length * 36 + 12);
    const { top, bottom, left, width, maxHeight } = panelKonumHesapla(kapsayiciRef.current, tahmini);
    setPanelStil({
      position: 'fixed',
      ...(top !== undefined ? { top } : {}),
      ...(bottom !== undefined ? { bottom } : {}),
      left,
      width,
      maxHeight,
      zIndex: 10050,
    });
  }, [gorunenOneriler.length]);

  useLayoutEffect(() => {
    if (!gosterilsinMi) return;
    konumGuncelle();
    window.addEventListener('resize', konumGuncelle);
    window.addEventListener('scroll', konumGuncelle, true);
    return () => {
      window.removeEventListener('resize', konumGuncelle);
      window.removeEventListener('scroll', konumGuncelle, true);
    };
  }, [gosterilsinMi, konumGuncelle]);

  useEffect(() => {
    if (!gosterilsinMi || aktifIndeks < 0) return;
    const ogeler = listeRef.current?.querySelectorAll('[role="option"]');
    const hedef = ogeler?.[aktifIndeks] as HTMLElement | undefined;
    hedef?.scrollIntoView({ block: 'nearest' });
  }, [gosterilsinMi, aktifIndeks]);

  useEffect(() => {
    if (!acik) return;
    const disTikla = (e: MouseEvent) => {
      const hedef = e.target as Node;
      if (kapsayiciRef.current?.contains(hedef) || panelRef.current?.contains(hedef)) return;
      kapat();
    };
    document.addEventListener('mousedown', disTikla);
    return () => document.removeEventListener('mousedown', disTikla);
  }, [acik, kapat]);

  const sec = (deger: string) => {
    onChange(deger);
    kapat();
    inputRef.current?.focus();
  };

  const klavyeYonlendir = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!acik) {
        setTumunuGoster(true);
        setAcik(true);
        setAktifIndeks(0);
      } else {
        setAktifIndeks((i) => Math.min(gorunenOneriler.length - 1, i + 1));
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (gosterilsinMi) {
        setAktifIndeks((i) => Math.max(0, i - 1));
      }
      return;
    }
    if (e.key === 'Enter' && gosterilsinMi && aktifIndeks >= 0 && gorunenOneriler[aktifIndeks]) {
      e.preventDefault();
      sec(gorunenOneriler[aktifIndeks]);
      return;
    }
    if (e.key === 'Escape' && acik) {
      e.preventDefault();
      kapat();
    }
  };

  return (
    <div
      ref={kapsayiciRef}
      className={`ap-form-oneri-secim${gosterilsinMi ? ' ap-form-oneri-secim--acik' : ''}${kapsayiciSinif ? ` ${kapsayiciSinif}` : ''}`}
      onClick={(e) => e.stopPropagation()}
    >
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="text"
        disabled={disabled}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={gosterilsinMi}
        aria-controls={gosterilsinMi ? listeId : undefined}
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={value}
        className={`${formInputSinifi} ap-form-oneri-secim-input ${className}`.trim()}
        onFocus={() => {
          if (!disabled) {
            setTumunuGoster(false);
            setAcik(true);
          }
        }}
        onChange={(e) => {
          setTumunuGoster(false);
          setAcik(true);
          setAktifIndeks(-1);
          onChange(e.target.value);
        }}
        onKeyDown={klavyeYonlendir}
      />

      {oneriler.length > 0 && (
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          aria-label="Önerileri aç veya kapat"
          className="ap-form-oneri-secim-ok-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.stopPropagation();
            if (disabled) return;
            if (acik) {
              kapat();
            } else {
              setTumunuGoster(true);
              setAcik(true);
              inputRef.current?.focus();
            }
          }}
        >
          <ChevronDown size={14} strokeWidth={2} className="ap-form-acilir-secim-ok" aria-hidden="true" />
        </button>
      )}

      {gosterilsinMi
        ? createPortal(
            <div
              ref={panelRef}
              data-ap-acilir-portal="true"
              className="ap-form-acilir-secim-panel"
              style={panelStil}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              <ul
                ref={listeRef}
                id={listeId}
                className="ap-form-acilir-secim-liste ap-scroll"
                role="listbox"
                aria-label={ariaLabel}
                onMouseLeave={() => setAktifIndeks(-1)}
              >
                {gorunenOneriler.map((oneri, idx) => {
                  const seciliMi = oneri === value;
                  const aktifMi = idx === aktifIndeks;
                  return (
                    <li key={`${oneri}-${idx}`}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={seciliMi}
                        className={`ap-form-acilir-secim-oge${seciliMi ? ' ap-form-acilir-secim-oge-secili' : ''}${aktifMi ? ' ap-form-acilir-secim-oge-aktif' : ''}`}
                        onMouseEnter={() => setAktifIndeks(idx)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => sec(oneri)}
                      >
                        <span className="truncate">{oneri}</span>
                        {seciliMi && <Check size={14} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>,
            portalHedefiBul()
          )
        : null}
    </div>
  );
}
