import styles from './VisualDesignEditor.module.css';
import type { TemplatePreviewTheme } from '../../lib/template-preview-themes';

type Props = {
  themes: TemplatePreviewTheme[];
  activeThemeId: string;
  locale: string;
  title: string;
  onSelect: (themeId: string) => void;
};

function ThemeIcon({ icon, swatch }: { icon: TemplatePreviewTheme['icon']; swatch?: string }) {
  if (icon === 'sun') {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  }
  if (icon === 'moon') {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    );
  }
  return <span className={styles.previewThemeSwatch} style={{ background: swatch || '#9ca3af' }} aria-hidden="true" />;
}

/** Selector de tema de la vista previa, ubicado fuera de la pantalla del teléfono. */
export default function PreviewThemeSwitcher({ themes, activeThemeId, locale, title, onSelect }: Props) {
  const isEn = (locale || '').toLowerCase().startsWith('en');
  return (
    <div className={styles.previewThemeSwitcher} role="group" aria-label={title}>
      <span className={styles.previewThemeTitle}>{title}</span>
      {themes.map((theme) => {
        const active = theme.id === activeThemeId;
        const label = isEn ? theme.labelEn : theme.labelEs;
        return (
          <button
            key={theme.id}
            type="button"
            className={`${styles.previewThemeBtn}${active ? ` ${styles.previewThemeBtnOn}` : ''}`}
            aria-pressed={active}
            title={label}
            onClick={() => onSelect(theme.id)}
          >
            <ThemeIcon icon={theme.icon} {...(theme.swatch ? { swatch: theme.swatch } : {})} />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
