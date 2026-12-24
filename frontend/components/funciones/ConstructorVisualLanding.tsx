import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';

import {
  buildFuncionesHreflangLinks,
  funcionesHref,
  funcionesPath,
} from '../../lib/funciones-nav';
import {
  getConstructorVisualContent,
  type FuncionesUiLocale,
} from '../../lib/funciones/get-funciones-content';
import { buildFuncionesFeatureJsonLd, siteJsonLdBaseUrl } from '../../lib/json-ld-appmenuqr';
import {
  rememberSpanishLandingRegion,
  readLandingRegionCookie,
  setLandingRegionCookie,
  useLandingHomeHref,
} from '../../lib/landing-region';
import { plantillasCatalogTrialPath } from '../../lib/plantillas-catalog-url';
import { changeLanguage, normalizeUiLocale } from '../../src/i18n/config';
import i18n from '../../src/i18n/config';
import LandingNav from '../LandingNav';
import LandingFooter from '../LandingFooter';
import FxIcon from './media/FxIcon';
import FxLazyYouTube from './media/FxLazyYouTube';
import FxMediaSlot from './media/FxMediaSlot';

type Props = { locale?: FuncionesUiLocale };

export default function ConstructorVisualLanding({ locale = 'es' }: Props) {
  const router = useRouter();
  const homeHref = useLandingHomeHref(locale === 'en' ? '/en' : undefined);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showFloatCta, setShowFloatCta] = useState(false);

  const {
    CONSTRUCTOR_VISUAL_BENEFITS,
    CONSTRUCTOR_VISUAL_CONTENT_POINTS,
    CONSTRUCTOR_VISUAL_COPY,
    CONSTRUCTOR_VISUAL_DESIGN_POINTS,
    CONSTRUCTOR_VISUAL_EXAMPLES,
    CONSTRUCTOR_VISUAL_FAQ,
    CONSTRUCTOR_VISUAL_MEDIA,
    CONSTRUCTOR_VISUAL_PATH,
    CONSTRUCTOR_VISUAL_PREVIEW_CHIPS,
    CONSTRUCTOR_VISUAL_RELATED,
    CONSTRUCTOR_VISUAL_SEO,
    CONSTRUCTOR_VISUAL_STEPS,
  } = getConstructorVisualContent(locale);

  const copy = CONSTRUCTOR_VISUAL_COPY;
  const featuresBase = funcionesPath(locale);

  const canonicalBase = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/$/, '');
  const hasBase = Boolean(canonicalBase && /^https?:\/\//i.test(canonicalBase));
  const canonicalUrl = hasBase ? `${canonicalBase}${CONSTRUCTOR_VISUAL_PATH}` : null;
  const hreflangLinks = hasBase
    ? buildFuncionesHreflangLinks(canonicalBase, 'constructor-visual')
    : [];

  const jsonLd = (() => {
    const base = siteJsonLdBaseUrl(process.env.NEXT_PUBLIC_APP_URL);
    if (!base) return null;
    return buildFuncionesFeatureJsonLd(base, {
      path: CONSTRUCTOR_VISUAL_PATH,
      title: CONSTRUCTOR_VISUAL_SEO.title,
      description: CONSTRUCTOR_VISUAL_SEO.description,
      breadcrumbName: copy.breadcrumbCurrent,
      faq: CONSTRUCTOR_VISUAL_FAQ,
      includeSoftwareApplication: true,
    });
  })();

  const handleCta = () => {
    router.push(plantillasCatalogTrialPath(locale === 'en' ? 'en' : 'es'));
  };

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
        <title>{CONSTRUCTOR_VISUAL_SEO.title}</title>
        {canonicalUrl ? <link rel="canonical" href={canonicalUrl} /> : null}
        {hreflangLinks.map((alt) => (
          <link key={alt.hreflang} rel="alternate" hrefLang={alt.hreflang} href={alt.href} />
        ))}
        <meta name="description" content={CONSTRUCTOR_VISUAL_SEO.description} />
        <meta name="robots" content="index, follow" />
        <meta httpEquiv="content-language" content={locale === 'en' ? 'en' : 'es'} />
        <meta property="og:type" content="website" />
        {canonicalUrl ? <meta property="og:url" content={canonicalUrl} /> : null}
        <meta property="og:title" content={CONSTRUCTOR_VISUAL_SEO.title} />
        <meta property="og:description" content={CONSTRUCTOR_VISUAL_SEO.description} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={CONSTRUCTOR_VISUAL_SEO.title} />
        <meta name="twitter:description" content={CONSTRUCTOR_VISUAL_SEO.description} />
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
                {CONSTRUCTOR_VISUAL_MEDIA.heroYoutubeId ? (
                  <FxLazyYouTube
                    className="fx-hero-video"
                    videoId={CONSTRUCTOR_VISUAL_MEDIA.heroYoutubeId}
                    title={copy.youtubeTitle}
                    {...(CONSTRUCTOR_VISUAL_MEDIA.heroPoster
                      ? { poster: CONSTRUCTOR_VISUAL_MEDIA.heroPoster }
                      : {})}
                  />
                ) : (
                  <FxMediaSlot
                    className="fx-media--photo fx-media--bare"
                    label={copy.heroMediaLabel}
                    aspect="auto"
                    src={CONSTRUCTOR_VISUAL_MEDIA.heroVisual}
                    alt={copy.heroMediaAlt}
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="como-funciona" className="fx-section">
          <div className="container">
            <div className="fx-split fx-split--vcenter">
              <div>
                <h2 className="fx-h2">{copy.h2Design}</h2>
                <p>{copy.designP1}</p>
                <p>{copy.designP2}</p>
                <ul className="fx-icon-list">
                  {CONSTRUCTOR_VISUAL_DESIGN_POINTS.map((item) => (
                    <li key={item}>
                      <FxIcon name="check" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {CONSTRUCTOR_VISUAL_MEDIA.designYoutubeId ? (
                <FxLazyYouTube
                  videoId={CONSTRUCTOR_VISUAL_MEDIA.designYoutubeId}
                  title={copy.h2Design}
                  {...(CONSTRUCTOR_VISUAL_MEDIA.designPoster
                    ? { poster: CONSTRUCTOR_VISUAL_MEDIA.designPoster }
                    : {})}
                />
              ) : (
                <FxMediaSlot
                  className="fx-media--photo fx-media--bare"
                  label={copy.designMediaLabel}
                  aspect="auto"
                  src={CONSTRUCTOR_VISUAL_MEDIA.designVisual}
                  alt={copy.designMediaAlt}
                />
              )}
            </div>
          </div>
        </section>

        <section className="fx-section fx-section--muted">
          <div className="container">
            <div className="fx-split fx-split--vcenter">
              {CONSTRUCTOR_VISUAL_MEDIA.previewYoutubeId ? (
                <FxLazyYouTube
                  videoId={CONSTRUCTOR_VISUAL_MEDIA.previewYoutubeId}
                  title={copy.h2Preview}
                  {...(CONSTRUCTOR_VISUAL_MEDIA.previewPoster
                    ? { poster: CONSTRUCTOR_VISUAL_MEDIA.previewPoster }
                    : {})}
                />
              ) : (
                <FxMediaSlot
                  className="fx-media--photo fx-media--bare fx-phone-media"
                  label={copy.previewMediaLabel}
                  aspect="auto"
                  src={CONSTRUCTOR_VISUAL_MEDIA.previewVisual}
                  alt={copy.previewMediaAlt}
                />
              )}
              <div>
                <h2 className="fx-h2">{copy.h2Preview}</h2>
                <p>{copy.previewP1}</p>
                <p>{copy.previewP2}</p>
                <ul className="fx-chips">
                  {CONSTRUCTOR_VISUAL_PREVIEW_CHIPS.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="fx-section">
          <div className="container">
            <div className="fx-split fx-split--vcenter">
              <div>
                <h2 className="fx-h2">{copy.h2Content}</h2>
                <p>{copy.contentIntro}</p>
                <ul className="fx-icon-list">
                  {CONSTRUCTOR_VISUAL_CONTENT_POINTS.map((item) => (
                    <li key={item}>
                      <FxIcon name="check" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p>{copy.contentOutro}</p>
              </div>
              {CONSTRUCTOR_VISUAL_MEDIA.contentYoutubeId ? (
                <FxLazyYouTube
                  videoId={CONSTRUCTOR_VISUAL_MEDIA.contentYoutubeId}
                  title={copy.h2Content}
                  {...(CONSTRUCTOR_VISUAL_MEDIA.contentPoster
                    ? { poster: CONSTRUCTOR_VISUAL_MEDIA.contentPoster }
                    : {})}
                />
              ) : (
                <FxMediaSlot
                  className="fx-media--photo fx-media--bare"
                  label={copy.contentMediaLabel}
                  aspect="auto"
                  src={CONSTRUCTOR_VISUAL_MEDIA.contentVisual}
                  alt={copy.contentMediaAlt}
                />
              )}
            </div>
          </div>
        </section>

        <section className="fx-section fx-section--soft">
          <div className="container">
            <h2 className="fx-h2">{copy.h2Steps}</h2>
            <div className="fx-split fx-split--vcenter fx-steps-split">
              <ol className="fx-steps fx-steps--stack">
                {CONSTRUCTOR_VISUAL_STEPS.map((step, index) => (
                  <li key={step.title} className="fx-step">
                    <span className="fx-step-num" aria-hidden="true">
                      {index + 1}
                    </span>
                    <div className="fx-step-body">
                      <h3 className="fx-h3">{step.title}</h3>
                      <p>{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <FxMediaSlot
                className="fx-media--photo fx-media--bare fx-steps-shot"
                label={copy.stepsMediaLabel}
                aspect="auto"
                src={CONSTRUCTOR_VISUAL_MEDIA.stepsVisual}
                alt={copy.stepsMediaAlt}
              />
            </div>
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
              {CONSTRUCTOR_VISUAL_EXAMPLES.map((example) => (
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
                {CONSTRUCTOR_VISUAL_BENEFITS.map((benefit) => (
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
                  src={CONSTRUCTOR_VISUAL_MEDIA.benefitsVisual}
                  alt={copy.benefitsMediaAlt}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="fx-section fx-section--muted">
          <div className="container">
            <h2 className="fx-h2">{copy.h2Related}</h2>
            <div className="fx-related-grid">
              {CONSTRUCTOR_VISUAL_RELATED.map((item) => (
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
              {CONSTRUCTOR_VISUAL_FAQ.map((item, index) => {
                const isOpen = openFaq === index;
                const triggerId = `constructor-visual-faq-trigger-${index}`;
                const panelId = `constructor-visual-faq-panel-${index}`;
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
              <p>{copy.ctaFinalP2}</p>
              <button type="button" className="fx-btn fx-btn-on-brand" onClick={handleCta}>
                {copy.ctaPrimary}
              </button>
              <p className="fx-hero-note fx-hero-note--on-brand">{copy.ctaFinalNote}</p>
            </div>
            <div className="fx-cta-final-media">
              <FxMediaSlot
                className="fx-media--photo"
                label={copy.ctaMediaLabel}
                aspect="auto"
                src={CONSTRUCTOR_VISUAL_MEDIA.ctaFinal}
                alt={copy.ctaMediaAlt}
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
      </div>
    </>
  );
}
