import React from 'react';
import OptimizedPicture from '../../components/OptimizedPicture';
import {
  FOOTER_REL_APPMENUQR,
  FOOTER_REL_CONTACT,
  FOOTER_REL_EXTERNAL,
  footerWebsiteRel,
} from '../../lib/template-footer-link-rel';
import { shouldShowAppMenuQrBranding } from '../../lib/appmenuqr-branding';
import Link from 'next/link';
import MenuLanguageSwitcher, { type TemplateMenuLocalesProps } from '../../components/MenuLanguageSwitcher';
import { recommendedProductLabelForLocale, splitHighlightedItems } from '../../lib/highlighted-menu-items';
import { templateFooterLabelsForLocale } from '../../lib/template-footer-labels';
import TemplateGoogleFont from '../../components/TemplateGoogleFont';
import { templateFontScale, templateFontScaleStyle } from '../../lib/template-font-scale';

interface ClassicTemplateProps {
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
  /** Selector de idioma del menú (mismo estilo que pestañas de menú) */
  menuLocales?: TemplateMenuLocalesProps;
}

const ClassicTemplate: React.FC<ClassicTemplateProps> = ({
  restaurant,
  menuList,
  selectedMenu,
  onMenuSelect,
  formatPrice,
  formatWhatsAppForLink,
  iconLabels,
  menuLocales,
}) => {
  const primaryColor = restaurant.primaryColor || '#007bff';
  const secondaryColor = restaurant.secondaryColor || '#0056b3';
  const tc = restaurant.templateConfig || {};
  const showCover = tc.showCoverImage !== false;
  const showLogo = tc.showLogo !== false;
  const showName = tc.showRestaurantName !== false;
  const showDescription = tc.showRestaurantDescription !== false;
  const phoneDisplay = (restaurant.phone || '').replace(/\s*\|\s*WhatsApp:.*$/i, '').trim();
  const recommendedLabel = recommendedProductLabelForLocale(menuLocales?.value);
  const footerLabels = templateFooterLabelsForLocale(menuLocales?.value);
  const featuredAccentStyle = { '--tpl-featured-accent': primaryColor } as React.CSSProperties;
  const fontScaleStyle = templateFontScaleStyle(tc);
  const sectionTitleFontSize = `calc(2rem * ${templateFontScale(tc.sectionTitleFontSize)})`;

  type MenuItem = NonNullable<ClassicTemplateProps['selectedMenu']>['sections'][number]['items'][number];

  const renderMenuItem = (item: MenuItem, featured: boolean) => (
    <div
      key={item.id}
      className={`template-classic menu-item${featured ? ' classic-menu-item--featured' : ''}`}
      data-ve-hit="product"
      data-item-id={item.id}
    >
      <div className="classic-menu-item-inner">
        <div style={{ flex: 1, minWidth: '250px' }}>
          {featured ? <p className="tpl-featured-label">{recommendedLabel}</p> : null}
          <div className="template-classic menu-item-name">{item.name}</div>
          {item.description && (
            <div className="template-classic menu-item-description">{item.description}</div>
          )}
          {item.icons.length > 0 && (
            <div className="template-classic menu-item-icons" style={{ marginTop: '12px' }}>
              {item.icons.map((icon) => (
                <span
                  key={icon}
                  className="template-classic menu-item-icon"
                  title={iconLabels[icon] || icon}
                >
                  {iconLabels[icon] || icon}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="template-classic classic-menu-item-prices" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', minWidth: '120px' }}>
          {item.prices.map((price, idx) => (
            <span
              key={idx}
              className="template-classic classic-menu-item-price-badge"
              style={{
                background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                color: 'white',
                fontWeight: '700',
                padding: '8px 16px',
                borderRadius: '25px',
                boxShadow: `0 2px 8px ${primaryColor}40`,
                whiteSpace: 'nowrap',
              }}
            >
              {price.label && <span className="classic-menu-item-price-label">{price.label}: </span>}
              {formatPrice(price)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="template-classic restaurant-container" style={{ 
      minHeight: '100vh', 
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      ...fontScaleStyle,
    }}>
      <TemplateGoogleFont templateConfig={restaurant.templateConfig} />
      <style jsx>{`
        .template-classic {
          --primary-color: ${primaryColor};
          --secondary-color: ${secondaryColor};
        }
        .template-classic .restaurant-header {
          background: linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%);
        }
        .template-classic .menu-section-title,
        .template-classic h2.menu-section-title {
          color: ${primaryColor};
          border-bottom-color: ${primaryColor};
          font-size: ${sectionTitleFontSize} !important;
        }
        .template-classic .menu-item-name {
          color: ${secondaryColor};
        }
        .template-classic .menu-item-price {
          color: ${secondaryColor};
        }
        .template-classic .menu-item-icon {
          background: ${primaryColor}15;
          color: ${secondaryColor};
          border-color: ${primaryColor}40;
        }
        .template-classic .menu-tab-btn {
          background: ${primaryColor};
          border-color: ${primaryColor};
        }
        .template-classic .menu-tab-btn:hover {
          background: ${secondaryColor};
          border-color: ${secondaryColor};
        }
        .template-classic .menu-tab-btn-outline {
          border-color: ${primaryColor};
          color: ${primaryColor};
        }
        .template-classic .menu-tab-btn-outline:hover {
          background: ${primaryColor};
          color: white;
        }
        .template-classic .footer {
          background: linear-gradient(135deg, ${secondaryColor} 0%, ${primaryColor} 100%);
        }
        @media (max-width: 767.98px) {
          .template-classic .classic-footer-contact {
            margin-top: 20px;
          }
        }
      `}</style>

      <div className="template-classic classic-main-content">
        {/* Cover Image */}
        {showCover && restaurant.coverUrl && (
          <div className="template-classic classic-cover-wrapper mb-4" data-ve-hit="cover">
            <OptimizedPicture
              src={restaurant.coverUrl}
              alt={restaurant.name}
              style={{ width: '100%', height: '300px', objectFit: 'cover' }}
            />
          </div>
        )}

        {/* Restaurant Info */}
        <div className="mb-5">
          <div className="text-center mb-4" style={{ marginTop: '40px' }}>
            {showLogo && restaurant.logoUrl && (
              <OptimizedPicture
                className="template-classic classic-logo"
                data-ve-hit="logo"
                src={restaurant.logoUrl}
                alt={restaurant.name}
                style={{ maxWidth: '300px', maxHeight: '300px', marginBottom: '20px' }}
              />
            )}
            {showName && <h1 className="classic-restaurant-name" style={{ color: secondaryColor, marginBottom: '15px' }}>{restaurant.name}</h1>}
          </div>
          {showDescription && restaurant.description && (
            <div 
              className="classic-restaurant-description"
              dangerouslySetInnerHTML={{ __html: restaurant.description.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br />') }}
              style={{ color: '#6c757d', textAlign: 'center', marginBottom: '40px', maxWidth: '1200px', margin: '0 auto 40px auto', padding: '0 20px' }}
            />
          )}
        </div>

        {menuLocales && <MenuLanguageSwitcher {...menuLocales} />}

        {/* Menu Tabs */}
        {menuList.length > 0 && (
          <div className="mb-5" style={{ marginTop: '30px', marginBottom: '40px' }}>
            <div className="d-flex flex-wrap gap-2" style={{ gap: '10px', justifyContent: 'center' }}>
              {menuList.map((menu) => (
                <button
                  key={menu.id}
                  onClick={() => onMenuSelect(menu.slug)}
                  className={`btn ${selectedMenu?.slug === menu.slug ? 'menu-tab-btn' : 'menu-tab-btn-outline'}`}
                  style={{
                    borderRadius: '25px',
                    padding: '10px 24px',
                    fontSize: '0.95rem',
                    fontWeight: selectedMenu?.slug === menu.slug ? '600' : '500',
                    transition: 'all 0.3s ease',
                    boxShadow: selectedMenu?.slug === menu.slug ? `0 4px 12px ${primaryColor}50` : 'none',
                    border: selectedMenu?.slug === menu.slug ? 'none' : `2px solid ${primaryColor}`,
                    color: selectedMenu?.slug === menu.slug ? 'white' : primaryColor,
                    background: selectedMenu?.slug === menu.slug ? primaryColor : 'transparent',
                  }}
                >
                  {menu.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Selected Menu Content */}
        {selectedMenu && (
          <div className="mt-4">
            {/* Navigation Index */}
            {selectedMenu.sections.length > 1 && (
              <div className="mb-5 classic-section-nav-wrap">
                <nav className="classic-section-nav" aria-label="Secciones del menú">
                  {selectedMenu.sections.map((section) => (
                    <a
                      key={section.id}
                      href={`#section-${section.id}`}
                      className="classic-section-nav-link"
                      data-ve-hit="section"
                      data-section-id={section.id}
                    >
                      {section.name}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            {/* Menu Sections */}
            {selectedMenu.sections.map((section) => {
              const { featuredItems, regularItems } = splitHighlightedItems(section.items);
              return (
              <div key={section.id} id={`section-${section.id}`} className="template-classic menu-section" data-ve-hit="section" data-section-id={section.id} style={{ scrollMarginTop: '80px' }}>
                <h2
                  className="template-classic menu-section-title"
                  data-ve-hit="section"
                  data-section-id={section.id}
                  style={{ fontSize: sectionTitleFontSize }}
                >
                  {section.name}
                </h2>
                <div className="menu-items-container">
                  {featuredItems.length > 0 ? (
                    <div className="tpl-featured-block" style={featuredAccentStyle}>
                      {featuredItems.map((item) => renderMenuItem(item, true))}
                    </div>
                  ) : null}
                  {regularItems.map((item) => renderMenuItem(item, false))}
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="template-classic footer mt-5" data-ve-hit="footer" style={{ padding: '40px 40px', color: 'white', marginTop: 'auto', width: '100%' }}>
        <div style={{ width: '100%', maxWidth: '100%' }}>
          <div className="row">
            <div className="col-md-6">
              {showName && <h4 style={{ marginBottom: '20px' }}>{restaurant.name}</h4>}
              {restaurant.address && (
                <p style={{ marginBottom: '10px', opacity: 0.9 }}>
                  <strong>📍 {footerLabels.address}:</strong> {restaurant.address}
                </p>
              )}
            </div>
            <div className="col-md-6 classic-footer-contact">
              <h5 style={{ marginBottom: '15px' }}>Contacto</h5>
              {phoneDisplay && (
                <p style={{ marginBottom: '8px', opacity: 0.9 }}>
                  <strong>📞 {footerLabels.phone}:</strong> {phoneDisplay}
                </p>
              )}
              {restaurant.whatsapp && (
                <p style={{ marginBottom: '8px', opacity: 0.9 }}>
                  <strong>💬 WhatsApp:</strong>{' '}
                  <a 
                    href={`https://wa.me/${formatWhatsAppForLink(restaurant.whatsapp, restaurant.country)}`}
                    target="_blank"
                    rel={FOOTER_REL_EXTERNAL}
                    style={{ color: 'white', textDecoration: 'underline' }}
                  >
                    {restaurant.whatsapp}
                  </a>
                </p>
              )}
              {restaurant.email && (
                <p style={{ marginBottom: '8px', opacity: 0.9 }}>
                  <strong>✉️ Email:</strong>{' '}
                  <a href={`mailto:${restaurant.email}`} rel={FOOTER_REL_CONTACT} style={{ color: 'white', textDecoration: 'underline' }}>
                    {restaurant.email}
                  </a>
                </p>
              )}
              {restaurant.website && (
                <p style={{ marginBottom: '0', opacity: 0.9 }}>
                  <strong>🌐 Web:</strong>{' '}
                  <a 
                    href={restaurant.website.startsWith('http') ? restaurant.website : `https://${restaurant.website}`}
                    target="_blank"
                    rel={FOOTER_REL_EXTERNAL}
                    style={{ color: 'white', textDecoration: 'underline' }}
                  >
                    {restaurant.website}
                  </a>
                </p>
              )}
            </div>
          </div>
          {shouldShowAppMenuQrBranding(restaurant) && (
            <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.25)', textAlign: 'center', fontSize: '0.8rem', opacity: 0.9 }}>
              Menú creado con{' '}
              <a href="https://appmenuqr.com" target="_blank" rel={FOOTER_REL_APPMENUQR} style={{ color: 'white', textDecoration: 'underline' }}>appmenuqr.com</a>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
};

export default ClassicTemplate;

