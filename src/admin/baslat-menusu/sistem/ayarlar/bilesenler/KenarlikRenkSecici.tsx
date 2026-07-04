import { useRef, useState } from 'react';
import {
  hexRenkGecerli,
  KENARLIK_RENK_SECENEKLERI,
  kenarlikAyariNormalize,
  kenarlikRenkYayinla,
  type KenarlikRenkAyari,
} from '@/admin/baslat-menusu/sistem/ayarlar/kenarlikRenkYardimci';

interface KenarlikRenkSeciciProps {
  kenarlikRenk: string;
  kenarlikNeon: boolean;
  onChange: (ayar: KenarlikRenkAyari) => void;
}

export function KenarlikRenkSecici({ kenarlikRenk, kenarlikNeon, onChange }: KenarlikRenkSeciciProps) {
  const ozelMi = kenarlikRenk !== 'mavi' && kenarlikRenk !== 'turuncu';
  const [ozelHex, setOzelHex] = useState(() => (ozelMi && hexRenkGecerli(kenarlikRenk) ? kenarlikRenk : '#FF6000'));
  const renkInputRef = useRef<HTMLInputElement>(null);

  const uygula = (parca: Partial<KenarlikRenkAyari>) => {
    const ayar = kenarlikAyariNormalize({ renk: kenarlikRenk, neon: kenarlikNeon, ...parca });
    onChange(ayar);
    kenarlikRenkYayinla(ayar);
  };

  const hexUygula = () => {
    const v = ozelHex.startsWith('#') ? ozelHex : `#${ozelHex}`;
    if (hexRenkGecerli(v)) uygula({ renk: v });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {KENARLIK_RENK_SECENEKLERI.map((secenek) => {
        const secili = kenarlikRenk === secenek.id;
        return (
          <button
            key={secenek.id}
            type="button"
            onClick={() => uygula({ renk: secenek.id })}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
              secili
                ? 'border-[var(--ap-accent)] bg-[color-mix(in_srgb,var(--ap-accent)_12%,var(--ap-surface))] text-[var(--ap-accent)]'
                : 'border-[var(--ap-border)] hover:bg-[var(--ap-hover)]'
            }`}
          >
            <span
              className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
              style={{ backgroundColor: secenek.renk }}
              aria-hidden
            />
            {secenek.ad}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => renkInputRef.current?.click()}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--ap-border)] hover:bg-[var(--ap-hover)]"
        title="Renk seç"
        aria-label="Renk seçici"
      >
        <span
          className="h-5 w-5 rounded border border-black/10"
          style={{ backgroundColor: ozelMi && hexRenkGecerli(kenarlikRenk) ? kenarlikRenk : ozelHex }}
          aria-hidden
        />
        <input
          ref={renkInputRef}
          type="color"
          tabIndex={-1}
          className="sr-only"
          value={hexRenkGecerli(ozelHex) ? ozelHex : '#3b82f6'}
          onChange={(e) => {
            setOzelHex(e.target.value);
            uygula({ renk: e.target.value });
          }}
        />
      </button>

      <input
        type="text"
        value={ozelMi ? kenarlikRenk : ozelHex}
        onChange={(e) => {
          const v = e.target.value.trim();
          setOzelHex(v.startsWith('#') ? v : `#${v}`);
        }}
        onBlur={hexUygula}
        onKeyDown={(e) => {
          if (e.key === 'Enter') hexUygula();
        }}
        placeholder="#FF6000"
        className="h-9 w-[5.75rem] shrink-0 rounded-lg border border-[var(--ap-border)] bg-[var(--ap-input-bg)] px-2 text-xs uppercase"
        aria-label="HEX renk kodu"
      />

      <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--ap-border)] px-2.5 text-xs font-medium hover:bg-[var(--ap-hover)]">
        <input
          type="checkbox"
          checked={kenarlikNeon}
          onChange={(e) => uygula({ neon: e.target.checked })}
          className="h-3.5 w-3.5 rounded border-[var(--ap-border)] accent-[var(--ap-accent)]"
        />
        Neon
      </label>
    </div>
  );
}
