import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import MenuTemplatePreview from '../../components/visual-editor/MenuTemplatePreview';
import { getApiErrorMessage } from '../../lib/api-error-message';
import { fetchGuestDraft, type GuestDraftPayload } from '../../lib/guest-draft';
import { buildTemplateConfigDefaults } from '../../lib/template-config-schema';
import { plantillasCatalogTrialPath } from '../../lib/plantillas-catalog-url';

type ReadyState = {
  status: 'ready';
  payload: GuestDraftPayload;
  templateId: string;
};

type BootState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | ReadyState;

function asMenus(payload: GuestDraftPayload) {
  const menus = Array.isArray(payload.menus) ? payload.menus : [];
  return menus.map((menu: any) => ({
    id: String(menu.id),
    name: String(menu.name || 'Carta'),
    slug: String(menu.slug || 'carta'),
    ...(typeof menu.description === 'string' && menu.description
      ? { description: menu.description }
      : {}),
    sections: Array.isArray(menu.sections)
      ? menu.sections.map((section: any, sectionIndex: number) => ({
          id: String(section.id),
          name: String(section.name || 'Sección'),
          sort: typeof section.sort === 'number' ? section.sort : sectionIndex,
          isActive: section.isActive !== false,
          items: Array.isArray(section.items)
            ? section.items
                .filter((item: any) => item && item.active !== false)
                .map((item: any) => ({
                  id: String(item.id),
                  name: String(item.name || 'Producto'),
                  ...(typeof item.description === 'string' && item.description
                    ? { description: item.description }
                    : {}),
                  prices: Array.isArray(item.prices) ? item.prices : [],
                  icons: Array.isArray(item.icons) ? item.icons : [],
                  photos: Array.isArray(item.photos) ? item.photos : [],
                  highlighted: item.highlighted === true,
                }))
            : [],
        }))
      : [],
  }));
}

export default function GuestDraftPreviewPage() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const previewLocale = i18n.language || 'es-ES';
  const draftId = typeof router.query.draftId === 'string' ? router.query.draftId : '';
  const token = typeof router.query.t === 'string' ? router.query.t : '';
  const [boot, setBoot] = useState<BootState>({ status: 'loading' });
  const [selectedMenuId, setSelectedMenuId] = useState<string | null>(null);

  useEffect(() => {
    if (!router.isReady) return;
    if (!draftId || !token) {
      setBoot({ status: 'error', message: 'Falta el enlace de prueba o el token.' });
      return;
    }
    let cancelled = false;
    (async () => {
      setBoot({ status: 'loading' });
      try {
        const draft = await fetchGuestDraft(draftId, token);
        if (cancelled) return;
        setBoot({
          status: 'ready',
          payload: draft.payload,
          templateId: draft.templateId,
        });
        const menus = asMenus(draft.payload);
        setSelectedMenuId(menus[0]?.id || null);
      } catch (error: any) {
        if (!cancelled) {
          setBoot({
            status: 'error',
            message: getApiErrorMessage(
              error,
              'No se pudo cargar la vista de prueba. Puede que el borrador haya expirado.',
            ),
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router.isReady, draftId, token]);

  const menus = useMemo(
    () => (boot.status === 'ready' ? asMenus(boot.payload) : []),
    [boot],
  );

  const selectedMenu = useMemo(() => {
    if (!menus.length) return null;
    return menus.find((menu) => menu.id === selectedMenuId) || menus[0] || null;
  }, [menus, selectedMenuId]);

  const restaurant = useMemo(() => {
    if (boot.status !== 'ready') return null;
    const raw = (boot.payload.restaurant || {}) as Record<string, any>;
    const templateId = String(raw.template || boot.templateId || 'classic');
    const templateConfig = {
      ...(typeof raw.templateConfig === 'object' && raw.templateConfig ? raw.templateConfig : {}),
      ...buildTemplateConfigDefaults(templateId, raw.templateConfig, {
        primaryColor: raw.primaryColor,
        secondaryColor: raw.secondaryColor,
      }),
    };
    return {
      id: String(raw.id || draftId),
      name: String(raw.name || 'Comercio de prueba'),
      slug: String(raw.slug || 'guest-trial'),
      description: typeof raw.description === 'string' ? raw.description : '',
      address: typeof raw.address === 'string' ? raw.address : '',
      phone: typeof raw.phone === 'string' ? raw.phone : '',
      whatsapp: typeof raw.whatsapp === 'string' ? raw.whatsapp : '',
      email: typeof raw.email === 'string' ? raw.email : '',
      website: typeof raw.website === 'string' ? raw.website : '',
      ...(typeof raw.logoUrl === 'string' && raw.logoUrl ? { logoUrl: raw.logoUrl } : {}),
      ...(typeof raw.coverUrl === 'string' && raw.coverUrl ? { coverUrl: raw.coverUrl } : {}),
      template: templateId,
      ...(typeof raw.primaryColor === 'string' ? { primaryColor: raw.primaryColor } : {}),
      ...(typeof raw.secondaryColor === 'string' ? { secondaryColor: raw.secondaryColor } : {}),
      templateConfig,
    };
  }, [boot, draftId]);

  const catalogHref = plantillasCatalogTrialPath('es');

  return (
    <>
      <Head>
        <title>Vista de prueba | AppMenuQR</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
        <div
          style={{
            padding: '10px 14px',
            background: 'rgba(30, 58, 95, 0.08)',
            borderBottom: '1px solid rgba(30, 58, 95, 0.15)',
            fontSize: '0.9rem',
            color: '#1e3a5f',
            textAlign: 'center',
          }}
        >
          Vista de prueba · no es el menú público.{' '}
          <Link href={catalogHref} style={{ textDecoration: 'underline' }}>
            Volver al catálogo
          </Link>
        </div>
        {boot.status === 'loading' ? (
          <p style={{ padding: '1.5rem', textAlign: 'center' }}>Cargando vista de prueba…</p>
        ) : null}
        {boot.status === 'error' ? (
          <div role="alert" style={{ padding: '1.5rem', textAlign: 'center' }}>
            <p>{boot.message}</p>
            <Link href={catalogHref}>Volver al catálogo</Link>
          </div>
        ) : null}
        {boot.status === 'ready' && restaurant && selectedMenu ? (
          <MenuTemplatePreview
            restaurant={restaurant}
            menus={menus.map(({ id, name, slug, description }) => ({
              id,
              name,
              slug,
              ...(description ? { description } : {}),
            }))}
            selectedMenu={selectedMenu}
            locale={previewLocale}
            onMenuSelect={(slug) => {
              const found = menus.find((menu) => menu.slug === slug);
              if (found) setSelectedMenuId(found.id);
            }}
          />
        ) : null}
      </div>
    </>
  );
}
