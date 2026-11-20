import { useRouter } from 'next/router';
import type { GetServerSideProps } from 'next';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import axios from 'axios';
import { getApiBaseUrl } from '../../../lib/config';
import { trackMenuView } from '../../../lib/track-menu-view';
import { getApiErrorMessage } from '../../../lib/api-error-message';
import { iconLabelsForLocale } from '../../../lib/allergen-icon-labels';
import { PublicHtmlSeoHead } from '../../../components/PublicHtmlSeoHead';
import PublicMenuStatus from '../../../components/PublicMenuStatus';
import PublicRestaurantLoading from '../../../components/PublicRestaurantLoading';
import {
  APP_MENU_QR_TITLE_SUFFIX,
  buildMetaDescription,
  buildPublicRestaurantTitle,
  type PublicHtmlSeo,
  robotsContent,
  sectionNamesForMeta,
} from '../../../lib/public-restaurant-meta';
import {
  buildPublicMenuSsrSeo,
  type PublicRestaurantBranding,
} from '../../../lib/ssr-public-restaurant-seo';
import { changeLanguage, getCurrentLanguage, isLanguageAvailable } from '../../../src/i18n/config';
import { isBcp47MenuLocale, type MenuLangManifestEntry, buildTemplateMenuLocales } from '../../../components/MenuLanguageSwitcher';
import ClassicTemplate from '../../../templates/classic/ClassicTemplate';
import MinimalistTemplate from '../../../templates/minimalist/MinimalistTemplate';
import FoodieTemplate from '../../../templates/foodie/FoodieTemplate';
import BurgersTemplate from '../../../templates/burgers/BurgersTemplate';
import ItalianFoodTemplate from '../../../templates/italianfood/ItalianFoodTemplate';
import GourmetTemplate from '../../../templates/gourmet/GourmetTemplate';
import ProMobileTemplate from '../../../templates/promobile/ProMobileTemplate';
import NightClubTemplate from '../../../templates/nightclub/NightClubTemplate';
import SmartFoodTemplate from '../../../templates/smartfood/SmartFoodTemplate';
import BeachBarTemplate from '../../../templates/beachbar/BeachBarTemplate';
import SolNocheTemplate from '../../../templates/solnoche/SolNocheTemplate';

interface MenuSection {
  id: string;
  name: string;
  items: MenuItem[];
}

interface MenuItem {
  id: string;
  name: string;
  description?: string;
  prices: ItemPrice[];
  icons: string[];
  photos?: string[];
  highlighted?: boolean;
}

interface ItemPrice {
  currency: string;
  label?: string;
  amount: number;
}

const formatPrice = (price: ItemPrice) => {
  if (price.currency === 'ARS') {
    // Para ARS, mostrar sin centavos con símbolo $
    return `$ ${Math.round(price.amount).toLocaleString('es-AR')}`;
  }
  if (price.currency === 'EUR') {
    return `€ ${price.amount.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  // Para otras monedas, mostrar con 2 decimales
  return `${price.currency} ${price.amount.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// Códigos de país comunes para WhatsApp
const countryCodes: { [key: string]: string } = {
  'Argentina': '54',
  'Brasil': '55',
  'Chile': '56',
  'Colombia': '57',
  'México': '52',
  'Perú': '51',
  'España': '34',
  'Estados Unidos': '1',
};

const formatWhatsAppForLink = (whatsapp: string, country?: string): string => {
  // Limpiar el número (remover espacios, guiones, paréntesis, etc.)
  let cleaned = whatsapp.replace(/[\s\-\(\)]/g, '');
  
  // Si el número ya tiene código de país (empieza con +), devolverlo limpio
  if (cleaned.startsWith('+')) {
    return cleaned.substring(1);
  }
  
  // Si hay un código de país, agregarlo
  if (country && countryCodes[country]) {
    return `${countryCodes[country]}${cleaned}`;
  }
  
  // Si no se puede determinar el código de país, devolver el número limpio
  return cleaned;
};

interface Restaurant {
  id: string;
  name: string;
  slug: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  coverUrl?: string;
  whatsapp?: string;
  country?: string;
  template?: string;
  primaryColor?: string;
  secondaryColor?: string;
  templateConfig?: Record<string, unknown>;
  tenantPlan?: string;
}

interface Menu {
  id: string;
  slug: string;
  name: string;
  description?: string;
  template?: string;
  restaurantId: string;
  restaurantName: string;
  restaurantSlug: string;
  sections: MenuSection[];
  sourceLocale?: string;
  availableLocales?: string[];
  translationLanguageManifest?: MenuLangManifestEntry[];
}

function menuLocaleStorageKey(restaurantSlug: string, menuSlug: string) {
  return `menuqr-menu-content-locale:${restaurantSlug}:${menuSlug}`;
}

export default function MenuPage({
  seo,
  branding,
}: {
  seo: PublicHtmlSeo;
  branding: PublicRestaurantBranding;
}) {
  const router = useRouter();
  const { restaurantSlug, menuSlug, lang, locale: localeQueryParam } = router.query;
  const [menu, setMenu] = useState<Menu | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  /** Locale BCP-47 para textos del menú y restaurante (API pública), independiente del i18n de la app. */
  const [contentLocale, setContentLocale] = useState('es-ES');
  const iconLabels = useMemo(() => iconLabelsForLocale(contentLocale), [contentLocale]);
  const hasContentRef = useRef(false);
  hasContentRef.current = !!menu && !!restaurant;

  // Idioma del menú desde URL (`?locale=`), `?lang=` si es BCP-47, localStorage por menú, o idioma UI.
  useEffect(() => {
    if (!router.isReady || typeof restaurantSlug !== 'string' || typeof menuSlug !== 'string') return;
    const qLoc = typeof localeQueryParam === 'string' ? localeQueryParam : '';
    const qLang = typeof lang === 'string' ? lang : '';
    if (isBcp47MenuLocale(qLoc)) {
      setContentLocale(qLoc.trim());
      return;
    }
    if (isBcp47MenuLocale(qLang)) {
      setContentLocale(qLang.trim());
      return;
    }
    try {
      const stored = localStorage.getItem(menuLocaleStorageKey(restaurantSlug, menuSlug));
      if (stored && isBcp47MenuLocale(stored)) {
        setContentLocale(stored.trim());
        return;
      }
    } catch {
      /* ignore */
    }
    const ui = getCurrentLanguage();
    if (isBcp47MenuLocale(ui)) setContentLocale(ui);
    else setContentLocale('es-ES');
  }, [router.isReady, restaurantSlug, menuSlug, localeQueryParam, lang]);

  // i18n de la app (solo idiomas cargados en resources)
  useEffect(() => {
    if (typeof lang === 'string' && isLanguageAvailable(lang)) {
      void changeLanguage(lang);
    }
  }, [lang]);

  const handleMenuContentLocaleChange = (loc: string) => {
    setContentLocale(loc);
    if (typeof restaurantSlug === 'string' && typeof menuSlug === 'string') {
      try {
        localStorage.setItem(menuLocaleStorageKey(restaurantSlug, menuSlug), loc);
      } catch {
        /* ignore */
      }
    }
    if (router.isReady) {
      void router.replace(
        { pathname: router.pathname, query: { ...router.query, locale: loc } },
        undefined,
        { shallow: true },
      );
    }
  };

  useEffect(() => {
    if (!menu?.availableLocales?.length) return;
    if (menu.availableLocales.includes(contentLocale)) return;
    const source = menu.sourceLocale;
    const fb: string =
      (source && menu.availableLocales.includes(source) ? source : null) ||
      menu.availableLocales[0] ||
      'es-ES';
    setContentLocale(fb);
    if (typeof restaurantSlug === 'string' && typeof menuSlug === 'string') {
      try {
        localStorage.setItem(menuLocaleStorageKey(restaurantSlug, menuSlug), fb);
      } catch {
        /* ignore */
      }
    }
    if (router.isReady) {
      void router.replace(
        { pathname: router.pathname, query: { ...router.query, locale: fb } },
        undefined,
        { shallow: true },
      );
    }
    // router: no incluir objeto completo (evita re-ejecuciones en bucle)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menu?.id, menu?.availableLocales, contentLocale, restaurantSlug, menuSlug]);

  useEffect(() => {
    if (!restaurantSlug || !menuSlug) return;
    let cancelled = false;
    const softRefresh =
      hasContentRef.current &&
      restaurant?.slug === restaurantSlug &&
      menu?.slug === menuSlug;

    const fetchData = async () => {
      try {
        if (!softRefresh) {
          setMenu(null);
          setRestaurant(null);
          setLoading(true);
          setError('');
        }
        // Obtener el menú
        const menuResponse = await axios.get(
          `${getApiBaseUrl()}/public/restaurants/${restaurantSlug}/menus/${menuSlug}`,
          { params: { locale: contentLocale } },
        );
        if (cancelled) return;
        setMenu(menuResponse.data);
        
        // Obtener el restaurante para tener todos los datos necesarios
        const restaurantResponse = await axios.get(
          `${getApiBaseUrl()}/public/restaurants/${restaurantSlug}`,
          { params: { locale: contentLocale } },
        );
        if (cancelled) return;
        const restaurantData = restaurantResponse.data;
        
        // Extraer WhatsApp del phone si existe
        let whatsapp = '';
        if (restaurantData.phone && restaurantData.phone.includes('WhatsApp:')) {
          const whatsappMatch = restaurantData.phone.match(/WhatsApp:\s*(.+?)(?:\s*\|)?$/i);
          whatsapp = whatsappMatch ? whatsappMatch[1].trim() : '';
        }
        
        setRestaurant({
          ...restaurantData,
          whatsapp,
        });

        // Un acceso por apertura. El cambio de idioma deja softRefresh en true y no vuelve a contar.
        if (!softRefresh && menuResponse.data?.id && restaurantData?.id) {
          const qr = router.query.qr === 'true' || router.query.qr === '1';
          const qrCodeId = typeof router.query.qrCodeId === 'string' ? router.query.qrCodeId : undefined;
          trackMenuView({
            menuId: menuResponse.data.id,
            restaurantId: restaurantData.id,
            qr,
            ...(qrCodeId ? { qrCodeId } : {}),
          });
        }
      } catch (err: any) {
        if (cancelled) return;
        if (err.response?.status === 404) {
          setError('Menú no encontrado');
        } else {
          setError(getApiErrorMessage(err, 'Error cargando el menú'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [restaurantSlug, menuSlug, contentLocale]);

  const displaySeo: PublicHtmlSeo = (() => {
    if (loading) return seo;
    if (error || !menu || !restaurant)
      return {
        title: APP_MENU_QR_TITLE_SUFFIX,
        description: '',
        robots: 'noindex, nofollow',
        canonicalUrl: seo.canonicalUrl,
      };
    return {
      title: buildPublicRestaurantTitle(restaurant.name),
      description: buildMetaDescription({
        restaurantDescription: restaurant.description,
        sectionNames: sectionNamesForMeta(menu.sections),
      }),
      robots: robotsContent(true),
      canonicalUrl: seo.canonicalUrl,
    };
  })();

  if (loading && !menu && !restaurant) {
    return (
      <>
        <PublicHtmlSeoHead seo={displaySeo} />
        <PublicRestaurantLoading
          logoUrl={branding?.logoUrl}
          name={branding?.name}
        />
      </>
    );
  }

  if (error || !menu) {
    return (
      <>
        <PublicHtmlSeoHead seo={displaySeo} />
        <PublicMenuStatus message={error || 'Menú no encontrado'} />
      </>
    );
  }

  if (!restaurant) {
    return (
      <>
        <PublicHtmlSeoHead seo={displaySeo} />
        <div className="container mt-5">
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Obtener el template del restaurante (el menú usa el template del restaurante)
  const template = menu.template || restaurant.template || 'classic';
  
  // Preparar el menú en el formato que esperan los templates
  const selectedMenu = {
    id: menu.id,
    name: menu.name,
    slug: menu.slug,
    ...(menu.description && { description: menu.description }),
    sections: menu.sections,
  };
  
  // Preparar la lista de menús (solo el menú actual)
  const menuList = [{
    id: menu.id,
    name: menu.name,
    slug: menu.slug,
    ...(menu.description && { description: menu.description }),
  }];

  const menuLocales = buildTemplateMenuLocales(
    menu,
    restaurant,
    template,
    contentLocale,
    handleMenuContentLocaleChange,
  );

  const templateProps = {
    restaurant,
    menuList,
    selectedMenu,
    onMenuSelect: () => {},
    formatPrice,
    formatWhatsAppForLink,
    iconLabels,
    ...(menuLocales ? { menuLocales } : {}),
  };

  let templateBody: ReactNode;
  if (template === 'classic') {
    templateBody = <ClassicTemplate {...templateProps} />;
  } else if (template === 'minimalist') {
    templateBody = <MinimalistTemplate {...templateProps} />;
  } else if (template === 'foodie') {
    templateBody = <FoodieTemplate {...templateProps} />;
  } else if (template === 'burgers') {
    templateBody = <BurgersTemplate {...templateProps} />;
  } else if (template === 'gourmet') {
    templateBody = <GourmetTemplate {...templateProps} />;
  } else if (template === 'proMobile') {
    templateBody = <ProMobileTemplate {...templateProps} />;
  } else if (template === 'nightClub') {
    templateBody = <NightClubTemplate {...templateProps} />;
  } else if (template === 'smartFood') {
    templateBody = <SmartFoodTemplate {...templateProps} />;
  } else if (template === 'beachBar') {
    templateBody = <BeachBarTemplate {...templateProps} />;
  } else if (template === 'solNoche') {
    templateBody = <SolNocheTemplate {...templateProps} />;
  } else if (template === 'italianFood') {
    templateBody = <ItalianFoodTemplate {...templateProps} />;
  } else {
    templateBody = <ClassicTemplate {...templateProps} />;
  }

  return (
    <>
      <PublicHtmlSeoHead seo={displaySeo} />
      {templateBody}
    </>
  );
}

export const getServerSideProps: GetServerSideProps<{
  seo: PublicHtmlSeo;
  branding: PublicRestaurantBranding;
}> = async (ctx) => {
  const { seo, branding } = await buildPublicMenuSsrSeo(ctx);
  return { props: { seo, branding } };
};
