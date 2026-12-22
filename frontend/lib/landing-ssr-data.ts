import type { PricingData } from '../components/PricingPlansGrid';
import {
  DEFAULT_PUBLIC_PLAN_LIMITS,
  type PublicPlanLimitRow,
  type PublicPlanLimitsResponse,
} from './public-plan-limits';

export type PublicPlanLimitsMap = typeof DEFAULT_PUBLIC_PLAN_LIMITS;

export type LandingSsrData = {
  initialPricingData: PricingData | null;
  initialPlanLimits: PublicPlanLimitsMap | null;
};

/** Base de la API para llamadas desde el servidor de Next (SSR). */
function serverApiBase(): string {
  const internal = (process.env.INTERNAL_API_URL || '').trim();
  const pub = (process.env.NEXT_PUBLIC_API_URL || '').trim();
  const base = internal || (pub.startsWith('http') ? pub : '') || 'http://127.0.0.1:3001';
  return base.replace(/\/$/, '');
}

async function fetchJson<T>(path: string, timeoutMs = 4000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${serverApiBase()}${path}`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function toLimitsMap(data: PublicPlanLimitsResponse | null): PublicPlanLimitsMap | null {
  if (!data?.plans?.length) return null;
  const m: PublicPlanLimitsMap = { ...DEFAULT_PUBLIC_PLAN_LIMITS };
  for (const r of data.plans as PublicPlanLimitRow[]) {
    if (r.key === 'free' || r.key === 'starter' || r.key === 'pro' || r.key === 'pro_team' || r.key === 'premium') {
      m[r.key] = { ...DEFAULT_PUBLIC_PLAN_LIMITS[r.key], ...r };
    }
  }
  return m;
}

/**
 * Carga en el servidor los precios regionales y los límites de planes configurados
 * por el Super Admin, para que el HTML inicial (SSR) ya muestre los valores reales
 * y no los valores por defecto hardcodeados.
 */
export async function loadLandingSsrData(country: 'AR' | 'GLOBAL'): Promise<LandingSsrData> {
  const [pricing, limits] = await Promise.all([
    fetchJson<PricingData>(`/pricing?country=${country}`),
    fetchJson<PublicPlanLimitsResponse>('/public/plan-limits'),
  ]);
  return {
    initialPricingData: pricing && Array.isArray(pricing.plans) ? pricing : null,
    initialPlanLimits: toLimitsMap(limits ?? null),
  };
}
