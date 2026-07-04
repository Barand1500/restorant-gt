import { useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

interface BaslatMenuKenarlikAnimasyonProps {
  butonRef: RefObject<HTMLButtonElement | null>;
  menuRef: RefObject<HTMLDivElement | null>;
}

function kenarlikYoluOlustur(btn: DOMRect, menu: DOMRect) {
  const r = Math.min(10, btn.width * 0.14, btn.height * 0.14);
  const menuR = Math.min(12, menu.width * 0.02);
  const solX = btn.left;

  return [
    `M ${solX} ${btn.bottom}`,
    `L ${solX} ${btn.top + r}`,
    `Q ${solX} ${btn.top} ${btn.left + r} ${btn.top}`,
    `L ${btn.right - r} ${btn.top}`,
    `Q ${btn.right} ${btn.top} ${btn.right} ${btn.top + r}`,
    `L ${btn.right} ${btn.bottom}`,
    `M ${solX} ${btn.bottom}`,
    `L ${solX} ${menu.top}`,
    `M ${btn.right} ${menu.top}`,
    `L ${menu.right - menuR} ${menu.top}`,
    `Q ${menu.right} ${menu.top} ${menu.right} ${menu.top + menuR}`,
    `L ${menu.right} ${menu.bottom - menuR}`,
    `Q ${menu.right} ${menu.bottom} ${menu.right - menuR} ${menu.bottom}`,
    `L ${solX} ${menu.bottom}`,
    `L ${solX} ${menu.top}`,
  ].join(' ');
}

/** Başlat butonundan menü paneline akan mavi kenarlık animasyonu */
export function BaslatMenuKenarlikAnimasyon({ butonRef, menuRef }: BaslatMenuKenarlikAnimasyonProps) {
  const [yol, setYol] = useState('');
  const [animBitti, setAnimBitti] = useState(false);
  const pathRef = useRef<SVGPathElement>(null);
  const ilkAnimRef = useRef(true);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    const guncelle = () => {
      const btn = butonRef.current;
      if (!btn || !menu) return;
      const yeniYol = kenarlikYoluOlustur(btn.getBoundingClientRect(), menu.getBoundingClientRect());
      if (pathRef.current && !ilkAnimRef.current) {
        pathRef.current.setAttribute('d', yeniYol);
      } else {
        setYol(yeniYol);
      }
    };

    guncelle();
    const raf = requestAnimationFrame(guncelle);
    const ro = new ResizeObserver(guncelle);
    ro.observe(menu);
    window.addEventListener('resize', guncelle);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', guncelle);
    };
  }, [butonRef, menuRef]);

  if (!yol) return null;

  return (
    <svg className="ap-baslat-kenarlik-svg" aria-hidden>
      <path
        ref={pathRef}
        className={animBitti ? 'ap-baslat-kenarlik-yol ap-baslat-kenarlik-yol--sabit' : 'ap-baslat-kenarlik-yol'}
        pathLength={1}
        d={yol}
        fill="none"
        vectorEffect="non-scaling-stroke"
        onAnimationEnd={() => {
          ilkAnimRef.current = false;
          setAnimBitti(true);
        }}
      />
    </svg>
  );
}
