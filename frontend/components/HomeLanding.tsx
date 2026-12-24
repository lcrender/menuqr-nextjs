import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import PricingPlansGrid, { type PricingData } from './PricingPlansGrid';
import LandingNav from './LandingNav';
import LandingFooter from './LandingFooter';
import SeoLandingHeroSplit from './SeoLandingHeroSplit';
import LandingBenefitIcon from './LandingBenefitIcon';
import api from '../lib/axios';
import { preferredImageSrc } from '../lib/optimized-image';
import { buildLandingJsonLd, siteJsonLdBaseUrl } from '../lib/json-ld-appmenuqr';
import { plantillasCatalogPathForRegion } from '../lib/plantillas-catalog-url';
import { getHomeLandingCopy, homeStepsVideoSrc } from '../lib/home-landing-copy';
import BlogArticleCard from './blog/BlogArticleCard';
import { BLOG_INDEX, getBlogArticlesNewestFirst, type BlogUiLocale } from '../lib/blog-nav';
import {
  buildLandingHreflangLinks,
  landingHomePath,
  landingHtmlLang,
  landingOgLocale,
  landingOgLocaleAlternates,
  rememberSpanishLandingRegion,
  setLandingRegionCookie,
  type LandingRegion,
} from '../lib/landing-region';
import { changeLanguage } from '../src/i18n/config';
import { isAuthenticatedUser } from '../lib/template-use-flow';
import type { LandingSsrData } from '../lib/landing-ssr-data';
type HomeLandingProps = {
  region: LandingRegion;
} & Partial<LandingSsrData>;

const OG_IMAGE_PATH = '/images/app-menu-qr-logo.png';

export default function HomeLanding({
  region,
  initialPricingData = null,
  initialPlanLimits = null,
}: HomeLandingProps) {
  const router = useRouter();
  const copy = getHomeLandingCopy(region);
  const stepsVideoSrc = homeStepsVideoSrc(region);
  const [pricingData, setPricingData] = useState<PricingData | null>(initialPricingData);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [stepsVideoPlaying, setStepsVideoPlaying] = useState(false);
  // Arranca en true para que el HTML del servidor (SSR) incluya la landing completa.
  // Si hay sesión, el efecto de abajo redirige a /admin en el cliente.
  const [authChecked, setAuthChecked] = useState(true);
  const isAr = region === 'AR';
  const stepsVideoRef = useRef<HTMLVideoElement>(null);

  const playStepsVideo = () => {
    const video = stepsVideoRef.current;
    if (!video) return;
    void video.play();
  };

  useEffect(() => {
    setStepsVideoPlaying(false);
  }, [stepsVideoSrc]);

  useEffect(() => {
    if (isAuthenticatedUser()) {
      setAuthChecked(false);
      void router.replace('/admin');
    }
  }, [router]);

  useEffect(() => {
    if (!authChecked) return;
    setLandingRegionCookie(region);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = landingHtmlLang(region);
    }
    if (region === 'AR' || region === 'ES') {
      rememberSpanishLandingRegion(region);
    }
    // El selector del footer debe coincidir con el idioma de esta home.
    void changeLanguage(region === 'EN' ? 'en-US' : 'es-ES');
  }, [region, authChecked]);

  useEffect(() => {
    if (!authChecked) return;
    let cancelled = false;
    const params =
      copy.pricingCountry === 'AR' ? { country: 'AR' } : { country: 'GLOBAL' };
    api
      .get('/pricing', { params })
      .then((res) => {
        if (!cancelled) setPricingData(res.data ?? null);
      })
      .catch(() => {
        if (!cancelled) setPricingData(null);
      });
    return () => {
      cancelled = true;
    };
  }, [copy.pricingCountry, authChecked]);

  const handleTryFree = () => {
    router.push('/login?action=register');
  };

  if (!authChecked) {
    return (
      <>
        <Head>
          <title>{copy.pageTitle}</title>
          <meta name="robots" content="noindex, follow" />
        </Head>
        <div className="d-flex align-items-center justify-content-center min-vh-100">
          <div className="spinner-border text-secondary" role="status">
            <span className="visually-hidden">Loading…</span>
          </div>
        </div>
      </>
    );
  }

  const path = landingHomePath(region);
  const htmlLang = landingHtmlLang(region);
  const ogLocale = landingOgLocale(region);
  const siteBase = (() => {
    const base = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/$/, '');
    if (!base || !/^https?:\/\//i.test(base)) return null;
    return base;
  })();
  const canonicalUrl = siteBase ? `${siteBase}${path}` : null;
  const hreflangLinks = siteBase ? buildLandingHreflangLinks(siteBase) : [];

  const landingJsonLd = (() => {
    const base = siteJsonLdBaseUrl(process.env.NEXT_PUBLIC_APP_URL);
    if (!base) return null;
    return buildLandingJsonLd(base, copy.faq);
  })();

  return (
    <>
      <Head>
        <title>{copy.pageTitle}</title>
        {canonicalUrl ? <link rel="canonical" href={canonicalUrl} /> : null}
        <meta name="description" content={copy.pageDescription} />
        <meta httpEquiv="content-language" content={htmlLang} />
        {hreflangLinks.map((alt) => (
          <link key={alt.hreflang} rel="alternate" hrefLang={alt.hreflang} href={alt.href} />
        ))}
        <meta property="og:type" content="website" />
        <meta property="og:locale" content={ogLocale} />
        {landingOgLocaleAlternates(region).map((loc) => (
          <meta key={loc} property="og:locale:alternate" content={loc} />
        ))}
        {canonicalUrl ? <meta property="og:url" content={canonicalUrl} /> : null}
        <meta property="og:title" content={copy.pageTitle} />
        <meta property="og:description" content={copy.pageDescription} />
        {siteBase ? <meta property="og:image" content={`${siteBase}${OG_IMAGE_PATH}`} /> : null}
        {siteBase ? <meta property="og:image:width" content="500" /> : null}
        {siteBase ? <meta property="og:image:height" content="500" /> : null}
        <meta property="og:image:alt" content="AppMenuQR" />
        <meta name="twitter:card" content="summary" />
        {siteBase ? <meta name="twitter:image" content={`${siteBase}${OG_IMAGE_PATH}`} /> : null}
        <meta name="twitter:title" content={copy.pageTitle} />
        <meta name="twitter:description" content={copy.pageDescription} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link
          rel="preload"
          as="image"
          href={preferredImageSrc(copy.hero.heroMockupImage)}
          type="image/webp"
        />
        {landingJsonLd ? (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: landingJsonLd }} />
        ) : null}
      </Head>

      <div className="landing-page">
        <LandingNav homeHref={path} />

        <SeoLandingHeroSplit
          config={copy.hero}
          onCta={handleTryFree}
          secondaryCta={
            isAr ? { label: '¿Sin tiempo? Te la armamos nosotros', href: '#te-la-armamos' } : undefined
          }
        />

        <section id="beneficios" className="landing-benefits">
          <div className="container">
            <h2 className="landing-section-title">{copy.benefitsTitle}</h2>
            <p className="landing-benefits-intro">{copy.benefitsIntro}</p>
            <div className="landing-benefits-grid">
              {copy.benefits.map((benefit) => (
                <div key={benefit.title} className="landing-benefit-card">
                  {benefit.icon === 'qr' ? (
                    <LandingBenefitIcon icon="qr" />
                  ) : (
                    <div className="landing-benefit-icon">{benefit.emoji}</div>
                  )}
                  <h3 className="landing-benefit-title">{benefit.title}</h3>
                  <p className="landing-benefit-description">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-prose-section">
          <div className="container">
            <div className="landing-prose-inner landing-prose-inner--centered">
              <h2 className="landing-section-title">{copy.proseTitle}</h2>
              <p>{copy.proseBody}</p>
              <div className="landing-highlight-points landing-highlight-points--on-light" role="list">
                {copy.highlights.map((item) => (
                  <div key={item.text} className="landing-highlight-point" role="listitem">
                    {item.icon === 'qr' ? (
                      <span className="landing-highlight-point-icon">
                        <LandingBenefitIcon icon="qr" qrSize={40} />
                      </span>
                    ) : (
                      <span className="landing-highlight-point-icon" aria-hidden="true">
                        {item.emoji}
                      </span>
                    )}
                    <span className="landing-highlight-point-text">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="precios" className="landing-pricing">
          <div className="container">
            <h2 className="landing-section-title">{copy.pricingTitle}</h2>
            <p className="text-center text-muted mb-4 mx-auto" style={{ maxWidth: '40rem' }}>
              {copy.pricingIntro}
            </p>
            <PricingPlansGrid
              variant="landing"
              pricingData={pricingData}
              landingPlanTaglines
              locale={region === 'EN' ? 'en' : 'es'}
              setupRegion={region}
              initialPlanLimits={initialPlanLimits}
            />
          </div>
        </section>

        <section id="como-funciona" className="landing-prose-section">
          <div className="container">
            <h2 className="landing-section-title landing-steps-title">{copy.stepsTitle}</h2>
            <div className="landing-steps-split">
              <div className="landing-steps-copy">
                <p className="landing-steps-intro">{copy.stepsIntro}</p>
                <ol className="landing-steps-list">
                  {copy.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <p className="landing-steps-outro">{copy.stepsOutro}</p>
              </div>
              <div className="landing-steps-video">
                <video
                  key={stepsVideoSrc}
                  ref={stepsVideoRef}
                  controls={stepsVideoPlaying}
                  playsInline
                  preload="metadata"
                  aria-label={copy.stepsTitle}
                  onPlay={() => setStepsVideoPlaying(true)}
                  onPause={() => setStepsVideoPlaying(false)}
                >
                  <source src={stepsVideoSrc} type="video/mp4" />
                </video>
                {!stepsVideoPlaying && (
                  <button
                    type="button"
                    className="landing-steps-play"
                    onClick={playStepsVideo}
                    aria-label={region === 'EN' ? 'Play video' : 'Reproducir video'}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M9 7.2v9.6l8.2-4.8L9 7.2z" fill="currentColor" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="landing-prose-section landing-prose-section--alt">
          <div className="container">
            <div className="landing-prose-inner">
              <h2 className="landing-section-title">{copy.whyTitle}</h2>
              <p>{copy.whyIntro}</p>
              <h3 className="landing-why-benefits-heading">{copy.whyHeading}</h3>
            </div>
            <div className="landing-why-benefits-grid">
              {copy.whyBenefits.map((item) => (
                <article key={item.title} className="landing-why-benefit-card">
                  <h4 className="landing-why-benefit-title">
                    <span className="landing-why-benefit-icon" aria-hidden="true">
                      {item.emoji}
                    </span>
                    {item.title}
                  </h4>
                  <p className="landing-why-benefit-desc">{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="landing-prose-section">
          <div className="container">
            <div className="landing-prose-inner">
              <h2 className="landing-section-title">{copy.faqTitle}</h2>
              <div className="landing-faq-block landing-faq-accordion">
                {copy.faq.map((item, index) => {
                  const isOpen = openFaqIndex === index;
                  const panelId = `landing-faq-panel-${region}-${index}`;
                  const triggerId = `landing-faq-trigger-${region}-${index}`;
                  return (
                    <div
                      key={item.question}
                      className={`landing-faq-accordion-item${isOpen ? ' landing-faq-accordion-item--open' : ''}`}
                    >
                      <button
                        type="button"
                        id={triggerId}
                        className="landing-faq-accordion-trigger"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      >
                        <span className="landing-faq-accordion-title">{item.question}</span>
                        <span className="landing-faq-accordion-chevron" aria-hidden="true" />
                      </button>
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        className="landing-faq-accordion-panel"
                        hidden={!isOpen}
                      >
                        <p>{item.answer}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="landing-cta">
          <div className="container">
            <div className="landing-cta-content">
              <h2 className="landing-cta-title">{copy.ctaTitle}</h2>
              <p className="landing-cta-subtitle">{copy.ctaSubtitle}</p>
              <div className="landing-cta-buttons">
                <Link
                  href={plantillasCatalogPathForRegion(region)}
                  className="landing-btn-secondary landing-btn-large landing-btn-cta-outline"
                >
                  {copy.templatesCta}
                </Link>
                <button onClick={handleTryFree} className="landing-btn-primary landing-btn-large landing-btn-cta">
                  {copy.ctaPrimary}
                </button>
              </div>
              <p className="landing-cta-note">{copy.ctaNote}</p>
            </div>
          </div>
        </section>

        <HomeNewsSection region={region} title={copy.newsTitle} intro={copy.newsIntro} />

        <LandingFooter />
      </div>
    </>
  );
}

function HomeNewsSection({
  region,
  title,
  intro,
}: {
  region: LandingRegion;
  title: string;
  intro: string;
}) {
  const locale: BlogUiLocale = region === 'EN' ? 'en' : 'es';
  const articles = getBlogArticlesNewestFirst('nuevas-funciones').slice(0, 4);
  if (articles.length === 0) return null;

  return (
    <section className="landing-news" aria-labelledby={`landing-news-title-${region}`}>
      <div className="container">
        <h2 id={`landing-news-title-${region}`} className="landing-section-title">
          {title}
        </h2>
        <p className="landing-news-intro">{intro}</p>
        <ul className="landing-news-grid">
          {articles.map((article) => (
            <li key={article.slug}>
              <BlogArticleCard
                article={article}
                locale={locale}
                readMore={BLOG_INDEX[locale].readMore}
                titleAs="h3"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
