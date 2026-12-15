import { MouseEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  FileText,
  Lock,
  Scale,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { ActiveTab, ROUTE_SEO, TrustTab } from '../utils/seoRoutes';

interface TrustPagesProps {
  activePage: TrustTab;
  onNavigateTab: (tab: ActiveTab, scrollTop?: boolean) => (e?: MouseEvent) => void;
}

const TRUST_NAV: Array<{ key: TrustTab; label: string }> = [
  { key: 'a-propos', label: 'À propos & Méthodologie' },
  { key: 'mentions-legales', label: 'Mentions légales' },
  { key: 'politique-confidentialite', label: 'Confidentialité (RGPD)' },
];

const OFFICIAL_SOURCES = [
  {
    domain: 'Temps de travail & heures supplémentaires',
    reference: 'Code du travail — Art. L3121-27 et L3121-36 (Légifrance)',
    benchmark: 'Base légale 35h (151,67 h/mois), +25% (36e–43e h), +50% (≥ 44e h)',
  },
  {
    domain: 'SMIC & Salaire Brut / Net',
    reference: 'Décret revalorisation SMIC & Service-Public.fr (juin 2026)',
    benchmark: '12,31 € brut/h · 1 867,02 € brut/mois (base 35h)',
  },
  {
    domain: 'Congés payés & RTT',
    reference: 'Code du travail — Art. L3141-3, L3141-24 et L3133-1',
    benchmark: '2,5 j ouvrables/mois, comparatif 1/10e vs maintien, 11 fériés (+2 Alsace-Moselle)',
  },
  {
    domain: 'Rupture, licenciement, préavis & CDD',
    reference: 'Code du travail — Art. L1234-1, L1234-9, R1234-2, R1234-4, L1243-8',
    benchmark: '1/4 mois ≤ 10 ans + 1/3 > 10 ans · Prime précarité CDD 10% (ou 6%)',
  },
  {
    domain: 'Allocation chômage ARE',
    reference: 'Convention Unédic & France Travail (barème 2026 / réforme 2025)',
    benchmark: 'Max(40,4% SJR + 13,18 €, 57% SJR), min 32,13 €/j, base 30 j/mois',
  },
  {
    domain: 'Intérim (IFM + ICP)',
    reference: 'Code du travail — Art. L1251-32 et L1251-19',
    benchmark: 'IFM 10% puis ICP 10% sur (Brut + IFM) = +21% exact en cascade',
  },
  {
    domain: 'Micro-entreprise & Sociétés (EURL / SASU)',
    reference: 'URSSAF & Code général des impôts — Barèmes 2026 (IS & PFU)',
    benchmark: 'BNC 25,6% · BIC serv. 21,2% · Plafonds 83 600 € / 203 100 € · IS 15% (≤ 42 500 €) / 25%',
  },
  {
    domain: 'Congé maternité & IJSS CPAM',
    reference: 'Code du travail Art. L1225-17 & Ameli / BOSS (PMSS 2026)',
    benchmark: '16 à 46 sem. · PMSS 4 005 €/mois · IJSS max 104,02 € brut/j (97,05 € net/j)',
  },
  {
    domain: 'Temps partiel thérapeutique & IJSS maladie',
    reference: 'Code de la sécurité sociale Art. L323-3 & Ameli (1,4 SMIC 2026)',
    benchmark: 'Plafond 2 613,83 €/mois (1,4 SMIC) · Max 42,97 € brut/j · Non-cumul',
  },
  {
    domain: 'Prime d’activité (Barème avril 2026)',
    reference: 'Décret n° 2026-222 du 30 mars 2026 · CAF / Service-Public.gouv.fr',
    benchmark: 'Base 638,28 € · +59,85 % rev. pro · Bonif. max 240,63 € · Seuil 15 €',
  },
  {
    domain: 'Marge commerciale, taux de marque & TVA 2027',
    reference: 'Bpifrance Création · Code de commerce Art. L442-5 · Service-Public A19171',
    benchmark: 'Calcul HT · TVA 20 / 10 / 5,5 / 2,1 / 0 % · Suppression RSI au 01/01/2027',
  },
  {
    domain: 'Départ & Mise à la retraite / Syntec',
    reference: 'Code du travail Art. D1237-1, L1237-7 & CCN Syntec IDCC 1486',
    benchmark: 'Départ retraite 0,5 à 2 mois (≥ 10 ans) · Syntec Cadre 1/3 dès 2 ans',
  },
];

const LOCAL_STORAGE_KEYS = [
  'chronopaie_timesheet_v1',
  'chronopaie_brut_net_v1',
  'chronopaie_conges_rtt_v1',
  'chronopaie_rupture_solde_v1',
  'chronopaie_preavis_v1',
  'chronopaie_chomage_are_v1',
  'chronopaie_interim_v1',
  'chronopaie_tjm_freelance_v1',
  'chronopaie_centiemes_v1',
  'chronopaie_durations_v1',
  'chronopaie_jours_ouvres_v1',
  'baremepaie_conges_assmat_v1',
  'baremepaie_prime_anciennete_v1',
  'baremepaie_conge_maternite_v1',
  'baremepaie_eurl_sasu_v1',
  'baremepaie_tpt_v1',
  'baremepaie_prime_activite_v1',
  'baremepaie_marge_commerciale_v1',
];

const FEATURED_TOOLS: ActiveTab[] = [
  'week',
  'brut-net',
  'conges-rtt',
  'rupture-conventionnelle',
  'chomage-are',
  'preavis-demission',
  'salaire-interim',
  'tjm-freelance',
];

export function TrustPages({ activePage, onNavigateTab }: TrustPagesProps) {
  const [clearedLocal, setClearedLocal] = useState(false);

  const handleClearLocalData = () => {
    try {
      for (const key of LOCAL_STORAGE_KEYS) {
        window.localStorage.removeItem(key);
      }
      setClearedLocal(true);
      window.setTimeout(() => setClearedLocal(false), 3500);
    } catch {
      // Ignore storage access errors
    }
  };

  return (
    <section aria-label="Informations institutionnelles et légales BarèmePaie" className="space-y-6">
      {/* Compact Trust Navigation Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <a
          href="/"
          onClick={onNavigateTab('week', true)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#002395] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Retour aux calculateurs</span>
        </a>

        <nav
          aria-label="Pages d'information"
          className="flex max-w-full items-center gap-1 p-1 bg-slate-200/60 rounded-lg overflow-x-auto no-scrollbar"
        >
          {TRUST_NAV.map((item) => {
            const isActive = activePage === item.key;
            return (
              <a
                key={item.key}
                href={ROUTE_SEO[item.key].path}
                onClick={onNavigateTab(item.key, true)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 py-1.5 text-xs rounded-md transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white text-[#002395] font-semibold shadow-xs'
                    : 'font-medium text-slate-600 hover:text-[#002395]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>

      {/* 1. À PROPOS & MÉTHODOLOGIE */}
      {activePage === 'a-propos' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <article className="lg:col-span-8 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
              <div className="p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#002395]">
                  <BookOpenCheck className="w-4 h-4" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Notre mission : des simulateurs de paie français clairs, gratuits et vérifiés
                  </h2>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  <strong>BarèmePaie</strong> rassemble en un seul endroit les principaux calculateurs du
                  droit du travail et de la paie en France : suivi des heures 35h et heures supplémentaires,
                  conversion brut/net, congés payés et RTT, rupture conventionnelle, licenciement, solde de
                  tout compte, préavis, allocation chômage ARE, intérim (+21 %) et TJM freelance URSSAF.
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Chaque simulateur est conçu pour répondre immédiatement à une question concrète de salarié,
                  d&apos;intérimaire, d&apos;indépendant ou de gestionnaire RH, sans création de compte, sans
                  formulaire bloquant et avec des formules transparentes détaillées ligne par ligne.
                </p>
              </div>

              <div className="p-6 space-y-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Sources officielles &amp; barèmes appliqués (édition 2026)
                </h2>
                <p className="text-xs text-slate-500">
                  Dernière vérification réglementaire : novembre 2026. Les calculs suivent le droit commun du
                  Code du travail français, les barèmes URSSAF et les règles Unédic / France Travail.
                </p>

                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                        <th className="py-2.5 pl-4 pr-3">Domaine</th>
                        <th className="py-2.5 px-3">Référence officielle</th>
                        <th className="py-2.5 pl-3 pr-4">Règle appliquée</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {OFFICIAL_SOURCES.map((row) => (
                        <tr key={row.domain} className="hover:bg-slate-50/70">
                          <td className="py-2.5 pl-4 pr-3 font-medium text-slate-900">{row.domain}</td>
                          <td className="py-2.5 px-3 text-slate-600">{row.reference}</td>
                          <td className="py-2.5 pl-3 pr-4 font-mono tabular-nums text-[#002395]">
                            {row.benchmark}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-6 space-y-2.5">
                <h2 className="text-base font-semibold text-slate-900">
                  Limites des simulations &amp; conventions collectives
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Les résultats fournis par BarèmePaie reposent sur les dispositions légales générales du Code
                  du travail français. Votre convention collective (Syntec, Métallurgie, BTP, HCR, Commerce,
                  etc.), un accord d&apos;entreprise ou votre contrat individuel peuvent prévoir des règles plus
                  favorables (taux de majoration, durée de préavis, indemnités supra-légales ou jours de
                  congés supplémentaires). En cas de litige ou de procédure officielle, vérifiez toujours vos
                  chiffres avec votre service paie, un expert-comptable ou un avocat en droit social.
                </p>
              </div>
            </article>

            {/* Right Column: Trust Pillars + Internal SEO Links */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">Engagements BarèmePaie</h3>
                <ul className="space-y-3 text-xs text-slate-600 leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#002395] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="text-slate-900">100 % local :</strong> vos salaires, horaires et
                      simulations ne quittent jamais votre navigateur.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Scale className="w-4 h-4 text-[#002395] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="text-slate-900">Formules explicites :</strong> chaque résultat
                      affiche le détail des tranches, taux et articles de loi.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <FileText className="w-4 h-4 text-[#002395] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="text-slate-900">Exports gratuits :</strong> impression PDF propre
                      sur tous les outils et export Excel (.csv) pour les feuilles d&apos;heures.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">Accès rapide aux calculateurs</h3>
                <div className="grid grid-cols-1 gap-1.5">
                  {FEATURED_TOOLS.map((key) => {
                    const cfg = ROUTE_SEO[key];
                    return (
                      <a
                        key={key}
                        href={cfg.path}
                        onClick={onNavigateTab(key, true)}
                        className="flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-700 hover:text-[#002395] hover:bg-blue-50/50 rounded-lg border border-transparent hover:border-[#002395]/20 transition-colors"
                      >
                        <span>{cfg.navLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* 2. MENTIONS LÉGALES (LCEN) */}
      {activePage === 'mentions-legales' && (
        <article className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200 max-w-4xl">
          <div className="p-6 space-y-2">
            <div className="flex items-center gap-2 text-[#002395]">
              <Scale className="w-4 h-4" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Mentions légales (Loi n° 2004-575 du 21 juin 2004 — LCEN)
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Dernière mise à jour : novembre 2026.
            </p>
          </div>

          <div className="p-6 space-y-6 text-sm text-slate-600 leading-relaxed">
            <section className="space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900">1. Éditeur du site</h3>
              <p>
                Le présent site web (<strong>BarèmePaie</strong>) est édité à titre indépendant pour mettre
                à disposition du public des outils gratuits de simulation en matière de temps de travail et
                de paie en France.
              </p>
              <p className="text-xs text-slate-500">
                Contact éditeur :{' '}
                <a
                  href="mailto:contact@baremepaie.com"
                  className="font-mono text-[#002395] hover:underline"
                >
                  contact@baremepaie.com
                </a>
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900">2. Hébergement</h3>
              <p>
                Le site est hébergé sur l&apos;infrastructure <strong>Cloudflare Pages</strong> fournie par
                Cloudflare, Inc. (101 Townsend St, San Francisco, CA 94107, États-Unis) avec diffusion sur
                le réseau européen Edge.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900">
                3. Nature indicative des calculs &amp; limitation de responsabilité
              </h3>
              <p>
                <strong>baremepaie.com</strong> est un éditeur indépendant,{' '}
                <strong>
                  non affilié à l&apos;État français, à l&apos;URSSAF, à la CAF, à France Travail, à
                  la CPAM (Ameli) ou à impots.gouv.fr
                </strong>
                . Les calculateurs, barèmes, exemples et contenus éditoriaux proposés sur BarèmePaie
                sont fournis à titre purement indicatif sur la base des barèmes publics 2026. Ils ne
                constituent en aucun cas un bulletin de paie officiel, une attestation administrative
                ou un conseil juridique, fiscal, social ou comptable personnalisé.
              </p>
              <p>
                Vérifiez toujours vos calculs auprès de votre employeur, de votre expert-comptable
                ou des organismes officiels (URSSAF, impots.gouv.fr, CAF, Service-Public.fr). Malgré
                le soin apporté à la mise à jour régulière des barèmes français, l&apos;éditeur
                décline toute responsabilité en cas d&apos;erreur, d&apos;omission, de spécificité
                conventionnelle ou de décision prise sur la seule base des résultats affichés.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900">4. Propriété intellectuelle</h3>
              <p>
                L&apos;ensemble des textes, interfaces, codes sources, tableaux de synthèse et éléments
                graphiques originaux présents sur le site sont protégés par le droit d&apos;auteur. Toute
                reproduction totale ou partielle sans autorisation préalable est interdite, à l&apos;exception
                des citations courtes avec mention de la source et des exports générés pour votre usage
                personnel ou professionnel.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900">5. Données personnelles</h3>
              <p>
                Pour connaître le fonctionnement du stockage local dans votre navigateur et vos droits au
                titre du RGPD, consultez notre{' '}
                <a
                  href="/politique-confidentialite"
                  onClick={onNavigateTab('politique-confidentialite', true)}
                  className="text-[#002395] font-medium hover:underline"
                >
                  Politique de confidentialité
                </a>
                .
              </p>
            </section>
          </div>
        </article>
      )}

      {/* 3. POLITIQUE DE CONFIDENTIALITÉ (RGPD) */}
      {activePage === 'politique-confidentialite' && (
        <article className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200 max-w-4xl">
          <div className="p-6 space-y-2">
            <div className="flex items-center gap-2 text-[#002395]">
              <Lock className="w-4 h-4" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Politique de confidentialité &amp; protection des données (RGPD)
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Conforme au Règlement Général sur la Protection des Données (UE 2016/679) et aux recommandations
              de la CNIL · Mise à jour : novembre 2026.
            </p>
          </div>

          <div className="p-6 space-y-6 text-sm text-slate-600 leading-relaxed">
            <section className="space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900">
                1. Aucune collecte serveur de vos données salariales (100 % local)
              </h3>
              <p>
                BarèmePaie fonctionne entièrement côté client dans votre navigateur.{' '}
                <strong>
                  100 % des saisies restent en local dans votre navigateur (zéro envoi serveur)
                </strong>{' '}
                : tous les montants et informations que vous saisissez (salaires bruts ou nets,
                horaires de travail, ancienneté, dates de préavis, indemnités, noms de projet ou de
                salarié) sont calculés uniquement sur votre appareil et ne sont jamais transmis,
                enregistrés ni revendus à un serveur distant.
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900">
                2. Sauvegarde locale dans votre navigateur (localStorage)
              </h3>
              <p>
                Pour éviter de perdre votre saisie lors d&apos;un rechargement de page, l&apos;application
                enregistre automatiquement vos paramètres dans le stockage local (
                <span className="font-mono text-xs text-slate-800">localStorage</span>) de votre propre
                appareil. Ces données restent sous votre contrôle exclusif et peuvent être effacées à tout
                moment en un clic ci-dessous ou via les paramètres de votre navigateur.
              </p>
              <div className="no-print pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleClearLocalData}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#C9191E] bg-red-50/70 border border-red-200 hover:bg-red-100/80 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Effacer mes données locales</span>
                </button>
                {clearedLocal && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Toutes vos simulations locales ont été supprimées de cet appareil.
                  </span>
                )}
              </div>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900">
                3. Cookies, mesure d&apos;audience, CMP (TCF 2.2) et liens partenaires
              </h3>
              <p>
                BarèmePaie ne requiert aucun compte utilisateur et ne dépose pas de cookie de suivi
                publicitaire sans votre consentement préalable. Si une mesure d&apos;audience agrégée
                sans cookie (telle que Cloudflare Web Analytics) est activée, elle ne collecte aucune
                donnée nominative ni empreinte individuelle, conformément à l&apos;exemption CNIL.
              </p>
              <p>
                Le site utilise également <strong>Microsoft Clarity</strong> à des fins d&apos;analyse
                ergonomique anonyme (cartes de chaleur et parcours d&apos;interaction agrégés) pour
                améliorer l&apos;expérience utilisateur des simulateurs. Tous les champs de saisie
                financière sont masqués (<span className="font-mono text-xs text-slate-800">data-clarity-mask=&quot;true&quot;</span>) :
                l&apos;ensemble des calculs de paie, cotisations et impôts reste exécuté 100 %
                localement dans votre navigateur et aucune donnée financière saisie n&apos;est
                transmise à un serveur backend.
              </p>
              <p>
                L&apos;architecture technique du site est prête pour l&apos;intégration d&apos;une{' '}
                <strong>
                  bannière de gestion du consentement (CMP) conforme au standard IAB TCF 2.2
                </strong>{' '}
                et aux recommandations de la CNIL préalablement à toute activation de régie
                publicitaire, vous permettant d&apos;accepter, de paramétrer ou de refuser librement
                les traceurs. Le cas échéant, les liens partenaires ou sponsorisés sont identifiés
                explicitement par la mention « Lien partenaire · Publicité » et munis de
                l&apos;attribut{' '}
                <span className="font-mono text-xs text-slate-800">
                  rel=&quot;sponsored noopener noreferrer&quot;
                </span>
                .
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900">
                4. Vos droits (RGPD &amp; CNIL)
              </h3>
              <p>
                Conformément au RGPD, vous disposez d&apos;un droit d&apos;accès, de rectification,
                d&apos;effacement et d&apos;opposition concernant vos données. Pour toute question relative
                à la confidentialité du site, vous pouvez écrire à{' '}
                <a
                  href="mailto:contact@baremepaie.com"
                  className="font-mono text-[#002395] hover:underline"
                >
                  contact@baremepaie.com
                </a>
                . Vous disposez également du droit d&apos;introduire une réclamation auprès de la{' '}
                <strong>CNIL</strong> (Commission Nationale de l&apos;Informatique et des Libertés).
              </p>
            </section>
          </div>
        </article>
      )}
    </section>
  );
}
