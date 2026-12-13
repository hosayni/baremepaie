import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getGuidesForCalculator,
  GUIDES_ARTICLES,
  type GuideArticle,
  type GuideSection,
} from '../src/data/guidesData.ts';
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
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_ORIGIN}/logo.png`,
    },
    description:
      'Calculateurs de paie, temps de travail et droit social France 2026 (100 % local)',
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

function renderGuideSectionHtml(section: GuideSection): string {
  const paragraphsHtml = section.paragraphs
    .map((p) => `<p class="text-sm text-slate-700 leading-relaxed">${escapeHtml(p)}</p>`)
    .join('');

  const bulletsHtml =
    section.bullets && section.bullets.length > 0
      ? `<ul class="space-y-2 text-sm text-slate-700 leading-relaxed max-w-prose list-disc pl-5">${section.bullets
          .map((bullet) => `<li>${escapeHtml(bullet)}</li>`)
          .join('')}</ul>`
      : '';

  const tableHtml = section.table
    ? `<div class="pt-1 space-y-2"><div class="overflow-x-auto border border-slate-200/90 rounded-lg"><table class="w-full text-left border-collapse text-xs sm:text-sm"><thead><tr class="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">${section.table.headers
        .map((h, idx) => `<th class="py-2.5 px-3.5 ${idx === 0 ? 'pl-4' : ''}">${escapeHtml(h)}</th>`)
        .join('')}</tr></thead><tbody class="divide-y divide-slate-200/80">${section.table.rows
        .map(
          (row) =>
            `<tr>${row
              .map(
                (cell, cIdx) =>
                  `<td class="py-2.5 px-3.5 ${cIdx === 0 ? 'pl-4 font-medium text-slate-900' : 'font-mono tabular-nums text-slate-700'}">${escapeHtml(cell)}</td>`,
              )
              .join('')}</tr>`,
        )
        .join('')}</tbody></table></div><p class="text-xs text-slate-500">${escapeHtml(section.table.caption)}</p></div>`
    : '';

  const exampleHtml = section.example
    ? `<div class="bg-slate-50 border border-slate-200/90 rounded-lg p-4 space-y-2"><h3 class="text-xs font-semibold text-slate-900">${escapeHtml(section.example.title)}</h3><ul class="space-y-1 text-xs text-slate-600 font-mono tabular-nums">${section.example.lines
        .map((line) => `<li>${escapeHtml(line)}</li>`)
        .join('')}</ul><p class="text-xs font-semibold text-[#002395] pt-2 border-t border-slate-200">${escapeHtml(section.example.result)}</p></div>`
    : '';

  const relatedLinksHtml =
    section.relatedLinks && section.relatedLinks.length > 0
      ? `<ul class="space-y-1.5 pt-2 border-t border-slate-100 text-xs">${section.relatedLinks
          .map(
            (link) =>
              `<li class="text-slate-600">${link.context ? `${escapeHtml(link.context)} ` : ''}<a href="${escapeHtml(link.href)}" class="font-medium text-[#002395] hover:underline">${escapeHtml(link.label)}</a></li>`,
          )
          .join('')}</ul>`
      : '';

  const legalNoteHtml = section.legalNote
    ? `<p class="text-xs text-slate-500 pt-2 border-t border-slate-100 leading-relaxed">${escapeHtml(section.legalNote)}</p>`
    : '';
  const legalSourcesHtml =
    section.legalSources && section.legalSources.length > 0
      ? `<ul class="space-y-1 pt-1 text-xs">${section.legalSources
          .map(
            (src) =>
              `<li><a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer" class="text-[#002395] hover:underline">${escapeHtml(src.label)}</a></li>`,
          )
          .join('')}</ul>`
      : '';

  return `<section id="${escapeHtml(section.id)}" class="p-6 space-y-4"><h2 class="text-lg font-bold tracking-tight text-slate-900"><span class="font-mono text-[#002395] mr-2">${escapeHtml(section.number)}</span>${escapeHtml(section.heading)}</h2><div class="space-y-3 max-w-prose">${paragraphsHtml}</div>${bulletsHtml}${tableHtml}${exampleHtml}${relatedLinksHtml}${legalNoteHtml}${legalSourcesHtml}</section>`;
}

function createStaticContent(
  seo: RouteSeoConfig,
  article?: GuideArticle,
): string {
  const title = article?.title ?? seo.h1;
  const isCalculatorRoute = !article && !isTrustTab(seo.tab) && seo.tab !== 'guides';

  const navItems: Array<{ href: string; label: string }> = [
    { href: '/', label: 'Heures 35h' },
    { href: '/calculateur-brut-net', label: 'Brut ↔ Net' },
    { href: '/calculateur-conges-payes', label: 'Congés & RTT' },
    { href: '/calculateur-rupture-solde', label: 'Rupture & Solde' },
    { href: '/guides', label: 'Guides' },
  ];

  const headerHtml = `<div class="h-[3px] w-full grid grid-cols-3" aria-hidden="true"><div class="bg-[#002395]"></div><div class="bg-white"></div><div class="bg-[#ED2939]"></div></div><header class="bg-white/95 border-b border-slate-200/90"><div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6"><a href="/" class="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"><img src="/logo-128.png" alt="Logo BarèmePaie" width="28" height="28" class="h-7 w-7 object-contain" /><span>BarèmePaie</span></a><nav aria-label="Navigation principale" class="hidden lg:flex items-center h-full gap-6 text-sm font-medium text-slate-600">${navItems
    .map(
      (item) =>
        `<a href="${item.href}" class="inline-flex items-center whitespace-nowrap shrink-0 hover:text-[#002395]">${escapeHtml(item.label)}</a>`,
    )
    .join('')}</nav></div></header>`;

  const subtitleHtml = article
    ? `<div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-500"><span>${escapeHtml(article.category)}</span><span aria-hidden="true" class="text-[#002395] font-bold">·</span><span>Barèmes officiels France 2026</span><span aria-hidden="true" class="text-[#ED2939] font-bold">·</span><span>${article.readingTimeMin} min de lecture</span></div>`
    : `<div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-500"><span>${escapeHtml(seo.subtitleParts[0] ?? '')}</span><span aria-hidden="true" class="text-[#002395] font-bold">·</span><span>${escapeHtml(seo.subtitleParts[1] ?? '')}</span><span aria-hidden="true" class="text-[#ED2939] font-bold">·</span><span>${escapeHtml(seo.subtitleParts[2] ?? '')}</span></div>`;

  const trustLineHtml = isCalculatorRoute
    ? `<p class="inline-flex flex-wrap items-center gap-x-1.5 text-xs font-medium text-slate-600"><span class="text-[#002395]">Barèmes officiels 2026 vérifiés</span><span aria-hidden="true">·</span><span>100 % local (zéro donnée envoyée)</span></p>`
    : '';

  let primaryBlockHtml = '';
  if (article) {
    const primaryToolRoute = ROUTE_SEO[article.primaryTool.tab];
    const relatedTabsUnique = [
      article.primaryTool.tab,
      ...article.relatedToolTabs.filter((tab) => tab !== article.primaryTool.tab),
    ];
    const relatedToolsLinksHtml = relatedTabsUnique
      .map((tab) => {
        const target = ROUTE_SEO[tab];
        return `<a href="${escapeHtml(target.path)}" class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#002395] bg-blue-50/70 border border-[#002395]/20 rounded-md">${escapeHtml(target.navLabel)}</a>`;
      })
      .join('');

    const sommaireHtml = `<nav aria-label="Sommaire du guide" class="bg-white border border-slate-200/90 rounded-xl p-5 space-y-2.5"><p class="text-xs font-semibold text-slate-900">Sommaire du guide</p><ol class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">${article.sections
      .map(
        (s) =>
          `<li><a href="#${escapeHtml(s.id)}" class="inline-flex items-start gap-1.5 text-slate-600 hover:text-[#002395]"><span class="font-mono text-[#002395] shrink-0">${escapeHtml(s.number)}</span><span>${escapeHtml(s.heading)}</span></a></li>`,
      )
      .join('')}</ol></nav>`;

    primaryBlockHtml = `<div class="space-y-6"><article class="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4"><p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(article.excerpt)}</p><div class="rounded-lg bg-blue-50/70 border border-[#002395]/20 p-4 space-y-1.5"><p class="text-xs font-semibold text-[#002395]">L’essentiel à retenir (2026)</p><p class="text-sm text-slate-700 leading-relaxed">${escapeHtml(article.takeaway)}</p></div><div class="pt-1"><a href="${escapeHtml(primaryToolRoute.path)}" class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#002395] rounded-lg">${escapeHtml(article.primaryTool.label)}</a></div></article>${sommaireHtml}<div class="bg-white border border-slate-200/90 rounded-xl divide-y divide-slate-200/80">${article.sections
      .map(renderGuideSectionHtml)
      .join('')}</div><div class="bg-white border border-slate-200/90 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3"><div class="flex flex-wrap items-center gap-2"><span class="text-xs font-medium text-slate-500">Simulateurs associés :</span>${relatedToolsLinksHtml}</div><a href="/guides" class="text-xs font-semibold text-[#002395]">Tous les guides pratiques →</a></div></div>`;
  } else if (isCalculatorRoute) {
    const relatedToolsLinksHtml = seo.relatedTabs
      .map((relKey) => {
        const rel = ROUTE_SEO[relKey];
        return `<a href="${escapeHtml(rel.path)}" class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#002395] bg-blue-50/70 border border-[#002395]/20 rounded-md">${escapeHtml(rel.navLabel)}</a>`;
      })
      .join('');
    const matchingGuides = getGuidesForCalculator(seo.tab);
    const matchingGuidesHtml = matchingGuides
      .map(
        (guide) =>
          `<a href="/guides/${escapeHtml(guide.slug)}" class="font-medium text-slate-700 hover:text-[#002395]">${escapeHtml(guide.title.split(':')[0].trim())}</a>`,
      )
      .join('');

    primaryBlockHtml = `<section aria-label="Chargement du calculateur" class="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4"><div class="h-5 w-56 max-w-full rounded bg-slate-200 animate-pulse"></div><div class="h-24 rounded-lg bg-slate-100 animate-pulse"></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div class="h-12 rounded-lg bg-slate-100 animate-pulse"></div><div class="h-12 rounded-lg bg-slate-100 animate-pulse"></div></div></section><div class="bg-white border border-slate-200/90 rounded-xl p-5 space-y-3.5"><div class="space-y-1.5"><p class="text-xs font-semibold text-[#002395]">À retenir · ${escapeHtml(seo.navLabel)} (France)</p><p class="text-sm text-slate-700 leading-relaxed">${escapeHtml(seo.geoSummary)}</p></div><div class="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2"><span class="text-xs font-medium text-slate-500 mr-1">Simulateurs associés :</span>${relatedToolsLinksHtml}</div><div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs"><div class="flex flex-wrap items-center gap-x-3 gap-y-1.5"><span class="font-medium text-slate-500">Guides pratiques associés :</span>${matchingGuidesHtml}</div><a href="/guides" class="font-semibold text-[#002395]">Tous les guides →</a></div></div>`;
  } else if (seo.tab === 'guides') {
    const guideLinksHtml = GUIDES_ARTICLES.map(
      (g) =>
        `<li><a href="/guides/${escapeHtml(g.slug)}" class="text-sm font-medium text-[#002395]">${escapeHtml(g.title)}</a></li>`,
    ).join('');
    primaryBlockHtml = `<div class="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4"><p class="text-sm text-slate-700 leading-relaxed">${escapeHtml(seo.geoSummary)}</p><ul class="space-y-2 list-disc pl-5">${guideLinksHtml}</ul></div>`;
  } else {
    primaryBlockHtml = `<div class="bg-white border border-slate-200/90 rounded-xl p-6 space-y-3"><p class="text-sm text-slate-700 leading-relaxed">${escapeHtml(seo.geoSummary)}</p></div>`;
  }

  const faqs = article?.faqs ?? seo.routeFaqs;
  const faqContent =
    faqs.length > 0
      ? `<section aria-labelledby="static-faq-heading" class="bg-white border border-slate-200/90 rounded-xl divide-y divide-slate-200"><div class="p-5"><h2 id="static-faq-heading" class="text-base font-semibold text-slate-900">Questions fréquentes</h2></div>${faqs
          .map(
            (faq) =>
              `<article class="p-5 space-y-1.5"><h3 class="text-sm font-semibold text-slate-900">${escapeHtml(faq.question)}</h3><p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(faq.answer)}</p></article>`,
          )
          .join('')}</section>`
      : '';

  const footerHtml = `<footer class="border-t border-slate-200 bg-white mt-14 py-6 text-xs text-slate-500"><div class="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4"><p>© 2026 BarèmePaie · Calculs exécutés localement dans votre navigateur.</p><nav aria-label="Liens légaux et méthodologie" class="flex flex-wrap items-center gap-x-4 gap-y-1.5"><a href="/guides" class="text-slate-600 hover:text-[#002395] whitespace-nowrap">Guides pratiques 2026</a><a href="/a-propos" class="text-slate-600 hover:text-[#002395] whitespace-nowrap">À propos &amp; Méthodologie</a><a href="/mentions-legales" class="text-slate-600 hover:text-[#002395] whitespace-nowrap">Mentions légales</a><a href="/politique-confidentialite" class="text-slate-600 hover:text-[#002395] whitespace-nowrap">Confidentialité (RGPD)</a></nav></div></footer>`;

  return `<div class="min-h-screen flex flex-col bg-[#F6F7FB] text-slate-900">${headerHtml}<main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-7"><div class="space-y-1.5 max-w-3xl"><h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">${escapeHtml(title)}</h1>${subtitleHtml}${trustLineHtml}</div>${primaryBlockHtml}${faqContent}</main>${footerHtml}</div>`;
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
  const relativePath = pathname === '/' ? 'index.html' : `${pathname.slice(1)}.html`;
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
