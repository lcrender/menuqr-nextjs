import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import i18n from '../../../../src/i18n/config';
import adminTemplatesEs from '../../../../src/locales/fragments/adminTemplates.es.json';
import adminTemplatesEn from '../../../../src/locales/fragments/adminTemplates.en.json';
import api from '../../../../lib/axios';
import AdminLayout from '../../../../components/AdminLayout';
import { TEMPLATE_CONFIG_SCHEMAS, TemplateConfigOption } from '../../../../lib/template-config-schema';
import {
  migrateLegacyTemplateFont,
  TEMPLATE_GOOGLE_FONT_DEFAULT,
} from '../../../../lib/template-google-fonts';
import FontPicker from '../../../../components/visual-editor/FontPicker';
import ColorSwatchPicker from '../../../../components/preview/ColorSwatchPicker';
import {
  translateTemplateConfigOptionDescription,
  translateTemplateConfigOptionLabel,
  translateTemplateConfigSelectLabel,
  translateTemplateName,
} from '../../../../lib/template-config-i18n';

i18n.addResourceBundle('es-ES', 'translation', { adminTemplates: adminTemplatesEs }, true, true);
i18n.addResourceBundle('en-US', 'translation', { adminTemplates: adminTemplatesEn }, true, true);

function normalizePlanKeyForTemplate(plan: string | null | undefined): string {
  const raw = (plan || 'free').toString().toLowerCase().trim().replace(/\s+/g, '_');
  return raw === 'proteam' ? 'pro_team' : raw;
}

function planAllowsTranslationFlagTemplateOption(plan: string | null | undefined): boolean {
  const p = normalizePlanKeyForTemplate(plan);
  return p === 'pro' || p === 'pro_team' || p === 'premium';
}

export default function ConfigureTemplate() {
  const { t } = useTranslation();
  const router = useRouter();
  const { restaurantId } = router.query;
  const [restaurant, setRestaurant] = useState<{
    id: string;
    name: string;
    template: string;
    primaryColor?: string | null;
    secondaryColor?: string | null;
    templateConfig?: Record<string, unknown>;
    tenantPlan?: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{ role?: string } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('user');
      if (raw) setViewer(JSON.parse(raw));
    } catch {
      setViewer(null);
    }
  }, []);

  useEffect(() => {
    if (!restaurantId || typeof restaurantId !== 'string') return;
    loadRestaurant();
  }, [restaurantId]);

  const loadRestaurant = async () => {
    if (!restaurantId || typeof restaurantId !== 'string') return;
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/restaurants/${restaurantId}`);
      const data = res.data;
      setRestaurant(data);
      const schema = TEMPLATE_CONFIG_SCHEMAS[data.template || 'classic'] || [];
      const defaults: Record<string, unknown> = {};
      schema.forEach((opt) => {
        defaults[opt.id] = (data.templateConfig && data.templateConfig[opt.id] !== undefined)
          ? data.templateConfig[opt.id]
          : opt.default;
      });
      // Los colores del comercio tienen prioridad (las plantillas ya los usan así)
      if (data.primaryColor != null && data.primaryColor !== '') defaults.primaryColor = data.primaryColor;
      if (data.secondaryColor != null && data.secondaryColor !== '') defaults.secondaryColor = data.secondaryColor;
      const migratedFont = migrateLegacyTemplateFont(data.templateConfig);
      if (migratedFont && defaults.googleFont === TEMPLATE_GOOGLE_FONT_DEFAULT) {
        defaults.googleFont = migratedFont;
      }
      setFormValues(defaults);
    } catch (e: any) {
      setError(
        e.response?.status === 404
          ? t('adminTemplates.configure.notFound')
          : t('adminTemplates.configure.loadError'),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (optionId: string, value: unknown) => {
    setFormValues((prev) => ({ ...prev, [optionId]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restaurantId || typeof restaurantId !== 'string' || !restaurant) return;
    setError(null);
    setSuccessMessage(null);
    try {
      setSaving(true);
      const hex = (v: unknown) => (typeof v === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v) ? v : null);
      const payload: Record<string, unknown> = { templateConfig: formValues };
      const p = hex(formValues.primaryColor) ?? restaurant.primaryColor ?? '#007bff';
      const s = hex(formValues.secondaryColor) ?? restaurant.secondaryColor ?? '#0056b3';
      payload.primaryColor = p;
      payload.secondaryColor = s;
      await api.put(`/restaurants/${restaurantId}`, payload);
      setRestaurant((prev) => prev ? {
        ...prev,
        templateConfig: formValues as Record<string, unknown>,
        primaryColor: String(formValues.primaryColor ?? ''),
        secondaryColor: String(formValues.secondaryColor ?? ''),
      } : null);
      setSuccessMessage(t('adminTemplates.configure.saved'));
    } catch (e: any) {
      setError(e.response?.data?.message || t('adminTemplates.configure.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const templateId = restaurant?.template || 'classic';
  const schema = TEMPLATE_CONFIG_SCHEMAS[templateId] || [];
  const visibleSchema = useMemo(() => {
    if (!restaurant) return schema;
    return schema.filter(
      (opt) =>
        !opt.restrictToPaidPlans ||
        viewer?.role === 'SUPER_ADMIN' ||
        planAllowsTranslationFlagTemplateOption(restaurant.tenantPlan),
    );
  }, [restaurant, schema, viewer?.role]);
  const templateLabel = translateTemplateName(t, templateId);

  if (!restaurantId) return null;

  return (
    <AdminLayout>
      <div className="admin-main" style={{ padding: '20px', paddingTop: '40px', maxWidth: '720px' }}>
        <nav aria-label={t('adminTemplates.configure.breadcrumb')} style={{ marginBottom: '24px' }}>
          <Link href="/admin/design" style={{ color: 'var(--admin-primary)', textDecoration: 'none', fontSize: '0.9375rem' }}>
            {t('adminTemplates.configure.backToTemplates')}
          </Link>
        </nav>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">{t('adminTemplates.configure.loading')}</span>
            </div>
          </div>
        ) : error || !restaurant ? (
          <div className="admin-card" style={{ padding: '24px' }}>
            <p style={{ color: 'var(--admin-error)', marginBottom: '16px' }}>
              {error || t('adminTemplates.configure.notFound')}
            </p>
            <Link href="/admin/design" className="admin-btn" style={{ display: 'inline-block' }}>
              {t('adminTemplates.configure.backToTemplatesShort')}
            </Link>
          </div>
        ) : (
          <>
            <div className="admin-card" style={{ marginBottom: '24px', padding: '24px' }}>
              <h1 className="admin-title" style={{ marginBottom: '8px' }}>
                {t('adminTemplates.configure.title')}
              </h1>
              <p style={{ color: 'var(--admin-text-muted)', marginBottom: '0', fontSize: '0.9375rem' }}>
                <strong>{restaurant.name}</strong> · {t('adminTemplates.configure.currentTemplate')}{' '}
                <strong>{templateLabel}</strong>
              </p>
            </div>

            {schema.length === 0 ? (
              <div className="admin-card" style={{ padding: '32px', textAlign: 'center', color: 'var(--admin-text-muted)' }}>
                <p style={{ marginBottom: '0' }}>
                  {t('adminTemplates.configure.noOptions')}
                </p>
                <Link href="/admin/design" className="admin-btn" style={{ display: 'inline-block', marginTop: '20px' }}>
                  {t('adminTemplates.configure.backToTemplatesShort')}
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="admin-card" style={{ padding: '24px' }}>
                {error && (
                  <div className="alert alert-danger" style={{ marginBottom: '20px' }} role="alert">
                    {error}
                  </div>
                )}
                {successMessage && (
                  <div className="alert alert-success" style={{ marginBottom: '20px' }} role="alert">
                    {successMessage}
                  </div>
                )}
                {visibleSchema.map((opt) => (
                  <Field
                    key={opt.id}
                    option={opt}
                    value={formValues[opt.id]}
                    onChange={(v) => handleChange(opt.id, v)}
                    restaurantId={restaurant.id}
                  />
                ))}
                <div style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <button type="submit" className="admin-btn" disabled={saving}>
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" />
                        {t('adminTemplates.configure.saving')}
                      </>
                    ) : (
                      t('adminTemplates.configure.save')
                    )}
                  </button>
                  <Link href="/admin/design" style={{ lineHeight: '40px', color: 'var(--admin-text-muted)' }}>
                    {t('adminTemplates.configure.cancel')}
                  </Link>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}

function Field({
  option,
  value,
  onChange,
  restaurantId,
}: {
  option: TemplateConfigOption;
  value: unknown;
  onChange: (value: unknown) => void;
  restaurantId?: string;
}) {
  const { t } = useTranslation();
  const id = `opt-${option.id}`;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const label = translateTemplateConfigOptionLabel(t, option);
  const description = translateTemplateConfigOptionDescription(t, option);

  if (option.type === 'image') {
    const imageUrl = typeof value === 'string' && value.trim() ? value : String(option.default ?? '');
    return (
      <div style={{ marginBottom: '20px' }}>
        <label className="form-label">{label}</label>
        {description && (
          <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', marginBottom: '8px' }}>{description}</p>
        )}
        {imageUrl ? (
          <div
            style={{
              marginBottom: '12px',
              borderRadius: '12px',
              overflow: 'hidden',
              border: '1px solid var(--admin-border)',
              maxWidth: '280px',
              aspectRatio: '3 / 4',
              background: '#f3f4f6',
            }}
          >
            <img src={imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
        ) : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            style={{ display: 'none' }}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file || !restaurantId) return;
              setUploadError(null);
              try {
                setUploading(true);
                const fd = new FormData();
                fd.append('file', file);
                const uploadPath = option.imageUploadPath ?? 'template-background';
                const res = await api.post(`/media/restaurants/${restaurantId}/${uploadPath}`, fd);
                if (res.data?.url) onChange(res.data.url);
              } catch (err: any) {
                setUploadError(err.response?.data?.message || t('adminTemplates.configure.uploadError'));
              } finally {
                setUploading(false);
              }
            }}
          />
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            disabled={uploading || !restaurantId}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? t('adminTemplates.configure.uploading') : t('adminTemplates.configure.uploadImage')}
          </button>
          {option.default ? (
            <button
              type="button"
              className="admin-btn admin-btn-secondary"
              disabled={uploading}
              onClick={() => onChange(option.default)}
            >
              {t('adminTemplates.configure.restoreDefault')}
            </button>
          ) : null}
        </div>
        {uploadError ? <p style={{ color: 'var(--admin-error)', fontSize: '0.875rem', marginTop: '8px' }}>{uploadError}</p> : null}
      </div>
    );
  }

  if (option.type === 'boolean') {
    return (
      <div style={{ marginBottom: '20px' }}>
        <label htmlFor={id} className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
          <input
            id={id}
            type="checkbox"
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
            style={{ width: '18px', height: '18px' }}
          />
          <span>{label}</span>
        </label>
        {description && (
          <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', marginTop: '4px', marginLeft: '28px' }}>{description}</p>
        )}
      </div>
    );
  }
  if (option.type === 'number') {
    return (
      <div style={{ marginBottom: '20px' }}>
        <label htmlFor={id} className="form-label">{label}</label>
        {description && <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', marginBottom: '6px' }}>{description}</p>}
        <input
          id={id}
          type="number"
          className="wizard-input-large"
          value={typeof value === 'number' ? value : ''}
          onChange={(e) => onChange(e.target.value === '' ? option.default : Number(e.target.value))}
          style={{ width: '100%', maxWidth: '200px' }}
        />
      </div>
    );
  }
  if (option.id === 'googleFont') {
    return (
      <div style={{ marginBottom: '20px' }}>
        <span className="form-label" id={id}>
          {label}
        </span>
        {description ? (
          <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', marginBottom: '10px' }}>
            {description}
          </p>
        ) : null}
        <div style={{ maxWidth: 420 }}>
          <FontPicker value={value} onChange={(fontId) => onChange(fontId)} />
        </div>
      </div>
    );
  }

  if (option.type === 'select' && option.options) {
    return (
      <div style={{ marginBottom: '20px' }}>
        <label htmlFor={id} className="form-label">{label}</label>
        {description && <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', marginBottom: '6px' }}>{description}</p>}
        <select
          id={id}
          className="wizard-input-large"
          value={String(value ?? '')}
          onChange={(e) => onChange(e.target.value)}
          style={{ width: '100%', maxWidth: '280px' }}
        >
          {option.options.map((o) => (
            <option key={o.value} value={o.value}>
              {translateTemplateConfigSelectLabel(t, option.id, o.value, o.label)}
            </option>
          ))}
        </select>
      </div>
    );
  }
  if (option.type === 'color') {
    const hex = typeof value === 'string' ? value : String(option.default ?? '#007bff');
    const validHex = /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : '#007bff';
    return (
      <div style={{ marginBottom: '20px' }}>
        <label htmlFor={id} className="form-label">{label}</label>
        {description && <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', marginBottom: '8px' }}>{description}</p>}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <ColorSwatchPicker
            id={id}
            label={label}
            value={validHex}
            onChange={(next) => onChange(next)}
            style={{
              width: '48px',
              height: '40px',
              border: '1px solid var(--admin-border)',
              borderRadius: '8px',
              cursor: 'pointer',
              padding: 0,
            }}
          />
          <input
            type="text"
            className="wizard-input-large"
            value={hex}
            onChange={(e) => {
              const v = e.target.value.trim();
              if (v === '' || /^#[0-9A-Fa-f]{0,6}$/.test(v) || /^[0-9A-Fa-f]{0,6}$/.test(v)) {
                const normalized = v.startsWith('#') ? v : (v ? `#${v}` : '');
                onChange(normalized || option.default);
              }
            }}
            placeholder="#000000"
            style={{ width: '120px' }}
          />
        </div>
      </div>
    );
  }
  return (
    <div style={{ marginBottom: '20px' }}>
      <label htmlFor={id} className="form-label">{label}</label>
      {description && <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', marginBottom: '6px' }}>{description}</p>}
      <input
        id={id}
        type="text"
        className="wizard-input-large"
        value={String(value ?? '')}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: '100%' }}
      />
    </div>
  );
}
