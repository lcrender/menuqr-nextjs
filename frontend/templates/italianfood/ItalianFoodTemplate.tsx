import React from 'react';
import OptimizedPicture from '../../components/OptimizedPicture';
import TemplateFonts, { ITALIAN_FOOD_FONTS_HREF } from '../../components/TemplateFonts';
import TemplateGoogleFont from '../../components/TemplateGoogleFont';
import MenuLanguageSwitcher, { type TemplateMenuLocalesProps } from '../../components/MenuLanguageSwitcher';
import { preferredImageSrc } from '../../lib/optimized-image';
import { recommendedProductLabelForLocale, splitHighlightedItems } from '../../lib/highlighted-menu-items';
import { templateFooterLabelsForLocale } from '../../lib/template-footer-labels';
import {
  FOOTER_REL_APPMENUQR,
  FOOTER_REL_CONTACT,
  FOOTER_REL_EXTERNAL,
  footerWebsiteRel,
} from '../../lib/template-footer-link-rel';
import { shouldShowAppMenuQrBranding } from '../../lib/appmenuqr-branding';
import { templateFontScaleStyle } from '../../lib/template-font-scale';

/** Pares tipográficos: display (títulos) + body (descripciones). */
const ITALIAN_FONT_FAMILIES: Record<string, { display: string; body: string }> = {
  playfair: {
    display: "'Playfair Display', serif",
    body: "'Cormorant Garamond', serif",
  },
  cormorant: {
    display: "'Cormorant Garamond', serif",
    body: "'Cormorant Garamond', serif",
  },
  bodoni: {
    display: "'Bodoni Moda', serif",
    body: "'Bodoni Moda', serif",
  },
  'eb-garamond': {
    display: "'EB Garamond', serif",
    body: "'EB Garamond', serif",
  },
  lora: {
    display: "'Lora', serif",
    body: "'Lora', serif",
  },
  cinzel: {
    display: "'Cinzel', serif",
    body: "'Cormorant Garamond', serif",
  },
};

interface ItalianFoodTemplateProps {
  restaurant: {
    showAppMenuQrBranding?: boolean;
    tenantPlan?: string | null;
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
    primaryColor?: string;
    secondaryColor?: string;
    templateConfig?: Record<string, unknown>;
  };
  menuList: Array<{ id: string; name: string; slug: string; description?: string }>;
  selectedMenu: {
    id: string;
    name: string;
    slug: string;
    description?: string;
    sections: Array<{
      id: string;
      name: string;
      items: Array<{
        id: string;
        name: string;
        description?: string;
        prices: Array<{ currency: string; label?: string; amount: number }>;
        icons: string[];
        photos?: string[];
        highlighted?: boolean;
      }>;
    }>;
  } | null;
  onMenuSelect: (menuSlug: string) => void;
  formatPrice: (price: { currency: string; label?: string; amount: number }) => string;
  formatWhatsAppForLink: (whatsapp: string, country?: string) => string;
  iconLabels: { [key: string]: string };
  menuLocales?: TemplateMenuLocalesProps;
}

const ItalianFoodTemplate: React.FC<ItalianFoodTemplateProps> = ({
  restaurant,
  menuList,
  selectedMenu,
  onMenuSelect,
  formatPrice,
  formatWhatsAppForLink,
  iconLabels,
  menuLocales,
}) => {
  // Colores fijos de la bandera italiana - no personalizables
  const primaryColor = '#009246';
  const secondaryColor = '#CE2B37';
  const whiteColor = '#FFFFFF';
  const tc = restaurant.templateConfig || {};
  const fontKey =
    tc.googleFont === 'default' || (typeof tc.googleFont === 'string' && tc.googleFont !== '')
      ? 'playfair'
      : typeof tc.fontFamily === 'string'
        ? tc.fontFamily
        : 'playfair';
  const fonts = ITALIAN_FONT_FAMILIES[fontKey] ?? ITALIAN_FONT_FAMILIES.playfair!;
  const displayFont = fonts.display;
  const bodyFont = fonts.body;
  const recommendedLabel = recommendedProductLabelForLocale(menuLocales?.value);
  const footerLabels = templateFooterLabelsForLocale(menuLocales?.value);
  const featuredAccentStyle = { '--tpl-featured-accent': primaryColor } as React.CSSProperties;
  const fontScaleStyle = templateFontScaleStyle(tc);

  // Función para separar el símbolo de la moneda del precio
  const formatPriceWithSeparatedSymbol = (price: { currency: string; label?: string; amount: number }) => {
    const formattedPrice = formatPrice(price);
    // Si el precio empieza con un símbolo ($, €, etc.) seguido de un espacio, separarlo
    const match = formattedPrice.match(/^([$€£¥]|EUR|ARS|USD|MXN|CLP|COP|PEN|BRL|UYU|PYG|BOB|VES)\s+(.+)$/);
    if (match) {
      return { symbol: match[1], amount: match[2] };
    }
    // Si no hay separación clara, intentar separar el primer carácter o palabra
    const parts = formattedPrice.split(/\s+/);
    if (parts.length >= 2) {
      return { symbol: parts[0], amount: parts.slice(1).join(' ') };
    }
    // Si no se puede separar, devolver todo como amount
    return { symbol: '', amount: formattedPrice };
  };

  const containerStyle = {
    minHeight: '100vh',
    width: '100%',
    backgroundImage: `url('${preferredImageSrc('/templates/italianfood/images/pattern-italian-food.jpg')}')`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed',
    position: 'relative' as const,
  };

  return (
    <>
      <TemplateFonts googleFontsHref={ITALIAN_FOOD_FONTS_HREF} />
      <TemplateGoogleFont templateConfig={restaurant.templateConfig} />
    <div
      className="template-italianfood restaurant-container"
      style={{ ...containerStyle, ...fontScaleStyle }}
    >
      {/* Overlay para mejorar contraste */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(255, 255, 255, 0.5)',
        zIndex: 1,
        pointerEvents: 'none'
      }} />
      {/* Contenido con z-index superior */}
      <div style={{ position: 'relative', zIndex: 2 }}>
      <style jsx>{`
        .template-italianfood .menu-item-card {
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
        }
      `}</style>
      {/* Cover Image */}
      <div
        className="template-italianfood italian-cover"
        data-ve-hit="cover"
        style={{ width: '100%', height: '400px', overflow: 'hidden', position: 'relative' }}
      >
        <OptimizedPicture
          src={restaurant.coverUrl || '/templates/italianfood/images/pattern-italian-food.jpg'}
          alt={restaurant.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '80px',
          background: `linear-gradient(to top, #009246, transparent)`,
          opacity: 0.4
        }} />
      </div>

      {/* Restaurant Info - Contenedor con fondo blanco */}
      <div
        className="template-italianfood italian-food-intro-panel"
        style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: '40px 30px', position: 'relative', zIndex: 2, backgroundColor: 'white', borderRadius: '12px', marginBottom: '20px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }}
      >
        <div style={{ 
          display: 'flex', 
          alignItems: 'flex-start', 
          gap: '30px', 
          flexWrap: 'wrap', 
          marginBottom: '40px',
          justifyContent: 'flex-start'
        }}
        className="template-italianfood restaurant-info-container"
        >
          {restaurant.logoUrl && (
            <div
              style={{
              flexShrink: 0
            }}
            className="template-italianfood logo-container-mobile"
            data-ve-hit="logo"
            >
              <OptimizedPicture 
                src={restaurant.logoUrl} 
                alt={restaurant.name}
                style={{ 
                  width: '280px', 
                  height: '280px', 
                  objectFit: 'cover',
                  borderRadius: '50%',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                  border: `4px solid #009246`
                }}
              />
            </div>
          )}
          <div className="template-italianfood restaurant-info-text">
            <h1 style={{ 
              fontWeight: '700', 
              marginBottom: '12px', 
              marginTop: 0,
              color: '#009246',
              lineHeight: '1.2',
              fontStyle: 'italic',
              fontFamily: displayFont,
            }}
            className="template-italianfood restaurant-name-mobile"
            >
              {restaurant.name}
            </h1>
            {restaurant.description && (
              <div 
                className="template-italianfood italian-restaurant-description"
                dangerouslySetInnerHTML={{ 
                  __html: restaurant.description
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\n/g, '<br />')
                }}
                style={{ 
                  lineHeight: '1.45', 
                  color: '#5a5a5a',
                  fontStyle: 'italic',
                  fontFamily: bodyFont
                }}
              />
            )}
          </div>
        </div>

        {menuLocales ? (
          <div className="italian-food-locale-strip">
            <MenuLanguageSwitcher {...menuLocales} gourmetFontFamily={displayFont} />
          </div>
        ) : null}

        {/* Menu Tabs */}
        {menuList.length > 0 && (
          <div className="mb-5" style={{ marginBottom: '40px' }}>
            <div className="d-flex flex-wrap gap-2" style={{ gap: '12px', justifyContent: 'center' }}>
              {menuList.map((menu) => (
                <button
                  key={menu.id}
                  onClick={() => onMenuSelect(menu.slug)}
                  className={`btn ${selectedMenu?.slug === menu.slug ? 'menu-tab-btn' : 'menu-tab-btn-outline'}`}
                  style={{
                    borderRadius: '8px',
                    padding: '12px 28px',
                    fontSize: '1.05rem',
                    fontWeight: selectedMenu?.slug === menu.slug ? '600' : '500',
                    transition: 'all 0.3s ease',
                    boxShadow: selectedMenu?.slug === menu.slug ? '0 4px 12px rgba(0,0,0,0.15)' : 'none',
                    border: selectedMenu?.slug === menu.slug ? 'none' : `2px solid #009246`,
                    color: selectedMenu?.slug === menu.slug ? 'white' : '#009246',
                    background: selectedMenu?.slug === menu.slug ? '#009246' : 'transparent',
                    fontStyle: 'italic',
                    fontFamily: displayFont
                  }}
                >
                  {menu.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Index - Botones de secciones dentro del contenedor blanco */}
        {selectedMenu && selectedMenu.sections.length > 1 && (
          <div className="mb-5 italian-food-section-nav" style={{
            padding: '24px 0 0',
            marginBottom: 0,
          }}>
            <div className="d-flex flex-wrap gap-2" style={{ justifyContent: 'center', gap: '10px' }}>
              {selectedMenu.sections.map((section) => (
                <a
                  key={section.id}
                  href={`#section-${section.id}`}
                  className="section-nav-link"
                  data-ve-hit="section"
                  data-section-id={section.id}
                  style={{ 
                    borderRadius: '8px',
                    background: 'transparent',
                    color: '#CE2B37',
                    border: `2px solid #CE2B37`,
                    padding: '10px 20px',
                    fontSize: '0.95rem',
                    fontWeight: '500',
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    display: 'inline-block',
                    fontStyle: 'italic',
                    fontFamily: displayFont
                  }}
                >
                  {section.name}
                </a>
              ))}
            </div>
          </div>
        )}
        </div>

        {/* Menu Sections - Fuera del contenedor blanco con fondo transparente */}
        {selectedMenu && (
          <div className="mt-4" style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 2, padding: '10px' }}>

            {/* Menu Sections */}
            {selectedMenu.sections.map((section) => {
              const { featuredItems, regularItems } = splitHighlightedItems(section.items);
              const renderItalianCard = (item: (typeof section.items)[number], featured: boolean) => (
                <div
                  className={`template-italianfood menu-item-card${featured ? ' tpl-featured-card' : ''}`}
                  data-ve-hit="product"
                  data-item-id={item.id}
                  style={{
                  background: 'white',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                  transition: 'all 0.3s ease',
                  height: 'auto',
                  minHeight: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  borderLeft: `3px solid #009246`
                }}>
                  {featured ? <p className="tpl-featured-label" style={{ padding: '16px 16px 0', margin: 0 }}>{recommendedLabel}</p> : null}
                  {item.photos && item.photos.length > 0 && (
                    <div style={{ width: '100%', height: '220px', overflow: 'hidden' }}>
                      <OptimizedPicture
                        src={item.photos[0]}
                        alt={item.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  )}
                  <div style={{ padding: '16px', flexGrow: 0, display: 'flex', flexDirection: 'column', background: 'white', height: 'auto', minHeight: 'auto' }}>
                    <h3 className="template-italianfood menu-item-name" style={{
                      fontWeight: '600',
                      marginBottom: '8px',
                      marginTop: 0,
                      color: '#2c3e50',
                      lineHeight: '1.3',
                      fontStyle: 'italic',
                      fontFamily: displayFont
                    }}>
                      {item.name}
                    </h3>
                    {item.description && (
                      <p className="template-italianfood menu-item-description" style={{
                        color: '#6c757d',
                        lineHeight: '1.45',
                        marginBottom: item.icons.length > 0 ? '12px' : '16px',
                        marginTop: 0,
                        paddingTop: 0,
                        paddingBottom: 0,
                        flexGrow: 0,
                        height: 'auto',
                        minHeight: 'auto',
                        fontStyle: 'italic',
                        fontFamily: bodyFont
                      }}>
                        {item.description}
                      </p>
                    )}
                    {item.icons.length > 0 && (
                      <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginBottom: '16px',
                        marginTop: 0,
                        width: 'auto',
                        alignItems: 'flex-start'
                      }}>
                        {item.icons.map((icon) => (
                          <span
                            key={icon}
                            className="template-italianfood menu-item-icon"
                            title={iconLabels[icon] || icon}
                            style={{
                              padding: '4px 10px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '500',
                              border: `1px solid rgba(206, 43, 55, 0.3)`,
                              background: `rgba(206, 43, 55, 0.15)`,
                              color: '#CE2B37',
                              display: 'inline-block',
                              lineHeight: '1.2',
                              boxShadow: 'none',
                              fontStyle: 'normal',
                              margin: 0,
                              height: 'auto',
                              minHeight: 'auto',
                              verticalAlign: 'baseline',
                              width: 'auto',
                              flex: '0 0 auto'
                            }}
                          >
                            {iconLabels[icon] || icon}
                          </span>
                        ))}
                      </div>
                    )}
                    <div style={{
                      marginTop: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      alignItems: 'flex-start',
                      paddingTop: '16px',
                      borderTop: `1px solid #f0f0f0`
                    }}>
                      {item.prices.map((price, idx) => {
                        const { symbol, amount } = formatPriceWithSeparatedSymbol(price);
                        return (
                          <span
                            key={idx}
                            className="template-italianfood menu-item-price"
                            style={{
                              fontWeight: '700',
                              color: '#000000',
                              display: 'inline-block',
                              lineHeight: '1.2',
                              whiteSpace: 'nowrap',
                              margin: 0,
                              padding: 0,
                              height: 'auto',
                              minHeight: 'auto',
                              fontStyle: 'italic',
                              fontFamily: displayFont,
                              verticalAlign: 'baseline'
                            }}
                          >
                            {price.label && <span className="template-italianfood menu-item-price-label" style={{ color: '#6c757d', marginRight: '6px', fontWeight: '500', fontStyle: 'normal' }}>{price.label}:</span>}
                            {symbol && <span className="template-italianfood menu-item-price-symbol" style={{ marginRight: '4px', verticalAlign: 'baseline' }}>{symbol}</span>}
                            <span className="template-italianfood menu-item-price-amount" style={{ verticalAlign: 'baseline' }}>{amount}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );

              return (
              <div key={section.id} id={`section-${section.id}`} className="template-italianfood menu-section" data-ve-hit="section" data-section-id={section.id} style={{ scrollMarginTop: '60px', marginBottom: '48px', paddingTop: '30px', paddingBottom: '30px', paddingLeft: '20px', paddingRight: '20px', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }}>
                <h2 className="template-italianfood menu-section-title" data-ve-hit="section" data-section-id={section.id} style={{
                  fontWeight: '700',
                  marginBottom: '32px',
                  marginTop: 0,
                  paddingTop: 0,
                  paddingBottom: '12px',
                  borderBottom: '3px solid transparent',
                  borderImage: 'repeating-linear-gradient(90deg, #009246 0px, #009246 12px, #FFFFFF 12px, #FFFFFF 24px, #CE2B37 24px, #CE2B37 36px) 1',
                  fontStyle: 'italic',
                  fontFamily: displayFont,
                  lineHeight: '1.2',
                  height: 'auto',
                  minHeight: 'auto'
                }}>
                  {section.name}
                </h2>
                {featuredItems.length > 0 ? (
                  <div
                    className="template-italianfood italian-products-grid italian-products-grid--featured"
                    style={featuredAccentStyle}
                  >
                    {featuredItems.map((item) => (
                      <div key={item.id}>{renderItalianCard(item, true)}</div>
                    ))}
                  </div>
                ) : null}
                {regularItems.length > 0 ? (
                  <div className="template-italianfood italian-products-grid">
                    {regularItems.map((item) => (
                      <div key={item.id}>{renderItalianCard(item, false)}</div>
                    ))}
                  </div>
                ) : null}
              </div>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <footer className="template-italianfood footer mt-5" data-ve-hit="footer" style={{ 
          padding: '24px 20px', 
          color: '#000000', 
          backgroundColor: '#fafafa',
          marginTop: '20px', 
          width: '100%', 
          minHeight: 'auto', 
          height: 'auto',
          position: 'relative',
          borderTop: '3px solid transparent',
          borderImage: 'repeating-linear-gradient(90deg, #009246 0px, #009246 12px, #FFFFFF 12px, #FFFFFF 24px, #CE2B37 24px, #CE2B37 36px) 1'
        }}>
          <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: 0 }}>
            <div className="row" style={{ margin: 0 }}>
              <div className="col-md-6" style={{ padding: '0 12px' }}>
                <h4 style={{ marginBottom: '12px', marginTop: 0, fontWeight: '600', fontStyle: 'italic', fontFamily: displayFont, fontSize: '1.15rem', lineHeight: '1.3', color: '#000000' }}>{restaurant.name}</h4>
                {restaurant.address && (
                  <p style={{ marginBottom: '8px', marginTop: 0, fontSize: '0.9rem', lineHeight: '1.4', color: '#000000' }}>
                    <strong>📍 {footerLabels.address}:</strong> {restaurant.address}
                  </p>
                )}
              </div>
              <div className="col-md-6" style={{ padding: '0 12px' }}>
                <h5 style={{ marginBottom: '12px', marginTop: 0, fontWeight: '600', fontStyle: 'italic', fontFamily: displayFont, fontSize: '1rem', lineHeight: '1.3', color: '#000000' }}>Contacto</h5>
                {restaurant.phone && (
                  <p style={{ marginBottom: '8px', marginTop: 0, fontSize: '0.9rem', lineHeight: '1.4', color: '#000000' }}>
                    <strong>📞 {footerLabels.phone}:</strong>{' '}
                    <a href={`tel:${restaurant.phone.split('|')[0]?.trim() ?? ''}`} rel={FOOTER_REL_CONTACT} style={{ color: '#000000', textDecoration: 'underline' }}>
                      {restaurant.phone.split('|')[0]?.trim() ?? ''}
                    </a>
                  </p>
                )}
                {restaurant.whatsapp && (
                  <p style={{ marginBottom: '8px', marginTop: 0, fontSize: '0.9rem', lineHeight: '1.4', color: '#000000' }}>
                    <strong>💬 WhatsApp:</strong>{' '}
                    <a 
                      href={`https://wa.me/${formatWhatsAppForLink(restaurant.whatsapp, restaurant.country)}`}
                      target="_blank"
                      rel={FOOTER_REL_EXTERNAL}
                      style={{ color: '#000000', textDecoration: 'underline' }}
                    >
                      {restaurant.whatsapp}
                    </a>
                  </p>
                )}
                {restaurant.email && (
                  <p style={{ marginBottom: '8px', marginTop: 0, fontSize: '0.9rem', lineHeight: '1.4', color: '#000000' }}>
                    <strong>✉️ Email:</strong>{' '}
                    <a href={`mailto:${restaurant.email}`} rel={FOOTER_REL_CONTACT} style={{ color: '#000000', textDecoration: 'underline' }}>
                      {restaurant.email}
                    </a>
                  </p>
                )}
                {restaurant.website && (
                  <p style={{ marginBottom: '0', marginTop: 0, fontSize: '0.9rem', lineHeight: '1.4', color: '#000000' }}>
                    <strong>🌐 Web:</strong>{' '}
                    <a 
                      href={restaurant.website.startsWith('http') ? restaurant.website : `https://${restaurant.website}`}
                      target="_blank"
                      rel={footerWebsiteRel(false)}
                      style={{ color: '#000000', textDecoration: 'underline' }}
                    >
                      {restaurant.website}
                    </a>
                  </p>
                )}
              </div>
            </div>
          </div>
          {shouldShowAppMenuQrBranding(restaurant) && (
            <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid rgba(0,0,0,0.1)', textAlign: 'center', fontSize: '0.8rem', color: '#555' }}>
              Menú creado con{' '}
              <a href="https://appmenuqr.com" target="_blank" rel={FOOTER_REL_APPMENUQR} style={{ color: '#555', textDecoration: 'underline' }}>appmenuqr.com</a>
            </div>
          )}
        </footer>
      </div>
    </div>
    </>
  );
};

export default ItalianFoodTemplate;

