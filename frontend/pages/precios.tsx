import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import type { GetServerSideProps } from 'next';
import LandingNav from '../components/LandingNav';
import LandingFooter from '../components/LandingFooter';
import PricingPlansGrid, { type PricingData } from '../components/PricingPlansGrid';
import api from '../lib/axios';
import { buildPreciosJsonLd, siteJsonLdBaseUrl } from '../lib/json-ld-appmenuqr';
import {
  isLandingRegion,
  landingHomePath,
  pricingCountryForRegion,
  resolveLandingRegion,
  LANDING_REGION_COOKIE,
  type LandingRegion,
} from '../lib/landing-region';
import { loadLandingSsrData, type LandingSsrData } from '../lib/landing-ssr-data';

type PreciosPageProps = {
  stayOnPage: boolean;
  /** Región de la cookie de landing (para el bloque "Te la armamos nosotros"). */
  initialRegion?: LandingRegion;
} & Partial<LandingSsrData>;

/**
 * /precios redirige en el servidor (307) a la sección de precios de la home regional
 * (/ar#precios, /es#precios o /en#precios), preservando la query.
 * Con ?reason=... (p. ej. pro_template) se queda y renderiza los precios en SSR.
 */
export const getServerSideProps: GetServerSideProps<PreciosPageProps> = async ({ query, req }) => {
  const reason = typeof query.reason === 'string' ? query.reason : '';
  const cookieRegion = req.cookies?.[LANDING_REGION_COOKIE];
  const region: LandingRegion = isLandingRegion(cookieRegion) ? cookieRegion : 'AR';
  if (!reason) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (typeof v === 'string') params.set(k, v);
    }
    const qs = params.toString();
    return {
      redirect: {
        destination: `${landingHomePath(region)}${qs ? '?' + qs : ''}#precios`,
        permanent: false,
      },
    };
  }
  const data = await loadLandingSsrData(pricingCountryForRegion(region) === 'AR' ? 'AR' : 'GLOBAL');
  return { props: { stayOnPage: true, initialRegion: region, ...data } };
};

export default function PreciosPage({
  stayOnPage = true,
  initialRegion,
  initialPricingData = null,
  initialPlanLimits = null,
}: PreciosPageProps) {
  const router = useRouter();
  const [pricingData, setPricingData] = useState<PricingData | null>(initialPricingData);

  useEffect(() => {
    if (!stayOnPage) return;
    let cancelled = false;
    const region = resolveLandingRegion();
    const country = pricingCountryForRegion(region);
    api
      .get('/pricing', { params: { country } })
      .then((res) => {
        if (!cancelled) setPricingData(res.data ?? null);
      })
      .catch(() => {
        if (!cancelled) setPricingData(null);
      });
    return () => {
      cancelled = true;
    };
  }, [stayOnPage, initialPricingData]);

  const canonicalBase = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/$/, '');
  const canonicalUrl =
    canonicalBase && /^https?:\/\//i.test(canonicalBase) ? `${canonicalBase}/precios` : null;

  const preciosJsonLd = (() => {
    const base = siteJsonLdBaseUrl(process.env.NEXT_PUBLIC_APP_URL);
    if (!base) return null;
    return buildPreciosJsonLd(base);
  })();

  return (
    <>
      <Head>
        <title>Precios y planes | AppMenuQR</title>
        {canonicalUrl ? <link rel="canonical" href={canonicalUrl} /> : null}
        <meta name="robots" content="index, follow" />
        <meta
          name="description"
          content="Planes y precios para crear tu menú QR: compará Starter, Pro y Premium con precios actualizados."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {preciosJsonLd ? (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: preciosJsonLd }} />
        ) : null}
      </Head>
      <div className="landing-page">
        <LandingNav />
        <main>
          <section className="landing-pricing py-5">
            <div className="container">
              <h1 className="landing-section-title text-center mb-2">Planes para crear tu menú QR</h1>
              <p className="text-center text-muted mb-4 mx-auto" style={{ maxWidth: '36rem' }}>
                Precios vigentes según tu región. Podés registrarte gratis y cambiar de plan cuando lo necesites.
              </p>
              {router.query.reason === 'pro_template' ? (
                <div className="text-center mb-4">
                  <p className="text-muted small mb-2">
                    Esta plantilla requiere plan Pro. Podés suscribirte ahora o continuar con el plan Free y elegir otra
                    plantilla después.
                  </p>
                  <Link
                    href="/admin"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => {
                      if (typeof window === 'undefined') return;
                      localStorage.removeItem('pendingPlan');
                      localStorage.removeItem('pendingBillingCycle');
                      localStorage.removeItem('pendingPricingCountry');
                    }}
                  >
                    Ir a mi cuenta (plan Free)
                  </Link>
                </div>
              ) : null}
              <PricingPlansGrid
                variant="landing"
                pricingData={pricingData}
                landingPlanTaglines
                locale={initialRegion === 'EN' ? 'en' : 'es'}
                setupRegion={initialRegion}
                initialPlanLimits={initialPlanLimits}
              />
            </div>
          </section>
        </main>
        <LandingFooter />
      </div>
    </>
  );
}
