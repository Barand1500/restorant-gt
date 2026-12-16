import 'dotenv/config';
import {
  domainNormalizeEt,
  ilkCozulmusDomain,
  lisansCacheTtlCoz,
  lisansEtkinMiCoz,
  type HariciLisansAyar,
} from './lib/hariciLisansYardimci.js';

function zorunlu(anahtar: string, varsayilan?: string): string {
  const deger = process.env[anahtar] ?? varsayilan;
  if (!deger) throw new Error(`Ortam degiskeni eksik: ${anahtar}`);
  return deger;
}

const nodeEnv = process.env.NODE_ENV ?? 'development';
const corsOrigin = (process.env.CORS_ORIGIN ?? '*').split(',').map((o) => o.trim());

const lisansAyar: HariciLisansAyar = {
  enabled: lisansEtkinMiCoz(process.env.LICENSE_ENABLED, nodeEnv),
  apiUrl: process.env.LICENSE_API_URL?.trim() || 'https://lic.guzelteknoloji.com/api/erisim/paket-kontrol',
  apiKey: process.env.LICENSE_API_KEY?.trim() || '',
  authEmail: process.env.LICENSE_AUTH_EMAIL?.trim() || '',
  authPassword: process.env.LICENSE_AUTH_PASSWORD ?? '',
  domain: ilkCozulmusDomain([
    domainNormalizeEt(process.env.LICENSE_DOMAIN),
    domainNormalizeEt(process.env.FRONTEND_URL),
    ...corsOrigin,
  ]),
  productId: process.env.LICENSE_PRODUCT_ID?.trim() || '',
  packageId: process.env.LICENSE_PACKAGE_ID?.trim() || '',
  expectedKey: process.env.LICENSE_EXPECTED_KEY?.trim() || '',
  cacheTtlSeconds: lisansCacheTtlCoz(process.env.LICENSE_CACHE_TTL_SECONDS),
  graceHours: Math.max(0, Number(process.env.LICENSE_GRACE_HOURS ?? 24) || 24),
};

export const config = {
  port: Number(process.env.PORT ?? 3006),
  nodeEnv,
  dbTuru: (process.env.DB_TURU ?? 'sube') === 'master' ? 'master' : 'sube',
  databaseUrl: zorunlu('DATABASE_URL'),
  jwtSecret: zorunlu('JWT_SECRET', 'gelistirme-anahtari-degistirin'),
  jwtSureGun: Number(process.env.JWT_SURE_GUN ?? 7),
  corsOrigin,
  frontendUrl: process.env.FRONTEND_URL?.trim() || '',
  lisans: lisansAyar,
  surum: '0.1.0',
};
