import { MouseEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  ChevronDown,
  Search,
} from 'lucide-react';
import {
  GUIDES_ARTICLES,
  GUIDE_CATEGORIES,
  GuideArticle,
  GuideCategory,
  getGuideBySlug,
} from '../data/guidesData';
import { ActiveTab, ROUTE_SEO, resolveRouteFromPath } from '../utils/seoRoutes';

interface GuidesHubProps {
  guideSlug: string | null;
  onOpenGuide: (slug: string | null, scrollTop?: boolean) => (e?: MouseEvent) => void;
  onNavigateTab: (tab: ActiveTab, scrollTop?: boolean) => (e?: MouseEvent) => void;
}

export function GuidesHub({ guideSlug, onOpenGuide, onNavigateTab }: GuidesHubProps) {
  const article = useMemo(() => getGuideBySlug(guideSlug), [guideSlug]);

  if (article) {
    return (
      <GuideArticleView
        article={article}
        onOpenGuide={onOpenGuide}
        onNavigateTab={onNavigateTab}
      />
    );
  }

  return (
    <GuidesIndexView
      onOpenGuide={onOpenGuide}
      onNavigateTab={onNavigateTab}
    />
  );
}

function GuidesIndexView({
  onOpenGuide,
  onNavigateTab,
}: {
  onOpenGuide: (slug: string | null, scrollTop?: boolean) => (e?: MouseEvent) => void;
  onNavigateTab: (tab: ActiveTab, scrollTop?: boolean) => (e?: MouseEvent) => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | GuideCategory>('all');
  const [query, setQuery] = useState('');

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GUIDES_ARTICLES.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.primaryKeyword.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query]);

  const leadArticle = selectedCategory === 'all' && !query.trim() ? filteredArticles[0] : null;
  const gridArticles = leadArticle ? filteredArticles.slice(1) : filteredArticles;

  return (
    <section aria-label="Guides pratiques paie et droit du travail 2026" className="space-y-7">
      {/* Interactive Category Filter Bar + Search */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filtrer les guides par thématique"
          className="flex min-w-0 items-center gap-1 p-1 bg-slate-200/65 rounded-lg overflow-x-auto no-scrollbar"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-white text-[#002395] font-semibold shadow-xs'
                : 'font-medium text-slate-600 hover:text-[#002395]'
            }`}
          >
            Tous ({GUIDES_ARTICLES.length})
          </button>
          {GUIDE_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 text-xs rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#002395] font-semibold shadow-xs'
                    : 'font-medium text-slate-600 hover:text-[#002395]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64 shrink-0">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher (SMIC, ARE, RTT)…"
            aria-label="Rechercher un guide pratique"
            className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-white border border-slate-200/90 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#002395]"
          />
        </div>
      </div>

      {/* Lead Editorial Feature (Tier 1 Salience) */}
      {leadArticle && (
        <article className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span className="font-semibold text-[#002395]">Dossier à la une</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.readingTimeMin} min de lecture</span>
                  <span aria-hidden="true">·</span>
                  <span>Mis à jour {leadArticle.updatedLabel}</span>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                  <a
                    href={`/guides/${leadArticle.slug}`}
                    onClick={onOpenGuide(leadArticle.slug, true)}
                    className="hover:text-[#002395] transition-colors"
                  >
                    {leadArticle.title}
                  </a>
                </h2>

                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-2xl">
                  {leadArticle.excerpt}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href={`/guides/${leadArticle.slug}`}
                  onClick={onOpenGuide(leadArticle.slug, true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#002395] hover:bg-[#001a70] rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>Lire le dossier complet</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a
                  href={ROUTE_SEO[leadArticle.primaryTool.tab].path}
                  onClick={onNavigateTab(leadArticle.primaryTool.tab, true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#002395] hover:underline whitespace-nowrap"
                >
                  <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{leadArticle.primaryTool.label}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 bg-slate-50/80 border-t lg:border-t-0 lg:border-l border-slate-200/80 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-500">Repère officiel 2026</p>
                <p className="text-sm font-mono tabular-nums font-semibold text-[#002395]">
                  {leadArticle.keyBenchmark}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">{leadArticle.takeaway}</p>
              </div>
              <div className="pt-3 border-t border-slate-200/80 text-xs text-slate-500">
                Sources : Code du travail, URSSAF, Unédic &amp; Légifrance
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Secondary Articles Grid (Tier 2 Salience) */}
      {gridArticles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {gridArticles.map((item) => (
            <article
              key={item.slug}
              className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-6 flex flex-col justify-between gap-5 hover:border-[#002395]/35 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span className="font-semibold text-[#002395]">{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.readingTimeMin} min</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.updatedLabel}</span>
                </div>

                <h2 className="text-lg font-bold tracking-tight text-slate-900 leading-snug [text-wrap:balance]">
                  <a
                    href={`/guides/${item.slug}`}
                    onClick={onOpenGuide(item.slug, true)}
                    className="hover:text-[#002395] transition-colors"
                  >
                    {item.title}
                  </a>
                </h2>

                <p className="text-sm text-slate-600 leading-relaxed">{item.excerpt}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <p className="text-xs font-mono tabular-nums text-slate-700">
                  {item.keyBenchmark}
                </p>
                <div className="flex items-center justify-between gap-3">
                  <a
                    href={`/guides/${item.slug}`}
                    onClick={onOpenGuide(item.slug, true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#002395] hover:underline whitespace-nowrap"
                  >
                    <span>Lire le guide</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={ROUTE_SEO[item.primaryTool.tab].path}
                    onClick={onNavigateTab(item.primaryTool.tab, true)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#002395] transition-colors whitespace-nowrap"
                  >
                    <span>Simulateur lié</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200/90 rounded-xl p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-900">
            Aucun guide ne correspond à « {query} »
          </p>
          <p className="text-xs text-slate-500">
            Essayez un autre mot-clé (SMIC, rupture, ARE, RTT, intérim, TJM) ou réinitialisez le filtre.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setQuery('');
            }}
            className="mt-2 inline-flex items-center px-3.5 py-1.5 text-xs font-semibold text-[#002395] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
          >
            Afficher tous les guides
          </button>
        </div>
      )}
    </section>
  );
}

function GuideArticleView({
  article,
  onOpenGuide,
  onNavigateTab,
}: {
  article: GuideArticle;
  onOpenGuide: (slug: string | null, scrollTop?: boolean) => (e?: MouseEvent) => void;
  onNavigateTab: (tab: ActiveTab, scrollTop?: boolean) => (e?: MouseEvent) => void;
}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setOpenFaq(0);
  }, [article.slug]);

  const relatedGuides = useMemo(
    () => GUIDES_ARTICLES.filter((g) => g.slug !== article.slug).slice(0, 3),
    [article.slug],
  );

  const handleInternalLinkClick = (href: string) => (e: MouseEvent) => {
    const resolved = resolveRouteFromPath(href);
    if (resolved.tab === 'guides') {
      onOpenGuide(resolved.guideSlug, true)(e);
      return;
    }
    onNavigateTab(resolved.tab, true)(e);
  };

  return (
    <article aria-label={article.title} className="space-y-6">
      {/* Clean Breadcrumb Bar */}
      <nav
        aria-label="Fil d'Ariane"
        className="no-print flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <a
            href="/guides"
            onClick={onOpenGuide(null, true)}
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-[#002395] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tous les guides pratiques</span>
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-slate-700 font-medium">{article.category}</span>
        </div>

        <div className="flex items-center gap-2 text-slate-500">
          <span>{article.readingTimeMin} min de lecture</span>
          <span aria-hidden="true">·</span>
          <span>Mis à jour {article.updatedLabel}</span>
        </div>
      </nav>

      {/* Asymmetric Editorial Reading Canvas (8 cols prose + 4 cols sticky margin) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Executive Summary / À retenir */}
          <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#002395]">L’essentiel à retenir (2026)</p>
              <span className="text-xs font-mono tabular-nums text-slate-600">
                {article.keyBenchmark}
              </span>
            </div>
            <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
              {article.takeaway}
            </p>
          </div>

          <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-blue-50/70 border border-[#002395]/15 rounded-xl px-4 py-3">
            <p className="text-xs sm:text-sm text-slate-700">
              Prêt à appliquer ce guide à votre situation ?
            </p>
            <a
              href={ROUTE_SEO[article.primaryTool.tab].path}
              onClick={onNavigateTab(article.primaryTool.tab, true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#002395] hover:bg-[#001a70] rounded-lg transition-colors whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{article.primaryTool.label}</span>
            </a>
          </div>

          {/* Main Long-Form Editorial Body */}
          <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200/80">
            {article.sections.map((section) => (
              <section key={section.id} id={section.id} className="p-6 sm:p-7 space-y-4 scroll-mt-24">
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                  <span className="font-mono text-[#002395] mr-2">{section.number}</span>
                  {section.heading}
                </h2>

                <div className="space-y-3 max-w-prose">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                      {p}
                    </p>
                  ))}
                </div>

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2 text-sm text-slate-700 leading-relaxed max-w-prose list-disc pl-5 marker:text-[#002395]">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}

                {section.table && (
                  <div className="pt-1 space-y-2">
                    <div className="overflow-x-auto border border-slate-200/90 rounded-lg">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                            {section.table.headers.map((header, idx) => (
                              <th
                                key={header}
                                className={`py-2.5 px-3.5 whitespace-nowrap ${
                                  idx === 0 ? 'pl-4' : ''
                                }`}
                              >
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80">
                          {section.table.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-blue-50/25 transition-colors">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`py-2.5 px-3.5 ${
                                    cIdx === 0
                                      ? 'pl-4 font-medium text-slate-900'
                                      : 'font-mono tabular-nums text-slate-700'
                                  } ${
                                    cIdx === row.length - 1 ? 'font-semibold text-[#002395]' : ''
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-xs text-slate-500">{section.table.caption}</p>
                  </div>
                )}

                {section.example && (
                  <div className="bg-slate-50/85 border border-slate-200/90 rounded-lg p-4 sm:p-5 space-y-2.5">
                    <h3 className="text-xs font-semibold text-slate-900">{section.example.title}</h3>
                    <ul className="space-y-1 text-xs sm:text-sm text-slate-600 font-mono tabular-nums">
                      {section.example.lines.map((line, idx) => (
                        <li key={idx}>{line}</li>
                      ))}
                    </ul>
                    <p className="pt-2 border-t border-slate-200 text-sm font-semibold font-mono tabular-nums text-[#002395]">
                      {section.example.result}
                    </p>
                  </div>
                )}

                {section.relatedLinks && section.relatedLinks.length > 0 && (
                  <ul className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
                    {section.relatedLinks.map((link) => (
                      <li key={link.href} className="text-slate-600">
                        {link.context ? `${link.context} ` : ''}
                        <a
                          href={link.href}
                          onClick={handleInternalLinkClick(link.href)}
                          className="font-medium text-[#002395] hover:underline"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}

                {section.legalNote && (
                  <p className="text-xs text-slate-500 leading-relaxed pt-1">{section.legalNote}</p>
                )}
                {section.legalSources && section.legalSources.length > 0 && (
                  <ul className="space-y-1 pt-1 text-xs">
                    {section.legalSources.map((src) => (
                      <li key={src.url}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#002395] hover:underline"
                        >
                          {src.label} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Inline Conversion Card to Launch Matching Calculator */}
          <div className="no-print bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <p className="text-xs font-semibold text-[#002395]">Passer à votre propre simulation</p>
              <h3 className="text-base font-bold text-slate-900">{article.primaryTool.label}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {article.primaryTool.description}
              </p>
            </div>
            <a
              href={ROUTE_SEO[article.primaryTool.tab].path}
              onClick={onNavigateTab(article.primaryTool.tab, true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#002395] hover:bg-[#001a70] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Calculer maintenant</span>
            </a>
          </div>

          {/* Article-Specific FAQ Accordion */}
          {article.faqs.length > 0 && (
            <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200/80">
              <div className="px-6 py-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Questions fréquentes sur ce sujet
                </h2>
              </div>
              {article.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-blue-50/35 transition-colors cursor-pointer group"
                    >
                      <span
                        className={`text-sm font-medium ${
                          isOpen
                            ? 'text-[#002395] font-semibold'
                            : 'text-slate-900 group-hover:text-[#002395]'
                        }`}
                      >
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isOpen
                            ? 'rotate-180 text-[#002395]'
                            : 'text-slate-500 group-hover:text-[#002395]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-4 text-sm text-slate-600 leading-relaxed max-w-prose">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Right Margin Sidebar: Sommaire + Primary Simulator + Related Guides */}
        <aside className="no-print lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          {/* Sommaire */}
          <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-3">
            <div className="flex items-center gap-2 text-slate-900">
              <BookOpen className="w-4 h-4 text-[#002395]" aria-hidden="true" />
              <h2 className="text-sm font-semibold">Sommaire du guide</h2>
            </div>
            <ol className="space-y-2 text-xs">
              {article.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="flex items-start gap-2 text-slate-600 hover:text-[#002395] transition-colors leading-snug"
                  >
                    <span className="font-mono text-[#002395] shrink-0">{section.number}</span>
                    <span>{section.heading}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>

          {/* Direct Simulator CTA */}
          <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-3">
            <p className="text-xs font-semibold text-[#002395]">Outil BarèmePaie associé</p>
            <p className="text-sm font-semibold text-slate-900 leading-snug">
              {article.primaryTool.label}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {article.primaryTool.description}
            </p>
            <button
              type="button"
              onClick={onNavigateTab(article.primaryTool.tab, true)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#002395] hover:bg-[#001a70] rounded-lg transition-colors cursor-pointer"
            >
              <span>Ouvrir le calculateur</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Related Guides */}
          <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Autres guides 2026</h2>
            <ul className="space-y-2.5 divide-y divide-slate-100">
              {relatedGuides.map((rel) => (
                <li key={rel.slug} className="pt-2.5 first:pt-0">
                  <a
                    href={`/guides/${rel.slug}`}
                    onClick={onOpenGuide(rel.slug, true)}
                    className="group block space-y-1"
                  >
                    <p className="text-xs font-semibold text-slate-800 group-hover:text-[#002395] leading-snug transition-colors">
                      {rel.title}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {rel.category} · {rel.readingTimeMin} min
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </article>
  );
}
