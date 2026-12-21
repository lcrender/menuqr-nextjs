import React from 'react';
import OptimizedPicture from '../../components/OptimizedPicture';
import MenuLanguageSwitcher, { type TemplateMenuLocalesProps } from '../../components/MenuLanguageSwitcher';
import { recommendedProductLabelForLocale, splitHighlightedItems } from '../../lib/highlighted-menu-items';
import { templateFooterLabelsForLocale } from '../../lib/template-footer-labels';
import TemplateGoogleFont from '../../components/TemplateGoogleFont';
import { templateFontScaleStyle } from '../../lib/template-font-scale';
import {
  FOOTER_REL_APPMENUQR,
  FOOTER_REL_CONTACT,
  FOOTER_REL_EXTERNAL,
  footerWebsiteRel,
} from '../../lib/template-footer-link-rel';
import { shouldShowAppMenuQrBranding } from '../../lib/appmenuqr-branding';

interface MinimalistTemplateProps {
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

const MinimalistTemplate: React.FC<MinimalistTemplateProps> = ({
  restaurant,
  menuList,
  selectedMenu,
  onMenuSelect,
  formatPrice,
  formatWhatsAppForLink,
  iconLabels,
  menuLocales,
}) => {
  const primaryColor = restaurant.primaryColor || '#667eea';
  const secondaryColor = restaurant.secondaryColor || '#764ba2';
  const tc = restaurant.templateConfig || {};
  const showCover = tc.showCoverImage !== false;
  const showLogo = tc.showLogo !== false;
  const showName = tc.showRestaurantName !== false;
  const showDescription = tc.showRestaurantDescription !== false;
  const recommendedLabel = recommendedProductLabelForLocale(menuLocales?.value);
  const footerLabels = templateFooterLabelsForLocale(menuLocales?.value);
  const featuredAccentStyle = { '--tpl-featured-accent': primaryColor } as React.CSSProperties;
  const fontScaleStyle = templateFontScaleStyle(tc);

  type MenuItem = NonNullable<MinimalistTemplateProps['selectedMenu']>['sections'][number]['items'][number];

  const renderMenuItem = (item: MenuItem, featured: boolean) => (
    <div
      key={item.id}
      className={`template-minimalist menu-item${featured ? ' minimalist-menu-item--featured' : ''}`}
      data-ve-hit="product"
      data-item-id={item.id}
    >
      <div className="minimalist-menu-item-inner">
        <div style={{ flex: 1, minWidth: '250px' }}>
          {featured ? <p className="tpl-featured-label">{recommendedLabel}</p> : null}
          <div className="template-minimalist menu-item-name">{item.name}</div>
          {item.description && (
            <div className="template-minimalist menu-item-description">{item.description}</div>
          )}
          {item.icons.length > 0 && (
            <div className="template-minimalist menu-item-icons" style={{ marginTop: '12px' }}>
              {item.icons.map((icon) => (
                <span
                  key={icon}
                  className="template-minimalist menu-item-icon"
                  title={iconLabels[icon] || icon}
                >
                  {iconLabels[icon] || icon}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="template-minimalist minimalist-menu-item-prices" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', minWidth: '120px' }}>
          {item.prices.map((price, idx) => (
            <span key={idx} className="template-minimalist menu-item-price">
              {price.label && <span style={{ fontSize: '0.85rem', opacity: 0.8 }}>{price.label}: </span>}
              {formatPrice(price)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="template-minimalist restaurant-container"
      style={{ minHeight: '100vh', width: '100%', ...fontScaleStyle }}
    >
      <TemplateGoogleFont templateConfig={restaurant.templateConfig} />
      <style jsx>{`
        .template-minimalist {
          --primary-color: ${primaryColor};
          --secondary-color: ${secondaryColor};
        }
        .template-minimalist .restaurant-header {
          background: linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%);
        }
        .template-minimalist .menu-section-title::after {
          background: linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 100%);
        }
        .template-minimalist .menu-item-price {
          color: ${primaryColor};
        }
        .template-minimalist .menu-tab-btn {
          background: ${primaryColor};
          border-color: ${primaryColor};
        }
        .template-minimalist .menu-tab-btn:hover {
          background: ${secondaryColor};
          border-color: ${secondaryColor};
        }
        .template-minimalist .menu-tab-btn-outline {
          border-color: ${primaryColor};
          color: ${primaryColor};
        }
        .template-minimalist .menu-tab-btn-outline:hover {
          background: ${primaryColor};
          color: white;
        }
      `}</style>

      <div className="template-minimalist minimalist-main-content">
        {/* Cover Image (si la plantilla la muestra) */}
        {showCover && restaurant.coverUrl && (
          <div
            className="template-minimalist minimalist-cover"
            data-ve-hit="cover"
            style={{ width: '100%', marginBottom: '24px', borderRadius: '12px', overflow: 'hidden' }}
          >
            <OptimizedPicture src={restaurant.coverUrl} alt={restaurant.name} style={{ width: '100%', height: '280px', objectFit: 'cover' }} />
          </div>
        )}
        {/* Restaurant Info */}
        <div className="mb-5">
          <div className="text-center mb-4">
            {showLogo && restaurant.logoUrl && (
              <OptimizedPicture
                className="template-minimalist minimalist-logo"
                data-ve-hit="logo"
                src={restaurant.logoUrl}
                alt={restaurant.name}
                style={{ maxWidth: '300px', maxHeight: '300px', marginBottom: '20px' }}
              />
            )}
            {showName && (
              <h1 className="template-minimalist minimalist-restaurant-name">{restaurant.name}</h1>
            )}
          </div>
          {showDescription && restaurant.description && (
            <div
              className="template-minimalist minimalist-restaurant-description"
              dangerouslySetInnerHTML={{ __html: restaurant.description.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br />') }}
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
                    fontWeight: selectedMenu?.slug === menu.slug ? '400' : '300',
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
              <div className="mb-5" style={{ 
                background: 'transparent',
                borderRadius: '0',
                border: 'none',
                padding: '0',
                borderBottom: `2px solid ${primaryColor}20`,
                paddingTop: '30px',
                paddingBottom: '30px',
                marginTop: '30px',
                marginBottom: '40px'
              }}>
                <div
                  className="d-flex gap-3"
                  style={{
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  {selectedMenu.sections.map((section) => (
                    <a
                      key={section.id}
                      href={`#section-${section.id}`}
                      data-ve-hit="section"
                      data-section-id={section.id}
                      style={{ 
                        borderRadius: '30px',
                        background: 'transparent',
                        color: primaryColor,
                        border: `2px solid ${primaryColor}`,
                        padding: '10px 24px',
                        fontSize: '0.9rem',
                        fontWeight: '300',
                        textDecoration: 'none',
                        transition: 'all 0.3s ease',
                        display: 'inline-block',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = primaryColor;
                        e.currentTarget.style.color = 'white';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = `0 4px 12px ${primaryColor}40`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = primaryColor;
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      {section.name}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Menu Sections */}
            {selectedMenu.sections.map((section) => {
              const { featuredItems, regularItems } = splitHighlightedItems(section.items);
              return (
              <div key={section.id} id={`section-${section.id}`} className="template-minimalist menu-section" data-ve-hit="section" data-section-id={section.id} style={{ scrollMarginTop: '80px' }}>
                <h2 className="template-minimalist menu-section-title" data-ve-hit="section" data-section-id={section.id}>{section.name}</h2>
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
      <footer className="template-minimalist footer mt-5 minimalist-footer" data-ve-hit="footer" style={{ width: '100%' }}>
        <div style={{ width: '100%', maxWidth: '100%' }}>
          <div className="row">
            <div className="col-md-6">
              {showName && <h4 style={{ marginBottom: '20px' }}>{restaurant.name}</h4>}
              {restaurant.address && (
                <p style={{ marginBottom: '10px', color: '#555' }}>
                  <strong>{footerLabels.address}:</strong> {restaurant.address}
                </p>
              )}
            </div>
            <div className="col-md-6">
              <h5 style={{ marginBottom: '15px' }}>Contacto</h5>
              {restaurant.phone && (
                <p style={{ marginBottom: '8px', color: '#555' }}>
                  <strong>{footerLabels.phone}:</strong>{' '}
                  <a href={`tel:${restaurant.phone.split('|')[0]?.trim() ?? ''}`} rel={FOOTER_REL_CONTACT}>
                    {restaurant.phone.split('|')[0]?.trim() ?? ''}
                  </a>
                </p>
              )}
              {restaurant.whatsapp && (
                <p style={{ marginBottom: '8px', color: '#555' }}>
                  <strong>WhatsApp:</strong>{' '}
                  <a 
                    href={`https://wa.me/${formatWhatsAppForLink(restaurant.whatsapp, restaurant.country)}`}
                    target="_blank"
                    rel={FOOTER_REL_EXTERNAL}
                  >
                    {restaurant.whatsapp}
                  </a>
                </p>
              )}
              {restaurant.email && (
                <p style={{ marginBottom: '8px', color: '#555' }}>
                  <strong>Email:</strong>{' '}
                  <a href={`mailto:${restaurant.email}`} rel={FOOTER_REL_CONTACT}>
                    {restaurant.email}
                  </a>
                </p>
              )}
              {restaurant.website && (
                <p style={{ marginBottom: '0', color: '#555' }}>
                  <strong>Web:</strong>{' '}
                  <a 
                    href={restaurant.website.startsWith('http') ? restaurant.website : `https://${restaurant.website}`}
                    target="_blank"
                    rel={FOOTER_REL_EXTERNAL}
                  >
                    {restaurant.website}
                  </a>
                </p>
              )}
            </div>
          </div>
          {shouldShowAppMenuQrBranding(restaurant) && (
            <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid rgba(0,0,0,0.1)', textAlign: 'center', fontSize: '0.8rem', color: '#666' }}>
              Menú creado con{' '}
              <a href="https://appmenuqr.com" target="_blank" rel={FOOTER_REL_APPMENUQR} style={{ color: '#666', textDecoration: 'underline' }}>appmenuqr.com</a>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
};

export default MinimalistTemplate;

