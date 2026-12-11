import Link from 'next/link';
import OptimizedPicture from '../OptimizedPicture';
import {
  blogArticleHref,
  blogMetaForLocale,
  formatBlogDate,
  type BlogArticleMeta,
  type BlogUiLocale,
} from '../../lib/blog-nav';

type Props = {
  article: BlogArticleMeta;
  locale: BlogUiLocale;
  readMore: string;
  titleAs?: 'h2' | 'h3';
};

export default function BlogArticleCard({
  article,
  locale,
  readMore,
  titleAs = 'h2',
}: Props) {
  const m = blogMetaForLocale(article, locale);
  const href = blogArticleHref(article.slug, locale);
  const TitleTag = titleAs;

  return (
    <article className="blog-card">
      <Link
        href={href}
        className={`blog-card-thumb${article.thumbnailAlign === 'center' ? ' is-center' : ''}`}
        aria-hidden="true"
        tabIndex={-1}
      >
        <OptimizedPicture
          src={m.thumbnail}
          alt=""
          width={320}
          height={240}
          loading="lazy"
        />
      </Link>
      <div className="blog-card-body">
        <div className="blog-card-meta">
          <span className="blog-category-badge">{m.categoryLabel}</span>
          <time className="blog-card-date" dateTime={article.publishedAt}>
            {formatBlogDate(article.publishedAt, locale)}
          </time>
        </div>
        <TitleTag className="blog-card-title">
          <Link href={href}>{m.title}</Link>
        </TitleTag>
        <p className="blog-card-excerpt">{m.excerpt}</p>
        {m.tags.length > 0 ? (
          <ul className="blog-tags">
            {m.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        ) : null}
        <Link href={href} className="blog-card-link">
          {readMore}
        </Link>
      </div>
    </article>
  );
}
