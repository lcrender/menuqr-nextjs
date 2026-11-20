import Link from 'next/link';
import BlogArticleLayout from './BlogArticleLayout';
import OptimizedPicture from '../OptimizedPicture';
import { getBlogArticleVisualBuilder } from '../../data/blog/constructor-visual-menu-digital';
import { getBlogArticleMeta, type BlogUiLocale } from '../../lib/blog-nav';

type Props = {
  locale?: BlogUiLocale;
};

export default function BlogArticleVisualBuilder({ locale = 'es' }: Props) {
  const c = getBlogArticleVisualBuilder(locale);
  const meta = getBlogArticleMeta(c.slug)!;

  return (
    <BlogArticleLayout meta={meta} locale={locale}>
      <p className="blog-lead">{c.lead}</p>

      {c.intro.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}

      {c.sections.map((section, index) => (
        <section key={section.heading}>
          {section.image ? (
            <figure className="blog-figure">
              <OptimizedPicture
                src={section.image.src}
                alt={section.image.alt}
                width={section.image.width}
                height={section.image.height}
                loading={index === 0 ? 'eager' : 'lazy'}
              />
              <figcaption className="blog-figure-caption">{section.image.caption}</figcaption>
            </figure>
          ) : null}
          <h2 className="blog-h2">{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}

      <div className="blog-cta-row">
        <Link href={c.ctaHref} className="landing-btn-primary">
          {c.ctaLabel}
        </Link>
      </div>
    </BlogArticleLayout>
  );
}
