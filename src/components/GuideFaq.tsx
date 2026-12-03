import { MouseEvent, useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen, ChevronDown } from 'lucide-react';
import { getGuidesForCalculator } from '../data/guidesData';
import { ActiveTab, ROUTE_SEO, RouteFaqItem } from '../utils/seoRoutes';

export const GENERAL_FAQ_ITEMS: RouteFaqItem[] = [
  {
    question: 'Quel est le montant du SMIC horaire et mensuel brut en France en 2026 ?',
    answer:
      'Depuis la revalorisation du 1er juin 2026, le SMIC horaire brut en France est fixé à 12,31 € de l’heure, soit 1 867,02 € brut par mois pour 35 heures hebdomadaires (151,67 heures mensuelles).',
  },
  {
    question: 'Comment calculer son salaire brut en net en France ?',
    answer:
      'Pour estimer le salaire net avant impôt à partir du brut en France, on déduit en moyenne 22 % de cotisations salariales pour un salarié non-cadre (brut × 0,78), environ 25 % pour un cadre (brut × 0,75) et environ 15 % dans la fonction publique (brut × 0,85), avant déduction du prélèvement à la source.',
  },
  {
    question: 'Comment calculer l’indemnité de congés payés (1/10e ou maintien de salaire) ?',
    answer:
      'Selon l’article L3141-24 du Code du travail, l’indemnité de congés payés est calculée selon deux méthodes et le montant le plus avantageux pour le salarié est retenu : la règle du dixième (10 % de la rémunération brute totale de la période de référence au prorata des jours pris) ou le maintien de salaire (salaire mensuel divisé par le nombre de jours ouvrables ou ouvrés du mois).',
  },
  {
    question: 'Comment calculer l’indemnité de rupture conventionnelle ou de licenciement ?',
    answer:
      'Selon l’article R1234-2 du Code du travail, l’indemnité légale est égale à 1/4 de mois de salaire brut par année d’ancienneté jusqu’à 10 ans, puis 1/3 de mois par année au-delà de 10 ans (avec prorata des mois complets). Le salaire de référence retenu est le plus élevé entre la moyenne des 12 derniers mois et celle des 3 derniers mois.',
  },
  {
    question: 'Comment convertir 7h45 ou 7h30 en centièmes d’heure ?',
    answer:
      'Pour passer du format horaire (base 60) aux centièmes utilisés sur les fiches de paie françaises (base 100), divisez les minutes par 60. Par exemple : 45 ÷ 60 = 0,75 donc 7h45 = 7,75 heures ; 30 ÷ 60 = 0,50 donc 7h30 = 7,50 heures.',
  },
  {
    question: 'Comment sont majorées les heures supplémentaires en France (base 35h) ?',
    answer:
      'Selon l’article L3121-36 du Code du travail (à défaut d’accord collectif différent), les 8 premières heures supplémentaires hebdomadaires (de la 36e à la 43e heure incluse) sont majorées à +25 %. À partir de la 44e heure, la majoration passe à +50 %.',
  },
  {
    question: 'Quelle est la différence entre jours ouvrés et jours ouvrables ?',
    answer:
      'Les jours ouvrés correspondent aux 5 jours habituellement travaillés dans l’entreprise (du lundi au vendredi), hors jours fériés chômés. Les jours ouvrables couvrent 6 jours par semaine (du lundi au samedi), utilisés notamment pour le décompte légal des congés payés.',
  },
  {
    question: 'Mes données saisies sont-elles envoyées à un serveur ?',
    answer:
      'Non. Tous les calculs et la sauvegarde automatique s’effectuent localement dans votre navigateur (localStorage). Aucune donnée personnelle, salariale ou horaire n’est transmise à un serveur externe.',
  },
];

const REFERENCE_ROWS = [
  {
    criterion: 'SMIC 2026 (juin 2026)',
    value: '12,31 € brut / h · 1 867,02 € brut / mois',
    source: 'Décret officiel (base 35h)',
  },
  {
    criterion: 'Durée légale du travail',
    value: '35 h / semaine · 151,67 h / mois',
    source: 'Code du travail Art. L3121-27',
  },
  {
    criterion: 'Heures supplémentaires légales',
    value: '+25% (36e à 43e h) · +50% (dès 44e h)',
    source: 'Code du travail Art. L3121-36',
  },
  {
    criterion: 'Conversion Brut → Net (avant PAS)',
    value: 'Non-cadre ~78% · Cadre ~75% · Public ~85%',
    source: 'Taux moyens cotisations 2026',
  },
  {
    criterion: 'Indemnité congés payés (CP)',
    value: 'Max(1/10e rémunération, Maintien de salaire)',
    source: 'Code du travail Art. L3141-24',
  },
  {
    criterion: 'Indemnité rupture / licenciement',
    value: '1/4 mois / an (≤ 10 ans) · 1/3 mois / an (> 10 ans)',
    source: 'Code du travail Art. R1234-2',
  },
  {
    criterion: 'Prime de précarité CDD',
    value: '10% du brut total (6% si accord formation)',
    source: 'Code du travail Art. L1243-8',
  },
  {
    criterion: 'Indemnités Intérim (IFM + ICP)',
    value: '+10% IFM + 10% ICP en cascade = +21%',
    source: 'Code du travail Art. L1251-32 & L1251-19',
  },
  {
    criterion: 'Préavis licenciement (CDI)',
    value: '1 mois (6m–2a) · 2 mois (≥ 2 ans) · Date à date',
    source: 'Code du travail Art. L1234-1',
  },
  {
    criterion: 'Allocation chômage ARE 2026',
    value: '40,4% SJR + 13,18 € ou 57% SJR · min 32,13 €/j (30 j/mois)',
    source: 'Unédic / France Travail 2026',
  },
  {
    criterion: 'Micro-entreprise URSSAF 2026',
    value: 'BNC 25,6% · BIC serv. 21,2% · Plafond 83 600 €',
    source: 'URSSAF / Loi de finances 2026',
  },
  {
    criterion: 'EURL / SASU (IS 2026 & PFU)',
    value: 'IS 15% (≤ 42 500 €) / 25% · TNS ~45% vs SASU ~80% · PFU 30%',
    source: 'CGI Art. 219 & URSSAF 2026',
  },
  {
    criterion: 'Congé maternité & IJSS 2026',
    value: '16–46 sem. · PMSS 4 005 € · max 104,02 € brut / 97,05 € net/j',
    source: 'Code du travail L1225-17 & CPAM',
  },
  {
    criterion: 'Temps partiel thérapeutique 2026',
    value: 'Plafond 1,4 SMIC (2 613,83 €/m) · IJSS max 42,97 € brut/j',
    source: 'Code séc. soc. Art. L323-3 & Ameli',
  },
  {
    criterion: 'Départ volontaire retraite (privé)',
    value: '0,5 m (10a) · 1 m (15a) · 1,5 m (20a) · 2 m (≥ 30a)',
    source: 'Code du travail Art. D1237-1',
  },
  {
    criterion: 'Jours fériés chômés France',
    value: '11 jours nationaux · 13 en Alsace-Moselle',
    source: 'Code du travail Art. L3133-1',
  },
];

export function GuideFaq({
  activeTab,
  onNavigateTab,
  onOpenGuide,
}: {
  activeTab: ActiveTab;
  onNavigateTab: (tab: ActiveTab, scrollTop?: boolean) => (e?: MouseEvent) => void;
  onOpenGuide: (slug: string | null, scrollTop?: boolean) => (e?: MouseEvent) => void;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const currentRoute = ROUTE_SEO[activeTab];
  const isHome = activeTab === 'week';
  const displayedFaqs = isHome
    ? [...currentRoute.routeFaqs, ...GENERAL_FAQ_ITEMS]
    : currentRoute.routeFaqs;
  const matchingGuides = getGuidesForCalculator(activeTab);

  useEffect(() => {
    setOpenIndex(0);
  }, [activeTab]);

  return (
    <section id="guide" className="no-print pt-8 border-t border-slate-200/90 space-y-8">
      {/* GEO Citation-Ready Contextual Summary + Topic Cluster Internal Links */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-3.5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#002395]">
            À retenir · {currentRoute.navLabel} (France)
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">{currentRoute.geoSummary}</p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">Simulateurs associés :</span>
          {currentRoute.relatedTabs.map((relKey) => {
            const rel = ROUTE_SEO[relKey];
            return (
              <a
                key={relKey}
                href={rel.path}
                onClick={onNavigateTab(relKey, true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#002395] bg-blue-50/70 border border-[#002395]/20 hover:bg-blue-100/70 rounded-md transition-colors"
              >
                <span>{rel.navLabel}</span>
                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
              </a>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
              <BookOpen className="w-3.5 h-3.5 text-[#002395]" aria-hidden="true" />
              <span>Guides pratiques associés :</span>
            </span>
            {matchingGuides.map((guide) => (
              <a
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                onClick={onOpenGuide(guide.slug, true)}
                className="font-medium text-slate-700 hover:text-[#002395] hover:underline transition-colors"
              >
                {guide.title.split(':')[0].trim()}
              </a>
            ))}
          </div>
          <a
            href="/guides"
            onClick={onOpenGuide(null, true)}
            className="font-semibold text-[#002395] hover:underline whitespace-nowrap"
          >
            Tous les guides →
          </a>
        </div>
      </div>

      {isHome && (
        <>
          {/* Editorial 3-column guide */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <h2 className="text-base font-semibold text-slate-900">
                <span className="font-mono text-[#002395] mr-1.5">01.</span>Centièmes &amp; Brut / Net
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                La paie française utilise les heures décimales (<span className="font-mono text-slate-900">7h45 = 7,75</span>)
                et un ratio brut/net moyen de <span className="font-mono text-[#002395] font-medium">78%</span> pour les
                non-cadres (<span className="font-mono text-slate-900">75%</span> cadres).
              </p>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-base font-semibold text-slate-900">
                <span className="font-mono text-slate-700 mr-1.5">02.</span>Heures sup, Congés &amp; RTT
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Au-delà de <span className="font-mono text-slate-900">35h/semaine</span>, la majoration est de{' '}
                <span className="font-mono text-[#002395]">+25%</span> puis{' '}
                <span className="font-mono text-[#C9191E]">+50%</span>. Les congés s’acquièrent à{' '}
                <span className="font-mono text-slate-900">2,5 jours/mois</span> (règle du 1/10e ou maintien).
              </p>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-base font-semibold text-slate-900">
                <span className="font-mono text-[#C9191E] mr-1.5">03.</span>Rupture &amp; Solde de tout compte
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                L’indemnité légale suit le barème <span className="font-mono text-slate-900">1/4</span> puis{' '}
                <span className="font-mono text-slate-900">1/3 de mois/an</span>, avec{' '}
                <span className="font-mono text-slate-900">10%</span> de précarité en CDD et le paiement des congés non pris (ICCP).
              </p>
            </div>
          </div>

          {/* Structured Reference Table (GEO & Scannability) */}
          <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200/90">
              <h2 className="text-base font-semibold text-slate-900">
                Barème officiel de référence — Paie &amp; Temps de travail (France 2026)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200/90 text-slate-600 font-semibold">
                    <th className="py-3 pl-6 pr-4">Indicateur</th>
                    <th className="py-3 px-4">Valeur de référence</th>
                    <th className="py-3 pl-4 pr-6">Base réglementaire</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80">
                  {REFERENCE_ROWS.map((row) => (
                    <tr key={row.criterion} className="hover:bg-blue-50/25 transition-colors">
                      <td className="py-3 pl-6 pr-4 font-medium text-slate-900">{row.criterion}</td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[#002395] font-medium">{row.value}</td>
                      <td className="py-3 pl-4 pr-6 text-slate-500">{row.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* FAQ Accordion */}
      {displayedFaqs.length > 0 && (
        <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200/80">
          <div className="px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Questions fréquentes — {currentRoute.navLabel}
            </h2>
          </div>

          {displayedFaqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-blue-50/35 transition-colors duration-150 cursor-pointer group"
                >
                  <span
                    className={`text-sm font-medium transition-colors ${
                      isOpen ? 'text-[#002395] font-semibold' : 'text-slate-900 group-hover:text-[#002395]'
                    }`}
                  >
                    {item.question}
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
                  <div className="px-6 pb-4 text-sm text-slate-600 leading-relaxed max-w-3xl">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
