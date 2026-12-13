export type TrustTab = 'a-propos' | 'mentions-legales' | 'politique-confidentialite';

export type ActiveTab =
  | 'week'
  | 'heures-sup'
  | 'brut-net'
  | 'prime-anciennete'
  | 'conges-rtt'
  | 'conges-assmat'
  | 'conge-maternite'
  | 'rtt'
  | 'rupture-solde'
  | 'rupture-conventionnelle'
  | 'licenciement'
  | 'solde-tout-compte'
  | 'solde-cdd'
  | 'preavis-demission'
  | 'preavis-licenciement'
  | 'chomage-are'
  | 'salaire-interim'
  | 'tjm-freelance'
  | 'eurl-sasu'
  | 'marge-commerciale'
  | 'temps-partiel-therapeutique'
  | 'prime-activite'
  | 'centiemes'
  | 'durations'
  | 'jours-ouvres'
  | 'guides'
  | TrustTab;

export function isTrustTab(tab: ActiveTab): tab is TrustTab {
  return (
    tab === 'a-propos' ||
    tab === 'mentions-legales' ||
    tab === 'politique-confidentialite'
  );
}

export interface RouteFaqItem {
  question: string;
  answer: string;
}

export interface RouteSeoConfig {
  tab: ActiveTab;
  path: string;
  navLabel: string;
  title: string;
  description: string;
  h1: string;
  subtitleParts: string[];
  geoSummary: string;
  routeFaqs: RouteFaqItem[];
  relatedTabs: ActiveTab[];
}

export const ROUTE_SEO: Record<ActiveTab, RouteSeoConfig> = {
  week: {
    tab: 'week',
    path: '/',
    navLabel: 'Heures 35h',
    title: "BarèmePaie – Calculateur d'heures de travail et 35h (France)",
    description:
      'Calculez vos heures de travail (35h, heures sup +25%/+50%), convertissez en centièmes et exportez votre feuille en CSV.',
    h1: "Calculateur d'heures de travail et centièmes",
    subtitleParts: [
      'Code du travail France (Art. L3121-27)',
      'Majoration +25% et +50%',
      'Export Excel & PDF',
    ],
    geoSummary:
      'En France, la durée légale hebdomadaire est de 35 heures (151,67 h/mois). Les 8 premières heures supplémentaires (36e–43e) sont majorées à +25%, puis +50% dès la 44e heure.',
    routeFaqs: [
      {
        question: 'Comment calculer ses heures travaillées par semaine sur base 35h ?',
        answer:
          'Soustrayez vos pauses non rémunérées à votre amplitude quotidienne (heure de fin moins heure de début), additionnez les 5 à 7 jours de la semaine, puis comparez le total au seuil légal de 35 heures (151,67 heures mensuelles).',
      },
    ],
    relatedTabs: ['heures-sup', 'salaire-interim', 'brut-net', 'centiemes', 'durations'],
  },
  'heures-sup': {
    tab: 'heures-sup',
    path: '/calculateur-heures-supplementaires',
    navLabel: 'Heures sup',
    title: 'BarèmePaie – Calculateur d’heures supplémentaires (+25% et +50%) France',
    description:
      'Calculez gratuitement vos heures supplémentaires hebdomadaires (+25% de la 36e à la 43e heure, +50% dès la 44e heure) et leur montant brut et net en France.',
    h1: 'Calculateur d’heures supplémentaires (+25% et +50%)',
    subtitleParts: [
      'Code du travail Art. L3121-36',
      '+25% (36e–43e h) · +50% (≥ 44e h)',
      'Conversion centièmes & CSV',
    ],
    geoSummary:
      'Selon l’article L3121-36 du Code du travail français, au-delà de 35 heures par semaine, les 8 premières heures supplémentaires (36e à 43e heure) sont majorées de +25 %, et les suivantes (à partir de la 44e heure) de +50 %.',
    routeFaqs: [
      {
        question: 'À partir de quelle heure s’appliquent les majorations +25% et +50% ?',
        answer:
          'Sur une base légale de 35h hebdomadaires (à défaut d’accord de branche), les heures effectuées de la 36e à la 43e heure sont majorées à +25 %, et toutes les heures à partir de la 44e heure sont majorées à +50 %.',
      },
    ],
    relatedTabs: ['week', 'salaire-interim', 'brut-net', 'rtt', 'prime-anciennete'],
  },
  'brut-net': {
    tab: 'brut-net',
    path: '/calculateur-brut-net',
    navLabel: 'Brut ↔ Net',
    title: 'BarèmePaie – Calculateur salaire Brut en Net 2026 (France)',
    description:
      'Convertissez instantanément votre salaire brut en net en France (barème 2026, SMIC 1 867,02 €, non-cadre, cadre, fonction publique et impôt PAS).',
    h1: 'Convertisseur salaire Brut ↔ Net (France 2026)',
    subtitleParts: [
      'SMIC juin 2026 : 12,31 €/h',
      'Non-cadre · Cadre · Public',
      'Prélèvement à la source (PAS)',
    ],
    geoSummary:
      'En France (2026), le SMIC horaire brut est de 12,31 € (1 867,02 €/mois pour 35h). Le passage brut → net avant impôt déduit en moyenne 22% (non-cadre), 25% (cadre) ou 15% (fonction publique).',
    routeFaqs: [
      {
        question: 'Quelle différence entre salaire net avant impôt et net après impôt (PAS) ?',
        answer:
          'Le salaire net avant impôt correspond au brut diminué des cotisations salariales (~22% non-cadre, ~25% cadre). Le net versé sur votre compte bancaire déduit ensuite votre taux de prélèvement à la source (PAS).',
      },
    ],
    relatedTabs: ['tjm-freelance', 'salaire-interim', 'temps-partiel-therapeutique', 'chomage-are', 'prime-activite', 'prime-anciennete'],
  },
  'conges-rtt': {
    tab: 'conges-rtt',
    path: '/calculateur-conges-payes',
    navLabel: 'Congés & RTT',
    title: 'BarèmePaie – Calculateur indemnité congés payés (1/10e ou maintien) 2026',
    description:
      'Simulez vos droits aux congés payés (2,5 jours/mois), comparez l’indemnité au 1/10e et au maintien de salaire (Art. L3141-24) et calculez vos jours RTT 2026–2027.',
    h1: 'Calculateur d’indemnité de congés payés (1/10e vs maintien)',
    subtitleParts: [
      'Règle du 1/10e vs Maintien (L3141-24)',
      '2,5 jours ouvrables / mois',
      'Simulateur RTT 2026–2027 inclus',
    ],
    geoSummary:
      'En France, un salarié acquiert 2,5 jours ouvrables de congés payés par mois (30 jours/an). L’indemnité de congés payés retient automatiquement le montant le plus favorable entre le 1/10e de la rémunération brute de référence et le maintien de salaire.',
    routeFaqs: [
      {
        question: 'Comment choisir entre la règle du 1/10e et le maintien de salaire pour les congés payés ?',
        answer:
          'L’article L3141-24 du Code du travail impose à l’employeur de calculer les deux méthodes et de verser la plus élevée. Le 1/10e est souvent plus favorable après des primes ou heures sup ; le maintien est souvent meilleur après une augmentation récente.',
      },
      {
        question: 'Combien de jours de congés payés acquiert-on par mois en France ?',
        answer:
          'Vous acquérez 2,5 jours ouvrables (lundi à samedi) par mois de travail effectif, soit 30 jours ouvrables par an (5 semaines), ou 2,08 jours ouvrés (lundi à vendredi) soit 25 jours ouvrés par an.',
      },
    ],
    relatedTabs: ['rtt', 'preavis-demission', 'solde-tout-compte', 'jours-ouvres'],
  },
  rtt: {
    tab: 'rtt',
    path: '/calculateur-rtt',
    navLabel: 'Calculateur RTT',
    title: 'BarèmePaie – Calculateur RTT 2026 et 2027 (Forfait jours & 39h)',
    description:
      'Calculez le nombre exact de jours RTT en 2026 et 2027 en France (forfait 218 jours, forfait réduit, ou contrat 39h/semaine), avec jours fériés officiels et Alsace-Moselle.',
    h1: 'Calculateur RTT 2026–2027 (Forfait jours et 39h)',
    subtitleParts: [
      'Forfait 218 jours & 39h/semaine',
      'Jours fériés 2026–2027 exacts',
      'Option Alsace-Moselle',
    ],
    geoSummary:
      'En 2026 en France métropolitaine (hors journée de solidarité travaillée), un salarié au forfait 218 jours bénéficie de 9 jours de RTT (365 jours − 104 week-ends − 25 congés payés − 9 jours fériés en semaine − 218 jours travaillés = 9 RTT).',
    routeFaqs: [
      {
        question: 'Combien de jours de RTT en 2026 pour un forfait 218 jours ?',
        answer:
          'En 2026, l’année compte 365 jours, 104 samedis et dimanches, 9 jours fériés tombant un jour de semaine (lundi–vendredi) et 25 jours de congés payés ouvrés, soit 227 jours travaillables. Pour un forfait de 218 jours, cela donne 9 jours de RTT (ou 10 jours si la journée de solidarité est travaillée un férié).',
      },
      {
        question: 'Comment calculer ses RTT à 39h par semaine ?',
        answer:
          'Un contrat à 39h génère 4 heures supplémentaires/semaine (39h − 35h) converties en jours de repos. Sur environ 45 semaines effectivement travaillées (hors 5 semaines de CP et fériés), cela représente environ 23 jours de RTT par an selon votre accord collectif.',
      },
    ],
    relatedTabs: ['conges-rtt', 'jours-ouvres', 'heures-sup', 'week'],
  },
  'rupture-solde': {
    tab: 'rupture-solde',
    path: '/calculateur-rupture-solde',
    navLabel: 'Rupture & Solde',
    title: 'BarèmePaie – Calculateur rupture conventionnelle, licenciement et solde de tout compte',
    description:
      'Estimez votre indemnité de rupture conventionnelle ou licenciement (barème légal 1/4 et 1/3), la prime de précarité CDD (10%) et votre solde de tout compte complet.',
    h1: 'Calculateur rupture conventionnelle, licenciement et solde de tout compte',
    subtitleParts: [
      'Barème légal 1/4 et 1/3 (R1234-2)',
      'Prime de précarité CDD (10%)',
      'Solde de tout compte & ICCP',
    ],
    geoSummary:
      'En France (Art. R1234-2), l’indemnité légale de licenciement et le plancher de rupture conventionnelle s’élèvent à 1/4 de mois de salaire par année d’ancienneté jusqu’à 10 ans, puis 1/3 de mois au-delà, calculés sur la moyenne la plus favorable des 12 ou 3 derniers mois.',
    routeFaqs: [
      {
        question: 'Quelle différence entre rupture conventionnelle et licenciement pour le calcul de l’indemnité ?',
        answer:
          'La formule légale (1/4 de mois par an jusqu’à 10 ans, puis 1/3 au-delà) est identique, mais la rupture conventionnelle s’applique sans condition d’ancienneté minimale (dès le 1er mois) alors que l’indemnité légale de licenciement exige 8 mois d’ancienneté (Art. L1234-9).',
      },
    ],
    relatedTabs: [
      'rupture-conventionnelle',
      'chomage-are',
      'preavis-licenciement',
      'solde-tout-compte',
    ],
  },
  'rupture-conventionnelle': {
    tab: 'rupture-conventionnelle',
    path: '/calculateur-rupture-conventionnelle',
    navLabel: 'Rupture conventionnelle',
    title: 'BarèmePaie – Calculateur indemnité rupture conventionnelle 2026 (France)',
    description:
      'Calculez instantanément votre indemnité spécifique de rupture conventionnelle selon le barème légal français (1/4 et 1/3 par année d’ancienneté, moyenne 12 ou 3 mois) + solde de tout compte.',
    h1: 'Calculateur d’indemnité de rupture conventionnelle',
    subtitleParts: [
      'Plancher légal Art. L1237-13 & R1234-2',
      'Sans ancienneté minimale (0 mois)',
      'Comparatif 12 mois vs 3 mois',
    ],
    geoSummary:
      'L’indemnité spécifique de rupture conventionnelle ne peut pas être inférieure à l’indemnité légale de licenciement (1/4 de mois par an jusqu’à 10 ans, puis 1/3 au-delà), sans condition d’ancienneté minimale de 8 mois.',
    routeFaqs: [
      {
        question: 'Comment calculer le montant minimum de l’indemnité de rupture conventionnelle ?',
        answer:
          'Prenez le salaire de référence le plus élevé entre la moyenne des 12 derniers mois et celle des 3 derniers mois. Multipliez-le par 1/4 (0,25) pour chaque année jusqu’à 10 ans, puis par 1/3 (0,3333) pour chaque année au-delà de 10 ans (avec prorata des mois complets ÷ 12).',
      },
      {
        question: 'Faut-il 8 mois d’ancienneté pour toucher une indemnité de rupture conventionnelle ?',
        answer:
          'Non. Contrairement au licenciement, la rupture conventionnelle ouvre droit à une indemnité dès le premier mois d’ancienneté dans l’entreprise, calculée au prorata du nombre de mois travaillés.',
      },
    ],
    relatedTabs: ['chomage-are', 'solde-tout-compte', 'licenciement', 'preavis-demission'],
  },
  licenciement: {
    tab: 'licenciement',
    path: '/calculateur-indemnite-licenciement',
    navLabel: 'Licenciement (CDI)',
    title: 'BarèmePaie – Calculateur indemnité de licenciement 2026 (Barème légal)',
    description:
      'Simulez votre indemnité légale de licenciement en CDI (Art. R1234-2 : 1/4 mois jusqu’à 10 ans, 1/3 mois au-delà, seuil 8 mois d’ancienneté) et votre solde de tout compte.',
    h1: 'Calculateur d’indemnité légale de licenciement (CDI)',
    subtitleParts: [
      'Code du travail Art. L1234-9 & R1234-2',
      'Seuil 8 mois d’ancienneté',
      '1/4 mois (≤10 ans) · 1/3 mois (>10 ans)',
    ],
    geoSummary:
      'En France (Art. L1234-9 et R1234-2), tout salarié en CDI licencié (hors faute grave ou lourde) justifiant d’au moins 8 mois d’ancienneté perçoit une indemnité légale de 1/4 de mois par an jusqu’à 10 ans, puis 1/3 de mois par an au-delà.',
    routeFaqs: [
      {
        question: 'Quelle est la formule légale de l’indemnité de licenciement ?',
        answer:
          'À partir de 8 mois d’ancienneté ininterrompue, l’indemnité légale égale 1/4 de mois de salaire brut par année d’ancienneté pour les 10 premières années, plus 1/3 de mois par année à partir de la 11e année (avec prorata des mois complets).',
      },
      {
        question: 'Quel salaire de référence sert de base au calcul du licenciement ?',
        answer:
          'Selon l’article R1234-4 du Code du travail, l’employeur retient la formule la plus avantageuse entre la moyenne mensuelle brute des 12 derniers mois et celle des 3 derniers mois (primes annuelles proratisées incluses).',
      },
    ],
    relatedTabs: ['preavis-licenciement', 'chomage-are', 'solde-tout-compte', 'rupture-conventionnelle'],
  },
  'solde-tout-compte': {
    tab: 'solde-tout-compte',
    path: '/calculateur-solde-de-tout-compte',
    navLabel: 'Solde tout compte',
    title: 'BarèmePaie – Calculateur solde de tout compte CDI et CDD (2026)',
    description:
      'Calculez gratuitement votre solde de tout compte complet : prorata du dernier salaire, indemnité compensatrice de congés payés (ICCP) et indemnité de rupture ou précarité.',
    h1: 'Calculateur de solde de tout compte (CDI & Fin de contrat)',
    subtitleParts: [
      'Dernier salaire proratisé',
      'Congés payés non pris (ICCP)',
      'Indemnité rupture / licenciement / CDD',
    ],
    geoSummary:
      'Le solde de tout compte regroupe le salaire proratisé des jours travaillés sur le dernier mois, l’indemnité compensatrice de congés payés (ICCP) non pris, et selon le motif de départ, l’indemnité de rupture/licenciement ou la prime de précarité CDD (10%).',
    routeFaqs: [
      {
        question: 'Que contient exactement le calcul du solde de tout compte ?',
        answer:
          'Il additionne : 1) le dernier salaire au prorata des jours ouvrés travaillés (salaire × jours travaillés ÷ 21,67), 2) l’indemnité compensatrice de congés payés acquis non pris (ICCP), 3) les éventuelles indemnités de rupture, licenciement ou précarité CDD (10%).',
      },
      {
        question: 'Comment vérifier son solde de tout compte en cas de démission ?',
        answer:
          'En cas de démission, vous n’avez pas d’indemnité de rupture légale : sélectionnez le motif « Démission » pour calculer uniquement le prorata du dernier mois travaillé et le paiement de vos jours de congés payés restants (ICCP).',
      },
    ],
    relatedTabs: ['solde-cdd', 'preavis-demission', 'chomage-are', 'rupture-conventionnelle'],
  },
  'solde-cdd': {
    tab: 'solde-cdd',
    path: '/calculateur-solde-de-tout-compte-cdd',
    navLabel: 'Solde tout compte CDD',
    title: 'BarèmePaie – Calculateur solde de tout compte CDD et prime de précarité (10%)',
    description:
      'Calculez votre solde de tout compte en fin de CDD ou intérim : prime de précarité (10% ou 6%), indemnité compensatrice de congés payés (ICCP) et prorata du dernier mois.',
    h1: 'Calculateur solde de tout compte CDD et prime de précarité',
    subtitleParts: [
      'Prime de précarité 10% (Art. L1243-8)',
      'ICCP congés payés non pris',
      'Prorata du dernier mois CDD',
    ],
    geoSummary:
      'À la fin d’un CDD en France (Art. L1243-8), le salarié perçoit dans son solde de tout compte une prime de précarité égale à 10 % de la rémunération brute totale versée pendant le contrat (6 % en cas d’accord de branche avec formation), en plus de l’ICCP et du dernier salaire.',
    routeFaqs: [
      {
        question: 'Comment calculer la prime de précarité et l’ICCP en fin de CDD ?',
        answer:
          'La prime de précarité représente 10 % de l’ensemble des salaires bruts perçus sur la durée du CDD (primes comprises, hors ICCP). S’y ajoutent ensuite l’indemnité compensatrice de congés payés (ICCP) pour les jours non pris et le salaire du dernier mois.',
      },
      {
        question: 'Dans quels cas la prime de précarité CDD est-elle réduite à 6 % ou non due ?',
        answer:
          'Le taux peut être ramené à 6 % par convention ou accord collectif si l’employeur propose un accès privilégié à la formation professionnelle. La prime n’est pas due en cas d’embauche immédiate en CDI, de rupture anticipée à l’initiative du salarié ou de contrat saisonnier.',
      },
    ],
    relatedTabs: ['salaire-interim', 'solde-tout-compte', 'chomage-are', 'conges-rtt'],
  },
  'preavis-demission': {
    tab: 'preavis-demission',
    path: '/calculateur-preavis-demission',
    navLabel: 'Préavis démission',
    title: 'BarèmePaie – Calculateur préavis de démission (Date de fin exacte)',
    description:
      'Calculez la date de fin exacte de votre préavis de démission en France (1, 2 ou 3 mois de date à date), avec impact des congés payés posés avant ou après notification.',
    h1: 'Calculateur de date de fin de préavis de démission',
    subtitleParts: [
      'Décompte de date à date (France)',
      'Report congés payés avant notification',
      'Jours calendaires & jours ouvrés',
    ],
    geoSummary:
      'En France, le préavis de démission démarre le jour de la remise en main propre ou de la première présentation de la lettre recommandée (LRAR) et s’achève la veille de la date anniversaire (ex. 15 mars + 1 mois = 14 avril au soir). Seuls les congés payés validés avant la notification reportent la date de fin.',
    routeFaqs: [
      {
        question: 'Comment se calcule la date de fin d’un préavis de démission en mois ?',
        answer:
          'Le préavis en mois se compte de date à date et se termine la veille du quantième anniversaire. Par exemple, un préavis d’un mois notifié le 15 mars s’achève le 14 avril au soir ; un préavis notifié le 31 janvier s’achève le 28 ou 29 février au soir.',
      },
      {
        question: 'Les congés payés ou un arrêt maladie prolongent-ils le préavis de démission ?',
        answer:
          'Seuls les congés payés validés avant la notification de la démission suspendent et prolongent le préavis d’autant de jours. Les congés demandés après la notification et un arrêt maladie ordinaire ne décalent pas la date de fin du contrat.',
      },
    ],
    relatedTabs: ['preavis-licenciement', 'solde-tout-compte', 'conges-rtt', 'jours-ouvres'],
  },
  'preavis-licenciement': {
    tab: 'preavis-licenciement',
    path: '/calculateur-preavis-licenciement',
    navLabel: 'Préavis licenciement',
    title: 'BarèmePaie – Calculateur préavis de licenciement CDI (Art. L1234-1)',
    description:
      'Calculez la durée légale (1 mois de 6m à 2 ans, 2 mois dès 2 ans) et la date de fin exacte de votre préavis de licenciement en France, avec report congés payés.',
    h1: 'Calculateur de préavis de licenciement (CDI France)',
    subtitleParts: [
      'Code du travail Art. L1234-1',
      '1 mois (6m–2a) · 2 mois (≥ 2 ans)',
      'Date exacte de fin de contrat',
    ],
    geoSummary:
      'Selon l’article L1234-1 du Code du travail, le préavis légal minimum de licenciement (hors faute grave ou lourde) est de 1 mois entre 6 mois et 2 ans d’ancienneté, et de 2 mois à partir de 2 ans (souvent 3 mois pour les cadres selon convention). Il démarre à la première présentation de la LRAR.',
    routeFaqs: [
      {
        question: 'Quelle est la durée légale du préavis de licenciement en France ?',
        answer:
          'Hors faute grave ou lourde, l’article L1234-1 fixe un préavis minimal de 1 mois pour une ancienneté comprise entre 6 mois et moins de 2 ans, et de 2 mois à partir de 2 ans d’ancienneté. Une convention collective ou un contrat peut prévoir plus (ex. 3 mois cadre).',
      },
      {
        question: 'À quelle date commence à courir le préavis de licenciement ?',
        answer:
          'Le préavis débute le jour de la première présentation par La Poste de la lettre recommandée avec accusé de réception (LRAR) notifiant le licenciement, même si le salarié ne la retire que plusieurs jours plus tard.',
      },
    ],
    relatedTabs: ['licenciement', 'chomage-are', 'solde-tout-compte', 'preavis-demission'],
  },
  'chomage-are': {
    tab: 'chomage-are',
    path: '/calculateur-chomage-are',
    navLabel: 'Chômage ARE',
    title: 'BarèmePaie – Simulateur chômage ARE 2026 (France Travail & Différés)',
    description:
      'Calculez votre allocation chômage ARE 2026 (France Travail / Unédic) : SJR, montant brut et net sur 30 jours, durée (18 / 22,5 / 27 mois) et différés ICCP + supra-légal.',
    h1: 'Simulateur allocation chômage ARE (France Travail 2026)',
    subtitleParts: [
      'Barème Unédic 2026 (min 32,13 €/j)',
      'Mensualisation fixe 30 jours',
      'Durée & différés (7 j + ICCP + supra-légal)',
    ],
    geoSummary:
      'En 2026, l’ARE journalière brute (France Travail) est égale au plus élevé entre 40,4 % du SJR + 13,18 € et 57 % du SJR (plancher 32,13 €/j, plafond 75 % du SJR et 294,21 €/j), versée sur une base mensuelle fixe de 30 jours, pour une durée maximale de 18 mois (< 55 ans), 22,5 mois (55–56 ans) ou 27 mois (≥ 57 ans).',
    routeFaqs: [
      {
        question: 'Comment calculer le montant mensuel de son allocation chômage ARE en 2026 ?',
        answer:
          'France Travail calcule d’abord votre SJR (salaires bruts de référence ÷ jours calendaires), puis retient le montant le plus élevé entre 40,4 % du SJR + 13,18 € et 57 % du SJR (minimum 32,13 €/j, maximum 75 % du SJR). Depuis la réforme d’avril 2025, chaque mois complet est indemnisé sur une base fixe de 30 jours.',
      },
      {
        question: 'Comment se calculent les différés d’indemnisation (carence) avant le premier versement ?',
        answer:
          'Trois délais s’additionnent après la fin du contrat : le délai d’attente incompressible de 7 jours, le différé congés payés (ICCP ÷ SJR, plafonné à 30 jours) et le différé spécifique lié aux indemnités supra-légales (montant au-delà du minimum légal ÷ 109,6 €, plafonné à 150 jours ou 75 jours en licenciement économique).',
      },
    ],
    relatedTabs: ['rupture-conventionnelle', 'licenciement', 'solde-tout-compte', 'brut-net'],
  },
  'salaire-interim': {
    tab: 'salaire-interim',
    path: '/calculateur-salaire-interim',
    navLabel: 'Salaire Intérim',
    title: 'Simulateur Salaire Intérim 2026 : Calcul Brut en Net (IFM + ICP +21%) – BarèmePaie',
    description:
      'Simulateur gratuit de salaire intérim 2026 : calculez votre net réel avec taux horaire, heures sup +25%/+50%, primes (panier, nuit, déplacement), CET et cascade IFM 10% + ICP 10% (+21%).',
    h1: 'Simulateur Salaire Intérim 2026 : Calcul Brut en Net (IFM + ICP +21%)',
    subtitleParts: [
      'IFM 10% (L1251-32) + ICP 10% (L1251-19) = +21%',
      'Heures sup, primes panier/nuit & option CET',
      'Export Excel (.csv) & PDF gratuit',
    ],
    geoSummary:
      'En intérim en France, l’Indemnité de Fin de Mission (IFM) représente 10 % du salaire brut de base, et l’Indemnité Compensatrice de Congés Payés (ICP) représente 10 % du total (salaire brut + IFM), soit 11 % du brut de base et exactement +21 % d’indemnités cumulées.',
    routeFaqs: [
      {
        question: 'Pourquoi les primes d’intérim IFM + ICP représentent-elles +21 % et non +20 % ?',
        answer:
          'Parce que l’article L1251-19 du Code du travail impose d’inclure l’IFM (10 %) dans l’assiette de calcul de l’ICP (10 %). Ainsi, sur 1 000 € brut de base : l’IFM vaut 100 €, l’ICP vaut 10 % × (1 000 + 100) = 110 €, soit 1 210 € brut au total (+21 %).',
      },
      {
        question: 'Quand l’IFM de 10 % n’est-elle pas versée en fin de mission d’intérim ?',
        answer:
          'L’IFM n’est pas due en cas d’embauche immédiate en CDI dans l’entreprise utilisatrice, de rupture anticipée à l’initiative de l’intérimaire, de faute grave ou de contrat saisonnier / d’usage sans IFM. L’ICP de 10 % reste en revanche toujours due.',
      },
      {
        question: 'Les primes de panier et de déplacement entrent-elles dans le calcul de l’IFM et de l’ICP ?',
        answer:
          'Non. Les indemnités de repas (panier), de petit déplacement et de transport sont des remboursements de frais professionnels exonérés de cotisations sociales dans les limites du barème URSSAF 2026 (7,50 €, 10,40 € ou 21,40 € par repas). Elles s’ajoutent directement à votre net à payer sans entrer dans l’assiette de l’IFM ni de l’ICP.',
      },
      {
        question: 'Que se passe-t-il si je place mon IFM sur un Compte Épargne Temps (CET) ?',
        answer:
          'Si vous placez votre IFM (10 %) sur le CET de votre agence d’intérim (Adecco, Manpower, Randstad, Synergie…), elle n’est pas versée sur votre virement mensuel mais épargnée en brut (avec rémunération selon l’accord d’agence). L’ICP de 10 % reste néanmoins calculée sur la base Brut + IFM.',
      },
    ],
    relatedTabs: ['solde-cdd', 'heures-sup', 'brut-net', 'week', 'prime-activite'],
  },
  'tjm-freelance': {
    tab: 'tjm-freelance',
    path: '/calculateur-tjm-freelance',
    navLabel: 'TJM Freelance',
    title: 'BarèmePaie – Simulateur TJM Freelance & Micro-entrepreneur (URSSAF 2026)',
    description:
      'Calculez votre revenu net mensuel à partir de votre TJM (ou le TJM nécessaire) avec les taux URSSAF 2026 (BNC 25,6%, BIC 21,2%, plafond 83 600 €, ACRE 2026 et VL).',
    h1: 'Simulateur TJM Freelance & Micro-entrepreneur (URSSAF 2026)',
    subtitleParts: [
      'URSSAF 2026 : BNC 25,6% · BIC 21,2%',
      'Plafond CA 2026 : 83 600 €',
      'ACRE (-25% / -50%) & Versement libératoire',
    ],
    geoSummary:
      'En 2026, les cotisations URSSAF micro-entreprise s’élèvent à 25,6 % en prestation de services BNC (plafond 83 600 €), 21,2 % en services BIC (83 600 €) et 12,3 % en vente de marchandises (203 100 €), hors CFP (0,1–0,2 %) et versement libératoire (1,0–2,2 %). L’ACRE ouvre une réduction de 25 % pour les créations à partir du 1er juillet 2026.',
    routeFaqs: [
      {
        question: 'Quels sont les taux URSSAF et plafonds micro-entrepreneur en France en 2026 ?',
        answer:
          'En 2026, le taux URSSAF est de 25,6 % pour les prestations de services libérales BNC (revalorisé pour la retraite complémentaire), 21,2 % pour les services commerciaux BIC et 12,3 % pour l’achat/revente. Les plafonds de chiffre d’affaires 2026–2028 sont fixés à 83 600 € (services) et 203 100 € (vente).',
      },
      {
        question: 'Comment calculer le TJM idéal pour atteindre un revenu net cible en freelance ?',
        answer:
          'Additionnez votre revenu net mensuel souhaité et vos frais professionnels mensuels, divisez le tout par le taux de conservation après URSSAF/CFP/impôt (ex. 1 − 0,28 = 0,72 en BNC avec versement libératoire), puis divisez par votre nombre moyen de jours facturés par mois (souvent 17 à 19 jours).',
      },
    ],
    relatedTabs: ['eurl-sasu', 'marge-commerciale', 'brut-net', 'jours-ouvres', 'chomage-are', 'salaire-interim'],
  },
  'eurl-sasu': {
    tab: 'eurl-sasu',
    path: '/calculateur-eurl-sasu',
    navLabel: 'EURL / SASU vs Micro',
    title: 'Simulateur EURL, SASU vs Micro-entreprise 2026 : Revenu Net & Charges – BarèmePaie',
    description:
      'Comparez gratuitement votre revenu net 2026 en Micro-entreprise (URSSAF 25,6 % BNC), EURL à l’IS (TNS ~45 %) et SASU à l’IS (assimilé salarié ~80 % + dividendes PFU 30 %).',
    h1: 'Simulateur Rémunération EURL / SASU vs Micro-entreprise (2026)',
    subtitleParts: [
      'Micro URSSAF 2026 (25,6 % BNC · plafond 83 600 €)',
      'EURL TNS (~45 %) vs SASU assimilé salarié (~80 %)',
      'IS 15 % / 25 % & dividendes PFU 30 %',
    ],
    geoSummary:
      'En 2026, la micro-entreprise offre un coût social réduit (25,6 % en BNC) mais reste plafonnée à 83 600 € de CA et ne déduit pas les frais réels. Au-delà, l’EURL à l’IS (cotisations TNS ~45 % du net) maximise le revenu net immédiat, tandis que la SASU à l’IS (assimilé salarié ~80 % du net, dividendes au PFU 30 % sans cotisations TNS) privilégie la protection sociale du dirigeant et l’arbitrage par dividendes.',
    routeFaqs: [
      {
        question: 'Quel statut offre le meilleur revenu net en 2026 : EURL ou SASU ?',
        answer:
          'Pour une rémunération mensuelle régulière, l’EURL à l’IS (gérant majoritaire TNS, ~45 % de charges sur le net) dégage généralement un revenu net supérieur de 10 % à 15 % par rapport à la SASU à l’IS (président assimilé salarié, ~80 % de charges sur le net), à chiffre d’affaires et frais identiques.',
      },
      {
        question: 'À partir de quel chiffre d’affaires passer de Micro-entreprise à EURL ou SASU ?',
        answer:
          'Le plafond micro-entreprise 2026 en prestations de services (BNC/BIC) est de 83 600 € HT : en cas de dépassement deux années civiles consécutives, le passage en société (EURL/SASU) ou entreprise individuelle au réel devient obligatoire. La bascule devient aussi rentable dès que vos frais professionnels réels dépassent l’abattement forfaitaire (34 % en BNC).',
      },
      {
        question: 'Comment sont imposés les dividendes en EURL vs SASU ?',
        answer:
          'En SASU, les dividendes versés après Impôt sur les Sociétés (IS) subissent le PFU (Flat Tax) de 30 % (12,8 % d’IR + 17,2 % de prélèvements sociaux), sans cotisations sociales. En EURL, la part des dividendes qui dépasse 10 % du capital social est assujettie aux cotisations sociales TNS, en plus de l’impôt sur le revenu.',
      },
      {
        question: 'Comment est calculé l’Impôt sur les Sociétés (IS) en EURL et SASU en 2026 ?',
        answer:
          'Les PME éligibles bénéficient du taux réduit d’IS à 15 % sur les premiers 42 500 € de bénéfice fiscal annuel, puis du taux normal de 25 % sur la fraction supérieure à 42 500 €.',
      },
    ],
    relatedTabs: ['tjm-freelance', 'marge-commerciale', 'brut-net', 'chomage-are', 'salaire-interim'],
  },
  centiemes: {
    tab: 'centiemes',
    path: '/convertisseur-heures-centiemes',
    navLabel: 'Centièmes',
    title: 'Convertisseur Heures en Centièmes 2026 (Tableau Minutes ↔ Base 100) – BarèmePaie',
    description:
      'Convertissez gratuitement vos heures et minutes en centièmes d’heure (base 100) pour vos fiches de paie françaises, feuilles d’heures intérim et déclarations Pajemploi.',
    h1: 'Convertisseur heures et minutes en centièmes',
    subtitleParts: [
      'Base 60 ↔ Base 100',
      'Barème minutes → centièmes',
      'Format bulletin de paie',
    ],
    geoSummary:
      'Pour convertir des minutes en centièmes d’heure sur un bulletin de paie français, divisez les minutes par 60 : 15 min = 0,25 h, 30 min = 0,50 h, 45 min = 0,75 h, et 151h40 = 151,67 h.',
    routeFaqs: [
      {
        question: 'Comment convertir des minutes en centièmes d’heure sur une fiche de paie ?',
        answer:
          'Divisez le nombre de minutes par 60 puis arrondissez à deux décimales : 15 min = 0,25 h, 30 min = 0,50 h, 45 min = 0,75 h et 40 min = 0,67 h (d’où 151h40 = 151,67 h pour un temps plein 35h/semaine).',
      },
      {
        question: 'Pourquoi les bulletins de paie français utilisent-ils les centièmes d’heure ?',
        answer:
          'Les logiciels de paie multiplient directement le nombre d’heures travaillées par le taux horaire brut en base décimale (base 100) afin d’éviter les erreurs d’arrondi liées à la base sexagésimale (60 minutes par heure).',
      },
      {
        question: 'Comment convertir 7h30, 7h45 ou 35h30 en centièmes ?',
        answer:
          '7h30 correspond à 7,50 h, 7h45 correspond à 7,75 h et 35h30 correspond à 35,50 h. Pour une heure décimale vers minutes, multipliez la partie décimale par 60 (ex. 0,35 × 60 = 21 minutes).',
      },
    ],
    relatedTabs: ['week', 'durations', 'heures-sup', 'salaire-interim'],
  },
  durations: {
    tab: 'durations',
    path: '/calculateur-duree',
    navLabel: 'Durées',
    title: 'BarèmePaie – Calculatrice de durée et addition d’heures',
    description:
      'Calculez la durée entre deux heures (avec passage minuit) et additionnez ou soustrayez plusieurs plages horaires.',
    h1: 'Calculatrice de durée entre deux heures',
    subtitleParts: [
      'Écart horaire avec pauses',
      'Poste de nuit (+1 jour)',
      'Addition et soustraction de durées',
    ],
    geoSummary:
      'Calcule l’amplitude horaire nette entre une heure de début et une heure de fin (y compris les horaires de nuit traversant minuit) puis convertit automatiquement le résultat en centièmes.',
    routeFaqs: [],
    relatedTabs: ['week', 'centiemes', 'heures-sup', 'jours-ouvres'],
  },
  'jours-ouvres': {
    tab: 'jours-ouvres',
    path: '/calculateur-jours-ouvres',
    navLabel: 'Jours ouvrés',
    title: 'BarèmePaie – Calculateur jours ouvrés et fériés (France 2026–2027)',
    description:
      'Calculez le nombre de jours ouvrés, ouvrables et calendaires en France (2026–2027) avec jours fériés officiels et option Alsace-Moselle.',
    h1: 'Calculateur de jours ouvrés et ouvrables',
    subtitleParts: [
      '11 jours fériés France (L3133-1)',
      'Option Alsace-Moselle (13 jours)',
      'Équivalent heures travaillées',
    ],
    geoSummary:
      'En France, les jours ouvrés couvrent les 5 jours travaillés (lundi–vendredi) hors fériés chômés, soit 17 à 23 jours/mois. Les jours ouvrables couvrent 6 jours (lundi–samedi) pour le décompte des congés payés.',
    routeFaqs: [],
    relatedTabs: ['preavis-demission', 'rtt', 'tjm-freelance', 'conges-rtt', 'durations'],
  },
  guides: {
    tab: 'guides',
    path: '/guides',
    navLabel: 'Guides',
    title: 'Guides pratiques Paie & Droit du travail 2026 (France) – BarèmePaie',
    description:
      'Dossiers pratiques 2026 vérifiés : grille salaire brut/net, calcul rupture conventionnelle, chômage ARE 30 jours, RTT 2026–2027, intérim +21 % et TJM URSSAF.',
    h1: 'Guides pratiques & Barèmes Paie France 2026',
    subtitleParts: [
      'Dossiers chiffrés Code du travail & URSSAF',
      'Barèmes officiels 2026 vérifiés',
      'Exemples & simulateurs gratuits',
    ],
    geoSummary:
      'Les guides pratiques BarèmePaie expliquent pas à pas les règles de paie françaises 2026 (SMIC, brut/net, rupture conventionnelle, chômage ARE, RTT, intérim +21 % et micro-entreprise URSSAF) avec tableaux de référence et exemples chiffrés.',
    routeFaqs: [],
    relatedTabs: ['brut-net', 'rupture-conventionnelle', 'chomage-are', 'tjm-freelance'],
  },
  'a-propos': {
    tab: 'a-propos',
    path: '/a-propos',
    navLabel: 'À propos & Méthodologie',
    title: 'À propos de BarèmePaie – Méthodologie & Sources 2026 (France)',
    description:
      'Découvrez la méthodologie de BarèmePaie, nos sources officielles françaises 2026 (Code du travail, SMIC, URSSAF, Unédic) et notre engagement 100 % local sans collecte.',
    h1: 'À propos de BarèmePaie & Méthodologie 2026',
    subtitleParts: [
      'Sources officielles France 2026',
      'Code du travail · URSSAF · France Travail',
      '100 % local & gratuit',
    ],
    geoSummary:
      'BarèmePaie est une suite française gratuite de 23 simulateurs de paie et droit du travail basés sur les barèmes officiels 2026 (Légifrance, URSSAF, Unédic, CPAM, SMIC 12,31 €/h), exécutées localement dans le navigateur.',
    routeFaqs: [],
    relatedTabs: ['week', 'brut-net', 'chomage-are', 'tjm-freelance'],
  },
  'mentions-legales': {
    tab: 'mentions-legales',
    path: '/mentions-legales',
    navLabel: 'Mentions légales',
    title: 'Mentions légales – BarèmePaie (LCEN France)',
    description:
      'Mentions légales obligatoires du site BarèmePaie (LCEN) : éditeur, hébergement Cloudflare Pages, propriété intellectuelle et caractère indicatif des simulations.',
    h1: 'Mentions légales',
    subtitleParts: [
      'Loi LCEN (France)',
      'Hébergement Cloudflare Pages',
      'Simulations à titre indicatif',
    ],
    geoSummary:
      'Mentions légales de BarèmePaie conformes à la loi française LCEN, précisant l’hébergement sur Cloudflare Pages et le caractère purement indicatif des calculateurs de paie.',
    routeFaqs: [],
    relatedTabs: ['a-propos', 'politique-confidentialite', 'week', 'brut-net'],
  },
  'politique-confidentialite': {
    tab: 'politique-confidentialite',
    path: '/politique-confidentialite',
    navLabel: 'Politique de confidentialité',
    title: 'Politique de confidentialité & RGPD – BarèmePaie',
    description:
      'Politique de confidentialité RGPD de BarèmePaie : calculs 100 % locaux dans votre navigateur, gestion du localStorage, absence de serveur distant et droits CNIL.',
    h1: 'Politique de confidentialité (RGPD)',
    subtitleParts: [
      'Zéro serveur · 100 % navigateur',
      'Gestion du localStorage',
      'Conformité RGPD & CNIL',
    ],
    geoSummary:
      'BarèmePaie exécute l’ensemble des calculs localement dans votre navigateur sans transmettre vos salaires ou horaires à un serveur externe, et vous permet d’effacer votre localStorage en un clic.',
    routeFaqs: [],
    relatedTabs: ['a-propos', 'mentions-legales', 'week', 'brut-net'],
  },
  'conges-assmat': {
    tab: 'conges-assmat',
    path: '/calculateur-conges-payes-assistante-maternelle',
    navLabel: 'Congés payés Assmat',
    title: 'Simulation Pajemploi & Congés Payés Assistante Maternelle 2026 – BarèmePaie',
    description:
      'Simulation Pajemploi gratuite 2026 (CCN IDCC 3239) : calculez les congés payés d’une assistante maternelle en année incomplète ou complète, comparez 10 % vs maintien en brut/net et préparez votre déclaration Pajemploi.',
    h1: 'Simulation Pajemploi & Congés Payés Assistante Maternelle (2026)',
    subtitleParts: [
      'Année incomplète & complète (CCN IDCC 3239)',
      'Comparaison 10 % vs maintien (Brut & Net)',
      'Aide déclaration Pajemploi (juin)',
    ],
    geoSummary:
      'En année incomplète, une assistante maternelle acquiert 2,5 jours ouvrables par tranche de 4 semaines travaillées (arrondis à l’entier supérieur, plus 2 jours par enfant à charge de moins de 15 ans dans la limite de 30 jours). Le parent employeur doit comparer la méthode du 10 % et le maintien de salaire en brut puis convertir en net Pajemploi (× 0,7812) et verser le montant le plus avantageux.',
    routeFaqs: [
      {
        question: 'Comment calculer les congés payés d’une assistante maternelle en année incomplète ?',
        answer:
          'Comptez les semaines travaillées (ou assimilées) du 1er juin au 31 mai, divisez par 4 et multipliez par 2,5, puis arrondissez à l’entier supérieur (plafonné à 30 jours ouvrables). Comparez ensuite 10 % des salaires bruts perçus (hors indemnités d’entretien et de repas) avec le maintien de salaire ((jours acquis ÷ 6) × heures/semaine × taux horaire brut) et retenez le montant le plus élevé.',
      },
      {
        question: 'Faut-il calculer les congés payés d’une assistante maternelle en brut ou en net ?',
        answer:
          'Le calcul légal s’effectue toujours en brut (10 % du total brut ou maintien en brut), puis l’indemnité retenue est convertie en net pour le paiement et la déclaration Pajemploi (en multipliant par 0,7812 hors Alsace-Moselle, ou 0,7682 en Alsace-Moselle).',
      },
      {
        question: 'Quand et comment payer les congés payés en année incomplète (Pajemploi) ?',
        answer:
          'La convention collective IDCC 3239 prévoit 3 modalités au choix dans le contrat : en une seule fois au mois de juin, lors de la prise principale des congés, ou au fur et à mesure de la prise. Sur Pajemploi, indiquez le nombre de jours ouvrables payés dans la case dédiée et ajoutez l’indemnité nette au salaire net total, sans la convertir en heures.',
      },
      {
        question: 'Les indemnités d’entretien et de repas entrent-elles dans le calcul des 10 % ?',
        answer:
          'Non. Les indemnités d’entretien, de repas et kilométriques sont des remboursements de frais et sont strictement exclues de l’assiette des 10 %. En revanche, l’indemnité de congés payés versée l’année précédente entre dans le brut de référence.',
      },
      {
        question: 'Comment faire une simulation Pajemploi de salaire et congés payés en 2026 ?',
        answer:
          'Saisissez votre taux horaire (brut ou net), les heures hebdomadaires et les semaines accueillies : notre simulateur calcule le salaire mensuel mensualisé indicatif et les montants exacts à reporter sur votre déclaration Pajemploi (heures normales inchangées, case « Nombre de jours de congés payés » et indemnité nette ajoutée au salaire net total).',
      },
    ],
    relatedTabs: ['conges-rtt', 'conge-maternite', 'jours-ouvres', 'solde-tout-compte', 'brut-net'],
  },
  'conge-maternite': {
    tab: 'conge-maternite',
    path: '/calculateur-conge-maternite',
    navLabel: 'Congé maternité',
    title: 'Simulateur Congé Maternité & IJSS 2026 : Calcul Dates et Indemnités CPAM – BarèmePaie',
    description:
      'Calculez gratuitement vos dates exactes de congé maternité 2026 (prénatal, postnatal, pathologique +14 j, report) et estimez vos indemnités journalières IJSS CPAM (plafond PMSS 4 005 €).',
    h1: 'Simulateur Congé Maternité & IJSS 2026 (Dates & Indemnités CPAM)',
    subtitleParts: [
      'Durées légales 16, 26, 34 ou 46 semaines (L1225-17)',
      'Congé pathologique +14 j & report 3 sem.',
      'Estimation IJSS CPAM 2026 (PMSS 4 005 €)',
    ],
    geoSummary:
      'En France (2026), la durée légale du congé maternité est de 16 semaines pour le 1er ou 2e enfant (6 pré + 10 post), 26 semaines dès le 3e enfant, 34 semaines pour des jumeaux et 46 semaines pour des triplés. L’IJSS versée par la CPAM (sans délai de carence) se calcule sur les 3 derniers salaires bruts plafonnés au PMSS 2026 (4 005 €/mois), divisés par 91,25 avec abattement de 21 % puis 6,7 % de CSG/CRDS, soit un maximum de 104,02 € brut/j (97,05 € net/j).',
    routeFaqs: [
      {
        question: 'Quelle est la durée légale du congé maternité en 2026 selon le nombre d’enfants ?',
        answer:
          'Selon l’article L1225-17 du Code du travail, le congé dure 16 semaines pour un 1er ou 2e enfant (6 semaines avant et 10 semaines après), 26 semaines à partir du 3e enfant (8 + 18), 34 semaines pour des jumeaux (12 + 22) et 46 semaines pour des triplés ou plus (24 + 22).',
      },
      {
        question: 'Comment sont calculées les indemnités journalières (IJSS) de congé maternité en 2026 ?',
        answer:
          'La CPAM additionne vos 3 derniers salaires bruts mensuels (chacun plafonné au PMSS 2026 de 4 005 €), divise par 91,25, applique un abattement forfaitaire de 21 % puis déduit 6,7 % de CSG/CRDS. En 2026, le plafond maximal s’établit à 104,02 € brut/jour, soit 97,05 € net/jour avant prélèvement à la source, versés tous les 14 jours sans carence.',
      },
      {
        question: 'Comment fonctionne le congé pathologique prénatal de 14 jours ?',
        answer:
          'Prescrit par le médecin ou la sage-femme en cas de grossesse pathologique, il permet d’anticiper le départ jusqu’à 14 jours calendaires avant le début du congé prénatal légal. Il est indemnisé au même taux que le congé maternité (sans délai de carence).',
      },
      {
        question: 'Peut-on reporter des semaines du congé prénatal sur le congé postnatal ?',
        answer:
          'Oui, avec l’accord du médecin ou de la sage-femme, vous pouvez reporter jusqu’à 3 semaines de votre congé prénatal sur votre congé postnatal. Toutefois, si vous avez un arrêt maladie ou un congé pathologique pendant la période reportée, le report est annulé et le congé prénatal démarre immédiatement.',
      },
    ],
    relatedTabs: ['conges-rtt', 'brut-net', 'conges-assmat', 'jours-ouvres'],
  },
  'prime-anciennete': {
    tab: 'prime-anciennete',
    path: '/calculateur-prime-anciennete',
    navLabel: 'Prime d’ancienneté',
    title: 'Simulateur prime d’ancienneté 2026 (Métallurgie IDCC 3248, Pharmacie & CCN) – BarèmePaie',
    description:
      'Calculez gratuitement votre prime d’ancienneté 2026 : nouvelle convention Métallurgie (classes A1 à E10, valeur du point territorial et heures sup Art. 142), Pharmacie d’officine, Chimie et taux libre.',
    h1: 'Calculateur de prime d’ancienneté 2026',
    subtitleParts: [
      'Nouvelle CCN Métallurgie (A1–E10 · Art. 142)',
      'Majoration heures sup & temps partiel',
      'Pharmacie, Chimie & taux conventionnel libre',
    ],
    geoSummary:
      'En France, la prime d’ancienneté est fixée par convention collective. Dans la nouvelle convention nationale de la Métallurgie (IDCC 3248, Art. 142 & Annexe 7), elle concerne les non-cadres (classes A1 à E10) dès 3 ans d’ancienneté : Valeur du point territorial × taux de classe (1,45 % à 3,80 %) × 100 × années (max 15 ans), majorée en cas d’heures supplémentaires.',
    routeFaqs: [
      {
        question: 'Comment calculer la prime d’ancienneté dans la nouvelle convention Métallurgie 2026 ?',
        answer:
          'Selon l’article 142 et l’annexe 7 de la CCN Métallurgie (IDCC 3248), la formule mensuelle base 35h est : (Valeur du point territorial × Taux de la classe d’emploi en %) × 100 × Nombre d’années d’ancienneté (de 3 ans à 15 ans maximum). Les taux vont de 1,45 % (A1) à 3,80 % (E10).',
      },
      {
        question: 'Les cadres de la Métallurgie ont-ils droit à la prime d’ancienneté ?',
        answer:
          'Non. Dans la convention collective nationale de la Métallurgie (IDCC 3248), seuls les emplois non-cadres classés dans les groupes A à E (classes 1 à 10) bénéficient de la prime d’ancienneté conventionnelle. Les cadres (F11 à I18) n’y sont pas éligibles, sauf complément individuel transitoire.',
      },
      {
        question: 'Les heures supplémentaires augmentent-elles la prime d’ancienneté Métallurgie ?',
        answer:
          'Oui. L’article 142.3 de la CCN Métallurgie prévoit que la prime d’ancienneté varie avec l’horaire de travail et supporte les majorations pour heures supplémentaires (+25 % ou +50 %). Elle est à l’inverse proratisée pour les salariés à temps partiel.',
      },
      {
        question: 'Comment se calcule la prime d’ancienneté en pharmacie d’officine ?',
        answer:
          'Dans la convention collective de la pharmacie d’officine (IDCC 1996), la prime d’ancienneté évolue par paliers de 3 ans : 3 % dès 3 ans, 6 % à 6 ans, 9 % à 9 ans, 12 % à 12 ans et 15 % à partir de 15 ans, appliquée sur le salaire minimum conventionnel de l’emploi (ou le salaire de base selon usage).',
      },
    ],
    relatedTabs: ['brut-net', 'heures-sup', 'conges-rtt', 'rupture-conventionnelle'],
  },
  'temps-partiel-therapeutique': {
    tab: 'temps-partiel-therapeutique',
    path: '/calculateur-temps-partiel-therapeutique',
    navLabel: 'Temps partiel thérapeutique',
    title: 'Simulateur Temps Partiel Thérapeutique & IJSS 2026 (Plafond 1,4 SMIC) – BarèmePaie',
    description:
      'Calculez gratuitement votre salaire et vos indemnités journalières IJSS en temps partiel thérapeutique 2026 : part employeur, plafond CPAM 1,4 SMIC (2 613,83 €/mois · 42,97 € brut/j) et règle de non-cumul.',
    h1: 'Simulateur Temps Partiel Thérapeutique & IJSS 2026 (Mi-temps thérapeutique)',
    subtitleParts: [
      'Part employeur + IJSS CPAM',
      'Plafond 1,4 SMIC 2026 (42,97 € brut/j)',
      'Écrêtement non-cumul (Art. L323-3)',
    ],
    geoSummary:
      'En temps partiel thérapeutique en 2026, l’employeur rémunère les heures réellement travaillées et la CPAM verse des IJSS maladie pour compenser la perte de salaire, dans la limite de 50 % du salaire journalier de base plafonné à 1,4 SMIC (2 613,83 €/mois, soit 42,97 € brut/jour maximum). Le cumul salaire + IJSS ne peut jamais dépasser le salaire habituel temps plein.',
    routeFaqs: [
      {
        question: 'Comment est calculé le salaire en temps partiel thérapeutique (mi-temps thérapeutique) ?',
        answer:
          'Votre revenu provient de deux sources : le salaire versé par votre employeur au prorata du temps travaillé (par exemple 50 % ou 70 %) et les IJSS versées par la CPAM (50 % du salaire journalier de base plafonné à 1,4 SMIC, moins 6,7 % de CSG/CRDS).',
      },
      {
        question: 'Quel est le plafond CPAM des IJSS en temps partiel thérapeutique en 2026 ?',
        answer:
          'Avec un SMIC mensuel brut de 1 867,02 € depuis juin 2026, le plafond de 1,4 SMIC s’établit à 2 613,83 € brut par mois. L’IJSS maladie maximale est donc limitée à 42,97 € brut/jour (≈ 40,09 € net/jour avant PAS), hors complément éventuel de prévoyance d’entreprise.',
      },
      {
        question: 'Qu’est-ce que l’écrêtement des IJSS en temps partiel thérapeutique ?',
        answer:
          'Selon l’article L323-3 du Code de la sécurité sociale, la somme de votre salaire à temps partiel et des IJSS brutes ne peut pas dépasser votre salaire brut habituel à temps plein. Si la perte de salaire est inférieure au plafond d’IJSS, la CPAM réduit l’IJSS à hauteur de la perte réelle.',
      },
      {
        question: 'Conserve-t-on ses congés payés et son ancienneté en temps partiel thérapeutique ?',
        answer:
          'Oui. Un salarié en temps partiel thérapeutique continue d’acquérir 2,5 jours ouvrables de congés payés par mois et conserve l’intégralité de son ancienneté.',
      },
    ],
    relatedTabs: ['brut-net', 'conge-maternite', 'conges-rtt', 'chomage-are'],
  },
  'prime-activite': {
    tab: 'prime-activite',
    path: '/calculateur-prime-activite',
    navLabel: 'Prime d’activité 2026',
    title: 'Simulateur Prime d’activité 2026 (Barème CAF avril 2026) – BarèmePaie',
    description:
      'Calculez gratuitement votre Prime d’activité 2026 (Décret n° 2026-222) : montant forfaitaire 638,28 €, bonification individuelle jusqu’à 240,63 €, forfait logement, parent isolé et Montant Net Social.',
    h1: 'Simulateur Prime d’activité 2026 (Barème CAF officiel)',
    subtitleParts: [
      'Décret n° 2026-222 (avril 2026 – mars 2027)',
      'Base 638,28 € · Bonification max 240,63 €',
      'Calcul sur Montant Net Social · Export CSV & PDF',
    ],
    geoSummary:
      'Selon le Décret n° 2026-222 du 30 mars 2026 (barème CAF avril 2026–mars 2027), la Prime d’activité est égale à (Montant forfaitaire 638,28 € pour une personne seule + 59,85 % des revenus professionnels + bonification individuelle jusqu’à 240,63 € entre 726,29 € et 1 698,78 €) moins l’ensemble des ressources du foyer et le forfait logement (76,59 €, 153,19 € ou 189,57 €), avec versement à partir de 15 €/mois et seuil étudiant/apprenti à 1 117,26 €/mois.',
    routeFaqs: [
      {
        question: 'Comment calculer la Prime d’activité en 2026 selon le barème CAF ?',
        answer:
          'La formule légale (Décret n° 2026-222) additionne le montant forfaitaire de base (638,28 € pour une personne seule, 957,42 € pour un couple), 59,85 % des revenus professionnels du foyer et les bonifications individuelles (jusqu’à 240,63 € par actif), puis soustrait la totalité des ressources du foyer (revenus pro, autres aides/pensions et forfait logement si APL ou propriétaire sans prêt). Si le résultat est inférieur à 15 €, la prime n’est pas versée.',
      },
      {
        question: 'Quel montant de salaire déclarer à la CAF : net à payer ou Montant Net Social ?',
        answer:
          'Vous devez impérativement utiliser le Montant Net Social (MNS) inscrit sur votre bulletin de paie et pré-rempli dans votre déclaration trimestrielle CAF. Il correspond au brut diminué des cotisations sociales obligatoires (incluant la part patronale de mutuelle en réintégration sociale, mais avant prélèvement à la source et avant saisie sur salaire ou titres-restaurant).',
      },
      {
        question: 'Comment fonctionne la bonification individuelle de 240,63 € en 2026 ?',
        answer:
          'Calculée séparément pour chaque travailleur du foyer, la bonification individuelle est nulle en dessous de 726,29 € de revenu professionnel mensuel (59 × SMIC horaire), augmente de manière linéaire jusqu’à 1 698,78 € (138 × SMIC), puis atteint son plafond de 240,63 €/mois à partir de 1 698,78 €.',
      },
      {
        question: 'Quand le forfait logement est-il déduit de la Prime d’activité ?',
        answer:
          'Si vous percevez une aide au logement (APL, ALF, ALS), êtes logé gratuitement ou êtes propriétaire sans prêt immobilier en cours, la CAF déduit un forfait logement de 76,59 € (1 personne), 153,19 € (2 personnes) ou 189,57 € (3 personnes ou plus). Ce forfait n’est pas déduit si vous payez un loyer sans APL ou remboursez un crédit immobilier.',
      },
      {
        question: 'Un étudiant ou apprenti peut-il toucher la Prime d’activité en 2026 ?',
        answer:
          'Oui, à condition de percevoir un revenu professionnel mensuel (Montant Net Social) supérieur à 1 117,26 € sur chacun des 3 mois de la période de référence, ou d’assumer seul la charge d’au moins un enfant (statut de parent isolé ouvrant droit à la majoration de 819,63 € + 273,21 € par enfant).',
      },
    ],
    relatedTabs: ['brut-net', 'salaire-interim', 'conge-maternite', 'chomage-are'],
  },
  'marge-commerciale': {
    tab: 'marge-commerciale',
    path: '/calculateur-marge-commerciale',
    navLabel: 'Marge commerciale',
    title: 'Calculateur Marge Commerciale 2027 : Taux de Marge, Marque & Coefficient – BarèmePaie',
    description:
      'Calculez gratuitement votre marge commerciale brute, taux de marge, taux de marque et coefficient multiplicateur HT/TTC en 2027 (TVA 20 %, 10 %, 5,5 % ou micro-entreprise 0 %).',
    h1: 'Calculateur Marge Commerciale 2027 : Taux de Marge, Taux de Marque & Coefficient',
    subtitleParts: [
      'Marge HT, taux de marge & taux de marque',
      'Coefficient multiplicateur HT / TTC',
      'TVA 2027 (20 % à 0 % micro) & export CSV',
    ],
    geoSummary:
      'En comptabilité française, la marge commerciale se calcule toujours hors taxes : Marge HT = Prix de vente HT − Coût d’achat HT. Le taux de marge rapporte la marge au coût d’achat HT ((Marge ÷ Coût HT) × 100), tandis que le taux de marque la rapporte au prix de vente HT ((Marge ÷ Vente HT) × 100). Le coefficient multiplicateur HT vaut Prix de vente HT ÷ Coût d’achat HT, et le coefficient TTC vaut Prix de vente TTC ÷ Coût d’achat HT.',
    routeFaqs: [
      {
        question: 'Quelle est la différence entre taux de marge et taux de marque ?',
        answer:
          'Les deux utilisent la même marge commerciale HT au numérateur, mais pas le même dénominateur : le taux de marge divise la marge par le coût d’achat HT ((Marge ÷ Coût HT) × 100), tandis que le taux de marque divise la marge par le prix de vente HT ((Marge ÷ Prix de vente HT) × 100). Le taux de marque est donc toujours inférieur à 100 % et plus bas que le taux de marge.',
      },
      {
        question: 'Comment calculer le coefficient multiplicateur HT et TTC ?',
        answer:
          'Le coefficient multiplicateur HT est égal à Prix de vente HT ÷ Coût d’achat HT (soit 1 + Taux de marge / 100). Le coefficient TTC inclut la TVA applicable : Coefficient TTC = Prix de vente TTC ÷ Coût d’achat HT = Coefficient HT × (1 + Taux de TVA). Par exemple, un coefficient HT de 1,75 avec une TVA à 20 % donne un coefficient TTC de 2,10.',
      },
      {
        question: 'Pourquoi faut-il toujours calculer sa marge commerciale en HT et non en TTC ?',
        answer:
          'Pour une entreprise assujettie à la TVA, la TVA collectée sur les ventes est reversée à l’État et la TVA sur les achats est récupérée : la TVA est neutre sur la rentabilité. Calculer sa marge sur le TTC gonflerait artificiellement le prix de vente avec une taxe qui ne vous appartient pas.',
      },
      {
        question: 'Comment calculer sa marge en micro-entreprise (franchise en base de TVA) en 2027 ?',
        answer:
          'En micro-entreprise sans TVA (sélectionnez 0 %), votre prix de vente HT égale votre prix facturé au client, mais vous ne récupérez pas la TVA sur vos achats (saisissez donc votre coût d’achat TTC comme coût de revient). Pensez ensuite à déduire les cotisations URSSAF calculées sur le chiffre d’affaires (12,3 % en achat-revente BIC, 21,2 % en services BIC, 25,6 % en BNC) et tenez compte de la suppression du régime simplifié de TVA (RSI) au 1er janvier 2027 si vous dépassez les seuils de franchise.',
      },
    ],
    relatedTabs: ['eurl-sasu', 'tjm-freelance', 'brut-net', 'prime-activite'],
  },
};

export function resolveTabFromPath(pathname: string): ActiveTab {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/calculateur-heures-supplementaires') return 'heures-sup';
  if (normalized === '/calculateur-brut-net') return 'brut-net';
  if (normalized === '/calculateur-prime-anciennete') return 'prime-anciennete';
  if (normalized === '/calculateur-conges-payes') return 'conges-rtt';
  if (normalized === '/calculateur-conges-payes-assistante-maternelle') return 'conges-assmat';
  if (normalized === '/calculateur-conge-maternite') return 'conge-maternite';
  if (normalized === '/calculateur-rtt') return 'rtt';
  if (normalized === '/calculateur-rupture-solde') return 'rupture-solde';
  if (normalized === '/calculateur-rupture-conventionnelle') return 'rupture-conventionnelle';
  if (normalized === '/calculateur-indemnite-licenciement') return 'licenciement';
  if (normalized === '/calculateur-solde-de-tout-compte') return 'solde-tout-compte';
  if (normalized === '/calculateur-solde-de-tout-compte-cdd') return 'solde-cdd';
  if (normalized === '/calculateur-preavis-demission') return 'preavis-demission';
  if (normalized === '/calculateur-preavis-licenciement') return 'preavis-licenciement';
  if (normalized === '/calculateur-chomage-are') return 'chomage-are';
  if (normalized === '/calculateur-salaire-interim') return 'salaire-interim';
  if (normalized === '/calculateur-tjm-freelance') return 'tjm-freelance';
  if (normalized === '/calculateur-eurl-sasu') return 'eurl-sasu';
  if (normalized === '/calculateur-marge-commerciale') return 'marge-commerciale';
  if (normalized === '/calculateur-temps-partiel-therapeutique') return 'temps-partiel-therapeutique';
  if (normalized === '/calculateur-prime-activite') return 'prime-activite';
  if (normalized === '/convertisseur-heures-centiemes') return 'centiemes';
  if (normalized === '/calculateur-duree') return 'durations';
  if (normalized === '/calculateur-jours-ouvres') return 'jours-ouvres';
  if (normalized === '/a-propos') return 'a-propos';
  if (normalized === '/mentions-legales') return 'mentions-legales';
  if (normalized === '/politique-confidentialite') return 'politique-confidentialite';
  if (normalized === '/guides' || normalized.startsWith('/guides/')) return 'guides';
  return 'week';
}

export function resolveRouteFromPath(pathname: string): {
  tab: ActiveTab;
  guideSlug: string | null;
} {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/guides') {
    return { tab: 'guides', guideSlug: null };
  }
  if (normalized.startsWith('/guides/')) {
    const slug = decodeURIComponent(normalized.slice('/guides/'.length));
    return { tab: 'guides', guideSlug: slug || null };
  }
  return { tab: resolveTabFromPath(normalized), guideSlug: null };
}
