import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES_ARTICLES, type GuideArticle } from '../src/data/guidesData.ts';
import {
  isTrustTab,
  ROUTE_SEO,
  type RouteSeoConfig,
} from '../src/utils/seoRoutes.ts';

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIRECTORY = path.join(PROJECT_ROOT, 'dist');
const SITE_ORIGIN = 'https://baremepaie.com';
const BUILD_DATE = new Date().toISOString().slice(0, 10);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAttribute(tag: string, name: string): string | undefined {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = tag.match(
    new RegExp(`\\b${escapedName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'),
  );
  return match?.[1] ?? match?.[2] ?? match?.[3];
}

function setAttribute(tag: string, name: string, value: string): string {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const attributePattern = new RegExp(
    `\\s${escapedName}\\s*=\\s*(?:"[^"]*"|'[^']*'|[^\\s>]+)`,
    'i',
  );
  const replacement = ` ${name}="${escapeHtml(value)}"`;
  if (attributePattern.test(tag)) {
    return tag.replace(attributePattern, replacement);
  }
  return tag.replace(/\/?>$/, (ending) => `${replacement}${ending}`);
}

function updateTagAttribute(
  html: string,
  tagName: 'meta' | 'link',
  keyAttribute: string,
  keyValue: string,
  attribute: string,
  value: string,
): string {
  const tagPattern = new RegExp(`<${tagName}\\b[^>]*>`, 'gi');
  let updated = false;
  const result = html.replace(tagPattern, (tag) => {
    if (getAttribute(tag, keyAttribute) !== keyValue) return tag;
    updated = true;
    return setAttribute(tag, attribute, value);
  });

  if (!updated) {
    throw new Error(`Could not find <${tagName}> with ${keyAttribute}="${keyValue}".`);
  }
  return result;
}

function createBreadcrumbs(pathname: string, label: string, article?: GuideArticle) {
  const items = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'BarèmePaie',
      item: `${SITE_ORIGIN}/`,
    },
  ];

  if (article) {
    items.push(
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Guides pratiques',
        item: `${SITE_ORIGIN}/guides`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: `${SITE_ORIGIN}${pathname}`,
      },
    );
  } else if (pathname !== '/') {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: label,
      item: `${SITE_ORIGIN}${pathname}`,
    });
  }

  return {
    '@type': 'BreadcrumbList',
    itemListElement: items,
  };
}

function createStructuredData(
  seo: RouteSeoConfig,
  pathname: string,
  article?: GuideArticle,
): Record<string, unknown> {
  const canonicalUrl = `${SITE_ORIGIN}${pathname}`;
  const organizationId = `${SITE_ORIGIN}/#organization`;
  const organization = {
    '@type': 'Organization',
    '@id': organizationId,
    name: 'BarèmePaie',
    url: `${SITE_ORIGIN}/`,
    logo: `${SITE_ORIGIN}/logo.png`,
  };
  const website = {
    '@type': 'WebSite',
    '@id': `${SITE_ORIGIN}/#website`,
    name: 'BarèmePaie',
    url: `${SITE_ORIGIN}/`,
    inLanguage: 'fr-FR',
    publisher: { '@id': organizationId },
  };

  let primaryNode: Record<string, unknown>;
  if (article) {
    primaryNode = {
      '@type': 'Article',
      headline: article.title,
      description: article.metaDescription,
      url: canonicalUrl,
      mainEntityOfPage: canonicalUrl,
      image: `${SITE_ORIGIN}/og-image.jpg`,
      inLanguage: 'fr-FR',
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      articleSection: article.category,
      author: { '@id': organizationId },
      publisher: { '@id': organizationId },
    };
  } else if (seo.tab === 'guides') {
    primaryNode = {
      '@type': 'CollectionPage',
      name: seo.title,
      description: seo.description,
      url: canonicalUrl,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
    };
  } else if (isTrustTab(seo.tab)) {
    primaryNode = {
      '@type': seo.tab === 'a-propos' ? 'AboutPage' : 'WebPage',
      name: seo.title,
      description: seo.description,
      url: canonicalUrl,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
    };
  } else {
    primaryNode = {
      '@type': 'WebApplication',
      name: seo.h1,
      description: seo.description,
      url: canonicalUrl,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      inLanguage: 'fr-FR',
      areaServed: {
        '@type': 'Country',
        name: 'France',
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
      publisher: { '@id': organizationId },
    };
  }

  const graph: Array<Record<string, unknown>> = [
    organization,
    website,
    primaryNode,
    createBreadcrumbs(pathname, article ? article.title : seo.navLabel, article),
  ];
  const faqs = article?.faqs ?? seo.routeFaqs;
  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

function createStaticContent(
  seo: RouteSeoConfig,
  article?: GuideArticle,
): string {
  const title = article?.title ?? seo.h1;
  const description = article
    ? `<p>${escapeHtml(article.excerpt)}</p><p>${escapeHtml(article.takeaway)}</p>`
    : `<p>${escapeHtml(seo.geoSummary)}</p>`;
  const faqs = article?.faqs ?? seo.routeFaqs;
  const faqContent =
    faqs.length > 0
      ? `<section aria-labelledby="static-faq-heading"><h2 id="static-faq-heading">Questions fréquentes</h2>${faqs
          .map(
            (faq) =>
              `<article><h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p></article>`,
          )
          .join('')}</section>`
      : '';

  return `<main><h1>${escapeHtml(title)}</h1>${description}${faqContent}</main>`;
}

function updatePageHtml(
  template: string,
  seo: RouteSeoConfig,
  pathname: string,
  article?: GuideArticle,
): string {
  const title = article?.metaTitle ?? seo.title;
  const description = article?.metaDescription ?? seo.description;
  const canonicalUrl = `${SITE_ORIGIN}${pathname}`;
  let html = template.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

  html = updateTagAttribute(html, 'meta', 'name', 'description', 'content', description);
  html = updateTagAttribute(
    html,
    'meta',
    'property',
    'og:type',
    'content',
    article ? 'article' : 'website',
  );
  html = updateTagAttribute(html, 'meta', 'property', 'og:title', 'content', title);
  html = updateTagAttribute(html, 'meta', 'property', 'og:description', 'content', description);
  html = updateTagAttribute(html, 'meta', 'property', 'og:url', 'content', canonicalUrl);
  html = updateTagAttribute(html, 'meta', 'name', 'twitter:title', 'content', title);
  html = updateTagAttribute(html, 'meta', 'name', 'twitter:description', 'content', description);
  html = updateTagAttribute(html, 'link', 'rel', 'canonical', 'href', canonicalUrl);
  html = updateTagAttribute(html, 'link', 'hreflang', 'fr-FR', 'href', canonicalUrl);
  html = updateTagAttribute(html, 'link', 'hreflang', 'x-default', 'href', canonicalUrl);

  const staticContent = createStaticContent(seo, article);
  const rootPattern = /<div id="root">\s*<\/div>/i;
  if (!rootPattern.test(html)) {
    throw new Error(`Could not find the empty #root element for ${pathname}.`);
  }
  html = html.replace(rootPattern, `<div id="root">${staticContent}</div>`);

  const structuredData = JSON.stringify(createStructuredData(seo, pathname, article))
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
  html = html.replace(
    /<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script>/gi,
    '',
  );
  const jsonLdScript = `<script id="route-jsonld" type="application/ld+json">${structuredData}</script>`;
  if (!/<\/head>/i.test(html)) {
    throw new Error(`Could not find </head> in the HTML template for ${pathname}.`);
  }
  html = html.replace(/<\/head>/i, `${jsonLdScript}\n  </head>`);
  return html;
}

function createSitemap(): string {
  const pages = new Map<string, { lastModified: string; changeFrequency: string; priority: string }>();

  for (const seo of Object.values(ROUTE_SEO)) {
    pages.set(seo.path, {
      lastModified: BUILD_DATE,
      changeFrequency: seo.path === '/guides' ? 'weekly' : 'monthly',
      priority: seo.path === '/' ? '1.0' : isTrustTab(seo.tab) ? '0.5' : '0.9',
    });
  }
  for (const article of GUIDES_ARTICLES) {
    pages.set(`/guides/${article.slug}`, {
      lastModified: article.updatedAt,
      changeFrequency: 'monthly',
      priority: '0.85',
    });
  }

  const entries = [...pages.entries()]
    .map(
      ([pathname, page]) =>
        `  <url>\n    <loc>${escapeHtml(`${SITE_ORIGIN}${pathname}`)}</loc>\n    <lastmod>${escapeHtml(page.lastModified)}</lastmod>\n    <changefreq>${page.changeFrequency}</changefreq>\n    <priority>${page.priority}</priority>\n  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

async function writePrerenderedPage(
  template: string,
  seo: RouteSeoConfig,
  pathname: string,
  article?: GuideArticle,
): Promise<void> {
  const relativePath = pathname === '/' ? 'index.html' : path.join(pathname.slice(1), 'index.html');
  const outputPath = path.join(DIST_DIRECTORY, relativePath);
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, updatePageHtml(template, seo, pathname, article), 'utf8');
}

async function main(): Promise<void> {
  const template = await readFile(path.join(DIST_DIRECTORY, 'index.html'), 'utf8');
  const pages: Array<Promise<void>> = [];

  for (const seo of Object.values(ROUTE_SEO)) {
    pages.push(writePrerenderedPage(template, seo, seo.path));
  }
  const guidesSeo = ROUTE_SEO.guides;
  for (const article of GUIDES_ARTICLES) {
    const pathname = `/guides/${article.slug}`;
    pages.push(writePrerenderedPage(template, guidesSeo, pathname, article));
  }

  await Promise.all(pages);
  const sitemap = createSitemap();
  await writeFile(path.join(DIST_DIRECTORY, 'sitemap.xml'), sitemap, 'utf8');
  console.log(`Prerendered ${pages.length} pages and generated ${DIST_DIRECTORY}/sitemap.xml.`);
}

main().catch((error: unknown) => {
  console.error('Failed to prerender routes:', error);
  process.exitCode = 1;
});
