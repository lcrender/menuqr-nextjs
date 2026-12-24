import Head from 'next/head';
import Script from 'next/script';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useRef, useState } from 'react';

import LandingNav from './LandingNav';
import LandingFooter from './LandingFooter';
import { getApiBaseUrl } from '../lib/config';
import { useLandingHomeHref } from '../lib/landing-region';
import { changeLanguage, normalizeUiLocale } from '../src/i18n/config';
import i18n from '../src/i18n/config';
import { saveCsvIntoGuestDraft, type PublicCsvParseResult } from '../lib/guest-csv-import';

type Locale = 'es' | 'en';

/** reCAPTCHA v3 para crear el borrador de invitado (mismo criterio que /probar-constructor). */
async function getGuestDraftRecaptchaToken(): Promise<string | undefined> {
  const siteKey = (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '').trim();
  if (!siteKey || typeof window === 'undefined') return undefined;
  for (let i = 0; i < 30 && !window.grecaptcha?.execute; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  const grecaptcha = window.grecaptcha;
  if (!grecaptcha?.execute) return undefined;
  try {
    const readyFn = (grecaptcha as { ready?: (cb: () => void) => void }).ready;
    if (typeof readyFn === 'function') {
      await new Promise<void>((resolve) => readyFn(() => resolve()));
    }
    return await grecaptcha.execute(siteKey, { action: 'guest_draft_create' });
  } catch {
    return undefined;
  }
}

declare global {
  interface Window {
    grecaptcha?: {
      execute: (key: string, opts: { action: string }) => Promise<string>;
    };
  }
}

const MAX_BYTES = 3 * 1024 * 1024;
const TEMPLATE_HREF_BY_LOCALE: Record<Locale, string> = {
  es: '/templates/menu-import-ejemplo.csv',
  en: '/templates/menu-import-sample.csv',
};
const TEMPLATE_FILENAME_BY_LOCALE: Record<Locale, string> = {
  es: 'menu-import-ejemplo.csv',
  en: 'menu-import-sample.csv',
};

const COPY = {
  es: {
    htmlLang: 'es',
    metaTitle: 'Probar importar menú con CSV | AppMenuQR',
    metaDescription:
      'Sube tu CSV sin crear cuenta y mira tu carta en el constructor visual de prueba.',
    h1: 'Prueba a importar tu carta con CSV',
    lead: 'Sube tu archivo CSV (separado por coma o por punto y coma, hasta 3 MB) o prueba con el CSV de ejemplo. No necesitas crear una cuenta: al importarlo abrimos el constructor visual de prueba con tu carta ya cargada.',
    download: 'Descargar el CSV de ejemplo',
    menuName: 'Nombre del menú',
    menuNamePlaceholder: 'Ej.: Carta principal',
    optional: '(opcional)',
    drop: 'Arrastra tu archivo CSV aquí o haz clic para elegirlo',
    csvOnly: 'Solo archivos .csv',
    change: 'Haz clic para cambiar el archivo',
    remove: 'Quitar archivo',
    importBtn: 'Importar',
    importing: 'Importando…',
    tryDemo: 'Probar con el CSV de ejemplo',
    needFile: 'Elige un archivo .csv para continuar.',
    tooBig: 'El archivo supera los 3 MB permitidos.',
    notCsv: 'Elige un archivo .csv válido.',
    genericError: 'No se pudo importar el CSV. Revisa el archivo e inténtalo de nuevo.',
    draftError: 'El CSV se leyó bien, pero no se pudo preparar el constructor de prueba. Inténtalo de nuevo.',
    summary: 'Resultado',
    warnings: 'Avisos',
    guide: 'Ver la guía de importación CSV',
    back: 'Volver a Importar menú con CSV',
    backHref: '/funciones/importar-menu-csv',
    guideHref: '/documentacion/importar-menu-csv',
    fallbackMenuName: 'Mi carta',
  },
  en: {
    htmlLang: 'en',
    metaTitle: 'Try importing a menu with CSV | AppMenuQR',
    metaDescription:
      'Upload your CSV without creating an account and see your menu in the trial visual builder.',
    h1: 'Try importing your menu with CSV',
    lead: 'Upload your CSV file (comma or semicolon separated, up to 3 MB) or try the sample CSV. No account needed: once imported, we open the trial visual builder with your menu already loaded.',
    download: 'Download the sample CSV',
    menuName: 'Menu name',
    menuNamePlaceholder: 'E.g. Main menu',
    optional: '(optional)',
    drop: 'Drag your CSV file here or click to choose it',
    csvOnly: '.csv files only',
    change: 'Click to change the file',
    remove: 'Remove file',
    importBtn: 'Import',
    importing: 'Importing…',
    tryDemo: 'Try the sample CSV',
    needFile: 'Choose a .csv file to continue.',
    tooBig: 'The file is larger than the 3 MB limit.',
    notCsv: 'Choose a valid .csv file.',
    genericError: 'We could not import the CSV. Check the file and try again.',
    draftError: 'The CSV was read correctly, but we could not prepare the trial builder. Please try again.',
    summary: 'Result',
    warnings: 'Warnings',
    guide: 'See the CSV import guide',
    back: 'Back to Import menu with CSV',
    backHref: '/en/features/import-menu-csv',
    guideHref: '/documentacion/importar-menu-csv',
    fallbackMenuName: 'My menu',
  },
} as const;

function looksLikeCsvFile(file: File): boolean {
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv')) return true;
  const t = (file.type || '').toLowerCase();
  return t === 'text/csv' || t === 'application/csv' || t === 'text/comma-separated-values';
}

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    const m = data?.message;
    if (Array.isArray(m)) return m.join(', ');
    if (typeof m === 'string' && m.trim()) return m;
  } catch {
    /* ignore */
  }
  return fallback;
}

export default function PublicCsvImporter({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  const templateHref = TEMPLATE_HREF_BY_LOCALE[locale];
  const templateFilename = TEMPLATE_FILENAME_BY_LOCALE[locale];
  const router = useRouter();
  const homeHref = useLandingHomeHref(locale === 'en' ? '/en' : undefined);

  // El constructor de prueba (/probar-constructor) muestra las etiquetas de alérgenos según el idioma
  // de la interfaz (i18n). Lo alineamos con el idioma de esta página para que un CSV importado desde
  // /en/try-import-csv muestre Spicy, Vegan, Gluten Free, etc. en inglés.
  useEffect(() => {
    const target = locale === 'en' ? 'en-US' : 'es-ES';
    if (normalizeUiLocale(i18n.language) !== target) {
      void changeLanguage(target);
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale === 'en' ? 'en' : 'es';
    }
  }, [locale]);
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [menuName, setMenuName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [warnings, setWarnings] = useState<string[]>([]);

  const pickFile = useCallback(
    (next: File | null | undefined) => {
      if (!next) return;
      if (!looksLikeCsvFile(next)) {
        setError(copy.notCsv);
        return;
      }
      if (next.size > MAX_BYTES) {
        setError(copy.tooBig);
        return;
      }
      setFile(next);
      setError('');
    },
    [copy.notCsv, copy.tooBig],
  );

  const runImport = async (csv: File) => {
    setBusy(true);
    setError('');
    setWarnings([]);
    let parsed: PublicCsvParseResult;
    try {
      const fd = new FormData();
      fd.append('file', csv, csv.name);
      if (menuName.trim()) fd.append('menuName', menuName.trim());
      const res = await fetch(getApiBaseUrl() + '/guest-drafts/parse-csv', { method: 'POST', body: fd });
      if (!res.ok) {
        setError(await readError(res, copy.genericError));
        setBusy(false);
        return;
      }
      parsed = (await res.json()) as PublicCsvParseResult;
    } catch {
      setError(copy.genericError);
      setBusy(false);
      return;
    }

    try {
      const { templateSlug } = await saveCsvIntoGuestDraft(parsed, copy.fallbackMenuName, {
        getRecaptchaToken: getGuestDraftRecaptchaToken,
      });
      await router.push('/probar-constructor/' + encodeURIComponent(templateSlug));
    } catch {
      setWarnings(parsed.warnings || []);
      setError(copy.draftError);
      setBusy(false);
    }
  };

  const handleSubmit = () => {
    if (!file) {
      setError(copy.needFile);
      return;
    }
    void runImport(file);
  };

  const handleDemo = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(templateHref);
      if (!res.ok) throw new Error('demo');
      const blob = await res.blob();
      const demo = new File([blob], templateFilename, { type: 'text/csv' });
      setFile(demo);
      await runImport(demo);
    } catch {
      setError(copy.genericError);
      setBusy(false);
    }
  };

  return (
    <>
      <Head>
        <title>{copy.metaTitle}</title>
        <meta name="description" content={copy.metaDescription} />
        <meta name="robots" content="noindex, follow" />
        <meta httpEquiv="content-language" content={copy.htmlLang} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      {process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ? (
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${encodeURIComponent((process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '').trim())}`}
          strategy="afterInteractive"
        />
      ) : null}
      <div className="landing-page fx-page">
        <LandingNav homeHref={homeHref} />
        <section className="fx-section">
          <div className="container" style={{ maxWidth: 760 }}>
            <h1 className="fx-h1">{copy.h1}</h1>
            <p className="fx-lead">{copy.lead}</p>

            <p>
              <a href={templateHref} className="fx-text-link" download>
                {copy.download}
              </a>
            </p>

            <div style={{ margin: '20px 0' }}>
              <label htmlFor="public-csv-menu-name" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                {copy.menuName} <span style={{ fontWeight: 400 }}>{copy.optional}</span>
              </label>
              <input
                id="public-csv-menu-name"
                type="text"
                className="form-control"
                value={menuName}
                placeholder={copy.menuNamePlaceholder}
                onChange={(e) => setMenuName(e.target.value)}
                disabled={busy}
              />
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => !busy && inputRef.current?.click()}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !busy) inputRef.current?.click();
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!busy) pickFile(e.dataTransfer.files?.[0]);
              }}
              style={{
                border: '2px dashed #c4b5fd',
                borderRadius: 16,
                padding: '32px 20px',
                textAlign: 'center',
                cursor: busy ? 'not-allowed' : 'pointer',
                background: '#faf5ff',
              }}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".csv,text/csv,text/comma-separated-values"
                style={{ display: 'none' }}
                onChange={(e) => pickFile(e.target.files?.[0])}
                disabled={busy}
              />
              <div aria-hidden="true" style={{ fontSize: 32 }}>📄</div>
              {file ? (
                <>
                  <p style={{ margin: '8px 0 0', fontWeight: 600 }}>{file.name}</p>
                  <p style={{ margin: 0 }}>{copy.change}</p>
                </>
              ) : (
                <>
                  <p style={{ margin: '8px 0 0', fontWeight: 600 }}>{copy.drop}</p>
                  <p style={{ margin: 0 }}>{copy.csvOnly}</p>
                </>
              )}
            </div>
            {file ? (
              <p style={{ marginTop: 8 }}>
                <button
                  type="button"
                  className="fx-text-link"
                  style={{ background: 'none', border: 0, padding: 0 }}
                  onClick={() => {
                    setFile(null);
                    if (inputRef.current) inputRef.current.value = '';
                  }}
                  disabled={busy}
                >
                  {copy.remove}
                </button>
              </p>
            ) : null}

            {error ? (
              <p role="alert" style={{ color: '#c0392b', marginTop: 12 }}>
                {error}
              </p>
            ) : null}
            {warnings.length ? (
              <div style={{ marginTop: 12 }}>
                <strong>{copy.warnings}</strong>
                <ul>
                  {warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
              <button type="button" className="fx-btn fx-btn-primary" onClick={handleSubmit} disabled={busy || !file}>
                {busy ? copy.importing : copy.importBtn}
              </button>
              <button type="button" className="fx-btn fx-btn-secondary" onClick={() => void handleDemo()} disabled={busy}>
                {copy.tryDemo}
              </button>
            </div>

            <p style={{ marginTop: 28 }}>
              {locale === 'es' ? (
                <>
                  <Link href={copy.guideHref} className="fx-text-link">
                    {copy.guide}
                  </Link>
                  <span aria-hidden="true"> · </span>
                </>
              ) : null}
              <Link href={copy.backHref} className="fx-text-link">
                {copy.back}
              </Link>
            </p>
          </div>
        </section>
        <LandingFooter />
      </div>
    </>
  );
}
