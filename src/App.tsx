import { lazy, MouseEvent, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Printer, Search, X } from 'lucide-react';
import type { DepartureType } from './components/RuptureSoldeCalculator';
import { GuideFaq } from './components/GuideFaq';
import { GuidesHub } from './components/GuidesHub';
import { ToolDisclaimer } from './components/ToolDisclaimer';
import { TrustPages } from './components/TrustPages';
import { getGuideBySlug } from './data/guidesData';
import {
  ActiveTab,
  ROUTE_SEO,
  isTrustTab,
  resolveRouteFromPath,
} from './utils/seoRoutes';
import {
  DEFAULT_SETTINGS,
  DEFAULT_WEEK_DAYS,
  DayEntry,
  WeekSettings,
  buildTimesheetCsv,
  calculateWeekTotals,
} from './utils/timeMath';

const AssmatCongesCalculator = lazy(() =>
  import('./components/AssmatCongesCalculator').then((module) => ({
    default: module.AssmatCongesCalculator,
  })),
);
const BrutNetCalculator = lazy(() =>
  import('./components/BrutNetCalculator').then((module) => ({
    default: module.BrutNetCalculator,
  })),
);
const CentiemesConverter = lazy(() =>
  import('./components/CentiemesConverter').then((module) => ({
    default: module.CentiemesConverter,
  })),
);
const ChomageAreCalculator = lazy(() =>
  import('./components/ChomageAreCalculator').then((module) => ({
    default: module.ChomageAreCalculator,
  })),
);
const CongeMaterniteCalculator = lazy(() =>
  import('./components/CongeMaterniteCalculator').then((module) => ({
    default: module.CongeMaterniteCalculator,
  })),
);
const CongesRttCalculator = lazy(() =>
  import('./components/CongesRttCalculator').then((module) => ({
    default: module.CongesRttCalculator,
  })),
);
const DurationCalculator = lazy(() =>
  import('./components/DurationCalculator').then((module) => ({
    default: module.DurationCalculator,
  })),
);
const EurlSasuCalculator = lazy(() =>
  import('./components/EurlSasuCalculator').then((module) => ({
    default: module.EurlSasuCalculator,
  })),
);
const InterimSalaryCalculator = lazy(() =>
  import('./components/InterimSalaryCalculator').then((module) => ({
    default: module.InterimSalaryCalculator,
  })),
);
const JoursOuvresCalculator = lazy(() =>
  import('./components/JoursOuvresCalculator').then((module) => ({
    default: module.JoursOuvresCalculator,
  })),
);
const MargeCommercialeCalculator = lazy(() =>
  import('./components/MargeCommercialeCalculator').then((module) => ({
    default: module.MargeCommercialeCalculator,
  })),
);
const PreavisCalculator = lazy(() =>
  import('./components/PreavisCalculator').then((module) => ({
    default: module.PreavisCalculator,
  })),
);
const PrimeActiviteCalculator = lazy(() =>
  import('./components/PrimeActiviteCalculator').then((module) => ({
    default: module.PrimeActiviteCalculator,
  })),
);
const PrimeAncienneteCalculator = lazy(() =>
  import('./components/PrimeAncienneteCalculator').then((module) => ({
    default: module.PrimeAncienneteCalculator,
  })),
);
const RuptureSoldeCalculator = lazy(() =>
  import('./components/RuptureSoldeCalculator').then((module) => ({
    default: module.RuptureSoldeCalculator,
  })),
);
const TempsPartielTherapeutiqueCalculator = lazy(() =>
  import('./components/TempsPartielTherapeutiqueCalculator').then((module) => ({
    default: module.TempsPartielTherapeutiqueCalculator,
  })),
);
const TjmFreelanceCalculator = lazy(() =>
  import('./components/TjmFreelanceCalculator').then((module) => ({
    default: module.TjmFreelanceCalculator,
  })),
);
const WorkWeekCalculator = lazy(() =>
  import('./components/WorkWeekCalculator').then((module) => ({
    default: module.WorkWeekCalculator,
  })),
);

const STORAGE_KEY = 'chronopaie_timesheet_v1';

interface StoredState {
  days: DayEntry[];
  settings: WeekSettings;
}

function loadInitialState(): StoredState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { days: DEFAULT_WEEK_DAYS, settings: DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    const days = Array.isArray(parsed.days) && parsed.days.length === 7 ? parsed.days : DEFAULT_WEEK_DAYS;
    const settings = parsed.settings ? { ...DEFAULT_SETTINGS, ...parsed.settings } : DEFAULT_SETTINGS;
    return { days, settings };
  } catch {
    return { days: DEFAULT_WEEK_DAYS, settings: DEFAULT_SETTINGS };
  }
}

function setMetaContent(selector: string, content: string) {
  const el = document.querySelector(selector);
  if (el) {
    el.setAttribute('content', content);
  }
}

function setLinkHref(selector: string, href: string) {
  const el = document.querySelector(selector);
  if (el) {
    el.setAttribute('href', href);
  }
}

function CalculatorSkeleton() {
  return (
    <section
      role="status"
      aria-label="Chargement du calculateur"
      className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4"
    >
      <span className="sr-only">Chargement du calculateur…</span>
      <div className="h-5 w-56 max-w-full rounded bg-slate-200 animate-pulse" />
      <div className="h-24 rounded-lg bg-slate-100 animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="h-12 rounded-lg bg-slate-100 animate-pulse" />
        <div className="h-12 rounded-lg bg-slate-100 animate-pulse" />
      </div>
    </section>
  );
}

const PRIMARY_DESKTOP_TABS: ActiveTab[] = [
  'week',
  'brut-net',
  'conges-rtt',
  'rupture-solde',
  'guides',
];

const MORE_DESKTOP_GROUPS: Array<{
  heading: string;
  items: Array<{ key: ActiveTab; label: string; desc: string }>;
}> = [
  {
    heading: 'Fin de contrat & Chômage',
    items: [
      {
        key: 'chomage-are',
        label: 'Chômage ARE (2026)',
        desc: 'France Travail, SJR & différés',
      },
      {
        key: 'preavis-demission',
        label: 'Préavis de démission',
        desc: 'Date de fin exacte & CP',
      },
      {
        key: 'preavis-licenciement',
        label: 'Préavis de licenciement',
        desc: '1 à 3 mois (Art. L1234-1)',
      },
      {
        key: 'rupture-conventionnelle',
        label: 'Rupture conventionnelle',
        desc: 'Indemnité légale 1/4 + 1/3',
      },
      {
        key: 'licenciement',
        label: 'Indemnité de licenciement',
        desc: 'CDI (seuil 8 mois)',
      },
      {
        key: 'solde-tout-compte',
        label: 'Solde de tout compte CDI',
        desc: 'Prorata + ICCP + indemnité',
      },
      {
        key: 'solde-cdd',
        label: 'Solde de tout compte CDD',
        desc: 'Prime de précarité 10% + ICCP',
      },
    ],
  },
  {
    heading: 'Statuts & Temps de travail',
    items: [
      {
        key: 'salaire-interim',
        label: 'Salaire Intérim (+21%)',
        desc: 'IFM 10% + ICP 10% en cascade',
      },
      {
        key: 'tjm-freelance',
        label: 'TJM Freelance / Micro',
        desc: 'URSSAF 2026 (25,6% BNC / ACRE)',
      },
      {
        key: 'eurl-sasu',
        label: 'EURL / SASU vs Micro',
        desc: 'TNS vs assimilé salarié & IS 2026',
      },
      {
        key: 'marge-commerciale',
        label: 'Marge commerciale 2027',
        desc: 'Taux de marge, marque & coef HT/TTC',
      },
      {
        key: 'prime-anciennete',
        label: 'Prime d’ancienneté',
        desc: 'Métallurgie A1–E10 & conventions',
      },
      {
        key: 'prime-activite',
        label: 'Prime d’activité 2026',
        desc: 'Barème CAF avril 2026 & Net Social',
      },
      {
        key: 'conges-assmat',
        label: 'Congés payés Assmat',
        desc: 'Année incomplète, 10% & Pajemploi',
      },
      {
        key: 'conge-maternite',
        label: 'Congé maternité & IJSS',
        desc: 'Dates exactes (16–46 sem.) & CPAM',
      },
      {
        key: 'temps-partiel-therapeutique',
        label: 'Temps partiel thérapeutique',
        desc: 'Salaire + IJSS (plafond 1,4 SMIC)',
      },
      {
        key: 'rtt',
        label: 'Calculateur RTT 2026–2027',
        desc: 'Forfait jours 218j & 39h',
      },
      {
        key: 'heures-sup',
        label: 'Heures sup (+25%/+50%)',
        desc: 'Majoration au-delà de 35h',
      },
      {
        key: 'jours-ouvres',
        label: 'Jours ouvrés & fériés',
        desc: '11 fériés France & Alsace-Moselle',
      },
      {
        key: 'centiemes',
        label: 'Centièmes d’heure',
        desc: 'Base 60 ↔ Base 100 paie',
      },
      {
        key: 'durations',
        label: 'Calculatrice de durées',
        desc: 'Écarts, pauses et nuit',
      },
    ],
  },
];

const ALL_MORE_KEYS = new Set<ActiveTab>(
  MORE_DESKTOP_GROUPS.flatMap((g) => g.items.map((i) => i.key)),
);

const MOBILE_TOOL_GROUPS: Array<{
  heading: string;
  keys: ActiveTab[];
}> = [
  {
    heading: 'Temps de travail & Heures',
    keys: ['week', 'heures-sup', 'jours-ouvres', 'centiemes', 'durations'],
  },
  {
    heading: 'Salaires, Intérim & Freelance',
    keys: [
      'brut-net',
      'prime-anciennete',
      'salaire-interim',
      'tjm-freelance',
      'eurl-sasu',
      'marge-commerciale',
      'temps-partiel-therapeutique',
    ],
  },
  {
    heading: 'Congés, RTT & Préavis',
    keys: [
      'conges-rtt',
      'conges-assmat',
      'conge-maternite',
      'prime-activite',
      'rtt',
      'preavis-demission',
      'preavis-licenciement',
    ],
  },
  {
    heading: 'Fin de contrat & Chômage',
    keys: [
      'rupture-solde',
      'rupture-conventionnelle',
      'licenciement',
      'solde-tout-compte',
      'solde-cdd',
      'chomage-are',
    ],
  },
];

const MOBILE_QUICK_TABS: Array<{ key: ActiveTab; label: string }> = [
  { key: 'week', label: 'Heures 35h' },
  { key: 'brut-net', label: 'Brut ↔ Net' },
  { key: 'conges-rtt', label: 'Congés & RTT' },
  { key: 'rupture-solde', label: 'Rupture & Solde' },
  { key: 'chomage-are', label: 'Chômage ARE' },
  { key: 'preavis-demission', label: 'Préavis' },
  { key: 'salaire-interim', label: 'Intérim +21%' },
  { key: 'tjm-freelance', label: 'TJM Freelance' },
  { key: 'guides', label: 'Guides 2026' },
];

const TOOL_SEARCH_GROUPS: Array<{ heading: string; keys: ActiveTab[] }> = [
  {
    heading: 'Temps & Horaires',
    keys: ['week', 'heures-sup', 'jours-ouvres', 'centiemes', 'durations'],
  },
  {
    heading: 'Salaires & Indépendants',
    keys: ['brut-net', 'prime-anciennete', 'salaire-interim', 'tjm-freelance', 'eurl-sasu', 'marge-commerciale'],
  },
  {
    heading: 'Fin de contrat & Chômage',
    keys: [
      'rupture-solde',
      'rupture-conventionnelle',
      'licenciement',
      'solde-tout-compte',
      'solde-cdd',
      'preavis-demission',
      'preavis-licenciement',
      'chomage-are',
    ],
  },
  {
    heading: 'Aides CAF & Famille',
    keys: [
      'prime-activite',
      'conges-rtt',
      'conges-assmat',
      'conge-maternite',
      'temps-partiel-therapeutique',
      'rtt',
    ],
  },
];

const TOOL_SEARCH_TERMS: Partial<Record<ActiveTab, string>> = {
  week: 'feuille de temps pointage horaires',
  'heures-sup': 'majorations heures supplémentaires',
  'brut-net': 'salaire net impôt prélèvement à la source net imposable mutuelle',
  'conges-assmat': 'nounou pajemploi assistante maternelle simulation',
  'conge-maternite': 'grossesse dpa accouchement ijss cpam prenatal postnatal pathologique',
  'temps-partiel-therapeutique': 'mi-temps therapeutique arret maladie ijss cpam 1.4 smic',
  'prime-activite': 'prime activite caf montant net social apl bonification parent isole etudiant apprenti 2026',
  'chomage-are': 'allocation chômage france travail',
  'salaire-interim': 'intérimaire ifm icp panier',
  'tjm-freelance': 'micro entrepreneur urssaf revenu indépendant',
  'eurl-sasu': 'eurl sasu micro entreprise societe tns assimile salarie dividendes is pfu',
  'marge-commerciale': 'marge commerciale brute taux de marque coefficient multiplicateur ht ttc tva 2027 micro entreprise',
  'rupture-conventionnelle': 'syntec cadre etam indemnite arret maladie',
  'rupture-solde': 'depart retraite mise retraite syntec',
  centiemes: 'base 60 base 100 minutes heures',
};

const FOOTER_GROUPS: Array<{ heading: string; keys: ActiveTab[] }> = [
  {
    heading: 'Temps & Horaires',
    keys: ['week', 'heures-sup', 'jours-ouvres', 'centiemes', 'durations'],
  },
  {
    heading: 'Salaires & Statuts',
    keys: [
      'brut-net',
      'prime-anciennete',
      'salaire-interim',
      'tjm-freelance',
      'eurl-sasu',
      'marge-commerciale',
      'temps-partiel-therapeutique',
      'prime-activite',
      'conges-rtt',
      'conges-assmat',
      'conge-maternite',
      'rtt',
    ],
  },
  {
    heading: 'Départ & Chômage',
    keys: [
      'preavis-demission',
      'preavis-licenciement',
      'chomage-are',
      'rupture-conventionnelle',
      'licenciement',
      'solde-tout-compte',
      'solde-cdd',
    ],
  },
];

function getDepartureTypeForTab(tab: ActiveTab): DepartureType | undefined {
  if (tab === 'rupture-conventionnelle' || tab === 'solde-tout-compte') return 'rupture';
  if (tab === 'licenciement') return 'licenciement';
  if (tab === 'solde-cdd') return 'cdd';
  return undefined;
}

function normalizeSearchText(value: string): string {
  return value
    .toLocaleLowerCase('fr-FR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);
  const initialRoute = useMemo(() => resolveRouteFromPath(window.location.pathname), []);
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialRoute.tab);
  const [guideSlug, setGuideSlug] = useState<string | null>(initialRoute.guideSlug);
  const [days, setDays] = useState<DayEntry[]>(initial.days);
  const [settings, setSettings] = useState<WeekSettings>(initial.settings);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [toolSearchOpen, setToolSearchOpen] = useState(false);
  const [toolSearchQuery, setToolSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const toolSearchInputRef = useRef<HTMLInputElement>(null);

  const totals = useMemo(() => calculateWeekTotals(days, settings), [days, settings]);
  const currentSeo = ROUTE_SEO[activeTab];
  const currentArticle = useMemo(
    () => (activeTab === 'guides' ? getGuideBySlug(guideSlug) : undefined),
    [activeTab, guideSlug],
  );
  const isMoreTabActive = ALL_MORE_KEYS.has(activeTab);
  const filteredToolGroups = useMemo(() => {
    const query = normalizeSearchText(toolSearchQuery.trim());
    return TOOL_SEARCH_GROUPS.map((group) => ({
      ...group,
      keys: group.keys.filter((key) => {
        const route = ROUTE_SEO[key];
        const searchableText = normalizeSearchText(
          [
            route.navLabel,
            route.title,
            route.h1,
            route.description,
            route.geoSummary,
            TOOL_SEARCH_TERMS[key] ?? '',
          ].join(' '),
        );
        return !query || searchableText.includes(query);
      }),
    })).filter((group) => group.keys.length > 0);
  }, [toolSearchQuery]);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = resolveRouteFromPath(window.location.pathname);
      setActiveTab(next.tab);
      setGuideSlug(next.guideSlug);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Close desktop dropdown on outside click or Escape
  useEffect(() => {
    if (!moreOpen) return;
    const handlePointerDown = (event: globalThis.MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreOpen]);

  useEffect(() => {
    if (!toolSearchOpen) return;
    toolSearchInputRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setToolSearchOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [toolSearchOpen]);

  // Update title, meta tags, hreflang, canonical, and per-route JSON-LD (SEO + GEO + Article)
  useEffect(() => {
    const pageTitle = currentArticle ? currentArticle.metaTitle : currentSeo.title;
    const pageDescription = currentArticle ? currentArticle.metaDescription : currentSeo.description;
    const pagePath = currentArticle ? `/guides/${currentArticle.slug}` : currentSeo.path;
    const canonicalUrl = `${window.location.origin}${pagePath}`;
    const ogImageUrl = `${window.location.origin}/og-image.jpg`;

    document.title = pageTitle;
    setMetaContent('meta[name="description"]', pageDescription);
    setMetaContent('meta[property="og:type"]', currentArticle ? 'article' : 'website');
    setMetaContent('meta[property="og:title"]', pageTitle);
    setMetaContent('meta[property="og:description"]', pageDescription);
    setMetaContent('meta[name="twitter:title"]', pageTitle);
    setMetaContent('meta[name="twitter:description"]', pageDescription);

    setLinkHref('link[rel="canonical"]', canonicalUrl);
    setLinkHref('link[rel="alternate"][hreflang="fr-FR"]', canonicalUrl);
    setLinkHref('link[rel="alternate"][hreflang="x-default"]', canonicalUrl);
    setMetaContent('meta[property="og:image"]', ogImageUrl);
    setMetaContent('meta[name="twitter:image"]', ogImageUrl);

    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', canonicalUrl);

    let routeLd = document.getElementById('route-jsonld') as HTMLScriptElement | null;
    if (!routeLd) {
      routeLd = document.createElement('script');
      routeLd.id = 'route-jsonld';
      routeLd.type = 'application/ld+json';
      document.head.appendChild(routeLd);
    }

    const breadcrumbItems = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'BarèmePaie',
        item: `${window.location.origin}/`,
      },
    ];

    if (currentArticle) {
      breadcrumbItems.push(
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Guides pratiques',
          item: `${window.location.origin}/guides`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: currentArticle.title,
          item: canonicalUrl,
        },
      );
    } else if (currentSeo.path !== '/') {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 2,
        name: currentSeo.navLabel,
        item: canonicalUrl,
      });
    }

    const primaryNode: Record<string, unknown> = currentArticle
      ? {
          '@type': 'Article',
          headline: currentArticle.title,
          description: currentArticle.metaDescription,
          url: canonicalUrl,
          mainEntityOfPage: canonicalUrl,
          image: ogImageUrl,
          inLanguage: 'fr-FR',
          datePublished: currentArticle.publishedAt,
          dateModified: currentArticle.updatedAt,
          articleSection: currentArticle.category,
          author: {
            '@type': 'Organization',
            name: 'BarèmePaie',
            url: `${window.location.origin}/a-propos`,
          },
          publisher: {
            '@type': 'Organization',
            name: 'BarèmePaie',
            url: `${window.location.origin}/`,
            logo: {
              '@type': 'ImageObject',
              url: `${window.location.origin}/logo.png`,
              width: 512,
              height: 512,
            },
          },
        }
      : {
          '@type':
            currentSeo.tab === 'a-propos'
              ? 'AboutPage'
              : currentSeo.tab === 'guides'
                ? 'CollectionPage'
                : 'WebPage',
          name: currentSeo.title,
          description: currentSeo.description,
          url: canonicalUrl,
          inLanguage: 'fr-FR',
          dateModified: '2026-11-26',
          isPartOf: {
            '@type': 'WebSite',
            name: 'BarèmePaie',
            url: `${window.location.origin}/`,
          },
          publisher: {
            '@type': 'Organization',
            name: 'BarèmePaie',
            url: `${window.location.origin}/`,
          },
          about: {
            '@type': 'Thing',
            name: currentSeo.h1,
            description: currentRouteSummary(currentSeo.geoSummary),
          },
        };

    const graph: Array<Record<string, unknown>> = [
      primaryNode,
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
    ];

    const faqsForSchema = currentArticle ? currentArticle.faqs : currentSeo.routeFaqs;
    if (faqsForSchema.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqsForSchema.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    routeLd.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [currentSeo, currentArticle]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ days, settings }));
      const now = new Date();
      setLastSavedAt(
        now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [days, settings]);

  const navigateToTab = (tab: ActiveTab, scrollTop = false) => (e?: MouseEvent) => {
    if (e) e.preventDefault();
    const targetPath = ROUTE_SEO[tab].path;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setActiveTab(tab);
    setGuideSlug(null);
    setMoreOpen(false);
    setToolSearchOpen(false);
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openGuide = (slug: string | null, scrollTop = true) => (e?: MouseEvent) => {
    if (e) e.preventDefault();
    const targetPath = slug ? `/guides/${slug}` : '/guides';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setActiveTab('guides');
    setGuideSlug(slug);
    setMoreOpen(false);
    setToolSearchOpen(false);
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleUpdateDay = (id: string, patch: Partial<DayEntry>) => {
    setDays((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const handleApplyDayToWorkweek = (sourceDay: DayEntry) => {
    const workweekIds = new Set(['lun', 'mar', 'mer', 'jeu', 'ven']);
    setDays((prev) =>
      prev.map((d) =>
        workweekIds.has(d.id)
          ? {
              ...d,
              enabled: true,
              start: sourceDay.start,
              end: sourceDay.end,
              breakMinutes: sourceDay.breakMinutes,
            }
          : d,
      ),
    );
  };

  const handleUpdateSettings = (patch: Partial<WeekSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleApplyPreset = (preset: '35h' | '39h' | 'clear') => {
    if (preset === '35h') {
      setSettings((prev) => ({ ...prev, baseWeeklyHours: 35 }));
      setDays([
        { id: 'lun', dayName: 'Lundi', shortName: 'Lun', enabled: true, start: '09:00', end: '17:00', breakMinutes: 60 },
        { id: 'mar', dayName: 'Mardi', shortName: 'Mar', enabled: true, start: '09:00', end: '17:00', breakMinutes: 60 },
        { id: 'mer', dayName: 'Mercredi', shortName: 'Mer', enabled: true, start: '09:00', end: '17:00', breakMinutes: 60 },
        { id: 'jeu', dayName: 'Jeudi', shortName: 'Jeu', enabled: true, start: '09:00', end: '17:00', breakMinutes: 60 },
        { id: 'ven', dayName: 'Vendredi', shortName: 'Ven', enabled: true, start: '09:00', end: '17:00', breakMinutes: 60 },
        { id: 'sam', dayName: 'Samedi', shortName: 'Sam', enabled: false, start: '09:00', end: '13:00', breakMinutes: 0 },
        { id: 'dim', dayName: 'Dimanche', shortName: 'Dim', enabled: false, start: '09:00', end: '13:00', breakMinutes: 0 },
      ]);
      return;
    }

    if (preset === '39h') {
      setSettings((prev) => ({ ...prev, baseWeeklyHours: 35 }));
      setDays([
        { id: 'lun', dayName: 'Lundi', shortName: 'Lun', enabled: true, start: '08:30', end: '17:30', breakMinutes: 60 },
        { id: 'mar', dayName: 'Mardi', shortName: 'Mar', enabled: true, start: '08:30', end: '17:30', breakMinutes: 60 },
        { id: 'mer', dayName: 'Mercredi', shortName: 'Mer', enabled: true, start: '08:30', end: '17:30', breakMinutes: 60 },
        { id: 'jeu', dayName: 'Jeudi', shortName: 'Jeu', enabled: true, start: '08:30', end: '17:30', breakMinutes: 60 },
        { id: 'ven', dayName: 'Vendredi', shortName: 'Ven', enabled: true, start: '08:30', end: '16:30', breakMinutes: 60 },
        { id: 'sam', dayName: 'Samedi', shortName: 'Sam', enabled: false, start: '09:00', end: '13:00', breakMinutes: 0 },
        { id: 'dim', dayName: 'Dimanche', shortName: 'Dim', enabled: false, start: '09:00', end: '13:00', breakMinutes: 0 },
      ]);
      return;
    }

    setDays((prev) =>
      prev.map((d) => ({
        ...d,
        enabled: false,
        start: '09:00',
        end: '17:00',
        breakMinutes: 60,
      })),
    );
  };

  const handleExportCsv = () => {
    const csv = buildTimesheetCsv(days, settings, totals);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const slug = (settings.periodLabel || 'feuille-heures')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '');
    link.download = `baremepaie-${slug || 'semaine'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const isRuptureRoute =
    activeTab === 'rupture-solde' ||
    activeTab === 'rupture-conventionnelle' ||
    activeTab === 'licenciement' ||
    activeTab === 'solde-tout-compte' ||
    activeTab === 'solde-cdd';
  const hasMobileStickyResult =
    activeTab === 'salaire-interim' ||
    activeTab === 'brut-net' ||
    activeTab === 'tjm-freelance' ||
    activeTab === 'eurl-sasu' ||
    activeTab === 'marge-commerciale' ||
    activeTab === 'conge-maternite' ||
    activeTab === 'temps-partiel-therapeutique' ||
    activeTab === 'prime-activite' ||
    isRuptureRoute;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7FB] text-slate-900">
      {/* Sticky Civic Ribbon + Top Bar Contract: Brand — 6 top-level items — 1 primary CTA */}
      <div className="no-print sticky top-0 z-30 relative">
        <div className="h-[3px] w-full grid grid-cols-3" aria-hidden="true">
          <div className="bg-[#002395]" />
          <div className="bg-white" />
          <div className="bg-[#ED2939]" />
        </div>

        <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
            <a
              href={ROUTE_SEO.week.path}
              onClick={navigateToTab('week', true)}
              className="group inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display focus:outline-none focus-visible:ring-2 focus-visible:ring-[#002395] rounded-md"
            >
              <picture className="shrink-0">
                <source srcSet="/logo.webp" type="image/webp" />
                <img
                  src="/logo-128.png"
                  alt="Logo BarèmePaie"
                  width={28}
                  height={28}
                  decoding="async"
                  fetchPriority="high"
                  className="h-7 w-7 object-contain transition-transform duration-150 group-hover:scale-105"
                />
              </picture>
              <span className="group-hover:text-[#002395] transition-colors">BarèmePaie</span>
            </a>

            <nav aria-label="Navigation principale" className="hidden lg:flex items-center h-full gap-6 text-sm font-medium text-slate-600">
              {PRIMARY_DESKTOP_TABS.map((key) => (
                <a
                  key={key}
                  href={ROUTE_SEO[key].path}
                  onClick={navigateToTab(key, true)}
                  className={`relative h-full inline-flex items-center transition-colors duration-150 whitespace-nowrap shrink-0 hover:text-[#002395] focus:outline-none focus-visible:text-[#002395] ${
                    activeTab === key
                      ? 'text-[#002395] font-semibold after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#002395]'
                      : ''
                  }`}
                >
                  {ROUTE_SEO[key].navLabel}
                </a>
              ))}

              {/* 6th nav item: grouped dropdown for specialized SEO routes */}
              <div ref={dropdownRef} className="relative h-full flex items-center">
                <button
                  type="button"
                  aria-expanded={moreOpen}
                  aria-haspopup="true"
                  onClick={() => setMoreOpen((prev) => !prev)}
                  className={`relative h-full inline-flex items-center gap-1 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer hover:text-[#002395] focus:outline-none focus-visible:text-[#002395] ${
                    isMoreTabActive
                      ? 'text-[#002395] font-semibold after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#002395]'
                      : ''
                  }`}
                >
                  <span>Plus d’outils</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${moreOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {moreOpen && (
                  <div className="absolute right-0 top-full mt-1.5 w-[540px] bg-white border border-slate-200/90 rounded-xl shadow-[0_12px_32px_rgba(15,23,42,0.10)] p-3 z-40 grid grid-cols-2 divide-x divide-slate-100">
                    {MORE_DESKTOP_GROUPS.map((group, idx) => (
                      <div key={group.heading} className={`space-y-0.5 ${idx === 0 ? 'pr-3' : 'pl-3'}`}>
                        <p className="px-3 py-1.5 text-xs font-semibold text-slate-400">
                          {group.heading}
                        </p>
                        {group.items.map((item) => {
                          const selected = activeTab === item.key;
                          return (
                            <a
                              key={item.key}
                              href={ROUTE_SEO[item.key].path}
                              onClick={navigateToTab(item.key, true)}
                              className={`block px-3 py-2 rounded-lg transition-colors duration-150 ${
                                selected
                                  ? 'bg-blue-50/85 text-[#002395]'
                                  : 'text-slate-700 hover:bg-slate-50 hover:text-[#002395]'
                              }`}
                            >
                              <div className="text-xs font-semibold leading-snug">{item.label}</div>
                              <div className="text-[11px] text-slate-500 leading-tight mt-0.5">{item.desc}</div>
                            </a>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={toolSearchOpen ? 'Fermer la recherche' : 'Rechercher un simulateur'}
                aria-expanded={toolSearchOpen}
                aria-controls="tool-search-panel"
                onClick={() => {
                  setToolSearchOpen((open) => !open);
                  setMoreOpen(false);
                }}
                className="inline-flex items-center justify-center w-9 h-9 text-slate-600 hover:text-[#002395] hover:bg-blue-50 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#002395]"
              >
                {toolSearchOpen ? (
                  <X className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Search className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                aria-label="Imprimer ou enregistrer en PDF"
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold text-white bg-[#002395] hover:bg-[#001a70] active:bg-[#001458] rounded-lg shadow-[0_1px_2px_rgba(0,35,149,0.22)] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#002395] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Imprimer / PDF</span>
              </button>
            </div>
          </div>
        </header>
        {toolSearchOpen && (
          <div
            id="tool-search-panel"
            className="absolute inset-x-0 top-full bg-white border-b border-slate-200 shadow-[0_12px_24px_rgba(15,23,42,0.10)]"
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-4">
              <div className="relative">
                <label htmlFor="tool-search" className="sr-only">
                  Rechercher un simulateur
                </label>
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  ref={toolSearchInputRef}
                  id="tool-search"
                  type="search"
                  value={toolSearchQuery}
                  onChange={(event) => setToolSearchQuery(event.target.value)}
                  placeholder="Rechercher un simulateur…"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002395]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-h-[50vh] overflow-y-auto">
                {filteredToolGroups.map((group) => (
                  <section key={group.heading} aria-label={group.heading} className="space-y-1">
                    <h2 className="px-2 py-1 text-xs font-semibold text-slate-500">
                      {group.heading}
                    </h2>
                    {group.keys.map((key) => (
                      <a
                        key={key}
                        href={ROUTE_SEO[key].path}
                        onClick={navigateToTab(key, true)}
                        className="block rounded-lg px-2 py-2 hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#002395]"
                      >
                        <span className="block text-sm font-medium text-slate-800">
                          {ROUTE_SEO[key].navLabel}
                        </span>
                        <span className="block mt-0.5 text-xs text-slate-500 line-clamp-2">
                          {ROUTE_SEO[key].description}
                        </span>
                      </a>
                    ))}
                  </section>
                ))}
                {filteredToolGroups.length === 0 && (
                  <p className="sm:col-span-2 lg:col-span-4 py-4 text-sm text-slate-500">
                    Aucun simulateur ne correspond à cette recherche.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Workspace */}
      <main
        id="top"
        className={`flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-7 ${
          hasMobileStickyResult ? 'pb-28 lg:pb-9' : ''
        }`}
      >
        {/* Universal Print / PDF Header (shown only when exporting to PDF / printing) */}
        <div className="hidden print-only pb-4 mb-2 border-b-2 border-[#002395]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#002395]">
                BarèmePaie · Simulation France (Barèmes 2026)
              </p>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                {currentArticle ? currentArticle.title : currentSeo.h1}
              </h2>
            </div>
            <div className="text-right text-xs text-slate-500">
              <p>
                Édité le{' '}
                {new Date().toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
              <p className="font-mono mt-0.5">baremepaie.com</p>
            </div>
          </div>
        </div>

        {/* Hero Heading + Compact Responsive Tool Switcher (Mobile & Tablet only, hidden on desktop lg+) */}
        <div className="no-print flex flex-col gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {currentArticle ? currentArticle.title : currentSeo.h1}
            </h1>
            {currentArticle ? (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-500">
                <span>{currentArticle.category}</span>
                <span aria-hidden="true" className="text-[#002395] font-bold">·</span>
                <span>Barèmes officiels France 2026</span>
                <span aria-hidden="true" className="text-[#ED2939] font-bold">·</span>
                <span>{currentArticle.readingTimeMin} min de lecture</span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-500">
                <span>{currentSeo.subtitleParts[0]}</span>
                <span aria-hidden="true" className="text-[#002395] font-bold">·</span>
                <span>{currentSeo.subtitleParts[1]}</span>
                <span aria-hidden="true" className="text-[#ED2939] font-bold">·</span>
                <span>{currentSeo.subtitleParts[2]}</span>
              </div>
            )}
            {!isTrustTab(activeTab) && activeTab !== 'guides' && (
              <a
                href={ROUTE_SEO['a-propos'].path}
                onClick={navigateToTab('a-propos', true)}
                className="inline-flex flex-wrap items-center gap-x-1.5 text-[11px] sm:text-xs font-medium text-slate-600 hover:text-[#002395] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#002395] rounded"
              >
                <span className="text-[#002395]">Barèmes officiels 2026 vérifiés</span>
                <span aria-hidden="true">·</span>
                <span>100 % local (zéro donnée envoyée)</span>
              </a>
            )}
          </div>

          {/* Compact Mobile/Tablet Switcher: Selector on tool routes + persistent quick rail */}
          <div className="lg:hidden space-y-2.5">
            {!isTrustTab(activeTab) && activeTab !== 'guides' && (
              <div className="flex items-center gap-2">
                <label htmlFor="mobile-tool-select" className="sr-only">
                  Choisir un simulateur
                </label>
                <select
                  id="mobile-tool-select"
                  value={activeTab}
                  onChange={(e) => navigateToTab(e.target.value as ActiveTab, false)()}
                  className="w-full px-3.5 py-2.5 text-sm font-semibold text-slate-900 bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] focus:outline-none focus:ring-2 focus:ring-[#002395]"
                >
                  {MOBILE_TOOL_GROUPS.map((group) => (
                    <optgroup key={group.heading} label={group.heading}>
                      {group.keys.map((key) => (
                        <option key={key} value={key}>
                          {ROUTE_SEO[key].navLabel}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            )}

            <div
              role="tablist"
              aria-label="Accès rapide aux calculateurs"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
            >
              {MOBILE_QUICK_TABS.map((item) => (
                <a
                  key={item.key}
                  href={ROUTE_SEO[item.key].path}
                  role="tab"
                  aria-selected={activeTab === item.key}
                  onClick={navigateToTab(item.key)}
                  className={`px-3 py-1.5 text-xs rounded-lg border transition-all duration-150 whitespace-nowrap shrink-0 ${
                    activeTab === item.key
                      ? 'bg-[#002395] text-white border-[#002395] font-semibold shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 font-medium hover:text-[#002395] hover:border-[#002395]/40'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Active View: Trust/Legal Page, Guides Editorial Hub, or Calculator + Editorial Guide */}
        {isTrustTab(activeTab) ? (
          <TrustPages activePage={activeTab} onNavigateTab={navigateToTab} />
        ) : activeTab === 'guides' ? (
          <GuidesHub
            guideSlug={guideSlug}
            onOpenGuide={openGuide}
            onNavigateTab={navigateToTab}
          />
        ) : (
          <>
            <Suspense fallback={<CalculatorSkeleton />}>
              {(activeTab === 'week' || activeTab === 'heures-sup') && (
                <WorkWeekCalculator
                  days={days}
                  settings={settings}
                  totals={totals}
                  lastSavedAt={lastSavedAt}
                  onUpdateDay={handleUpdateDay}
                  onApplyDayToWorkweek={handleApplyDayToWorkweek}
                  onUpdateSettings={handleUpdateSettings}
                  onApplyPreset={handleApplyPreset}
                  onExportCsv={handleExportCsv}
                />
              )}

              {activeTab === 'brut-net' && <BrutNetCalculator />}

              {activeTab === 'prime-anciennete' && <PrimeAncienneteCalculator />}

              {(activeTab === 'conges-rtt' || activeTab === 'rtt') && (
                <CongesRttCalculator focusSection={activeTab === 'rtt' ? 'rtt' : 'cp'} />
              )}

              {activeTab === 'conges-assmat' && <AssmatCongesCalculator />}

              {activeTab === 'conge-maternite' && <CongeMaterniteCalculator />}

              {isRuptureRoute && (
                <RuptureSoldeCalculator initialDepartureType={getDepartureTypeForTab(activeTab)} />
              )}

              {(activeTab === 'preavis-demission' || activeTab === 'preavis-licenciement') && (
                <PreavisCalculator
                  initialMotif={activeTab === 'preavis-licenciement' ? 'licenciement' : 'demission'}
                />
              )}

              {activeTab === 'chomage-are' && <ChomageAreCalculator />}

              {activeTab === 'salaire-interim' && <InterimSalaryCalculator />}

              {activeTab === 'tjm-freelance' && <TjmFreelanceCalculator />}

              {activeTab === 'eurl-sasu' && <EurlSasuCalculator />}

              {activeTab === 'marge-commerciale' && <MargeCommercialeCalculator />}

              {activeTab === 'temps-partiel-therapeutique' && (
                <TempsPartielTherapeutiqueCalculator />
              )}

              {activeTab === 'prime-activite' && <PrimeActiviteCalculator />}

              {activeTab === 'centiemes' && <CentiemesConverter />}

              {activeTab === 'durations' && <DurationCalculator />}

              {activeTab === 'jours-ouvres' && <JoursOuvresCalculator />}
            </Suspense>

            <ToolDisclaimer />

            {/* SEO & GEO Editorial Guide, Reference Table & FAQ */}
            <GuideFaq
              activeTab={activeTab}
              onNavigateTab={navigateToTab}
              onOpenGuide={openGuide}
            />
          </>
        )}
      </main>

      {/* Structured Quiet Footer with crawlable internal links grouped by topic */}
      <footer className="no-print bg-white border-t border-slate-200/90 mt-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6 text-xs text-slate-500">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.heading} className="space-y-2.5">
                <p className="font-semibold text-slate-900">{group.heading}</p>
                <ul className="space-y-1.5">
                  {group.keys.map((key) => (
                    <li key={key}>
                      <a
                        href={ROUTE_SEO[key].path}
                        onClick={navigateToTab(key, true)}
                        className={`transition-colors hover:text-[#002395] ${
                          activeTab === key ? 'text-[#002395] font-semibold' : ''
                        }`}
                      >
                        {ROUTE_SEO[key].navLabel}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-slate-100">
            <div className="flex items-center gap-2.5">
              <picture className="shrink-0">
                <source srcSet="/logo.webp" type="image/webp" />
                <img
                  src="/logo-128.png"
                  alt=""
                  aria-hidden="true"
                  width={20}
                  height={20}
                  loading="lazy"
                  decoding="async"
                  className="h-5 w-5 object-contain"
                />
              </picture>
              <p>© {new Date().getFullYear()} BarèmePaie · Calculs exécutés localement dans votre navigateur.</p>
            </div>
            <nav aria-label="Liens légaux et méthodologie" className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <a
                href="/guides"
                onClick={openGuide(null, true)}
                className={`transition-colors hover:text-[#002395] whitespace-nowrap ${
                  activeTab === 'guides' ? 'text-[#002395] font-semibold' : 'text-slate-600'
                }`}
              >
                Guides pratiques 2026
              </a>
              <a
                href="/a-propos"
                onClick={navigateToTab('a-propos', true)}
                className={`transition-colors hover:text-[#002395] whitespace-nowrap ${
                  activeTab === 'a-propos' ? 'text-[#002395] font-semibold' : 'text-slate-600'
                }`}
              >
                À propos &amp; Méthodologie
              </a>
              <a
                href="/mentions-legales"
                onClick={navigateToTab('mentions-legales', true)}
                className={`transition-colors hover:text-[#002395] whitespace-nowrap ${
                  activeTab === 'mentions-legales' ? 'text-[#002395] font-semibold' : 'text-slate-600'
                }`}
              >
                Mentions légales
              </a>
              <a
                href="/politique-confidentialite"
                onClick={navigateToTab('politique-confidentialite', true)}
                className={`transition-colors hover:text-[#002395] whitespace-nowrap ${
                  activeTab === 'politique-confidentialite' ? 'text-[#002395] font-semibold' : 'text-slate-600'
                }`}
              >
                Confidentialité (RGPD)
              </a>
              {!isTrustTab(activeTab) && activeTab !== 'guides' && (
                <a
                  href="#guide"
                  className="font-medium text-slate-600 hover:text-[#002395] transition-colors whitespace-nowrap"
                >
                  Barèmes 2026
                </a>
              )}
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}

function currentRouteSummary(summary: string): string {
  return summary;
}
