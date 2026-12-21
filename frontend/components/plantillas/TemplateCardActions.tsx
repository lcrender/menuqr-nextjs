'use client';

import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { catalogSlugToPreviewTemplateId } from '../../lib/menu-template-preview-route';
import { navigateUseTemplateByCatalogSlug } from '../../lib/template-use-flow';
import styles from './Plantillas.module.css';

export interface TemplateCardActionsProps {
  catalogSlug: string;
  /** Modo prueba del constructor: abre el editor guest en lugar del registro. */
  trialMode?: boolean;
}

export default function TemplateCardActions({ catalogSlug, trialMode = false }: TemplateCardActionsProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const previewId = catalogSlugToPreviewTemplateId(catalogSlug);
  const previewHref = `/preview/${encodeURIComponent(previewId)}`;
  const trialHref = `/probar-constructor/${encodeURIComponent(previewId)}`;

  const handleUseTemplate = useCallback(async () => {
    if (trialMode) {
      await router.push(trialHref);
      return;
    }
    setBusy(true);
    try {
      await navigateUseTemplateByCatalogSlug(router, catalogSlug);
    } finally {
      setBusy(false);
    }
  }, [catalogSlug, router, trialHref, trialMode]);

  return (
    <div className={styles.cardCtaRow}>
      <Link href={previewHref} className={styles.ctaButtonSecondary}>
        {t('templatesCatalog.card.preview')}
      </Link>
      <button
        type="button"
        className={styles.ctaButton}
        onClick={() => void handleUseTemplate()}
        disabled={busy}
      >
        {busy
          ? t('templatesCatalog.card.processing')
          : trialMode
            ? t('templatesCatalog.card.try', 'Probar plantilla')
            : t('templatesCatalog.card.use')}
      </button>
    </div>
  );
}
