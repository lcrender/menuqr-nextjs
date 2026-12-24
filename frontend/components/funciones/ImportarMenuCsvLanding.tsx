import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';

import {
  buildFuncionesHreflangLinks,
  funcionesHref,
  funcionesPath,
} from '../../lib/funciones-nav';
import {
  getImportarMenuCsvContent,
  type FuncionesUiLocale,
} from '../../lib/funciones/get-funciones-content';
import { buildFuncionesFeatureJsonLd, siteJsonLdBaseUrl } from '../../lib/json-ld-appmenuqr';
import {
  rememberSpanishLandingRegion,
  readLandingRegionCookie,
  setLandingRegionCookie,
  useLandingHomeHref,
} from '../../lib/landing-region';
import { changeLanguage, normalizeUiLocale } from '../../src/i18n/config';
import i18n from '../../src/i18n/config';
import LandingNav from '../LandingNav';
import LandingFooter from '../LandingFooter';
import FxIcon from './media/FxIcon';
import FxHeroLoopVideo from './media/FxHeroLoopVideo';
import FxMediaSlot from './media/FxMediaSlot';
import FxImageLightbox, { type FxLightboxMedia } from './media/FxImageLightbox';

type Props = { locale?: FuncionesUiLocale };

export default function ImportarMenuCsvLanding({ locale = 'es' }: Props) {
  const router = useRouter();
  const homeHref = useLandingHomeHref(locale === 'en' ? '/en' : undefined);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showFloatCta, setShowFloatCta] = useState(false);
  const [lightbox, setLightbox] = useState<FxLightboxMedia | null>(null);
  const closeLightbox = useCallback(() => setLightbox(null), []);
  const zoomLabel = locale === 'en' ? 'Enlarge image' : 'Ampliar imagen';
  const zoomProps = { onZoom: setLightbox, zoomLabel };

  const {
    IMPORTAR_CSV_BENEFITS,
    IMPORTAR_CSV_BLOCK1_POINTS,
    IMPORTAR_CSV_BLOCK2_POINTS,
    IMPORTAR_CSV_COPY,
    IMPORTAR_CSV_EXAMPLES,
    IMPORTAR_CSV_FAQ,
    IMPORTAR_CSV_FOTO_HREF,
    IMPORTAR_CSV_GUIDE_HREF,
    IMPORTAR_CSV_MEDIA,
    IMPORTAR_CSV_PATH,
    IMPORTAR_CSV_PLANS_TABLE,
    IMPORTAR_CSV_PUBLIC_IMPORTER_PATH,
    IMPORTAR_CSV_RELATED,
    IMPORTAR_CSV_SEO,
    IMPORTAR_CSV_STEPS,
    IMPORTAR_CSV_TEMPLATE_HREF,
  } = getImportarMenuCsvContent(locale);

  const copy = IMPORTAR_CSV_COPY;
  const featuresBase = funcionesPath(locale);

  const canonicalBase = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/$/, '');
  const hasBase = Boolean(canonicalBase && /^https?:\/\//i.test(canonicalBase));
  const canonicalUrl = hasBase ? `${canonicalBase}${IMPORTAR_CSV_PATH}` : null;
  const ogImagePath = '/funciones/importar-menu-csv/og-importar-menu-csv.jpg';
  const ogImageUrl = hasBase ? `${canonicalBase}${ogImagePath}` : ogImagePath;
  const hreflangLinks = hasBase
    ? buildFuncionesHreflangLinks(canonicalBase, 'importar-menu-csv')
    : [];

  const jsonLd = (() => {
    const base = siteJsonLdBaseUrl(process.env.NEXT_PUBLIC_APP_URL);
    if (!base) return null;
    return buildFuncionesFeatureJsonLd(base, {
      path: IMPORTAR_CSV_PATH,
      title: IMPORTAR_CSV_SEO.title,
      description: IMPORTAR_CSV_SEO.description,
      breadcrumbName: copy.breadcrumbCurrent,
      faq: IMPORTAR_CSV_FAQ,
      includeSoftwareApplication: true,
    });
  })();

  const handleCta = () => {
    router.push(IMPORTAR_CSV_PUBLIC_IMPORTER_PATH);
  };
  const homeSetupHref = homeHref.split('#')[0] + '#te-la-armamos';

  useEffect(() => {
    const onScroll = () => setShowFloatCta(window.scrollY > 520);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (locale !== 'en') return;
    const cookie = readLandingRegionCookie();
    if (cookie === 'AR' || cookie === 'ES') rememberSpanishLandingRegion(cookie);
    setLandingRegionCookie('EN');
    if (normalizeUiLocale(i18n.language) !== 'en-US') {
      void changeLanguage('en-US');
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = 'en';
    }
  }, [locale]);

  return (
    <>
      <Head>
        <title>{IMPORTAR_CSV_SEO.title}</title>
        {canonicalUrl ? <link rel="canonical" href={canonicalUrl} /> : null}
        {hreflangLinks.map((alt) => (
          <link key={alt.hreflang} rel="alternate" hrefLang={alt.hreflang} href={alt.href} />
        ))}
        <meta name="description" content={IMPORTAR_CSV_SEO.description} />
        <meta name="robots" content="index, follow" />
        <meta httpEquiv="content-language" content={locale === 'en' ? 'en' : 'es'} />
        <meta property="og:type" content="website" />
        {canonicalUrl ? <meta property="og:url" content={canonicalUrl} /> : null}
        <meta property="og:title" content={IMPORTAR_CSV_SEO.title} />
        <meta property="og:description" content={IMPORTAR_CSV_SEO.description} />
        <meta property="og:image" content={ogImageUrl} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={IMPORTAR_CSV_SEO.title} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={IMPORTAR_CSV_SEO.title} />
        <meta name="twitter:description" content={IMPORTAR_CSV_SEO.description} />
        <meta name="twitter:image" content={ogImageUrl} />
        <meta name="twitter:image:alt" content={IMPORTAR_CSV_SEO.title} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {jsonLd ? (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        ) : null}
      </Head>

      <div className="landing-page fx-page">
        <LandingNav homeHref={homeHref} />

        <section className="fx-hero fx-hero--featured">
          <div className="container">
            <p className="fx-breadcrumb">
              <Link href={homeHref}>{copy.home}</Link>
              <span aria-hidden="true"> · </span>
              <Link href={featuresBase}>{copy.features}</Link>
              <span aria-hidden="true"> · </span>
              <span>{copy.breadcrumbCurrent}</span>
            </p>
            <div className="fx-hero-header">
              <p className="fx-hero-eyebrow">{copy.breadcrumbCurrent}</p>
              <h1 className="fx-h1">{copy.h1}</h1>
            </div>
            <div className="fx-hero-grid">
              <div className="fx-hero-copy">
                <p className="fx-lead">{copy.lead}</p>
                <p className="fx-lead fx-lead--secondary">{copy.leadSecondary}</p>
                <div className="fx-hero-cta">
                  <button type="button" className="fx-btn fx-btn-primary" onClick={handleCta}>
                    {copy.ctaPrimary}
                  </button>
                  <a href="#como-funciona" className="fx-btn fx-btn-secondary">
                    {copy.seeHow}
                  </a>
                </div>
                <p className="fx-hero-note fx-hero-note--emphasis">{copy.heroNote}</p>
              </div>
              <div className="fx-hero-media">
                <FxHeroLoopVideo
                  webmSrc={IMPORTAR_CSV_MEDIA.heroVideoWebm}
                  mp4Src={IMPORTAR_CSV_MEDIA.heroVideoMp4}
                  poster={IMPORTAR_CSV_MEDIA.heroPoster}
                  alt={copy.heroMediaAlt}
                  caption={copy.heroMediaLabel}
                  fullscreenLabel={
                    locale === 'en' ? 'Watch video fullscreen' : 'Ver video en pantalla completa'
                  }
                />
              </div>
            </div>
          </div>
        </section>

        <section id="como-funciona" className="fx-section">
          <div className="container">
            <div className="fx-split fx-split--vcenter">
              <div>
                <h2 className="fx-h2">{copy.h2Block1}</h2>
                <p>{copy.block1P1}</p>
                <p>{copy.block1P2}</p>
                <ul className="fx-icon-list">
                  {IMPORTAR_CSV_BLOCK1_POINTS.map((item) => (
                    <li key={item}>
                      <FxIcon name="check" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p>
                  <a href={IMPORTAR_CSV_TEMPLATE_HREF} className="fx-text-link" download>
                    {copy.templateLink}
                  </a>
                </p>
              </div>
              <FxMediaSlot
                className="fx-media--photo fx-media--bare"
                label={copy.block1MediaLabel}
                aspect="auto"
                src={IMPORTAR_CSV_MEDIA.block1Visual}
                alt={copy.block1MediaAlt}
                {...zoomProps}
              />
            </div>
          </div>
        </section>

        <section className="fx-section fx-section--muted">
          <div className="container">
            <div className="fx-split fx-split--vcenter">
              <FxMediaSlot
                className="fx-media--photo fx-media--bare fx-csv-block2-media"
                label={copy.block2MediaLabel}
                aspect="auto"
                src={IMPORTAR_CSV_MEDIA.block2Visual}
                alt={copy.block2MediaAlt}
                {...zoomProps}
              />
              <div>
                <h2 className="fx-h2">{copy.h2Block2}</h2>
                <p>{copy.block2P1}</p>
                <p>{copy.block2P2}</p>
                <ul className="fx-icon-list">
                  {IMPORTAR_CSV_BLOCK2_POINTS.map((item) => (
                    <li key={item}>
                      <FxIcon name="check" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="fx-section">
          <div className="container">
            <div className="fx-narrow" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
              <h2 className="fx-h2">{copy.h2Plans}</h2>
              <p>{copy.plansP1}</p>
              <div className="blog-table-wrap">
                <table className="blog-table">
                  <thead>
                    <tr>
                      {IMPORTAR_CSV_PLANS_TABLE.headers.map((header) => (
                        <th key={header} scope="col">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {IMPORTAR_CSV_PLANS_TABLE.rows.map((row) => (
                      <tr key={row[0]}>
                        {row.map((cell, cellIndex) => (
                          <td key={`${cell}-${cellIndex}`}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                {copy.plansP2Parts.before}
                <Link href={IMPORTAR_CSV_FOTO_HREF} className="fx-text-link">
                  {copy.plansP2Parts.fotoLink}
                </Link>
                {copy.plansP2Parts.middle}
                <Link href={homeSetupHref} className="fx-text-link">
                  {copy.plansP2Parts.serviceLink}
                </Link>
                {copy.plansP2Parts.after}
              </p>
              <FxMediaSlot
                className="fx-media--photo fx-media--bare fx-csv-plans-media"
                label={copy.block3MediaLabel}
                aspect="auto"
                src={IMPORTAR_CSV_MEDIA.block3Visual}
                alt={copy.block3MediaAlt}
                {...zoomProps}
              />
            </div>
          </div>
        </section>

        <section className="fx-section fx-section--soft">
          <div className="container">
            <h2 className="fx-h2">{copy.h2Steps}</h2>
            <ol className="fx-steps fx-steps--csv" aria-label={copy.stepsMediaLabel}>
              {IMPORTAR_CSV_STEPS.map((step, index) => (
                <li key={step.title} className="fx-step">
                  <span className="fx-step-num" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div className="fx-step-body">
                    <h3 className="fx-h3">{step.title}</h3>
                    <p>{step.body}</p>
                    <FxMediaSlot
                      className="fx-media--photo fx-media--bare fx-steps-shot"
                      label={step.imageAlt}
                      aspect="auto"
                      src={step.image}
                      alt={step.imageAlt}
                      {...zoomProps}
                    />
                  </div>
                </li>
              ))}
            </ol>
            <div className="fx-center fx-steps-cta">
              <button type="button" className="fx-btn fx-btn-primary" onClick={handleCta}>
                {copy.ctaSteps}
              </button>
            </div>
          </div>
        </section>

        <section className="fx-section fx-section--muted">
          <div className="container">
            <h2 className="fx-h2">{copy.h2Examples}</h2>
            <div className="fx-cards-grid fx-cards-grid--org mt-4">
              {IMPORTAR_CSV_EXAMPLES.map((example) => (
                <article key={example.title} className="fx-card">
                  <h3 className="fx-h3">{example.title}</h3>
                  <p>{example.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="fx-section">
          <div className="container">
            <h2 className="fx-h2">{copy.h2Benefits}</h2>
            <div className="fx-benefits fx-benefits--static">
              <div className="fx-benefits-list">
                {IMPORTAR_CSV_BENEFITS.map((benefit) => (
                  <article key={benefit.title} className="fx-benefit">
                    <h3 className="fx-h3">{benefit.title}</h3>
                    <p>{benefit.body}</p>
                  </article>
                ))}
              </div>
              <div className="fx-benefits-media">
                <FxMediaSlot
                  className="fx-media--photo fx-media--bare fx-benefits-shot fx-benefits-shot--wide"
                  label={copy.benefitsMediaLabel}
                  aspect="auto"
                  src={IMPORTAR_CSV_MEDIA.benefitsVisual}
                  alt={copy.benefitsMediaAlt}
                  {...zoomProps}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="fx-section fx-section--muted">
          <div className="container">
            <h2 className="fx-h2">{copy.h2Related}</h2>
            <div className="fx-related-grid">
              {IMPORTAR_CSV_RELATED.map((item) => (
                <article key={item.slug} className="fx-related-card">
                  <h3 className="fx-h3">{item.title}</h3>
                  <p>{item.body}</p>
                  <Link href={funcionesHref(item.slug, locale)} className="fx-text-link">
                    {item.linkLabel}
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="fx-section">
          <div className="container fx-narrow">
            <h2 className="fx-h2">{copy.faqTitle}</h2>
            <div className="landing-faq-block landing-faq-accordion">
              {IMPORTAR_CSV_FAQ.map((item, index) => {
                const isOpen = openFaq === index;
                const triggerId = `importar-csv-faq-trigger-${index}`;
                const panelId = `importar-csv-faq-panel-${index}`;
                return (
                  <div
                    key={item.question}
                    className={`landing-faq-accordion-item${isOpen ? ' is-open' : ''}`}
                  >
                    <button
                      type="button"
                      id={triggerId}
                      className="landing-faq-accordion-trigger"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                    >
                      <span>{item.question}</span>
                      <span className="landing-faq-accordion-icon" aria-hidden="true">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      hidden={!isOpen}
                      className="landing-faq-accordion-panel"
                    >
                      <p>{item.answer}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="fx-cta-final">
          <div className="container fx-center">
            <div className="fx-narrow" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
              <h2 className="fx-h2">{copy.h2CtaFinal}</h2>
              <p>{copy.ctaFinalP1}</p>
              <button type="button" className="fx-btn fx-btn-on-brand" onClick={handleCta}>
                {copy.ctaPrimary}
              </button>
              <p className="fx-hero-note fx-hero-note--on-brand">{copy.ctaFinalNote}</p>
              {locale === 'es' ? (
                <p>
                  <Link href={IMPORTAR_CSV_GUIDE_HREF} className="fx-text-link">
                    {copy.ctaFinalGuide}
                  </Link>
                </p>
              ) : null}
            </div>
            <div className="fx-cta-final-media">
              <FxMediaSlot
                className="fx-media--photo"
                label={copy.ctaMediaLabel}
                aspect="auto"
                src={IMPORTAR_CSV_MEDIA.ctaFinal}
                alt={copy.ctaMediaAlt}
                {...zoomProps}
              />
            </div>
          </div>
        </section>

        <LandingFooter />

        {showFloatCta ? (
          <div className="fx-float-cta d-md-none">
            <button type="button" className="fx-btn fx-btn-primary" onClick={handleCta}>
              {copy.ctaPrimary}
            </button>
          </div>
        ) : null}
        <FxImageLightbox
          media={lightbox}
          onClose={closeLightbox}
          dialogLabel={locale === 'en' ? 'Enlarged view' : 'Vista ampliada'}
          closeLabel={locale === 'en' ? 'Close enlarged image' : 'Cerrar imagen ampliada'}
        />
      </div>
    </>
  );
}
