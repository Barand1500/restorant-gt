import type { NextFunction, Request, Response } from 'express';
import type { Kullanici } from '@prisma/client';
import { tokenDogrula } from '../lib/jwt.js';
import { prisma } from '../lib/prisma.js';
import { kullaniciYetkileriAl, rolAdiBul } from '../lib/mappers.js';

export interface AuthRequest extends Request {
  kullanici?: Kullanici;
  rolAdi?: string;
  yetkiler?: string[];
}

const ADMIN_ROLLER = new Set(['SUPER_ADMIN', 'AJANS_ADMIN', 'MUSTERI_ADMIN', 'ADMIN']);

export function adminRolMu(rolAdi?: string, yetkiler?: string[]): boolean {
  const norm = rolAdi?.trim().toUpperCase() ?? '';
  if (ADMIN_ROLLER.has(norm)) return true;
  return Boolean(yetkiler?.includes('kullanici_yonetimi'));
}

export async function authZorunlu(req: AuthRequest, res: Response, next: NextFunction) {
  const baslik = req.headers.authorization;
  if (!baslik?.startsWith('Bearer ')) {
    return res.status(401).json({ mesaj: 'Oturum gerekli' });
  }

  try {
    const payload = tokenDogrula(baslik.slice(7));
    const kullanici = await prisma.kullanici.findUnique({
      where: { id: Number(payload.sub) },
    });

    if (!kullanici || !kullanici.aktif) {
      return res.status(401).json({ mesaj: 'Oturum gecersiz' });
    }

    req.kullanici = kullanici;
    const [rolAdi, yetkiler] = await Promise.all([
      rolAdiBul(kullanici),
      kullaniciYetkileriAl(kullanici),
    ]);
    req.rolAdi = rolAdi;
    req.yetkiler = yetkiler;
    next();
  } catch {
    return res.status(401).json({ mesaj: 'Oturum gecersiz' });
  }
}

export function adminZorunlu(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.kullanici) {
    return res.status(401).json({ mesaj: 'Oturum gerekli' });
  }
  if (!adminRolMu(req.rolAdi, req.yetkiler)) {
    return res.status(403).json({ mesaj: 'Bu işlem için yönetici yetkisi gerekli' });
  }
  next();
}
