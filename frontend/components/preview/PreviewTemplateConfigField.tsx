import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../lib/axios';
import type { TemplateConfigOption } from '../../lib/template-config-schema';
import {
  translateTemplateConfigOptionDescription,
  translateTemplateConfigOptionLabel,
  translateTemplateConfigSelectLabel,
} from '../../lib/template-config-i18n';
import styles from './PreviewTemplateConfigField.module.css';
import FontPicker from '../visual-editor/FontPicker';
import ColorSwatchPicker from './ColorSwatchPicker';
import LogoCropModal from '../LogoCropModal';

type Props = {
  option: TemplateConfigOption;
  value: unknown;
  onChange: (value: unknown) => void;
  highlighted?: boolean;
  /** Si se indica, las imágenes se suben al API del comercio (admin). */
  restaurantId?: string;
};

export default function PreviewTemplateConfigField({
  option,
  value,
  onChange,
  highlighted,
  restaurantId,
}: Props) {
  const { t } = useTranslation();
  const id = `preview-opt-${option.id}`;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [logoCropSrc, setLogoCropSrc] = useState<string | null>(null);
  const [showLogoCrop, setShowLogoCrop] = useState(false);
  const label = translateTemplateConfigOptionLabel(t, option);

  /** Sube (admin) o guarda como blob (invitado) el archivo ya recortado. */
  const applyImageFile = async (file: File) => {
    setUploadError(null);
    setUploading(true);
    try {
      if (restaurantId) {
        const fd = new FormData();
        fd.append('file', file);
        const uploadPath = option.imageUploadPath ?? 'template-background';
        const res = await api.post(`/media/restaurants/${restaurantId}/${uploadPath}`, fd);
        if (res.data?.url) onChange(res.data.url);
      } else {
        onChange(URL.createObjectURL(file));
      }
    } catch (err: any) {
      setUploadError(err?.response?.data?.message || t('adminTemplates.configure.uploadError'));
    } finally {
      setUploading(false);
    }
  };
  const description = translateTemplateConfigOptionDescription(t, option);

  const fieldClass = `${styles.field}${highlighted ? ` ${styles.fieldHighlighted}` : ''}`;

  if (option.type === 'image') {
    const imageUrl = typeof value === 'string' && value.trim() ? value : '';
    const isLogoField = option.id === 'dayLogoUrl' || option.id === 'nightLogoUrl';
    const isDarkLogoField = option.id === 'nightLogoUrl';
    const previewClass = isLogoField
      ? `${styles.imagePreview} ${isDarkLogoField ? styles.imagePreviewLogoDark : styles.imagePreviewLogoLight}`
      : styles.imagePreview;
    return (
      <div className={fieldClass} id={`field-${option.id}`} data-field-id={option.id}>
        <label className={styles.label}>{label}</label>
        {description ? <p className={styles.hint}>{description}</p> : null}
        {imageUrl ? (
          <div className={previewClass}>
            <img src={imageUrl} alt="" />
          </div>
        ) : null}
        <div className={styles.row}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={styles.fileInput}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              if (isLogoField) {
                // Logo claro / Logo oscuro: abrir el recorte/reencuadre antes de subir.
                setUploadError(null);
                const reader = new FileReader();
                reader.onload = () => {
                  setLogoCropSrc(String(reader.result || ''));
                  setShowLogoCrop(true);
                };
                reader.onerror = () => {
                  setUploadError(t('adminTemplates.configure.uploadError'));
                };
                reader.readAsDataURL(file);
                return;
              }
              await applyImageFile(file);
            }}
          />
          <button
            type="button"
            className={styles.btn}
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? t('adminTemplates.configure.uploading') : t('adminTemplates.configure.uploadImage')}
          </button>
          {imageUrl ? (
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => onChange(option.default ?? '')}
            >
              {option.default
                ? t('adminTemplates.configure.restoreDefault')
                : t('adminTemplates.configOptions.removeImage')}
            </button>
          ) : null}
        </div>
        {uploadError ? <p className={styles.hint} style={{ color: '#b91c1c' }}>{uploadError}</p> : null}
        {isLogoField ? (
          <LogoCropModal
            show={showLogoCrop}
            imageSrc={logoCropSrc}
            onClose={() => {
              setShowLogoCrop(false);
              setLogoCropSrc(null);
            }}
            onComplete={(file) => {
              setShowLogoCrop(false);
              setLogoCropSrc(null);
              void applyImageFile(file);
            }}
          />
        ) : null}
      </div>
    );
  }

  if (option.type === 'boolean') {
    return (
      <div className={fieldClass} id={`field-${option.id}`} data-field-id={option.id}>
        <label htmlFor={id} className={styles.checkLabel}>
          <input
            id={id}
            type="checkbox"
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
          />
          <span>{label}</span>
        </label>
        {description ? <p className={styles.hintIndented}>{description}</p> : null}
      </div>
    );
  }

  if (option.type === 'number') {
    return (
      <div className={fieldClass} id={`field-${option.id}`} data-field-id={option.id}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {description ? <p className={styles.hint}>{description}</p> : null}
        <input
          id={id}
          type="number"
          className={styles.input}
          value={typeof value === 'number' ? value : ''}
          onChange={(e) => onChange(e.target.value === '' ? option.default : Number(e.target.value))}
        />
      </div>
    );
  }

  if (option.id === 'googleFont') {
    return (
      <div className={fieldClass} id={`field-${option.id}`} data-field-id={option.id}>
        <span className={styles.label}>{label}</span>
        {description ? <p className={styles.hint}>{description}</p> : null}
        <FontPicker value={value} onChange={(fontId) => onChange(fontId)} />
      </div>
    );
  }

  if (option.type === 'select' && option.options) {
    return (
      <div className={fieldClass} id={`field-${option.id}`} data-field-id={option.id}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {description ? <p className={styles.hint}>{description}</p> : null}
        <select
          id={id}
          className={styles.input}
          value={String(value ?? '')}
          onChange={(e) => onChange(e.target.value)}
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
      <div className={fieldClass} id={`field-${option.id}`} data-field-id={option.id}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {description ? <p className={styles.hint}>{description}</p> : null}
        <div className={styles.colorRow}>
          <ColorSwatchPicker
            id={id}
            label={label}
            className={styles.colorPicker}
            value={validHex}
            onChange={onChange}
          />
          <input
            type="text"
            className={styles.input}
            value={hex}
            onChange={(e) => {
              const v = e.target.value.trim();
              if (v === '' || /^#[0-9A-Fa-f]{0,6}$/.test(v) || /^[0-9A-Fa-f]{0,6}$/.test(v)) {
                const normalized = v.startsWith('#') ? v : v ? `#${v}` : '';
                onChange(normalized || option.default);
              }
            }}
            placeholder="#000000"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={fieldClass} id={`field-${option.id}`} data-field-id={option.id}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {description ? <p className={styles.hint}>{description}</p> : null}
      <input
        id={id}
        type="text"
        className={styles.input}
        value={String(value ?? '')}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
