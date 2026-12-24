import Link from 'next/link';
import BlogArticleLayout from './BlogArticleLayout';
import OptimizedPicture from '../OptimizedPicture';
import { getBlogArticleMenuFotoIa } from '../../data/blog/crear-menu-desde-foto-con-ia';
import { getBlogArticleMeta, type BlogUiLocale } from '../../lib/blog-nav';

type Props = {
  locale?: BlogUiLocale;
};

export default function BlogArticleMenuFotoIa({ locale = 'es' }: Props) {
  const c = getBlogArticleMenuFotoIa(locale);
  const meta = getBlogArticleMeta(c.slug)!;

  return (
    <BlogArticleLayout meta={meta} locale={locale}>
      <p className="blog-lead">
        {c.leadBefore}
        <strong>{c.leadStrong}</strong>
        {c.leadAfter}
      </p>

      <p>
        {c.introBefore}
        <strong>{c.introStrong}</strong>
        {c.introMiddle}
        <strong>{c.introButton}</strong>
        {c.introAfter}
      </p>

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
            <p key={paragraph.text}>
              {paragraph.strong ? <strong>{paragraph.strong}</strong> : null}
              {paragraph.text}
            </p>
          ))}
          {section.bullets ? (
            <ul className="blog-bullets">
              {section.bullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
          {section.afterBullets ? <p>{section.afterBullets}</p> : null}
          {section.table ? (
            <div className="blog-table-wrap">
              <table className="blog-table">
                <thead>
                  <tr>
                    {section.table.headers.map((header) => (
                      <th key={header} scope="col">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {section.table.rows.map((row) => (
                    <tr key={row.join('|')}>
                      {row.map((cell, cellIndex) => (
                        <td key={`${cell}-${cellIndex}`}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {section.afterTable ? <p>{section.afterTable}</p> : null}
          {section.subheading ? <h3 className="blog-h3">{section.subheading}</h3> : null}
          {section.subParagraph ? <p>{section.subParagraph}</p> : null}
        </section>
      ))}

      <p>
        {c.featureLinkBefore}
        <Link href={c.featureLinkHref}>{c.featureLinkLabel}</Link>.
      </p>

      <div className="blog-cta-row">
        <Link href={c.ctaHref} className="landing-btn-primary">
          {c.ctaLabel}
        </Link>
      </div>
    </BlogArticleLayout>
  );
}
