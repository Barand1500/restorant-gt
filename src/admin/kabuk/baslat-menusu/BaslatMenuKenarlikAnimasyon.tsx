import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';

interface BaslatMenuKenarlikAnimasyonProps {
  butonRef: RefObject<HTMLButtonElement | null>;
  menuRef: RefObject<HTMLDivElement | null>;
}

function kenarlikYoluOlustur(btn: DOMRect, menu: DOMRect) {
  const r = Math.min(10, btn.width * 0.14, btn.height * 0.14);
  const menuR = Math.min(12, menu.width * 0.02);

  return [
    `M ${btn.left} ${btn.bottom}`,
    `L ${btn.left} ${btn.top + r}`,
    `Q ${btn.left} ${btn.top} ${btn.left + r} ${btn.top}`,
    `L ${btn.right - r} ${btn.top}`,
    `Q ${btn.right} ${btn.top} ${btn.right} ${btn.top + r}`,
    `L ${btn.right} ${btn.bottom}`,
    `L ${btn.left} ${btn.bottom}`,
    `L ${btn.left} ${menu.top}`,
    `L ${menu.right - menuR} ${menu.top}`,
    `Q ${menu.right} ${menu.top} ${menu.right} ${menu.top + menuR}`,
    `L ${menu.right} ${menu.bottom - menuR}`,
    `Q ${menu.right} ${menu.bottom} ${menu.right - menuR} ${menu.bottom}`,
    `L ${menu.left} ${menu.bottom}`,
    `L ${menu.left} ${menu.top}`,
  ].join(' ');
}

/** Başlat butonundan menü paneline akan mavi kenarlık animasyonu */
export function BaslatMenuKenarlikAnimasyon({ butonRef, menuRef }: BaslatMenuKenarlikAnimasyonProps) {
  const [yol, setYol] = useState('');

  useLayoutEffect(() => {
    const guncelle = () => {
      const btn = butonRef.current;
      const menu = menuRef.current;
      if (!btn || !menu) return;
      setYol(kenarlikYoluOlustur(btn.getBoundingClientRect(), menu.getBoundingClientRect()));
    };

    guncelle();
    const raf = requestAnimationFrame(guncelle);
    window.addEventListener('resize', guncelle);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', guncelle);
    };
  }, [butonRef, menuRef]);

  if (!yol) return null;

  return (
    <svg className="ap-baslat-kenarlik-svg" aria-hidden>
      <path className="ap-baslat-kenarlik-yol" pathLength={1} d={yol} fill="none" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
