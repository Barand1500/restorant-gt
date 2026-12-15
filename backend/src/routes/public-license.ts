import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { sifreDogrula } from '../lib/crypto.js';
import { hariciLisansServisi } from '../lib/hariciLisans.js';
import { kullaniciYetkileriAl, rolAdiBul } from '../lib/mappers.js';
import { prisma } from '../lib/prisma.js';
import { adminRolMu } from '../middleware/auth.js';

const PENCERE_MS = 15 * 60 * 1000;
const MAX_DENEME = 10;
const denemeler = new Map<string, { sayi: number; baslangicMs: number }>();

function rateLimitActivate(req: Request, res: Response, next: NextFunction) {
  const ip =
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
      : undefined) ||
    req.ip ||
    req.socket.remoteAddress ||
    'unknown';

  const simdi = Date.now();
  for (const [k, v] of denemeler.entries()) {
    if (simdi - v.baslangicMs > PENCERE_MS) denemeler.delete(k);
  }

  const kayit = denemeler.get(ip);
  if (!kayit || simdi - kayit.baslangicMs > PENCERE_MS) {
    denemeler.set(ip, { sayi: 1, baslangicMs: simdi });
    return next();
  }

  if (kayit.sayi >= MAX_DENEME) {
    return res.status(429).json({
      message: 'Çok fazla lisans doğrulama denemesi yapıldı. Lütfen biraz sonra tekrar deneyin.',
      mesaj: 'Çok fazla lisans doğrulama denemesi yapıldı. Lütfen biraz sonra tekrar deneyin.',
    });
  }

  kayit.sayi += 1;
  return next();
}

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  const durum = await hariciLisansServisi.durumGetir();
  return res.json(durum);
});

router.post('/activate', rateLimitActivate, async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as {
    email?: string;
    eposta?: string;
    password?: string;
    sifre?: string;
    expectedKey?: string;
    lisansAnahtari?: string;
  };

  const eposta = (body.email ?? body.eposta ?? '').trim().toLowerCase();
  const sifre = body.password ?? body.sifre ?? '';
  const expectedKey = (body.expectedKey ?? body.lisansAnahtari ?? '').trim();

  if (!eposta || !sifre || !expectedKey) {
    return res.status(400).json({
      message: 'Admin e-posta, şifre ve lisans anahtarı zorunludur',
      mesaj: 'Admin e-posta, şifre ve lisans anahtarı zorunludur',
    });
  }

  const kullanici = await prisma.kullanici.findUnique({ where: { email: eposta } });
  if (!kullanici || !kullanici.aktif || !sifreDogrula(sifre, kullanici.sifreHash)) {
    return res.status(401).json({
      message: 'Geçersiz admin e-posta veya şifre',
      mesaj: 'Geçersiz admin e-posta veya şifre',
    });
  }

  const [rolAdi, yetkiler] = await Promise.all([
    rolAdiBul(kullanici),
    kullaniciYetkileriAl(kullanici),
  ]);
  if (!adminRolMu(rolAdi, yetkiler)) {
    return res.status(403).json({
      message: 'Lisansı etkinleştirmek için yönetici yetkisi gerekli',
      mesaj: 'Lisansı etkinleştirmek için yönetici yetkisi gerekli',
    });
  }

  const sonuc = await hariciLisansServisi.anahtariDogrulaVeKaydet(expectedKey);
  if (!sonuc.ok) {
    return res.status(400).json({
      code: 'LICENSE_INVALID',
      message: sonuc.durum.message,
      mesaj: sonuc.durum.message,
      details: sonuc.durum,
    });
  }

  return res.json(sonuc.durum);
});

export default router;
