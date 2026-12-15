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
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search } from 'lucide-react';
import { formSelectSinifi } from '@/formlar/FormAlani';

export interface FormAcilirSecimSecenek {
  value: string;
  label: string;
  disabled?: boolean;
}

interface FormAcilirSecimProps {
  value: string;
  onChange: (value: string) => void;
  secenekler: readonly FormAcilirSecimSecenek[];
  placeholder?: string;
  etiket?: string;
  zorunlu?: boolean;
  aranabilir?: boolean;
  aramaPlaceholder?: string;
  className?: string;
  kapsayiciSinif?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
  baslangicAcik?: boolean;
  onKapat?: () => void;
  onClick?: (e: ReactMouseEvent<HTMLButtonElement>) => void;
  'aria-label'?: string;
}

const KENAR_BOSLUK = 8;

function portalHedefiBul(): HTMLElement {
  return (document.querySelector('.admin-panel') as HTMLElement | null) ?? document.body;
}

function listeKonumuHesapla(trigger: HTMLButtonElement, tahminiYukseklik: number) {
  const kapsayici = trigger.closest('.ap-form-fieldset') ?? trigger;
  const rect = kapsayici.getBoundingClientRect();
  const minGenislik = Math.min(window.innerWidth - KENAR_BOSLUK * 2, Math.max(rect.width, 160));
  let left = rect.left;

  if (left + minGenislik > window.innerWidth - KENAR_BOSLUK) {
    left = window.innerWidth - minGenislik - KENAR_BOSLUK;
  }
  if (left < KENAR_BOSLUK) left = KENAR_BOSLUK;

  const altAlan = window.innerHeight - rect.bottom - 4 - KENAR_BOSLUK;
  const ustAlan = rect.top - 4 - KENAR_BOSLUK;
  const yukariAc = altAlan < Math.min(240, tahminiYukseklik) && ustAlan > altAlan;

  const maxHeight = Math.max(120, Math.min(300, yukariAc ? ustAlan : altAlan));

  if (yukariAc) {
    return {
      left,
      width: minGenislik,
      maxHeight,
      bottom: window.innerHeight - rect.top + 4,
      yukariAc: true,
    };
  }

  return {
    left,
    width: minGenislik,
    maxHeight,
    top: rect.bottom + 4,
    yukariAc: false,
  };
}

export function FormAcilirSecim({
  value,
  onChange,
  secenekler,
  placeholder,
  etiket,
  zorunlu,
  aranabilir,
  aramaPlaceholder = 'Ara...',
  className = '',
  kapsayiciSinif = '',
  disabled = false,
  id,
  name,
  baslangicAcik = false,
  onKapat,
  onClick,
  'aria-label': ariaLabel,
}: FormAcilirSecimProps) {
  const listeId = useId();
  const tusRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const aramaRef = useRef<HTMLInputElement>(null);
  const listeRef = useRef<HTMLUListElement>(null);
  const [acik, setAcik] = useState(baslangicAcik);
  const [arama, setArama] = useState('');
  const [aktifIndeks, setAktifIndeks] = useState(-1);
  const [panelStil, setPanelStil] = useState<CSSProperties>({});

  const aramaAktif = aranabilir ?? secenekler.length >= 10;

  const seciliSecenek = secenekler.find((s) => s.value === value);
  const gosterilenMetin = seciliSecenek
    ? seciliSecenek.label
    : placeholder !== undefined
      ? placeholder
      : (secenekler[0]?.label ?? value);
  const placeholderModu = !seciliSecenek && placeholder !== undefined;

  const filtreliSecenekler = useMemo(() => {
    if (!aramaAktif || !arama.trim()) return secenekler;
    const q = arama.trim().toLocaleLowerCase('tr');
    return secenekler.filter((s) => s.label.toLocaleLowerCase('tr').includes(q));
  }, [secenekler, aramaAktif, arama]);

  const kapat = useCallback(
    (odakla = false) => {
      setAcik(false);
      setArama('');
      setAktifIndeks(-1);
      onKapat?.();
      if (odakla) tusRef.current?.focus();
    },
    [onKapat]
  );

  const konumGuncelle = useCallback(() => {
    if (!tusRef.current) return;
    const tahmini = Math.min(300, filtreliSecenekler.length * 36 + (aramaAktif ? 46 : 12));
    const { top, bottom, left, width, maxHeight } = listeKonumuHesapla(tusRef.current, tahmini);
    setPanelStil({
      position: 'fixed',
      ...(top !== undefined ? { top } : {}),
      ...(bottom !== undefined ? { bottom } : {}),
      left,
      width,
      maxHeight,
      zIndex: 10050,
    });
  }, [filtreliSecenekler.length, aramaAktif]);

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
    setAktifIndeks(-1);

    if (aramaAktif) {
      requestAnimationFrame(() => aramaRef.current?.focus());
    }
  }, [acik]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!acik || aktifIndeks < 0 || !listeRef.current) return;
    const oge = listeRef.current.children[aktifIndeks] as HTMLElement | undefined;
    oge?.scrollIntoView({ block: 'nearest' });
  }, [acik, aktifIndeks]);

  useEffect(() => {
    if (!acik) return;

    function disTik(e: MouseEvent) {
      const hedef = e.target as Node;
      if (tusRef.current?.contains(hedef) || panelRef.current?.contains(hedef)) return;
      kapat(false);
    }

    function tusBas(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        kapat(true);
      }
    }

    document.addEventListener('mousedown', disTik);
    document.addEventListener('keydown', tusBas);
    return () => {
      document.removeEventListener('mousedown', disTik);
      document.removeEventListener('keydown', tusBas);
    };
  }, [acik, kapat]);

  const sec = (secenek: FormAcilirSecimSecenek) => {
    if (secenek.disabled) return;
    onChange(secenek.value);
    setAcik(false);
    setArama('');
    setAktifIndeks(-1);
    onKapat?.();
    tusRef.current?.focus();
  };

  const sonrakiEtkinIndeks = (baslangic: number, yon: 1 | -1) => {
    const n = filtreliSecenekler.length;
    if (n === 0) return -1;
    let idx = baslangic;
    for (let adim = 0; adim < n; adim++) {
      idx = (idx + yon + n) % n;
      if (!filtreliSecenekler[idx]?.disabled) return idx;
    }
    return -1;
  };

  const klavyeYonlendir = (e: ReactKeyboardEvent) => {
    if (disabled) return;
    if (!acik) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setAcik(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setAktifIndeks((i) => sonrakiEtkinIndeks(i, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setAktifIndeks((i) => sonrakiEtkinIndeks(i < 0 ? 0 : i, -1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setAktifIndeks(filtreliSecenekler.findIndex((s) => !s.disabled));
    } else if (e.key === 'End') {
      e.preventDefault();
      for (let i = filtreliSecenekler.length - 1; i >= 0; i--) {
        if (!filtreliSecenekler[i]?.disabled) {
          setAktifIndeks(i);
          break;
        }
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const hedef = filtreliSecenekler[aktifIndeks];
      if (hedef && !hedef.disabled) sec(hedef);
    } else if (e.key === 'Tab') {
      kapat(false);
    }
  };

  return (
    <div
      className={`ap-form-acilir-secim${acik ? ' ap-form-acilir-secim-acik' : ''}${etiket ? ' ap-form-acilir-secim-etiketli' : ''}${kapsayiciSinif ? ` ${kapsayiciSinif}` : ''}`}
    >
      {etiket && (
        <span className="ap-form-acilir-secim-etiket">
          {etiket}
          {zorunlu && <span className="text-red-400"> *</span>}
        </span>
      )}
      {name && <input type="hidden" name={name} value={value} />}
      <button
        ref={tusRef}
        id={id}
        type="button"
        className={`${formSelectSinifi} ap-form-acilir-secim-tus ${className}`.trim()}
        disabled={disabled}
        aria-label={ariaLabel ?? etiket}
        aria-haspopup="listbox"
        aria-expanded={acik}
        aria-controls={acik ? listeId : undefined}
        onKeyDown={klavyeYonlendir}
        onClick={(e) => {
          onClick?.(e);
          if (disabled) return;
          if (acik) kapat(false);
          else setAcik(true);
        }}
      >
        <span
          className={`ap-form-acilir-secim-tus-metin${placeholderModu ? ' ap-form-acilir-secim-placeholder' : ''}`}
        >
          {gosterilenMetin}
        </span>
        <ChevronDown size={14} strokeWidth={2} className="ap-form-acilir-secim-ok" aria-hidden="true" />
      </button>

      {acik
        ? createPortal(
            <div
              ref={panelRef}
              data-ap-acilir-portal="true"
              className="ap-form-acilir-secim-panel"
              style={panelStil}
              onMouseDown={(e) => e.stopPropagation()}
            >
              {aramaAktif && (
                <div className="ap-form-acilir-secim-arama">
                  <Search size={13} className="ap-form-acilir-secim-arama-ikon" aria-hidden="true" />
                  <input
                    ref={aramaRef}
                    type="search"
                    value={arama}
                    onChange={(e) => {
                      setArama(e.target.value);
                      setAktifIndeks(0);
                    }}
                    onKeyDown={klavyeYonlendir}
                    placeholder={aramaPlaceholder}
                    className="ap-form-acilir-secim-arama-girdi"
                    aria-label={aramaPlaceholder}
                  />
                </div>
              )}

              <ul
                ref={listeRef}
                id={listeId}
                className="ap-form-acilir-secim-liste ap-scroll"
                role="listbox"
                aria-label={ariaLabel ?? etiket}
                onMouseLeave={() => setAktifIndeks(-1)}
              >
                {filtreliSecenekler.length === 0 ? (
                  <li className="ap-form-acilir-secim-bos">Sonuç bulunamadı</li>
                ) : (
                  filtreliSecenekler.map((s, idx) => {
                    const seciliMi = s.value === value;
                    const aktifMi = idx === aktifIndeks;
                    return (
                      <li key={`${s.value}-${idx}`}>
                        <button
                          type="button"
                          role="option"
                          disabled={s.disabled}
                          aria-selected={seciliMi}
                          className={`ap-form-acilir-secim-oge${seciliMi ? ' ap-form-acilir-secim-oge-secili' : ''}${aktifMi ? ' ap-form-acilir-secim-oge-aktif' : ''}`}
                          onMouseEnter={() => {
                            if (!s.disabled) setAktifIndeks(idx);
                          }}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => sec(s)}
                        >
                          <span className="truncate">{s.label}</span>
                          {seciliMi && <Check size={14} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />}
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>,
            portalHedefiBul()
          )
        : null}
    </div>
  );
}
