export function sayiOku(metin: string): number | null {
  const temiz = (metin ?? '').trim().replace(/\s+/g, '');
  if (!temiz) return null;

  let normalize = temiz;
  if (temiz.includes(',')) {
    normalize = temiz.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(temiz)) {
    normalize = temiz.replace(/\./g, '');
  }

  const sayi = Number(normalize);
  return Number.isFinite(sayi) ? sayi : null;
}

export function sayiFormatla(n: number): string {
  if (!Number.isFinite(n)) return 'Hata';
  const yuvarlanmis = Math.round(n * 10000) / 10000;
  return new Intl.NumberFormat('tr-TR', {
    maximumFractionDigits: 4,
  }).format(yuvarlanmis);
}

type Token =
  | { tur: 'sayi'; deger: number; yuzde?: boolean }
  | { tur: 'op'; deger: '+' | '-' | '*' | '/' }
  | { tur: 'parantez'; deger: '(' | ')' };

function tokenize(ham: string): Token[] | null {
  const s = ham
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-');

  if (!s) return null;

  const tokenlar: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    if (ch === '(' || ch === ')') {
      tokenlar.push({ tur: 'parantez', deger: ch });
      i++;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      const onceki = tokenlar[tokenlar.length - 1];
      const tekliEksiMi =
        ch === '-' && (!onceki || onceki.tur === 'op' || (onceki.tur === 'parantez' && onceki.deger === '('));
      if (!tekliEksiMi) {
        tokenlar.push({ tur: 'op', deger: ch });
        i++;
        continue;
      }
    }

    // %10 seklinde onek yuzde veya normal sayi / 10% sonek yuzde
    let yuzde = false;
    if (ch === '%') {
      yuzde = true;
      i++;
    }

    let sayiStr = '';
    if (s[i] === '-') {
      sayiStr += '-';
      i++;
    }

    let noktaSayisi = 0;
    while (i < s.length && (/\d/.test(s[i]) || (s[i] === '.' && noktaSayisi === 0))) {
      if (s[i] === '.') noktaSayisi++;
      sayiStr += s[i];
      i++;
    }

    if (!sayiStr || sayiStr === '-' || sayiStr === '.') return null;

    if (i < s.length && s[i] === '%') {
      yuzde = true;
      i++;
    }

    const deger = Number(sayiStr);
    if (!Number.isFinite(deger)) return null;

    tokenlar.push({ tur: 'sayi', deger, yuzde });
  }

  return tokenlar;
}

export function genelIfadeHesapla(girdi: string): number | null {
  const hamTokenlar = tokenize(girdi);
  if (!hamTokenlar || hamTokenlar.length === 0) return null;
  const tokenlar: Token[] = hamTokenlar;

  let pos = 0;

  function parseIfade(): number | null {
    let sol = parseCarpmaBolme();
    if (sol === null) return null;

    while (pos < tokenlar.length) {
      const tok = tokenlar[pos];
      if (tok.tur !== 'op' || (tok.deger !== '+' && tok.deger !== '-')) break;
      const op = tok.deger;
      pos++;

      // Yuzde ekleme/cikarma destegi: 1000+%10 veya 1000-10%
      const sonraki = tokenlar[pos];
      if (sonraki?.tur === 'sayi' && sonraki.yuzde) {
        pos++;
        const oran = sonraki.deger / 100;
        sol = op === '+' ? sol * (1 + oran) : sol * (1 - oran);
        continue;
      }

      const sag = parseCarpmaBolme();
      if (sag === null) return null;
      sol = op === '+' ? sol + sag : sol - sag;
    }

    return sol;
  }

  function parseCarpmaBolme(): number | null {
    let sol = parseBirim();
    if (sol === null) return null;

    while (pos < tokenlar.length) {
      const tok = tokenlar[pos];
      if (tok.tur !== 'op' || (tok.deger !== '*' && tok.deger !== '/')) break;
      const op = tok.deger;
      pos++;

      const sonraki = tokenlar[pos];
      let sag: number | null;
      if (sonraki?.tur === 'sayi' && sonraki.yuzde) {
        pos++;
        sag = sonraki.deger / 100;
      } else {
        sag = parseBirim();
      }
      if (sag === null) return null;
      if (op === '/') {
        if (sag === 0) return null;
        sol = sol / sag;
      } else {
        sol = sol * sag;
      }
    }

    return sol;
  }

  function parseBirim(): number | null {
    const tok = tokenlar[pos];
    if (!tok) return null;

    if (tok.tur === 'parantez' && tok.deger === '(') {
      pos++;
      const ic = parseIfade();
      if (ic === null) return null;
      const kapanis = tokenlar[pos];
      if (!kapanis || kapanis.tur !== 'parantez' || kapanis.deger !== ')') return null;
      pos++;
      return ic;
    }

    if (tok.tur === 'sayi') {
      pos++;
      return tok.yuzde ? tok.deger / 100 : tok.deger;
    }

    return null;
  }

  const sonuc = parseIfade();
  if (sonuc === null || pos !== tokenlar.length || !Number.isFinite(sonuc)) return null;
  return sonuc;
}
