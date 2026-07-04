/** Kare sekme / Başlat — sol alttan yukarı, üstten sağa, sağdan aşağı mavi kenarlık animasyonu */
export function AnimasyonluKenarlik({ animasyonAnahtar }: { animasyonAnahtar: string | number }) {
  return (
    <svg
      key={animasyonAnahtar}
      className="ap-kenarlik-anim"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        className="ap-kenarlik-anim-yol"
        pathLength={1}
        d="M 0 100 L 0 12 Q 0 0 12 0 L 88 0 Q 100 0 100 12 L 100 100"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
