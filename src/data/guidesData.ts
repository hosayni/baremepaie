import type { ActiveTab } from '../utils/seoRoutes';

export type GuideCategory =
  | 'Salaires & Impôts'
  | 'Fin de contrat & Chômage'
  | 'Congés, RTT & Temps'
  | 'Intérim & Freelance';

export interface GuideTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface GuideSection {
  id: string;
  number: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: GuideTable;
  example?: {
    title: string;
    lines: string[];
    result: string;
  };
  legalNote?: string;
  legalSources?: Array<{ label: string; url: string }>;
  relatedLinks?: Array<{ label: string; href: string; context?: string }>;
}

export interface GuideFaqItem {
  question: string;
  answer: string;
}

export interface GuideArticle {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  category: GuideCategory;
  readingTimeMin: number;
  publishedAt: string;
  updatedAt: string;
  updatedLabel: string;
  keyBenchmark: string;
  primaryKeyword: string;
  primaryTool: {
    tab: ActiveTab;
    label: string;
    description: string;
  };
  relatedToolTabs: ActiveTab[];
  takeaway: string;
  sections: GuideSection[];
  faqs: GuideFaqItem[];
}

export const GUIDE_CATEGORIES: GuideCategory[] = [
  'Salaires & Impôts',
  'Fin de contrat & Chômage',
  'Congés, RTT & Temps',
  'Intérim & Freelance',
];

export const GUIDES_ARTICLES: GuideArticle[] = [
  {
    slug: 'salaire-brut-net-2026-grille-complete',
    title: 'Salaire brut en net 2026 : grille complète et formule exacte (SMIC à 5 000 €)',
    metaTitle: 'Salaire brut en net 2026 : grille SMIC à 5 000 € | BarèmePaie',
    metaDescription:
      'Tableau complet brut en net 2026 en France (SMIC 1 867,02 €, 2 000 €, 2 500 €, 3 000 €…) selon votre statut non-cadre, cadre ou fonction publique + calcul PAS.',
    excerpt:
      'Combien font 2 000 €, 2 500 € ou 3 000 € brut en net en 2026 ? Retrouvez les taux de cotisations salariales par statut, le SMIC revalorisé de juin 2026 et le calcul après impôt à la source.',
    category: 'Salaires & Impôts',
    readingTimeMin: 6,
    publishedAt: '2026-11-26',
    updatedAt: '2026-11-26',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'SMIC 2026 : 1 867,02 € brut / mois · ~1 456 € net',
    primaryKeyword: 'salaire brut en net 2026',
    primaryTool: {
      tab: 'brut-net',
      label: 'Ouvrir le convertisseur Brut ↔ Net 2026',
      description: 'Testez votre propre salaire mensuel, annuel (12 ou 13 mois) et votre taux de prélèvement à la source.',
    },
    relatedToolTabs: ['brut-net', 'week', 'tjm-freelance'],
    takeaway:
      'En 2026, pour convertir un salaire brut en net avant impôt, appliquez un coefficient moyen de 0,78 en non-cadre privé (-22 %), 0,75 en cadre privé (-25 %) et 0,85 dans la fonction publique (-15 %), puis déduisez votre taux personnalisé de prélèvement à la source (PAS).',
    sections: [
      {
        id: 'taux-cotisations-statut',
        number: '01.',
        heading: 'Quels taux de charges salariales appliquer en 2026 ?',
        paragraphs: [
          'En France, la différence entre votre salaire brut (inscrit sur votre contrat de travail) et votre salaire net avant impôt correspond aux cotisations salariales : assurance vieillesse plafonnée et déplafonnée, retraite complémentaire Agirc-Arrco, CSG/CRDS et part salariale de mutuelle ou prévoyance.',
          'Le pourcentage exact dépend principalement de votre statut professionnel et des éventuels accords d’entreprise (prévoyance cadre, titres-restaurant, mutuelle obligatoire). En pratique, les repères ci-dessous permettent une estimation fiable à quelques dizaines d’euros près.',
        ],
        bullets: [
          'Salarié non-cadre du secteur privé : environ 22 % de cotisations salariales (net avant impôt ≈ brut × 0,78).',
          'Salarié cadre du secteur privé : environ 25 % de cotisations salariales (net avant impôt ≈ brut × 0,75), notamment en raison de la prévoyance obligatoire et des tranches de retraite complémentaire.',
          'Fonction publique (titulaire) : environ 15 % de retenues (net avant impôt ≈ brut × 0,85).',
          'Apprenti ou stagiaire gratifié au minimum légal : exonération quasi totale de cotisations salariales jusqu’au seuil légal (le brut se rapproche du net).',
        ],
      },
      {
        id: 'grille-conversion-2026',
        number: '02.',
        heading: 'Tableau de conversion Brut → Net mensuel 2026 (avant PAS)',
        paragraphs: [
          'Voici les correspondances mensuelles les plus recherchées en France en 2026 sur une base légale de 35 heures hebdomadaires (151,67 heures par mois), incluant le SMIC revalorisé au 1er juin 2026 à 12,31 € brut de l’heure.',
        ],
        table: {
          caption: 'Correspondances Brut → Net mensuel avant impôt sur le revenu (repères moyens 2026)',
          headers: ['Brut mensuel', 'Non-cadre (~78%)', 'Cadre (~75%)', 'Fonction publique (~85%)'],
          rows: [
            ['1 867,02 € (SMIC)', '1 456,28 €', '1 400,27 €', '1 586,97 €'],
            ['2 000,00 €', '1 560,00 €', '1 500,00 €', '1 700,00 €'],
            ['2 200,00 €', '1 716,00 €', '1 650,00 €', '1 870,00 €'],
            ['2 500,00 €', '1 950,00 €', '1 875,00 €', '2 125,00 €'],
            ['3 000,00 €', '2 340,00 €', '2 250,00 €', '2 550,00 €'],
            ['3 500,00 €', '2 730,00 €', '2 625,00 €', '2 975,00 €'],
            ['4 000,00 €', '3 120,00 €', '3 000,00 €', '3 400,00 €'],
            ['5 000,00 €', '3 900,00 €', '3 750,00 €', '4 250,00 €'],
          ],
        },
        legalNote:
          'Source : revalorisation officielle du SMIC au 1er juin 2026 (12,31 € brut/h) et taux moyens URSSAF / Agirc-Arrco.',
      },
      {
        id: 'prelevement-a-la-source',
        number: '03.',
        heading: 'Passer du net avant impôt au net payé après prélèvement à la source',
        paragraphs: [
          'Sur votre fiche de paie, le taux de prélèvement à la source (PAS) transmis par la DGFiP s’applique sur le « net imposable » (légèrement supérieur au net à payer avant impôt en raison de la CSG/CRDS non déductible de 2,9 %).',
          'Pour vérifier rapidement votre virement bancaire mensuel lors d’une négociation salariale, multipliez votre net avant impôt estimé par (1 − taux PAS), en ajoutant le cas échéant le remboursement de 50 % du titre de transport et en déduisant votre part salarié de tickets-restaurant.',
        ],
        example: {
          title: 'Exemple chiffré : 2 800 € brut/mois (non-cadre, PAS 4,5 %)',
          lines: [
            'Salaire brut mensuel (base 35h) : 2 800,00 €',
            'Cotisations salariales estimées (~22 %) : − 616,00 €',
            'Net avant impôt estimé : 2 184,00 €',
            'Prélèvement à la source indicatif (4,5 %) : − 98,28 €',
          ],
          result: 'Net versé estimé : ≈ 2 085,72 € / mois',
        },
      },
      {
        id: 'pieges-negociation-annuelle',
        number: '04.',
        heading: '12 mois ou 13 mois : attention au salaire mensuel réel',
        paragraphs: [
          'Un piège fréquent lors d’un entretien d’embauche consiste à comparer deux rémunérations annuelles brutes sans vérifier le nombre de mensualités. Un package de 36 000 € brut par an correspond à 3 000 € brut par mois sur 12 mois, mais seulement 2 769,23 € brut sur 13 mois (avec un treizième mois versé en fin d’année ou en deux fois).',
          'Pensez également à distinguer le fixe garanti des éléments variables (prime sur objectifs, intéressement, participation) qui n’entrent pas dans le salaire mensuel de base servant au calcul des majorations d’heures supplémentaires ou du maintien de salaire.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Combien fait le SMIC net par mois en France en 2026 ?',
        answer:
          'Avec un SMIC brut mensuel de 1 867,02 € (12,31 €/h sur 151,67 h depuis juin 2026), le SMIC net avant impôt s’établit autour de 1 456 € à 1 478 € selon les cotisations de mutuelle d’entreprise, avec un taux de prélèvement à la source généralement à 0 % pour un célibataire sans autres revenus.',
      },
      {
        question: 'Pourquoi mon net imposable est-il plus élevé que mon net à payer ?',
        answer:
          'Parce qu’une fraction de la CSG (2,4 %) et la totalité de la CRDS (0,5 %), ainsi que la part patronale de la mutuelle obligatoire, sont réintégrées dans l’assiette fiscale soumise à l’impôt sur le revenu.',
      },
      {
        question: 'Comment calculer son salaire net à partir d’un salaire annuel brut de 40 000 € ?',
        answer:
          'Pour un cadre à 40 000 € brut/an sur 12 mois (3 333,33 € brut/mois), le net avant impôt est d’environ 2 500 € par mois (30 000 €/an), soit autour de 2 250 € à 2 300 € après prélèvement à la source pour un célibataire.',
      },
    ],
  },
  {
    slug: 'indemnite-rupture-conventionnelle-calcul-2026',
    title: 'Indemnité de rupture conventionnelle 2026 : calcul légal, exemples et négociation',
    metaTitle: 'Calcul indemnité rupture conventionnelle 2026 | BarèmePaie',
    metaDescription:
      'Formule légale Art. R1234-2 (1/4 et 1/3 de mois), exemples chiffrés selon l’ancienneté, salaire de référence 12 ou 3 mois et impact du supra-légal sur France Travail.',
    excerpt:
      'Tout comprendre sur le plancher légal de la rupture conventionnelle en CDI : formule 1/4 et 1/3, prorata des mois complets, choix entre 12 et 3 derniers mois, et piège du différé chômage.',
    category: 'Fin de contrat & Chômage',
    readingTimeMin: 7,
    publishedAt: '2026-11-26',
    updatedAt: '2026-11-26',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'Art. R1234-2 : 1/4 mois (≤ 10 ans) · 1/3 mois (> 10 ans)',
    primaryKeyword: 'calcul indemnité rupture conventionnelle 2026',
    primaryTool: {
      tab: 'rupture-conventionnelle',
      label: 'Simuler mon indemnité de rupture conventionnelle',
      description: 'Calculez automatiquement votre minimum légal, la meilleure moyenne 12/3 mois et votre solde de tout compte.',
    },
    relatedToolTabs: ['rupture-conventionnelle', 'solde-tout-compte', 'chomage-are'],
    takeaway:
      'L’indemnité spécifique de rupture conventionnelle est due dès le 1er mois d’ancienneté (sans seuil de 8 mois) et ne peut jamais être inférieure à 1/4 de mois de salaire brut par année jusqu’à 10 ans, puis 1/3 de mois au-delà.',
    sections: [
      {
        id: 'formule-legale-r1234-2',
        number: '01.',
        heading: 'La formule légale minimale (Code du travail Art. L1237-13 & R1234-2)',
        paragraphs: [
          'En cas de rupture conventionnelle homologuée d’un CDI, l’employeur doit obligatoirement verser une indemnité spécifique au moins égale à l’indemnité légale de licenciement (ou à l’indemnité conventionnelle si votre convention collective est plus favorable).',
          'Contrairement au licenciement qui exige 8 mois d’ancienneté ininterrompue (Art. L1234-9), la rupture conventionnelle ouvre droit à une indemnité dès le premier mois dans l’entreprise, proratisée au nombre de mois complets.',
        ],
        bullets: [
          'Tranche 1 (de 0 à 10 ans d’ancienneté) : 1/4 de mois de salaire de référence par année complète (soit 0,25 × salaire × années).',
          'Tranche 2 (au-delà de 10 ans d’ancienneté) : 1/3 de mois de salaire de référence par année supplémentaire (soit 0,3333 × salaire × années au-delà de 10).',
          'Année incomplète : chaque mois complet compte pour 1/12e d’année (ex. 4 ans et 6 mois = 4,5 ans).',
        ],
      },
      {
        id: 'salaire-reference-12-vs-3',
        number: '02.',
        heading: 'Comment déterminer le salaire de référence (12 mois vs 3 mois) ?',
        paragraphs: [
          'Selon l’article R1234-4 du Code du travail, il faut toujours calculer deux moyennes brutes et retenir automatiquement la plus avantageuse pour le salarié :',
        ],
        bullets: [
          'Méthode A : le 1/12e de la rémunération brute des 12 derniers mois précédant la signature de la convention (ou la moyenne des mois travaillés si l’ancienneté est inférieure à 12 mois).',
          'Méthode B : le 1/3 des 3 derniers mois bruts. Attention : toute prime annuelle ou exceptionnelle versée pendant ces 3 mois (ex. 13e mois ou bonus annuel) n’est prise en compte qu’au prorata temporis (3/12e, soit un quart).',
        ],
      },
      {
        id: 'exemples-chiffres-anciennete',
        number: '03.',
        heading: 'Exemples chiffrés pour un salaire de référence de 3 000 € brut',
        paragraphs: [
          'Le tableau suivant illustre le montant plancher légal garanti selon votre ancienneté à la date de rupture effective du contrat (fin du délai de rétractation + homologation DREETS).',
        ],
        table: {
          caption: 'Indemnité minimale légale de rupture conventionnelle (salaire de référence : 3 000 € brut)',
          headers: ['Ancienneté', 'Calcul appliqué', 'Minimum légal'],
          rows: [
            ['1 an et 6 mois (1,5 an)', '3 000 € × 1/4 × 1,5', '1 125,00 €'],
            ['4 ans', '3 000 € × 1/4 × 4', '3 000,00 €'],
            ['7 ans et 6 mois (7,5 ans)', '3 000 € × 1/4 × 7,5', '5 625,00 €'],
            ['10 ans', '3 000 € × 1/4 × 10', '7 500,00 €'],
            ['14 ans (10 + 4 ans)', '(3 000 € × 1/4 × 10) + (3 000 € × 1/3 × 4)', '11 500,00 €'],
            ['20 ans (10 + 10 ans)', '(3 000 € × 1/4 × 10) + (3 000 € × 1/3 × 10)', '17 500,00 €'],
          ],
        },
        example: {
          title: 'Détail pas à pas : 12 ans et 6 mois à 3 200 € brut',
          lines: [
            '10 premières années : 3 200 € × 0,25 × 10 = 8 000,00 €',
            '2,5 années suivantes : 3 200 € × (1/3) × 2,5 = 2 666,67 €',
            'S’ajoute ensuite le solde de tout compte (dernier salaire + ICCP congés payés non pris).',
          ],
          result: 'Plancher légal : 10 666,67 € (exonéré d’impôt et cotisations sociales dans les plafonds légaux)',
        },
      },
      {
        id: 'supra-legal-differe-chomage',
        number: '04.',
        heading: 'Négocier au-dessus du minimum : attention au différé France Travail',
        paragraphs: [
          'Vous pouvez librement négocier une indemnité supérieure au plancher légal (dite « indemnité supra-légale »). Toutefois, toute somme versée au-delà du minimum légal (hors convention collective plus favorable uniquement si prévue par la loi) génère un différé spécifique d’indemnisation chez France Travail.',
          'En 2026, ce différé spécifique est calculé en divisant le montant supra-légal par 109,6 €, dans la limite de 150 jours calendaires (5 mois). Par exemple, 5 480 € d’indemnité supra-légale repoussent votre premier versement d’ARE de 50 jours calendaires supplémentaires, sans réduire votre durée totale de droits.',
        ],
        legalNote:
          'Régime social : l’indemnité de rupture conventionnelle dans la limite légale/conventionnelle est exonérée d’impôt sur le revenu et de CSG/CRDS ; la part supra-légale est soumise à CSG/CRDS (9,7 %) dès le premier euro au-delà du minimum.',
      },
    ],
    faqs: [
      {
        question: 'Combien de temps dure la procédure de rupture conventionnelle ?',
        answer:
          'Comptez au minimum environ 5 semaines : après signature de la convention, un délai de rétractation incompressible de 15 jours calendaires s’applique, suivi d’un délai d’instruction de 15 jours ouvrables par la DREETS (TéléRC) pour l’homologation.',
      },
      {
        question: 'L’indemnité de rupture conventionnelle inclut-elle les congés payés non pris ?',
        answer:
          'Non, l’indemnité compensatrice de congés payés (ICCP) s’ajoute intégralement en plus dans votre solde de tout compte, tout comme le prorata du dernier mois travaillé.',
      },
      {
        question: 'Peut-on toucher le chômage ARE après une rupture conventionnelle ?',
        answer:
          'Oui, la rupture conventionnelle homologuée ouvre pleinement droit à l’allocation chômage ARE si vous justifiez d’au moins 130 jours travaillés (ou 910 heures) au cours des 24 derniers mois (36 mois dès 55 ans).',
      },
    ],
  },
  {
    slug: 'chomage-are-2026-calcul-sjr-differes',
    title: 'Allocation chômage ARE 2026 : calcul du SJR, mensualisation 30 jours et différés',
    metaTitle: 'Calcul chômage ARE 2026 : SJR, 30 jours et différés | BarèmePaie',
    metaDescription:
      'Guide complet ARE France Travail 2026 : formule SJR, plancher 32,13 €/j, versement fixe sur 30 jours, durée par âge (18 à 27 mois) et calcul exact des différés.',
    excerpt:
      'Comment France Travail calcule-t-il votre allocation mensuelle en 2026 ? Formules Unédic, impact de la réforme des 30 jours fixes, retenues retraite/CSG et délai d’attente avant premier paiement.',
    category: 'Fin de contrat & Chômage',
    readingTimeMin: 7,
    publishedAt: '2026-11-26',
    updatedAt: '2026-11-26',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'Plancher ARE 2026 : 32,13 €/j · Paiement mensuel fixe 30 jours',
    primaryKeyword: 'calcul chômage ARE 2026',
    primaryTool: {
      tab: 'chomage-are',
      label: 'Lancer le simulateur chômage ARE 2026',
      description: 'Estimez votre SJR, votre ARE brute/nette sur 30 jours, votre durée maximale et vos jours de carence.',
    },
    relatedToolTabs: ['chomage-are', 'rupture-conventionnelle', 'licenciement'],
    takeaway:
      'En 2026, l’ARE journalière brute retient le plus élevé entre 40,4 % du SJR + 13,18 € et 57 % du SJR (plancher 32,13 €/j, plafond 75 % du SJR), versée chaque mois sur une base fixe de 30 jours.',
    sections: [
      {
        id: 'calcul-sjr-are',
        number: '01.',
        heading: 'Étape 1 : le calcul du Salaire Journalier de Référence (SJR)',
        paragraphs: [
          'France Travail additionne l’ensemble des rémunérations brutes soumises à cotisations chômage perçues pendant votre période de référence d’affiliation (24 derniers mois si vous avez moins de 55 ans, 36 derniers mois à partir de 55 ans).',
          'Ce total brut est divisé par le nombre de jours calendaires compris entre le premier jour du premier contrat et le dernier jour du dernier contrat de la période (les périodes sans contrat incluses sont plafonnées à 75 % des jours travaillés). Pour un salarié resté en CDI continu sur 24 mois, le SJR est simplement proche du salaire annuel brut divisé par 365.',
        ],
      },
      {
        id: 'formule-are-2026',
        number: '02.',
        heading: 'Étape 2 : formule de l’ARE journalière et mensualisation sur 30 jours',
        paragraphs: [
          'À partir du SJR, France Travail compare deux formules et retient la plus avantageuse pour l’allocataire, dans les bornes légales 2026 :',
        ],
        bullets: [
          'Formule 1 (salaires bas et intermédiaires) : 40,4 % du SJR + 13,18 € par jour.',
          'Formule 2 (salaires plus élevés, dès ~79,40 € de SJR) : 57 % du SJR.',
          'Plancher et plafond 2026 : minimum 32,13 €/jour brut (dans la limite de 75 % du SJR), maximum 294,21 €/jour brut.',
          'Mensualisation fixe (réforme 2025–2026) : chaque mois complet est désormais payé exactement sur 30 jours calendaires, quelle que soit la longueur du mois (28, 30 ou 31 jours).',
        ],
        example: {
          title: 'Exemple : CDI continu à 2 600 € brut / mois (< 55 ans)',
          lines: [
            'SJR indicatif : (2 600 € × 12) ÷ 365 = 85,48 € / jour',
            'Formule 1 (40,4 % + 13,18 €) : 47,71 €/j · Formule 2 (57 %) : 48,72 €/j → 48,72 €/j retenu',
            'ARE mensuelle brute (30 jours fixes) : 48,72 € × 30 = 1 461,60 €',
            'Retenue retraite complémentaire (3 % du SJR = 2,56 €/j, CSG/CRDS exonérée sous 61 €/j)',
          ],
          result: 'ARE nette estimée avant impôt : ≈ 1 384,80 € / mois (30 jours)',
        },
      },
      {
        id: 'duree-indemnisation-age',
        number: '03.',
        heading: 'Durée maximale d’indemnisation selon l’âge en 2026',
        paragraphs: [
          'Les bornes d’âge de la convention d’assurance chômage en vigueur en 2026 déterminent à la fois la période de référence observée et le plafond de durée d’indemnisation (hors prolongement conjoncturel).',
        ],
        table: {
          caption: 'Plafonds de durée d’indemnisation ARE France Travail en 2026',
          headers: ['Âge à la fin du contrat', 'Période de référence', 'Durée maximale ARE'],
          rows: [
            ['Moins de 55 ans', '24 derniers mois', '18 mois (548 jours)'],
            ['55 à 56 ans', '36 derniers mois', '22,5 mois (685 jours)'],
            ['57 ans et plus', '36 derniers mois', '27 mois (822 jours)'],
          ],
        },
      },
      {
        id: 'trois-differes-carence',
        number: '04.',
        heading: 'Les 3 différés avant le premier virement (carence)',
        paragraphs: [
          'Même inscrit dès le lendemain de votre fin de contrat, votre premier paiement est décalé par l’addition de trois délais successifs :',
        ],
        bullets: [
          '1. Délai d’attente incompressible : 7 jours calendaires (sauf réadmission récente dans les 12 mois).',
          '2. Différé congés payés (ICCP) : montant brut de votre indemnité compensatrice de congés payés ÷ SJR, plafonné à 30 jours calendaires.',
          '3. Différé spécifique (indemnité supra-légale) : part au-delà du minimum légal ÷ 109,6 €, plafonné à 150 jours calendaires (ou 75 jours en cas de licenciement économique).',
        ],
      },
    ],
    faqs: [
      {
        question: 'À partir de quel montant d’ARE paie-t-on la CSG et la CRDS ?',
        answer:
          'Si votre ARE journalière brute est inférieure ou égale au seuil de 61 € par jour (environ 1 830 € brut/mois), vous êtes exonéré de CSG/CRDS. Au-delà, la CSG (6,2 %) et la CRDS (0,5 %) s’appliquent sur 98,25 % de l’allocation, sans pouvoir réduire le net sous le seuil minimal.',
      },
      {
        question: 'Les différés de carence réduisent-ils ma durée totale de chômage ?',
        answer:
          'Non. Les différés (7 jours, congés payés et supra-légal) repoussent simplement la date de début de versement, mais vous conservez l’intégralité de votre nombre de jours indemnisables.',
      },
    ],
  },
  {
    slug: 'jours-rtt-2026-2027-forfait-jours-218',
    title: 'Combien de jours de RTT en 2026 et 2027 ? Calcul forfait 218 jours et contrat 39h',
    metaTitle: 'Calcul RTT 2026 et 2027 : forfait 218 jours & 39h | BarèmePaie',
    metaDescription:
      'Pourquoi 9 jours de RTT en 2026 pour un forfait 218 jours ? Détail calendrier 2026 vs 2027, jours fériés en semaine, Alsace-Moselle et calcul RTT à 39h.',
    excerpt:
      'Le nombre de RTT varie chaque année selon les jours fériés tombant en semaine. Découvrez le décompte exact 2026 (9 RTT) et 2027, l’effet de la journée de solidarité et le calcul en 39h.',
    category: 'Congés, RTT & Temps',
    readingTimeMin: 5,
    publishedAt: '2026-11-26',
    updatedAt: '2026-11-26',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'Forfait 218 jours en 2026 : 9 jours de RTT (France métropolitaine)',
    primaryKeyword: 'calcul RTT 2026 forfait 218 jours',
    primaryTool: {
      tab: 'rtt',
      label: 'Calculer mes RTT 2026–2027 exacts',
      description: 'Ajustez votre forfait (218 j, 210 j…), la journée de solidarité, l’Alsace-Moselle ou le contrat 39h.',
    },
    relatedToolTabs: ['rtt', 'conges-rtt', 'jours-ouvres'],
    takeaway:
      'En 2026, un cadre au forfait 218 jours en France métropolitaine dispose exactement de 9 jours de RTT (365 jours − 104 week-ends − 25 congés payés − 9 fériés en semaine − 218 jours travaillés), ou 10 jours si la journée de solidarité est travaillée sur un jour férié.',
    sections: [
      {
        id: 'formule-forfait-jours',
        number: '01.',
        heading: 'La méthode exacte de calcul des RTT en forfait jours (218 jours)',
        paragraphs: [
          'En convention de forfait annuel en jours (le plus souvent 218 jours travaillés par an, journée de solidarité incluse), les jours de repos supplémentaires (souvent appelés JRTT ou JNT) sont recalculés au 1er janvier de chaque année civile.',
          'La formule consiste à partir du nombre total de jours de l’année (365 ou 366), puis à soustraire les samedis et dimanches, les 25 jours ouvrés de congés payés légaux, les jours fériés chômés tombant entre le lundi et le vendredi, et enfin le nombre de jours prévus par votre forfait.',
        ],
        table: {
          caption: 'Comparatif du calcul des RTT au forfait 218 jours en 2026 et 2027 (France métropolitaine)',
          headers: ['Composante du calendrier', 'Année 2026', 'Année 2027'],
          rows: [
            ['Nombre total de jours calendaires', '365 jours', '365 jours'],
            ['Samedis et dimanches', '− 104 jours', '− 104 jours'],
            ['Congés payés légaux (5 semaines ouvrées)', '− 25 jours', '− 25 jours'],
            ['Jours fériés tombant un lundi–vendredi', '− 9 jours', '− 8 jours'],
            ['Jours travaillables disponibles', '227 jours', '228 jours'],
            ['Plafond du forfait jours', '− 218 jours', '− 218 jours'],
            ['Nombre exact de RTT (hors férié travaillé)', '9 jours RTT', '10 jours RTT'],
          ],
        },
        legalNote:
          'En Alsace-Moselle (Bas-Rhin, Haut-Rhin, Moselle), deux jours fériés supplémentaires (Vendredi Saint et 26 décembre) s’appliquent : ils diminuent le nombre de jours travaillables et ajustent d’autant le compteur de RTT.',
      },
      {
        id: 'feries-en-semaine-2026',
        number: '02.',
        heading: 'Quels jours fériés tombent en semaine en 2026 ?',
        paragraphs: [
          'Sur les 11 jours fériés légaux français (Art. L3133-1), 9 tombent un jour ouvré (lundi au vendredi) en 2026 : 1er janvier (jeudi), Lundi de Pâques (6 avril), 1er mai (vendredi), 8 mai (vendredi), Ascension (jeudi 14 mai), Lundi de Pentecôte (25 mai), 14 juillet (mardi), 11 novembre (mercredi) et 25 décembre (vendredi). Seuls le 15 août (samedi) et le 1er novembre (dimanche) tombent en week-end.',
          'Si votre entreprise choisit le Lundi de Pentecôte comme journée de solidarité travaillée (sans le chômer), seulement 8 jours fériés sont chômés en semaine : votre compteur passe alors à 10 jours de RTT en 2026.',
        ],
      },
      {
        id: 'calcul-rtt-39h',
        number: '03.',
        heading: 'Contrat 39h par semaine : comment compter ses RTT ?',
        paragraphs: [
          'Pour un salarié en décompte horaire travaillant 39 heures par semaine (au lieu des 35 heures légales) sans paiement en heures supplémentaires, les 4 heures excédentaires hebdomadaires alimentent un compteur de RTT.',
        ],
        example: {
          title: 'Exemple : contrat 39h sur 5 jours (7,8 h / jour)',
          lines: [
            'Heures excédentaires par semaine travaillée : 39 h − 35 h = 4 h / semaine',
            'Semaines effectivement travaillées sur l’année (hors 5 sem. CP et fériés) : ≈ 45 semaines',
            'Crédit annuel d’heures RTT : 45 × 4 h = 180 heures',
            'Conversion en journées de 7,8 h (ou 8 h selon accord) : 180 ÷ 7,8 ≈ 23,07 jours',
          ],
          result: 'Environ 22 à 23 jours de RTT par an (selon accord d’entreprise)',
        },
      },
    ],
    faqs: [
      {
        question: 'Les jours d’absence maladie font-ils baisser le nombre de RTT ?',
        answer:
          'En mode acquisition au réel (notamment en 39h), les absences non assimilées à du temps de travail effectif (maladie ordinaire, congé sans solde) réduisent proportionnellement les RTT acquis. Vérifiez toujours votre accord d’entreprise.',
      },
      {
        question: 'Peut-on se faire payer ses RTT non pris en 2026 ?',
        answer:
          'Oui, avec l’accord de votre employeur, le dispositif de monétisation des RTT (rachat de jours de repos avec majoration minimale de 10 % et exonération sociale/fiscale partielle dans le plafond des heures supplémentaires) reste applicable.',
      },
    ],
  },
  {
    slug: 'salaire-interim-ifm-icp-pourquoi-21-pourcent',
    title: 'Salaire Intérim 2026 : pourquoi IFM (10 %) + ICP (10 %) font +21 % et non +20 % ?',
    metaTitle: 'Salaire Intérim 2026 : IFM + ICP = +21 % expliqué | BarèmePaie',
    metaDescription:
      'Comprendre le calcul en cascade du salaire en intérim : IFM 10 % (Art. L1251-32) + ICP 10 % sur brut + IFM (Art. L1251-19) = +21 % exact, exemples bruts/nets et exceptions.',
    excerpt:
      'En intérim, vos indemnités de fin de mission ne représentent pas +20 % mais exactement +21 %. Découvrez la règle légale en cascade, un tableau chiffré 2026 et les cas où l’IFM n’est pas versée.',
    category: 'Intérim & Freelance',
    readingTimeMin: 5,
    publishedAt: '2026-11-26',
    updatedAt: '2026-11-26',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'Cascade légale intérim : × 1,10 (IFM) × 1,10 (ICP) = × 1,21 (+21 %)',
    primaryKeyword: 'calcul salaire intérim IFM ICP 21%',
    primaryTool: {
      tab: 'salaire-interim',
      label: 'Calculer mon salaire Intérim (+21 %)',
      description: 'Entrez votre taux horaire, vos heures normales et supplémentaires pour obtenir votre brut + IFM + ICP et votre net.',
    },
    relatedToolTabs: ['salaire-interim', 'heures-sup', 'solde-cdd'],
    takeaway:
      'En intérim, l’Indemnité de Fin de Mission (10 %) s’ajoute d’abord au salaire brut, puis l’Indemnité Compensatrice de Congés Payés (10 %) se calcule sur la somme (salaire brut + IFM), ce qui produit exactement +21 % au lieu de +20 %.',
    sections: [
      {
        id: 'effet-cascade-21-pourcent',
        number: '01.',
        heading: 'Le mécanisme légal en cascade (Art. L1251-32 et L1251-19)',
        paragraphs: [
          'Beaucoup d’intérimaires additionnent mentalement 10 % d’IFM et 10 % d’ICP pour obtenir +20 %. En réalité, l’article L1251-19 du Code du travail impose d’inclure l’IFM dans l’assiette de calcul des congés payés d’intérim.',
          'Autrement dit, vous touchez aussi 10 % de congés payés sur votre prime de précarité : 10 % + 10 % × 1,10 = 10 % + 11 % = 21 % exact.',
        ],
        example: {
          title: 'Démonstration simple sur 2 000 € brut de base',
          lines: [
            '1. Salaire brut de base (heures normales + majorations) : 2 000,00 €',
            '2. IFM (10 % du brut de base) : 2 000 € × 10 % = + 200,00 €',
            '3. Sous-total brut + IFM : 2 200,00 €',
            '4. ICP (10 % de Brut + IFM) : 2 200 € × 10 % = + 220,00 €',
          ],
          result: 'Total brut intérim : 2 420,00 € (soit exactement +21 % · ≈ 1 888 € net avant impôt)',
        },
      },
      {
        id: 'tableau-taux-horaire-interim',
        number: '02.',
        heading: 'Barème mensuel Intérim 2026 (151,67 h, IFM + ICP inclus)',
        paragraphs: [
          'Voici le revenu brut total (IFM et ICP incluses) et le net avant impôt indicatif (~78 %) pour une mission mensuelle complète de 151,67 heures selon différents taux horaires bruts.',
        ],
        table: {
          caption: 'Salaire mensuel Intérim 2026 pour 151,67 h (avec IFM 10 % + ICP 10 % en cascade)',
          headers: ['Taux horaire brut', 'Brut de base', 'IFM + ICP (+21 %)', 'Total brut', 'Net estimé (~78 %)'],
          rows: [
            ['12,31 € (SMIC)', '1 867,06 €', '+ 392,08 €', '2 259,14 €', '1 762,13 €'],
            ['14,00 €', '2 123,38 €', '+ 445,91 €', '2 569,29 €', '2 004,05 €'],
            ['16,00 €', '2 426,72 €', '+ 509,61 €', '2 936,33 €', '2 290,34 €'],
            ['18,00 €', '2 730,06 €', '+ 573,31 €', '3 303,37 €', '2 576,63 €'],
            ['22,00 €', '3 336,74 €', '+ 700,72 €', '4 037,46 €', '3 149,22 €'],
          ],
        },
      },
      {
        id: 'cas-sans-ifm',
        number: '03.',
        heading: 'Dans quels cas l’IFM (10 %) n’est-elle pas due ?',
        paragraphs: [
          'L’ICP de 10 % (congés payés) reste toujours acquise quelle que soit l’issue de la mission. En revanche, l’IFM de 10 % n’est pas versée dans les situations prévues par l’article L1251-33 du Code du travail :',
        ],
        bullets: [
          'Embauche immédiate en CDI par l’entreprise utilisatrice à l’issue de la mission.',
          'Rupture anticipée du contrat de mission à votre initiative ou pour faute grave.',
          'Refus de la souplesse de fin de mission prévue au contrat de travail temporaire.',
          'Contrat de mission saisonnier ou d’usage ne prévoyant pas d’IFM par accord de branche.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Les heures supplémentaires entrent-elles dans le calcul de l’IFM et de l’ICP ?',
        answer:
          'Oui. L’IFM (10 %) et l’ICP (10 %) s’appliquent sur la totalité de la rémunération brute de la mission, incluant les heures supplémentaires majorées à +25 % et +50 % ainsi que les primes de poste ou de 13e mois soumises à cotisations.',
      },
      {
        question: 'Les primes de panier repas ou de déplacement sont-elles incluses dans l’IFM ?',
        answer:
          'Non, les remboursements de frais professionnels exonérés de cotisations (indemnités kilométriques, panier repas dans les limites URSSAF) n’entrent pas dans l’assiette de calcul de l’IFM ni de l’ICP.',
      },
    ],
  },
  {
    slug: 'tjm-freelance-micro-entreprise-urssaf-2026',
    title: 'TJM Freelance & Micro-entreprise 2026 : taux URSSAF (25,6 % BNC), plafonds et ACRE',
    metaTitle: 'TJM Freelance & URSSAF Micro-entreprise 2026 | BarèmePaie',
    metaDescription:
      'Barèmes micro-entrepreneur 2026 : cotisations URSSAF BNC 25,6 %, BIC 21,2 %, plafonds CA 83 600 €, réforme ACRE (-25 %) et grille TJM vers revenu net mensuel.',
    excerpt:
      'Quel TJM facturer en 2026 pour obtenir 3 000 € ou 5 000 € net par mois en micro-entreprise ? Retrouvez tous les nouveaux taux URSSAF 2026, les plafonds de CA et la table de conversion TJM → Net.',
    category: 'Intérim & Freelance',
    readingTimeMin: 6,
    publishedAt: '2026-11-26',
    updatedAt: '2026-11-26',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'URSSAF 2026 : BNC 25,6 % · Plafond services 83 600 €',
    primaryKeyword: 'TJM freelance URSSAF micro-entreprise 2026',
    primaryTool: {
      tab: 'tjm-freelance',
      label: 'Ouvrir le simulateur TJM Freelance 2026',
      description: 'Convertissez votre TJM en net mensuel (ou trouvez le TJM idéal) avec les taux BNC/BIC, ACRE et versement libératoire.',
    },
    relatedToolTabs: ['tjm-freelance', 'marge-commerciale', 'eurl-sasu', 'brut-net', 'jours-ouvres'],
    takeaway:
      'En 2026, un freelance en micro-entreprise BNC (conseil, informatique, design) paie 25,6 % de cotisations URSSAF (+ 0,2 % CFP et éventuellement 2,2 % de versement libératoire), avec un plafond annuel de chiffre d’affaires fixé à 83 600 €.',
    sections: [
      {
        id: 'taux-urssaf-plafonds-2026',
        number: '01.',
        heading: 'Taux URSSAF et plafonds de chiffre d’affaires micro-entreprise en 2026',
        paragraphs: [
          'La réforme progressive de la retraite complémentaire des indépendants en BNC porte le taux principal URSSAF à 25,6 % en 2026 (hors CIPAV). Parallèlement, les plafonds triennaux de chiffre d’affaires pour 2026–2028 ont été revalorisés à 83 600 € pour les prestations de services et 203 100 € pour la vente de marchandises.',
        ],
        table: {
          caption: 'Barèmes officiels micro-entrepreneur URSSAF France (2026)',
          headers: ['Catégorie d’activité', 'URSSAF 2026', 'CFP', 'Versement libératoire', 'Plafond CA 2026'],
          rows: [
            ['Prestations de services BNC (libéral)', '25,6 %', '0,2 %', '2,2 %', '83 600 €'],
            ['Prestations de services BIC (commercial)', '21,2 %', '0,1 %', '1,7 %', '83 600 €'],
            ['Achat / Revente de marchandises (BIC)', '12,3 %', '0,1 %', '1,0 %', '203 100 €'],
          ],
        },
        legalNote:
          'ACRE 2026 : pour les créations d’activité à compter du 1er juillet 2026, la réduction ACRE sur les cotisations sociales est de 25 % (contre 50 % pour les créations antérieures au 1er juillet 2026).',
        relatedLinks: [
          {
            context: 'Pour vendre des produits ou fixer vos prix après cotisations :',
            label: 'Calculateur Marge Commerciale 2027 (0 % TVA & URSSAF)',
            href: '/calculateur-marge-commerciale',
          },
          {
            context: 'Approfondir le calcul de rentabilité :',
            label: 'Guide : Calcul marge commerciale, taux de marque et coefficient',
            href: '/guides/calcul-marge-commerciale-taux-de-marque-coefficient',
          },
        ],
      },
      {
        id: 'grille-tjm-net-mensuel',
        number: '02.',
        heading: 'Grille TJM → Revenu net mensuel lissé sur 12 mois (BNC 2026)',
        paragraphs: [
          'Pour comparer honnêtement un TJM freelance à un salaire en CDI, il faut lisser le revenu sur 12 mois en tenant compte des congés, jours fériés et intercontrats. Un rythme réaliste en France se situe entre 210 et 218 jours facturés par an (soit environ 18 jours facturés par mois en moyenne).',
          'Le tableau ci-dessous suppose 18 jours facturés/mois (216 j/an), 250 €/mois de frais professionnels (mutuelle, RC Pro, logiciels, matériel) et un régime BNC avec versement libératoire (28,0 % total = 25,6 % URSSAF + 0,2 % CFP + 2,2 % VL).',
        ],
        table: {
          caption: 'Estimation net mensuel lissé en micro-entreprise BNC (18 j/mois, 250 € frais, VL inclus)',
          headers: ['TJM HT', 'CA annuel (216 j)', 'URSSAF + CFP + VL', 'Net mensuel estimé'],
          rows: [
            ['300 € / j', '64 800 €', '− 18 144 € / an', '≈ 3 638 € / mois'],
            ['350 € / j', '75 600 €', '− 21 168 € / an', '≈ 4 286 € / mois'],
            ['385 € / j', '83 160 € (proche plafond)', '− 23 285 € / an', '≈ 4 740 € / mois'],
            ['450 € / j*', '97 200 € (dépassement CA)', 'Passage SASU / EURL', 'Simuler hors micro'],
          ],
        },
      },
      {
        id: 'trouver-tjm-cible',
        number: '03.',
        heading: 'La formule inverse : quel TJM pour gagner 3 500 € net / mois ?',
        paragraphs: [
          'Lorsque vous passez du salariat au freelance, partez toujours de votre revenu net cible mensuel, ajoutez vos charges fixes (mutuelle, prévoyance, comptable, matériel, CFE), puis divisez par votre taux de conservation net après URSSAF et impôt.',
        ],
        example: {
          title: 'Objectif : 3 500 € net/mois en BNC (VL inclus, 18 j/mois, 300 € frais)',
          lines: [
            'Besoin mensuel avant cotisations : (3 500 € + 300 €) ÷ (1 − 0,28) = 5 277,78 € HT / mois',
            'TJM minimal à facturer : 5 277,78 € ÷ 18 jours = 293,21 € HT / jour',
            'Chiffre d’affaires annuel correspondant : 63 333 € (sous le plafond 83 600 €)',
          ],
          result: 'TJM recommandé : 300 € à 320 € HT / jour (avec marge de sécurité)',
        },
      },
    ],
    faqs: [
      {
        question: 'Que se passe-t-il si mon chiffre d’affaires dépasse 83 600 € en 2026 ?',
        answer:
          'Vous bénéficiez d’une période de tolérance si le dépassement n’a lieu qu’une seule année civile. Si votre chiffre d’affaires dépasse 83 600 € deux années consécutives, vous basculez automatiquement au régime réel (EI ou société EURL/SASU) au 1er janvier suivant.',
      },
      {
        question: 'La TVA doit-elle être ajoutée à mon TJM affiché ?',
        answer:
          'En B2B, le TJM s’exprime toujours Hors Taxes (HT). Tant que vous restez sous les seuils de franchise en base de TVA, vous facturez sans TVA ; au-delà, vous ajoutez 20 % de TVA sur vos factures (neutre pour vos clients entreprises) et vous pouvez récupérer la TVA sur vos achats professionnels.',
      },
    ],
  },
  {
    slug: 'solde-de-tout-compte-cdd-cdi-demission-2026',
    title: 'Solde de tout compte 2026 (CDD, CDI, démission) : calcul exact et vérification',
    metaTitle: 'Calcul solde de tout compte 2026 (CDD, CDI, démission) | BarèmePaie',
    metaDescription:
      'Comment calculer son solde de tout compte en 2026 en CDD (avec prime de précarité 10 % + ICCP), en CDI ou après démission ? Formules, exemple chiffré et délai de contestation.',
    excerpt:
      'Dernier salaire proratisé, indemnité compensatrice de congés payés (ICCP), prime de précarité CDD de 10 % et délai de 6 mois pour contester : toutes les lignes à vérifier.',
    category: 'Fin de contrat & Chômage',
    readingTimeMin: 7,
    publishedAt: '2026-11-27',
    updatedAt: '2026-11-27',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'CDD : précarité 10 % + ICCP en cascade · Contestation 6 mois',
    primaryKeyword: 'calcul solde de tout compte',
    primaryTool: {
      tab: 'solde-cdd',
      label: 'Calculer mon solde de tout compte',
      description: 'Estimez votre solde de tout compte CDD ou CDI (prorata, précarité 10 %, ICCP).',
    },
    relatedToolTabs: ['solde-tout-compte', 'conges-rtt', 'preavis-demission'],
    takeaway:
      'En fin de CDD, la prime de précarité de 10 % entre obligatoirement dans l’assiette des congés payés (ICCP). En CDI comme en CDD, vous n’êtes jamais obligé de signer le reçu : sans signature ou avec réserves, vous gardez 3 ans pour réclamer un rappel de salaire (contre 6 mois si signé sans réserve).',
    sections: [
      {
        id: 'composantes-solde',
        number: '01.',
        heading: 'Que contient exactement un solde de tout compte ?',
        paragraphs: [
          'À la rupture de tout contrat de travail (CDD arrivé à terme, démission, licenciement ou rupture conventionnelle), l’employeur doit établir un reçu pour solde de tout compte (article L1234-20 du Code du travail) récapitulant l’intégralité des sommes versées au départ du salarié.',
          'Sa composition dépend directement du motif de rupture : en démission, aucune indemnité de rupture n’est due (seuls le salaire du dernier mois, les congés non pris et les primes proratisées sont versés) ; en fin de CDD, la prime de précarité de 10 % s’ajoute avant le calcul des congés payés.',
        ],
        table: {
          caption: 'Éléments inclus dans le solde de tout compte selon le motif de départ (2026)',
          headers: ['Élément du solde', 'Fin de CDD', 'Démission CDI', 'Licenciement / RC'],
          rows: [
            ['Salaire du dernier mois (prorata)', 'Oui', 'Oui', 'Oui'],
            ['ICCP (congés payés non pris)', 'Oui (min. 10 %)', 'Oui', 'Oui'],
            ['Indemnité de RTT / heures sup dues', 'Oui', 'Oui', 'Oui'],
            ['Prime de précarité (10 % ou 6 %)', 'Oui (sauf CDI / saison)', 'Non', 'Non'],
            ['Indemnité légale de rupture', 'Non', 'Non', 'Oui (hors faute grave)'],
          ],
        },
      },
      {
        id: 'exemple-cdd-precarite',
        number: '02.',
        heading: 'Calcul du solde de tout compte en fin de CDD : l’effet cascade',
        paragraphs: [
          'En fin de CDD, une erreur très fréquente consiste à calculer l’indemnité compensatrice de congés payés (ICCP) uniquement sur le salaire de base. Or, l’article L1242-16 impose d’inclure la prime de précarité de 10 % (article L1243-8) dans l’assiette de calcul des congés payés.',
          'Concrètement, la prime de précarité et l’ICCP se calculent donc en cascade, exactement comme en intérim, ce qui augmente sensiblement le dernier bulletin.',
        ],
        example: {
          title: 'Exemple : fin de CDD de 6 mois à 2 200 € brut/mois (0 jour de CP pris)',
          lines: [
            'Total brut perçu sur 6 mois (incluant le dernier mois de juin) : 6 × 2 200 € = 13 200,00 €',
            'Prime de précarité (10 % × 13 200 €) : 1 320,00 € brut',
            'ICCP 10 % sur (brut + précarité) : 10 % × (13 200 € + 1 320 €) = 1 452,00 € brut',
            'Dernier bulletin de juin = 2 200 € + 1 320 € + 1 452 € = 4 972,00 € brut',
          ],
          result: 'Solde brut versé : 4 972,00 € (soit ≈ 3 878 € net avant impôt non-cadre)',
        },
      },
      {
        id: 'signature-contestation',
        number: '03.',
        heading: 'Signer ou ne pas signer le reçu : vos délais de contestation',
        paragraphs: [
          'Vous n’avez aucune obligation légale de signer le reçu pour solde de tout compte pour recevoir votre paiement ni vos documents de fin de contrat (certificat de travail et attestation France Travail).',
          'Si vous le signez sans réserve, le reçu devient libératoire pour les sommes qui y figurent au bout de 6 mois (article L1234-20). Si vous ne le signez pas, ou si vous ajoutez la mention « sous réserve de mes droits », vous conservez 3 ans pour réclamer un rappel de salaire ou de congés payés, et 12 mois pour une contestation liée à la rupture.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Quand l’employeur doit-il verser le solde de tout compte ?',
        answer:
          'Le solde de tout compte est quérable (et non portable) à la date de fin effective du contrat de travail. En pratique, la majorité des entreprises le versent par virement à la date habituelle de paie de fin de mois, mais il ne peut pas être retardé au-delà de l’échéance normale du cycle de paie.',
      },
      {
        question: 'La prime de précarité est-elle due si le CDD se poursuit en CDI ?',
        answer:
          'Non. Si le CDD débouche immédiatement sur un CDI sur le même poste (ou si le salarié refuse une proposition écrite de CDI à rémunération au moins équivalente), la prime de précarité de 10 % n’est pas versée. En revanche, les congés payés non pris restent dus ou sont transférés selon le cas.',
      },
    ],
  },
  {
    slug: 'indemnite-conges-payes-calcul-fin-de-contrat-2026',
    title: 'Calcul de l’indemnité de congés payés 2026 : règle du 1/10e vs maintien de salaire',
    metaTitle: 'Calcul indemnité congés payés 2026 (1/10e vs maintien & fin de contrat) | BarèmePaie',
    metaDescription:
      'Formule légale Art. L3141-24 pour calculer votre indemnité de congés payés (ou ICCP en fin de contrat) en 2026 : tableau comparatif 1/10e vs maintien de salaire et exemple.',
    excerpt:
      'Deux méthodes obligatoires, une seule règle : l’employeur doit toujours verser la plus favorable. Découvrez comment comparer le 1/10e et le maintien sur votre fiche de paie.',
    category: 'Congés, RTT & Temps',
    readingTimeMin: 6,
    publishedAt: '2026-11-27',
    updatedAt: '2026-11-27',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'Art. L3141-24 : max(règle du 1/10e, maintien de salaire)',
    primaryKeyword: 'calcul indemnité congés payés',
    primaryTool: {
      tab: 'conges-rtt',
      label: 'Simuler mon indemnité de congés payés',
      description: 'Comparez automatiquement la règle du dixième et le maintien de salaire en euros.',
    },
    relatedToolTabs: ['solde-cdd', 'jours-ouvres', 'brut-net'],
    takeaway:
      'L’employeur doit obligatoirement comparer la règle du 1/10e (10 % du brut de référence) et le maintien de salaire, puis verser le montant le plus élevé. Si vous avez perçu des heures supplémentaires ou des primes variables dans l’année, la règle du 1/10e est presque toujours gagnante.',
    sections: [
      {
        id: 'deux-methodes-legales',
        number: '01.',
        heading: 'La double méthode obligatoire (Article L3141-24 du Code du travail)',
        paragraphs: [
          'Chaque fois que vous prenez des congés payés — ou que vos congés restants vous sont payés en fin de contrat sous forme d’indemnité compensatrice (ICCP) — votre employeur a l’obligation légale de calculer deux montants distincts et d’appliquer le plus avantageux pour vous.',
          'La règle du dixième correspond à 10 % de la rémunération brute totale perçue pendant la période de référence (en principe du 1er juin N-1 au 31 mai N), proratisée au nombre de jours pris sur le nombre de jours acquis. Le maintien de salaire correspond au salaire exact que vous auriez perçu si vous aviez travaillé durant vos congés.',
        ],
        table: {
          caption: 'Quelle méthode est la plus avantageuse selon votre situation en 2026 ?',
          headers: ['Situation du salarié', 'Méthode gagnante', 'Pourquoi ?'],
          rows: [
            ['Heures sup, commissions ou primes variables fréquentes', 'Règle du 1/10e', 'Intègre le brut variable de toute l’année'],
            ['Augmentation de salaire récente ou passage à temps plein', 'Maintien de salaire', 'Basé sur le nouveau salaire mensuel plus élevé'],
            ['Salaire fixe identique toute l’année (sans variable)', 'Équivalent (~1 % d’écart)', 'Varie légèrement selon le nombre de jours du mois'],
            ['Fin de CDD ou licenciement avec solde de CP', 'Max(1/10e, Maintien)', 'Même double calcul obligatoire pour l’ICCP'],
          ],
        },
      },
      {
        id: 'exemple-compare',
        number: '02.',
        heading: 'Exemple chiffré : 2 semaines de congés avec heures supplémentaires',
        paragraphs: [
          'Prenons un salarié payé 2 600 € brut/mois (non-cadre) qui a accumulé 33 000 € de rémunération brute sur la période de référence grâce à des heures supplémentaires et une prime d’objectif mensuelle, avec 30 jours ouvrables acquis.',
        ],
        example: {
          title: 'Comparaison sur 12 jours ouvrables posés (mois de 26 jours ouvrables)',
          lines: [
            'Méthode du 1/10e : 33 000 € × 10 % × (12 ÷ 30) = 3 300 € × 0,40 = 1 320,00 € brut',
            'Méthode du maintien : 2 600 € × (12 ÷ 26) = 1 200,00 € brut',
            'Écart constaté : +120,00 € brut en faveur de la règle du dixième',
          ],
          result: 'Indemnité obligatoirement retenue : 1 320,00 € brut',
        },
      },
      {
        id: 'primes-incluses-exclues',
        number: '03.',
        heading: 'Quelles primes entrent dans le calcul du 1/10e ?',
        paragraphs: [
          'Entrent dans l’assiette du 1/10e : le salaire de base, les majorations d’heures supplémentaires, les primes d’ancienneté, les commissions commerciales, les avantages en nature (logement, véhicule) et l’indemnité de congés payés de l’année précédente.',
          'En sont en revanche exclus : le 13e mois et la prime de vacances versés globalement pour l’année (périodes travaillées et congés confondus), l’intéressement, la participation, la prime de partage de la valeur (PPV) et les remboursements de frais professionnels.',
        ],
      },
    ],
    faqs: [
      {
        question: 'L’indemnité compensatrice de congés payés (ICCP) est-elle soumise aux cotisations ?',
        answer:
          'Oui. L’ICCP versée lors d’une démission, d’un licenciement, d’une rupture conventionnelle ou d’une fin de CDD a la nature juridique d’un salaire : elle supporte les cotisations sociales habituelles (environ 22 % non-cadre, 25 % cadre) et l’impôt sur le revenu (PAS).',
      },
      {
        question: 'Comment calculer le solde de congés payés en cas de licenciement pour inaptitude ?',
        answer:
          'Un salarié licencié pour inaptitude (professionnelle ou non) perçoit intégralement son ICCP pour tous les jours de congés payés acquis et non pris avant son départ, y compris les congés acquis pendant son arrêt maladie (2 jours ouvrables par mois en maladie non professionnelle depuis la loi du 22 avril 2024, 2,5 jours en AT/MP).',
      },
    ],
  },
  {
    slug: 'decompte-conges-payes-temps-partiel-jours-ouvrables',
    title: 'Décompte des congés payés à temps partiel : jours ouvrables, mercredi et jours fériés',
    metaTitle: 'Décompte congés payés temps partiel 2026 (mercredi, repos, férié) | BarèmePaie',
    metaDescription:
      'Pourquoi décompte-t-on le mercredi ou le samedi en congés payés à temps partiel ? Règles officielles en jours ouvrables et jours ouvrés, exemples et cas du jour férié.',
    excerpt:
      'Un salarié à 80 % acquiert 30 jours ouvrables comme un temps plein, mais son décompte suit une règle précise du premier jour d’absence jusqu’à la veille de sa reprise.',
    category: 'Congés, RTT & Temps',
    readingTimeMin: 6,
    publishedAt: '2026-11-27',
    updatedAt: '2026-11-27',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: '30 j ouvrables/an même à 80 % · Décompte jusqu’à veille de reprise',
    primaryKeyword: 'décompte congés payés temps partiel',
    primaryTool: {
      tab: 'jours-ouvres',
      label: 'Compter mes jours ouvrables et ouvrés',
      description: 'Décomptez exactement jours ouvrables, jours ouvrés et jours fériés entre deux dates.',
    },
    relatedToolTabs: ['conges-rtt', 'rtt'],
    takeaway:
      'Un salarié à temps partiel acquiert exactement 30 jours ouvrables par an (comme un temps plein). En contrepartie, le décompte démarre le 1er jour où il aurait dû travailler et inclut ses jours habituels de repos (comme le mercredi) jusqu’à la veille de sa reprise — hors jours fériés chômés.',
    sections: [
      {
        id: 'principe-egalite-temps-partiel',
        number: '01.',
        heading: 'Pourquoi un temps partiel pose-t-il aussi ses jours habituellement non travaillés ?',
        paragraphs: [
          'C’est la source d’incompréhension numéro un sur les bulletins de paie : un salarié à temps partiel (par exemple à 80 % ne travaillant pas le mercredi) acquiert exactement le même volume de congés payés qu’un salarié à temps plein, soit 2,5 jours ouvrables par mois (30 jours par an) ou 25 jours ouvrés par an.',
          'Pour assurer une stricte égalité de durée de vacances (5 semaines pour tous), la Cour de cassation impose une règle unique : le décompte démarre le 1er jour où le salarié aurait normalement dû travailler, et se poursuit jusqu’à la veille de sa reprise effective — tous les jours ouvrables intermédiaires (mercredi et samedi compris) sont donc décomptés.',
        ],
        table: {
          caption: 'Exemples de décompte en jours ouvrables (salarié à 80 %, repos le mercredi)',
          headers: ['Congés demandés', '1er jour décompté', 'Veille de reprise', 'Jours décomptés'],
          rows: [
            ['Mardi uniquement (retour jeudi)', 'Mardi', 'Mercredi', '2 jours (mar + mer)'],
            ['Jeudi uniquement (retour vendredi)', 'Jeudi', 'Jeudi', '1 jour (jeu)'],
            ['Vendredi uniquement (retour lundi)', 'Vendredi', 'Samedi', '2 jours (ven + sam)'],
            ['Semaine complète (lundi à vendredi)', 'Lundi', 'Samedi', '6 jours ouvrables'],
          ],
        },
      },
      {
        id: 'jours-ouvrables-vs-ouvres',
        number: '02.',
        heading: 'Jours ouvrables (30 j) vs jours ouvrés (25 j) : quelle différence ?',
        paragraphs: [
          'Les jours ouvrables couvrent les 6 jours de la semaine du lundi au samedi (hors dimanche et jours fériés chômés) : 1 semaine de vacances coûte 6 jours sur un compteur de 30 jours. Les jours ouvrés couvrent les 5 jours d’ouverture de l’entreprise (du lundi au vendredi) : 1 semaine coûte 5 jours sur un compteur de 25 jours.',
          'À temps partiel, si l’entreprise compte en jours ouvrés (25 j/an), le mercredi non travaillé reste décompté lorsqu’il sépare un mardi posé d’une reprise le jeudi, mais le samedi n’est jamais décompté.',
        ],
        example: {
          title: 'Vérifier une erreur fréquente : poser le lundi et le mardi à 80 %',
          lines: [
            'Salarié travaillant lun, mar, jeu, ven (repos mercredi). Il pose lun + mar et reprend jeudi.',
            '1er jour où il aurait dû travailler : lundi.',
            'Veille de la reprise (jeudi) : mercredi.',
            'En jours ouvrables comme en jours ouvrés : lundi + mardi + mercredi = 3 jours décomptés.',
          ],
          result: 'Décompte exact : 3 jours (et non 2 jours)',
        },
      },
      {
        id: 'impact-jour-ferie',
        number: '03.',
        heading: 'Que se passe-t-il si un jour férié tombe pendant mes congés à temps partiel ?',
        paragraphs: [
          'Un jour férié habituellement chômé dans l’entreprise n’est jamais décompté comme un jour de congé payé, même s’il tombe un jour habituellement non travaillé (comme le mercredi de repos ou un samedi en régime de jours ouvrables).',
          'Ainsi, si vous posez une semaine incluant le 14 juillet (chômé dans l’entreprise), vous ne consommez que 5 jours ouvrables au lieu de 6 (ou 4 jours ouvrés au lieu de 5).',
        ],
      },
    ],
    faqs: [
      {
        question: 'Comment décompter les congés payés si je ne travaille pas le lundi et que je pose le mardi ?',
        answer:
          'Le décompte ne commence jamais avant le premier jour où vous auriez dû travailler. Si votre jour de repos habituel est le lundi et que vous posez du mardi au vendredi (reprise le mardi suivant), le premier lundi n’est pas décompté : le compteur démarre le mardi et s’arrête le samedi (5 jours ouvrables), le lundi suivant étant votre jour habituel avant reprise.',
      },
      {
        question: 'Que faire en cas d’erreur de décompte de congés payés par l’employeur ?',
        answer:
          'Vérifiez d’abord si votre entreprise décompte en jours ouvrables (base 30) ou en jours ouvrés (base 25), puis comparez la date de premier jour d’absence et la veille de reprise. En cas de trop-décompté (par exemple un jour férié chômé retiré à tort), demandez une régularisation écrite au service paie : le délai de prescription est de 3 ans.',
      },
    ],
  },
  {
    slug: 'preavis-demission-cdi-calcul-date-fin-conges-payes',
    title: 'Préavis de démission CDI 2026 : calcul de la date de fin (1, 2 ou 3 mois) et congés payés',
    metaTitle: 'Calcul préavis de démission CDI 2026 (1, 2, 3 mois & congés payés) | BarèmePaie',
    metaDescription:
      'Calculez la date exacte de fin de votre préavis de démission en CDI (15 jours, 1, 2 ou 3 mois) en jours calendaires, et vérifiez l’impact des congés payés ou d’un arrêt maladie.',
    excerpt:
      'Décompte de date à date en jours calendaires, règle de la veille de la date anniversaire et distinction entre congés validés avant ou après l’annonce de la démission.',
    category: 'Fin de contrat & Chômage',
    readingTimeMin: 6,
    publishedAt: '2026-11-27',
    updatedAt: '2026-11-27',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'Décompte de date à date (jours calendaires) · CP validés avant = report',
    primaryKeyword: 'calcul préavis démission',
    primaryTool: {
      tab: 'preavis-demission',
      label: 'Calculer ma date de fin de préavis',
      description: 'Obtenez votre dernier jour exact en CDI avec gestion automatique des congés payés.',
    },
    relatedToolTabs: ['rupture-solde', 'conges-rtt', 'jours-ouvres'],
    takeaway:
      'Un préavis de démission se compte de date à date en jours calendaires et expire la veille de la date anniversaire (week-ends inclus). Seuls les congés payés validés avant la notification reportent la date de fin — jamais les RTT ni un arrêt maladie classique.',
    sections: [
      {
        id: 'regle-date-a-date',
        number: '01.',
        heading: 'Comment calculer la date exacte de fin de préavis en jours calendaires ?',
        paragraphs: [
          'En droit du travail français, un préavis exprimé en mois (1 mois, 2 mois ou 3 mois) se décompte toujours de date à date en jours calendaires — c’est-à-dire week-ends et jours fériés inclus — à compter du jour de réception de la lettre de démission (remise en main propre contre décharge ou 1re présentation d’une LRAR).',
          'Il expire toujours la veille de la date anniversaire à minuit : par exemple, un préavis d’un mois notifié le 10 mars se termine le 9 avril au soir. Contrairement à une idée reçue, si cette date tombe un samedi, un dimanche ou un jour férié, elle n’est pas reportée au lundi suivant.',
        ],
        table: {
          caption: 'Durées usuelles de préavis de démission en CDI (selon convention collective)',
          headers: ['Catégorie professionnelle', 'Durée la plus courante', 'Point de départ'],
          rows: [
            ['Ouvrier / Employé', '15 jours à 1 mois', 'Réception de la lettre'],
            ['Technicien / Agent de maîtrise (TAM)', '1 à 2 mois', 'Réception de la lettre'],
            ['Cadre (Syntec, Métallurgie, Commerce…)', '3 mois', 'Réception de la lettre'],
            ['Période d’essai (salarié)', '24 h (< 8 j) ou 48 h (≥ 8 j)', 'Notification à l’employeur'],
          ],
        },
      },
      {
        id: 'impact-conges-maladie',
        number: '02.',
        heading: 'Congés payés, RTT et arrêt maladie : quand le préavis est-il reporté ?',
        paragraphs: [
          'Les congés payés validés par l’employeur avant la notification de la démission suspendent le préavis et reportent d’autant la date de fin du contrat. En revanche, des congés demandés et acceptés après l’annonce de la démission ne prolongent pas le préavis, sauf accord écrit exprès des deux parties.',
          'Un arrêt maladie d’origine non professionnelle ne suspend jamais le préavis : votre contrat prend fin à la date initialement prévue. Seul un arrêt pour accident du travail ou maladie professionnelle survenu pendant le préavis en suspend l’exécution.',
        ],
        example: {
          title: 'Exemple : démission cadre (3 mois) le 15 avril avec 1 semaine de CP déjà validée',
          lines: [
            'Remise en main propre contre signature : 15 avril 2026',
            'Fin théorique de date à date (3 mois) : 14 juillet 2026 au soir',
            'Congés payés validés en février (du lundi 11 au dimanche 17 mai) : +7 jours calendaires',
            'Nouvelle date de fin après report : 14 juillet + 7 jours = 21 juillet 2026 au soir',
          ],
          result: 'Dernier jour du contrat CDI : mardi 21 juillet 2026 au soir',
        },
      },
      {
        id: 'dispense-reduction-preavis',
        number: '03.',
        heading: 'Réduire ou supprimer son préavis de démission : quels effets sur la paie ?',
        paragraphs: [
          'Si vous demandez par écrit à être dispensé de tout ou partie de votre préavis et que l’employeur accepte, le contrat s’arrête à la date convenue et la période non travaillée n’est pas rémunérée.',
          'À l’inverse, si c’est l’employeur qui vous impose une dispense de préavis de sa propre initiative, il doit vous verser intégralement l’indemnité compensatrice de préavis (comme si vous aviez travaillé jusqu’au terme normal).',
        ],
      },
    ],
    faqs: [
      {
        question: 'Un préavis de démission qui commence le 31 janvier d’une durée d’un mois finit quel jour ?',
        answer:
          'Lorsqu’il n’existe pas de quantième identique dans le mois d’arrivée, le préavis se termine le dernier jour de ce mois : un préavis d’un mois notifié le 31 janvier 2026 prend fin le 28 février 2026 au soir.',
      },
      {
        question: 'Les RTT posés pendant un préavis reportent-ils la date de fin ?',
        answer:
          'Non. Contrairement aux congés payés validés avant la notification, la prise de jours de RTT pendant un préavis ne suspend pas et ne prolonge pas la durée du préavis.',
      },
    ],
  },
  {
    slug: 'heures-supplementaires-complementaires-temps-partiel-2026',
    title: 'Heures supplémentaires, heures complémentaires (temps partiel) et dimanche : barèmes 2026',
    metaTitle: 'Calcul heures supplémentaires, complémentaires (temps partiel) et dimanche 2026 | BarèmePaie',
    metaDescription:
      'Tableau complet des majorations 2026 : heures supplémentaires (+25 % / +50 %), heures complémentaires temps partiel (+10 % / +25 %), exonération fiscale et majoration du dimanche.',
    excerpt:
      'Ne confondez plus heures supplémentaires (temps plein) et heures complémentaires (temps partiel) : taux légaux, plafonds hebdomadaires et exemple chiffré complet.',
    category: 'Congés, RTT & Temps',
    readingTimeMin: 7,
    publishedAt: '2026-11-27',
    updatedAt: '2026-11-27',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'Temps plein : +25 % / +50 % · Temps partiel : +10 % / +25 %',
    primaryKeyword: 'calcul heures supplémentaires',
    primaryTool: {
      tab: 'heures-sup',
      label: 'Calculer mes heures supplémentaires',
      description: 'Décomptez automatiquement vos tranches +25 % et +50 % et votre salaire majoré.',
    },
    relatedToolTabs: ['week', 'brut-net', 'centiemes'],
    takeaway:
      'Au-delà de 35 h, les heures supplémentaires sont majorées à +25 % (36e–43e h) puis +50 % (dès la 44e h). À temps partiel, les heures complémentaires sont majorées à +10 % jusqu’à 1/10e du contrat puis +25 % jusqu’à 1/3 (sans jamais atteindre 35 h), avec la même exonération fiscale jusqu’à 7 500 €/an.',
    sections: [
      {
        id: 'sup-vs-complementaires',
        number: '01.',
        heading: 'Heures supplémentaires vs heures complémentaires : le tableau des taux 2026',
        paragraphs: [
          'En France, les heures effectuées au-delà de la durée contractuelle n’obéissent pas aux mêmes taux selon que vous êtes à temps plein (35 h) ou à temps partiel (< 35 h). Dans les deux cas, le décompte s’effectue par semaine civile (du lundi 0h au dimanche 24h), sauf accord d’annualisation.',
          'À temps partiel, un salarié ne peut jamais atteindre 35 heures hebdomadaires par le biais d’heures complémentaires : à défaut, le contrat encourt une requalification en CDI à temps plein (article L3123-9).',
        ],
        table: {
          caption: 'Barème légal des majorations horaires en 2026 (à défaut d’accord collectif spécifique)',
          headers: ['Type d’heures', 'Tranche hebdomadaire', 'Majoration légale', 'Base Code du travail'],
          rows: [
            ['Heures supplémentaires (temps plein)', '36e à 43e heure (8 premières)', '+25 %', 'Art. L3121-36'],
            ['Heures supplémentaires (temps plein)', 'À partir de la 44e heure', '+50 %', 'Art. L3121-36'],
            ['Heures complémentaires (temps partiel)', 'Jusqu’à 1/10e du contrat', '+10 %', 'Art. L3123-21'],
            ['Heures complémentaires (temps partiel)', 'De 1/10e à 1/3 (si accord)', '+25 %', 'Art. L3123-29'],
            ['Dimanche (dérogation du maire)', 'Heures travaillées le dimanche', '+100 % min. + repos', 'Art. L3132-27'],
          ],
        },
      },
      {
        id: 'exemple-temps-partiel',
        number: '02.',
        heading: 'Exemple chiffré : salarié à temps partiel 24h effectuant 28h',
        paragraphs: [
          'Prenons un salarié en contrat temps partiel de 24 heures par semaine, rémunéré 14,00 € brut de l’heure, qui réalise 28 heures sur une semaine (+4 heures complémentaires, dans une entreprise couverte par un accord autorisant jusqu’au 1/3).',
        ],
        example: {
          title: 'Décompte de 4 heures complémentaires sur un contrat 24h à 14,00 €/h',
          lines: [
            'Plafond du 1/10e (à +10 %) : 24 h × 10 % = 2,40 h payées à 15,40 €/h → 36,96 € brut',
            'Heures entre 1/10e et 1/3 (à +25 %) : 4,00 − 2,40 = 1,60 h payées à 17,50 €/h → 28,00 € brut',
            'Salaire de base de la semaine : 24 h × 14,00 € = 336,00 € brut',
          ],
          result: 'Total heures complémentaires : +64,96 € brut (semaine totale : 400,96 € brut)',
        },
      },
      {
        id: 'dimanche-exoneration',
        number: '03.',
        heading: 'Majoration du dimanche et défiscalisation des heures supplémentaires',
        paragraphs: [
          'Contrairement à une idée répandue, le Code du travail ne prévoit pas de majoration automatique générale pour le travail du dimanche dans les secteurs bénéficiant d’une dérogation permanente (hôtellerie-restauration, boulangerie, santé) : la majoration (+20 %, +30 %, +50 % ou +100 %) dépend de votre convention collective. Seuls les « dimanches du maire » (commerces de détail) imposent légalement un salaire au moins doublé (+100 %) et un repos compensateur.',
          'Par ailleurs, les heures supplémentaires et complémentaires bénéficient toutes deux d’une réduction de cotisations salariales vieillesse (jusqu’à 11,31 %) et d’une exonération d’impôt sur le revenu jusqu’à 7 500 € net par an.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Comment calculer un salaire à temps partiel en pourcentage (ex. 80 % ou 70 %) ?',
        answer:
          'Un temps partiel à 80 % correspond à 28 h/semaine (121,33 h/mois) et un 70 % à 24,5 h/semaine (106,17 h/mois). Le salaire brut est strictement proportionnel : salaire temps plein × pourcentage (ex. 2 500 € × 80 % = 2 000 € brut).',
      },
      {
        question: 'Les heures supplémentaires sont-elles prises en compte pour les congés payés ?',
        answer:
          'Oui. Les heures supplémentaires majorées entrent intégralement dans le salaire brut de référence servant au calcul de la règle du 1/10e de votre indemnité de congés payés.',
      },
    ],
  },
  {
    slug: 'indemnite-licenciement-inaptitude-economique-anciennete-2026',
    title: 'Indemnité de licenciement 2026 : inaptitude, économique, liquidation et 20 ans d’ancienneté',
    metaTitle: 'Calcul indemnité licenciement 2026 (inaptitude, économique, 20 ans) | BarèmePaie',
    metaDescription:
      'Calculez votre indemnité légale de licenciement en 2026 (économique, liquidation judiciaire, inaptitude pro doublée ou non pro) avec exemple détaillé pour 20 ans d’ancienneté.',
    excerpt:
      'Seuil des 8 mois, doublement obligatoire en inaptitude professionnelle (AT/MP), garantie AGS en liquidation judiciaire et exemple exact sur 20 ans d’ancienneté.',
    category: 'Fin de contrat & Chômage',
    readingTimeMin: 7,
    publishedAt: '2026-11-27',
    updatedAt: '2026-11-27',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: '1/4 (≤ 10 ans) + 1/3 (> 10 ans) · Doublée (× 2) en inaptitude pro',
    primaryKeyword: 'calcul indemnité licenciement',
    primaryTool: {
      tab: 'licenciement',
      label: 'Calculer mon indemnité de licenciement',
      description: 'Simulez l’indemnité légale (1/4 et 1/3) et comparez vos moyennes 12 mois / 3 mois.',
    },
    relatedToolTabs: ['rupture-conventionnelle', 'preavis-licenciement', 'chomage-are'],
    takeaway:
      'Hors faute grave, l’indemnité légale de licenciement est due dès 8 mois d’ancienneté (1/4 jusqu’à 10 ans, 1/3 au-delà). En cas d’inaptitude d’origine professionnelle (AT/MP), elle est automatiquement doublée sans condition d’ancienneté et s’ajoute à une indemnité égale au préavis.',
    sections: [
      {
        id: 'regles-selon-motif',
        number: '01.',
        heading: 'Licenciement économique, inaptitude ou liquidation : quels droits en 2026 ?',
        paragraphs: [
          'En CDI, tout licenciement pour motif personnel (hors faute grave ou lourde), pour motif économique ou dans le cadre d’une liquidation judiciaire ouvre droit à l’indemnité légale de licenciement dès 8 mois d’ancienneté ininterrompue (article L1234-9) : 1/4 de mois par année jusqu’à 10 ans, puis 1/3 de mois par année au-delà (article R1234-2).',
          'En cas de liquidation judiciaire, si l’entreprise ne dispose plus de trésorerie, l’AGS (Assurance de Garantie des Salaires) prend directement le relais pour payer l’indemnité de licenciement, les salaires impayés et l’ICCP dans la limite des plafonds légaux.',
        ],
        table: {
          caption: 'Comparatif des indemnités de licenciement selon le motif en 2026',
          headers: ['Motif du licenciement', 'Ancienneté min.', 'Montant légal', 'Préavis payé ?'],
          rows: [
            ['Personnel (hors faute grave) / Économique', '8 mois', '1/4 (≤ 10 ans) + 1/3 (> 10 ans)', 'Oui (ou CSP en éco)'],
            ['Inaptitude non professionnelle', '8 mois', 'Indemnité légale simple (1/4 + 1/3)', 'Non (sauf convention)'],
            ['Inaptitude professionnelle (AT / MP)', 'Aucune (0 mois)', 'Indemnité spéciale DOUBLÉE (× 2)', 'Oui (indemnité égale)'],
            ['Faute grave ou faute lourde', '—', '0 € (ICCP reste due)', 'Non'],
          ],
        },
      },
      {
        id: 'exemple-20-ans',
        number: '02.',
        heading: 'Exemple complet : licenciement avec 20 ans d’ancienneté (simple vs inaptitude pro)',
        paragraphs: [
          'Pour un salarié justifiant de 20 ans d’ancienneté (préavis inclus dans le décompte d’ancienneté) et d’un salaire de référence de 3 000 € brut/mois, voici la différence majeure entre un licenciement économique / inaptitude non professionnelle et une inaptitude d’origine professionnelle (article L1226-14).',
        ],
        example: {
          title: 'Calcul sur 20 ans d’ancienneté à 3 000 € brut de référence',
          lines: [
            'Tranche 1 (années 1 à 10) : 10 × (1/4 × 3 000 €) = 10 × 750 € = 7 500,00 €',
            'Tranche 2 (années 11 à 20) : 10 × (1/3 × 3 000 €) = 10 × 1 000 € = 10 000,00 €',
            'Indemnité légale simple (économique, personnel, inaptitude non pro) : 17 500,00 €',
            'Si inaptitude professionnelle (AT/MP) : 17 500 € × 2 = 35 000,00 € (+ 2 mois d’indemnité de préavis = 6 000 € brut)',
          ],
          result: '17 500,00 € (légal simple) · 35 000,00 € (inaptitude professionnelle)',
        },
      },
      {
        id: 'inaptitude-pieges',
        number: '03.',
        heading: 'Deux subtilités cruciales sur le licenciement pour inaptitude',
        paragraphs: [
          'En inaptitude non professionnelle, bien que le préavis ne puisse pas être exécuté ni rémunéré, l’article L1234-11 prévoit que la durée théorique du préavis est tout de même ajoutée à l’ancienneté pour calculer le montant de l’indemnité légale de licenciement.',
          'Par ailleurs, si votre convention collective prévoit une indemnité conventionnelle supérieure à l’indemnité légale simple (cas fréquent dans la Métallurgie, la Chimie ou Syntec), elle s’applique automatiquement à la place du minimum légal (toutefois, en inaptitude professionnelle, on compare le double légal avec l’indemnité conventionnelle simple, sauf clause conventionnelle plus généreuse).',
        ],
      },
    ],
    faqs: [
      {
        question: 'Quel salaire de référence retenir après un long arrêt maladie avant inaptitude ?',
        answer:
          'Selon la jurisprudence constante de la Cour de cassation, le salaire de référence est calculé sur les 12 ou les 3 derniers mois précédant l’arrêt de travail (et non sur les indemnités journalières réduites perçues pendant l’arrêt).',
      },
      {
        question: 'L’indemnité légale de licenciement est-elle imposable ?',
        answer:
          'Non. L’indemnité légale ou conventionnelle de licenciement (y compris l’indemnité spéciale doublée d’inaptitude professionnelle) est totalement exonérée d’impôt sur le revenu, et exonérée de cotisations sociales et de CSG/CRDS dans la limite du montant légal ou conventionnel (plafonné à 2 PASS).',
      },
    ],
  },
  {
    slug: 'calcul-13eme-mois-prorata-brut-net-2026',
    title: 'Calcul du 13ème mois 2026 : prorata temporis, brut en net et impact d’un arrêt maladie',
    metaTitle: 'Calcul 13ème mois 2026 (prorata temporis, brut/net & maladie) | BarèmePaie',
    metaDescription:
      'Comment calculer votre prime de 13ème mois en 2026 au prorata temporis (entrée ou départ en cours d’année), convertir le brut en net après PAS et connaître l’effet d’un arrêt maladie.',
    excerpt:
      'Entrée ou départ en cours d’année, cotisations identiques au salaire normal, effet sur le prélèvement à la source en décembre et règles en cas d’absence maladie.',
    category: 'Salaires & Impôts',
    readingTimeMin: 5,
    publishedAt: '2026-11-27',
    updatedAt: '2026-11-27',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'Cotisations identiques au salaire (~75–78 % net avant PAS) · Prorata temporis',
    primaryKeyword: 'calcul 13ème mois',
    primaryTool: {
      tab: 'brut-net',
      label: 'Simuler mon 13ème mois brut en net',
      description: 'Sélectionnez « 13 mois » dans notre convertisseur Brut/Net 2026 avec votre taux PAS.',
    },
    relatedToolTabs: ['solde-cdd', 'conges-rtt'],
    takeaway:
      'Le 13ème mois supporte les mêmes cotisations sociales qu’un salaire normal (~22 % non-cadre, ~25 % cadre) et le prélèvement à la source. En cas d’embauche ou de départ en cours d’année, il se calcule au prorata temporis sauf clause conventionnelle de présence au 31 décembre.',
    sections: [
      {
        id: 'regles-13eme-mois',
        number: '01.',
        heading: 'Comment est calculée la prime de 13ème mois ?',
        paragraphs: [
          'Le 13ème mois n’est pas imposé par le Code du travail : il résulte de votre convention collective, d’un accord d’entreprise, de votre contrat de travail ou d’un usage. Selon les entreprises, il équivaut soit au salaire brut de base du mois de décembre, soit à 1/12e de la rémunération brute annuelle perçue entre janvier et décembre.',
          'Il est soumis exactement aux mêmes cotisations sociales salariales qu’un salaire ordinaire (environ 22 % pour un non-cadre et 25 % pour un cadre) ainsi qu’au prélèvement à la source (PAS). Il ne s’agit donc jamais d’une prime « exonérée ».',
        ],
        table: {
          caption: 'Estimation du 13ème mois brut → net avant impôt (taux moyens 2026)',
          headers: ['13ème mois brut', 'Non-cadre (~78 %)', 'Cadre (~75 %)', 'Fonction publique (~85 %)'],
          rows: [
            ['1 867 € (SMIC)', '1 456 €', '1 400 €', '1 587 €'],
            ['2 400 €', '1 872 €', '1 800 €', '2 040 €'],
            ['3 000 €', '2 340 €', '2 250 €', '2 550 €'],
            ['4 000 €', '3 120 €', '3 000 €', '3 400 €'],
          ],
        },
      },
      {
        id: 'prorata-temporis',
        number: '02.',
        heading: 'Exemple de calcul du 13ème mois au prorata temporis (entrée ou départ)',
        paragraphs: [
          'En cas d’embauche ou de départ en cours d’année, le 13ème mois est calculé au prorata du temps de présence (prorata temporis), à condition qu’aucune clause d’ancienneté minimale ou de présence au 31 décembre ne figure dans l’accord collectif ou le contrat.',
        ],
        example: {
          title: 'Embauche le 1er mai 2026 (8 mois sur 12) à 2 400 € brut/mois (non-cadre, PAS 5 %)',
          lines: [
            '13ème mois brut au prorata (8 ÷ 12) : 2 400 € × (8 ÷ 12) = 1 600,00 € brut',
            'Net avant impôt estimé (~78 %) : 1 600 € × 0,78 = 1 248,00 € net avant PAS',
            'Prélèvement à la source à 5 % (base imposable ≈ 1 296 €) : −64,80 €',
          ],
          result: 'Montant net estimé en poche : ≈ 1 183,20 €',
        },
      },
      {
        id: 'arret-maladie-pas',
        number: '03.',
        heading: 'Arrêt maladie et piège du prélèvement à la source en décembre',
        paragraphs: [
          'Un arrêt maladie d’origine non professionnelle suspend le contrat de travail : sauf disposition conventionnelle plus favorable assimilant la maladie à du temps de présence, les jours d’absence réduisent proportionnellement le 13ème mois. En revanche, les congés payés, le congé maternité/paternité et l’arrêt pour accident du travail ne le diminuent pas.',
          'Enfin, si votre 13ème mois est versé en une seule fois sur la paie de décembre et que vous relevez du taux neutre (non personnalisé), le doublement ponctuel du salaire net imposable du mois peut temporairement vous faire passer dans une tranche PAS supérieure : l’excédent sera alors régularisé lors de la déclaration d’impôts au printemps suivant.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Le 13ème mois est-il dû en cas de démission en cours d’année ?',
        answer:
          'Cela dépend strictement de l’accord collectif ou du contrat qui l’institue. Si une condition de présence à l’effectif au 31 décembre est expressément prévue, un départ antérieur peut faire perdre le droit au prorata ; en l’absence de clause de présence, le prorata temporis est versé dans le solde de tout compte.',
      },
      {
        question: 'Le 13ème mois compte-t-il dans l’indemnité de licenciement ou de rupture conventionnelle ?',
        answer:
          'Oui. Les primes annuelles comme le 13ème mois sont intégrées au salaire de référence des 12 derniers mois (pour leur totalité) et au prorata de 3/12e si la moyenne des 3 derniers mois est retenue.',
      },
    ],
  },
  {
    slug: 'calcul-conges-payes-assistante-maternelle-pajemploi-2026',
    title: 'Congés payés assistante maternelle 2026 : année incomplète, 10 % vs maintien et déclaration Pajemploi',
    metaTitle: 'Simulation Pajemploi & congés payés assistante maternelle 2026 (année incomplète) | BarèmePaie',
    metaDescription:
      'Guide complet 2026 (CCN IDCC 3239) pour calculer les congés payés d’une assistante maternelle en année incomplète ou complète : brut ou net, 10 % vs maintien, déclaration Pajemploi et fin de contrat.',
    excerpt:
      'Première année incomplète, arrondi au jour supérieur, majoration enfants < 15 ans, brut vs net (× 0,7812), 3 modes de paiement légaux et case Pajemploi à remplir en juin.',
    category: 'Congés, RTT & Temps',
    readingTimeMin: 8,
    publishedAt: '2026-11-27',
    updatedAt: '2026-12-01',
    updatedLabel: 'Décembre 2026',
    keyBenchmark: 'Année incomplète : 2,5 j / 4 sem. (arrondi sup.) · Coeff. net Pajemploi 0,7812',
    primaryKeyword: 'calcul congés payés assistante maternelle',
    primaryTool: {
      tab: 'conges-assmat',
      label: 'Ouvrir le simulateur Congés Payés Assmat',
      description: 'Calculez vos jours acquis, comparez 10 % vs maintien (brut/net) et préparez votre déclaration Pajemploi.',
    },
    relatedToolTabs: ['conges-rtt', 'jours-ouvres', 'solde-tout-compte'],
    takeaway:
      'En année incomplète (≤ 46 semaines), le point des congés payés se fait au 31 mai : 2,5 jours ouvrables par tranche de 4 semaines travaillées (arrondis à l’entier supérieur), majorés de 2 jours par enfant < 15 ans de l’assmat (max 30 j). Le parent employeur calcule toujours en brut la méthode du 10 % et le maintien de salaire, retient la plus élevée, puis convertit en net (× 0,7812) pour Pajemploi.',
    sections: [
      {
        id: 'annee-incomplete-vs-complete',
        number: '01.',
        heading: 'Année incomplète vs année complète : comment acquiert-on les congés payés ?',
        paragraphs: [
          'La période de référence court du 1er juin de l’année précédente au 31 mai de l’année en cours (CCN IDCC 3239 des particuliers employeurs). En année complète (52 semaines = 47 semaines d’accueil + 5 semaines de congés), l’assistante maternelle acquiert 2,5 jours ouvrables par mois travaillé (max 30 jours/an) et ses congés acquis sont payés par maintien de la mensualisation lors de leur prise.',
          'En année incomplète (46 semaines travaillées ou moins), les congés payés ne sont pas inclus dans la mensualisation : ils s’acquièrent au rythme de 2,5 jours ouvrables par période de 4 semaines travaillées ou assimilées, arrondis à l’entier supérieur (article 48-1-1-1). Même lors de la première année incomplète (contrat débuté en cours d’année), le calcul se fait au 31 mai sur le nombre exact de semaines réellement travaillées depuis l’embauche.',
        ],
        table: {
          caption: 'Comparatif Année incomplète vs Année complète (Assistante maternelle 2026)',
          headers: ['Critère', 'Année incomplète (≤ 46 sem.)', 'Année complète (52 sem.)'],
          rows: [
            ['Acquisition CP', '2,5 j ouvrables / 4 sem. (arrondi sup.)', '2,5 j ouvrables / mois (max 30 j)'],
            ['Enfant < 15 ans de l’assmat', '+2 j ouvrables / enfant (plafonné à 30 j)', '+2 j ouvrables / enfant (plafonné à 30 j)'],
            ['Inclus dans la mensualisation ?', 'Non (payés en plus au 31 mai)', 'Oui (maintien lors de la prise)'],
            ['Case « Jours de CP » Pajemploi', 'Oui (remplie lors du paiement)', 'Non (laisser à 0, sauf fin de contrat)'],
          ],
        },
      },
      {
        id: 'methode-10-vs-maintien-brut-net',
        number: '02.',
        heading: 'Méthode du 10 % vs maintien de salaire : brut ou net et exemple chiffré',
        paragraphs: [
          'L’article 48-1-1-5 de la convention collective oblige le parent employeur à comparer deux méthodes au 31 mai et à retenir la plus favorable à l’assistante maternelle : soit 10 % du total des salaires bruts perçus sur la période de référence (hors indemnités d’entretien, de repas et kilométriques, mais en incluant les CP payés l’année précédente), soit le maintien de salaire correspondant à la rémunération qu’elle aurait perçue en travaillant pendant ses congés.',
          'Le calcul officiel se réalise toujours en brut, puis le montant gagnant est converti en net pour le virement et la déclaration Pajemploi en multipliant par 0,7812 (taux URSSAF/Pajemploi métropole ; 0,7682 en Alsace-Moselle).',
        ],
        example: {
          title: 'Exemple : année incomplète de 38 sem. (40 h/sem. à 4,50 € brut/h, 1 enfant < 15 ans)',
          lines: [
            'Jours ouvrables de base : (38 ÷ 4) × 2,5 = 23,75 → arrondi supérieur = 24 jours ouvrables',
            'Majoration 1 enfant < 15 ans : 24 + 2 = 26 jours ouvrables acquis (≤ 30 j)',
            'Méthode 1 (10 % sur 7 200 € brut perçus hors entretien) : 720,00 € brut → 562,46 € net',
            'Méthode 2 (Maintien) : (26 ÷ 6) × 40 h × 4,50 € = 780,00 € brut → 609,34 € net',
          ],
          result: 'Indemnité retenue (maintien > 10 %) : 780,00 € brut soit 609,34 € net Pajemploi (+46,88 € net)',
        },
      },
      {
        id: 'modes-paiement-declaration-pajemploi',
        number: '03.',
        heading: 'Simulation Pajemploi 2026 : les 3 modes de paiement légaux et cases à remplir',
        paragraphs: [
          'En année incomplète, la convention collective IDCC 3239 n’autorise plus que 3 modes de versement (à choisir au contrat) : en une seule fois avec le salaire de juin, lors de la prise principale des congés (souvent juillet ou août), ou au fur et à mesure de la prise des congés. Le paiement mensuel par 1/12e dès la signature du contrat a été supprimé pour les nouveaux contrats (et le versement anticipé de 10 % chaque mois dès le 1er mois est illégal).',
          'Pour remplir votre déclaration Pajemploi au mois du paiement : conservez les heures normales mensualisées habituelles (ne convertissez jamais l’indemnité de CP en heures !), saisissez le nombre exact de jours ouvrables payés dans la case « Nombre de jours de congés payés », et ajoutez le montant net de l’indemnité CP dans la case « Salaire net total ».',
        ],
      },
      {
        id: 'jour-ferie-fin-de-contrat',
        number: '04.',
        heading: 'Jour férié pendant les congés payés et calcul en fin de contrat assmat',
        paragraphs: [
          'Si un jour férié habituellement chômé (ex. 14 juillet ou 15 août) tombe pendant une semaine de congés payés acquis (du lundi au samedi), ce jour n’est pas décompté comme un jour de congé payé : la semaine ne consomme que 5 jours ouvrables au lieu de 6.',
          'En fin de contrat (retrait d’enfant, entrée à l’école ou démission), tous les congés payés acquis et non encore payés — y compris ceux en cours d’acquisition depuis le dernier 1er juin — doivent être soldés sous forme d’indemnité compensatrice de congés payés (ICCP) en appliquant exactement la même comparaison 10 % vs maintien. Attention : l’indemnité de rupture (1/80e des salaires bruts en CDI dès 9 mois d’ancienneté) n’entre pas dans le calcul des 10 % de CP.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Peut-on encore payer les congés payés d’une assistante maternelle par 1/12e chaque mois ?',
        answer:
          'Non pour les contrats signés depuis l’entrée en vigueur de la nouvelle convention collective (1er janvier 2022) : seuls 3 modes sont prévus en année incomplète (en une fois en juin, lors de la prise principale, ou au fur et à mesure de la prise). Seuls d’anciens contrats antérieurs à 2022 peuvent encore appliquer une clause au 1/12e.',
      },
      {
        question: 'Comment calculer les congés payés d’une assistante maternelle en première année incomplète ?',
        answer:
          'Le calcul est strictement identique au 31 mai : comptez le nombre de semaines effectivement travaillées entre la date d’embauche et le 31 mai, divisez par 4, multipliez par 2,5 et arrondissez à l’entier supérieur. Comparez ensuite 10 % du total brut perçu sur ces mois avec le maintien de salaire correspondant à ces jours.',
      },
      {
        question: 'Faut-il déclarer les jours de congés payés sur Pajemploi en année complète ?',
        answer:
          'Non. En année complète, les congés payés acquis sont déjà inclus dans le salaire mensuel mensualisé : vous devez laisser la case « Nombre de jours de congés payés » à zéro toute l’année, et ne la remplir qu’au dernier mois en cas d’indemnité compensatrice de fin de contrat.',
      },
      {
        question: 'Les semaines de congés payés de l’année N-1 comptent-elles pour acquérir des CP l’année N ?',
        answer:
          'Oui. En année incomplète, les semaines de congés payés acquises et posées au titre de la période précédente sont assimilées à du temps de travail effectif et s’ajoutent donc aux semaines d’accueil effectives pour le calcul au 31 mai suivant.',
      },
    ],
  },
  {
    slug: 'calcul-prime-anciennete-metallurgie-conventions-2026',
    title: 'Prime d’ancienneté 2026 : calcul nouvelle convention Métallurgie (A1–E10), Pharmacie et conventions collectives',
    metaTitle: 'Calcul prime d’ancienneté 2026 (Métallurgie A1–E10, valeur du point & CCN) | BarèmePaie',
    metaDescription:
      'Formule officielle 2026 de la prime d’ancienneté dans la nouvelle convention Métallurgie (Art. 142 & Annexe 7 A1–E10, heures sup, absences, cadres) et barèmes Pharmacie, Chimie, Immobilier.',
    excerpt:
      'Nouvelle formule Métallurgie (valeur du point × taux A1–E10 × années), majoration sur heures supplémentaires, cas des cadres F11–I18 et comparatif des grandes conventions.',
    category: 'Salaires & Impôts',
    readingTimeMin: 7,
    publishedAt: '2026-11-27',
    updatedAt: '2026-11-27',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'CCN Métallurgie Art. 142 : A1 (1,45 %) à E10 (3,80 %) · Dès 3 ans, max 15 ans',
    primaryKeyword: 'calcul prime d’ancienneté métallurgie',
    primaryTool: {
      tab: 'prime-anciennete',
      label: 'Simuler ma prime d’ancienneté 2026',
      description: 'Calculez votre prime Métallurgie (A1–E10 + heures sup) ou votre convention collective.',
    },
    relatedToolTabs: ['brut-net', 'heures-sup', 'conges-rtt'],
    takeaway:
      'La prime d’ancienneté n’est pas imposée par le Code du travail mais par votre convention collective. Dans la nouvelle CCN Métallurgie (IDCC 3248, Art. 142), elle est réservée aux non-cadres (classes A1 à E10) de 3 à 15 ans d’ancienneté : Valeur du point territorial × Taux Annexe 7 (1,45 % à 3,80 %) × 100 × années, majorée en cas d’heures supplémentaires.',
    sections: [
      {
        id: 'formule-metallurgie-annexe-7',
        number: '01.',
        heading: 'Nouvelle convention Métallurgie (IDCC 3248) : la formule officielle Art. 142',
        paragraphs: [
          'Depuis l’entrée en vigueur de la convention collective nationale unique de la Métallurgie (IDCC 3248), les anciens coefficients territoriaux ont été remplacés par une classification nationale unique en 18 classes d’emplois. Seuls les salariés non-cadres classés dans les groupes A à E (classes 1 à 10) bénéficient de la prime d’ancienneté conventionnelle à partir de 3 ans révolus d’ancienneté dans l’entreprise, plafonnée à 15 ans (15 %).',
          'La formule mensuelle pour un temps plein (35h / 151,67h) est : (Valeur du point territorial × Taux de classe d’emploi en %) × 100 × Nombre d’années d’ancienneté. La valeur du point reste négociée chaque année par territoire (Rhône, Région parisienne, Vendée, Loiret, etc., généralement située entre 5,20 € et 6,15 €).',
        ],
        table: {
          caption: 'Taux officiels Annexe 7 (CCN Métallurgie IDCC 3248) — Exemple avec un point à 5,80 €',
          headers: ['Classe d’emploi', 'Taux Annexe 7', 'Prime à 3 ans (35h)', 'Prime à 10 ans (35h)', 'Prime à 15 ans (max)'],
          rows: [
            ['A1 (Classe 1)', '1,45 %', '25,23 €', '84,10 €', '126,15 €'],
            ['A2 (Classe 2)', '1,60 %', '27,84 €', '92,80 €', '139,20 €'],
            ['B3 (Classe 3)', '1,75 %', '30,45 €', '101,50 €', '152,25 €'],
            ['B4 (Classe 4)', '1,95 %', '33,93 €', '113,10 €', '169,65 €'],
            ['C5 (Classe 5)', '2,20 %', '38,28 €', '127,60 €', '191,40 €'],
            ['C6 (Classe 6)', '2,45 %', '42,63 €', '142,10 €', '213,15 €'],
            ['D7 (Classe 7)', '2,60 %', '45,24 €', '150,80 €', '226,20 €'],
            ['D8 (Classe 8)', '2,90 %', '50,46 €', '168,20 €', '252,30 €'],
            ['E9 (Classe 9)', '3,30 %', '57,42 €', '191,40 €', '287,10 €'],
            ['E10 (Classe 10)', '3,80 %', '66,12 €', '220,40 €', '330,60 €'],
          ],
        },
      },
      {
        id: 'heures-sup-absences-exemple',
        number: '02.',
        heading: 'Heures supplémentaires, temps partiel et absences en Métallurgie',
        paragraphs: [
          'Conformément à l’article 142.3 de la CCN Métallurgie, la prime d’ancienneté est directement liée à l’horaire de travail effectif du mois : elle est proratisée en cas de temps partiel ou d’absence non rémunérée (ex. congé sans solde ou arrêt maladie non maintenu), et inversement majorée aux mêmes taux (+25 % ou +50 %) lorsque vous réalisez des heures supplémentaires.',
          'Elle doit impérativement figurer sur une ligne distincte du bulletin de paie et est soumise aux cotisations sociales habituelles ainsi qu’à l’impôt sur le revenu.',
        ],
        example: {
          title: 'Exemple : salarié C6 (2,45 %), 10 ans d’ancienneté, point 5,80 € + 8 h sup à +25 %',
          lines: [
            'Prime de base 35h (151,67 h) : 5,80 € × 2,45 × 10 ans = 142,10 € brut',
            'Taux horaire de la prime : 142,10 € ÷ 151,67 h = 0,9369 € / h',
            'Majoration pour 8 h sup à +25 % : 8 × 0,9369 € × 1,25 = +9,37 € brut',
            'Total prime d’ancienneté du mois : 142,10 € + 9,37 € = 151,47 € brut',
          ],
          result: 'Prime versée : 151,47 € brut (soit ≈ 118,15 € net avant impôt)',
        },
      },
      {
        id: 'cadres-autres-conventions',
        number: '03.',
        heading: 'Cas des cadres Métallurgie et barèmes Pharmacie, Chimie, Immobilier',
        paragraphs: [
          'Les salariés cadres de la Métallurgie (groupes F à I, classes F11 à I18) n’ont pas droit à la prime d’ancienneté conventionnelle. Toutefois, un salarié qui percevait déjà une prime d’ancienneté avant le 1er janvier 2024 et dont le nouveau calcul ferait baisser le montant bénéficie d’un complément individuel transitoire prévu par l’article 143.',
          'Dans les autres secteurs, la prime d’ancienneté s’exprime le plus souvent en pourcentage du salaire minimum conventionnel ou du salaire brut de base : en Pharmacie d’officine (IDCC 1996), elle évolue par paliers de 3 ans (3 % à 3 ans, 6 % à 6 ans, 9 % à 9 ans, 12 % à 12 ans, 15 % à 15 ans) ; dans la Chimie (IDCC 0044), elle démarre à 3 % dès 3 ans puis augmente de +1 % par an jusqu’à 15 % ; dans l’Immobilier ou le Commerce de gros, des paliers spécifiques s’appliquent selon la grille de branche.',
        ],
      },
    ],
    faqs: [
      {
        question: 'La prime d’ancienneté est-elle obligatoire dans toutes les entreprises en France ?',
        answer:
          'Non. Le Code du travail n’impose aucune prime d’ancienneté générale. Elle n’est obligatoire que si votre convention collective de branche (Métallurgie, Pharmacie, Chimie, Immobilier, Commerce…), un accord d’entreprise, votre contrat de travail ou un usage d’entreprise la prévoit.',
      },
      {
        question: 'Où trouver la valeur du point territorial de la Métallurgie en 2026 ?',
        answer:
          'La valeur du point est fixée chaque année par l’accord territorial de votre département ou bassin industriel (UIMM territoriale / syndicats). Elle figure généralement sur votre bulletin de paie, sur l’intranet RH ou sur Légifrance dans les avenants territoriaux de l’IDCC 3248.',
      },
      {
        question: 'La prime d’ancienneté compte-t-elle pour les congés payés et le SMIC ?',
        answer:
          'La prime d’ancienneté entre bien dans l’assiette du 1/10e de l’indemnité de congés payés et dans le salaire de référence d’une rupture conventionnelle ou d’un licenciement. En revanche, elle est exclue de la vérification du respect du SMIC (le salaire de base hors prime d’ancienneté doit atteindre le SMIC).',
      },
    ],
  },
  {
    slug: 'prime-panier-nuit-deplacement-interim-2026',
    title: 'Primes en intérim 2026 (panier, nuit, déplacement) : brut, net et exonération URSSAF',
    metaTitle: 'Primes intérim 2026 : panier, nuit, déplacement (barème URSSAF) | BarèmePaie',
    metaDescription:
      'Quelles primes d’intérim sont exonérées de charges en 2026 ? Barème URSSAF panier repas (7,50 €, 10,40 €, 21,40 €), petit déplacement, prime de nuit et impact sur IFM/ICP.',
    excerpt:
      'En intérim, toutes les primes ne se calculent pas de la même façon : certaines sont versées en net sans cotisations (panier, déplacement), d’autres s’ajoutent au brut et augmentent votre IFM et votre ICP (+21 %).',
    category: 'Intérim & Freelance',
    readingTimeMin: 6,
    publishedAt: '2026-11-29',
    updatedAt: '2026-11-29',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'Plafonds panier URSSAF 2026 : 7,50 € (site) · 10,40 € (chantier) · 21,40 € (restaurant)',
    primaryKeyword: 'calcul salaire interim avec prime',
    primaryTool: {
      tab: 'salaire-interim',
      label: 'Simuler mon salaire intérim avec primes',
      description:
        'Séparez vos primes soumises (nuit, équipe, rendement) et vos primes exonérées nettes (panier, trajet) pour obtenir votre net exact.',
    },
    relatedToolTabs: ['salaire-interim', 'heures-sup', 'brut-net'],
    takeaway:
      'En intérim en 2026, les remboursements de frais (panier repas jusqu’à 7,50 € sur site, 10,40 € hors locaux ou 21,40 € au restaurant, et indemnités de petit déplacement URSSAF) sont exonérés de cotisations et versés directement en net, sans entrer dans l’IFM ni l’ICP. À l’inverse, les primes de salaire (nuit, salissure, équipe, rendement, 13e mois) sont brutes et majorent votre IFM (+10 %) et votre ICP (+10 % en cascade).',
    sections: [
      {
        id: 'primes-soumises-vs-exonerees',
        number: '01.',
        heading: 'Primes soumises (brut) vs primes exonérées (net) : la règle essentielle',
        paragraphs: [
          'Sur une fiche de paie d’intérim (Adecco, Manpower, Randstad, Synergie, Crit…), l’erreur la plus fréquente consiste à additionner toutes les primes au même endroit. En droit social français, le traitement dépend de la nature de la prime : remboursement de frais professionnels ou complément de salaire.',
          'En vertu du principe d’égalité de traitement (Art. L1251-18 du Code du travail), un intérimaire a droit aux mêmes primes et accessoires de salaire que les salariés permanents de l’entreprise utilisatrice occupant le même poste.',
        ],
        bullets: [
          'Primes soumises à cotisations (en haut de bulletin, dans le Brut) : majoration de nuit, prime d’équipe, prime de froid/salissure, prime de rendement ou d’habillage, 13e mois proratisé. Elles entrent dans l’assiette de l’IFM (10 %) et de l’ICP (10 %).',
          'Primes exonérées de cotisations (en bas de bulletin, ajoutées au Net) : indemnité de panier repas, indemnité de petit ou grand déplacement, prise en charge à 50 % des transports en commun. Elles ne subissent pas de charges salariales dans les limites URSSAF et n’entrent pas dans le calcul de l’IFM/ICP.',
          'Cas de dépassement du plafond URSSAF : si l’entreprise verse un panier de 9,50 € sur site (plafond 7,50 € en 2026), les 7,50 € restent exonérés en net et seuls les 2,00 € excédentaires sont réintégrés en brut soumis à cotisations.',
        ],
      },
      {
        id: 'bareme-urssaf-panier-2026',
        number: '02.',
        heading: 'Barème URSSAF 2026 des primes de panier repas en intérim',
        paragraphs: [
          'Au 1er janvier 2026, l’URSSAF a revalorisé les limites d’exonération des indemnités forfaitaires de repas. Tant que le montant versé par jour travaillé respecte ces plafonds et les conditions d’attribution (horaires décalés, travail posté, nuit ou déplacement), la prime est 100 % nette d’impôt et de charges.',
        ],
        table: {
          caption: 'Plafonds officiels d’exonération URSSAF 2026 — Indemnités de repas (par repas)',
          headers: ['Situation du salarié intérimaire', 'Plafond URSSAF 2026', 'Impact IFM / ICP'],
          rows: [
            ['Repas sur le lieu de travail (travail posté, équipe, nuit)', '7,50 € net / jour', 'Non inclus (frais pro)'],
            ['Déplacement hors locaux / chantier (sans restaurant)', '10,40 € net / jour', 'Non inclus (frais pro)'],
            ['Déplacement professionnel contraint au restaurant', '21,40 € net / jour', 'Non inclus (frais pro)'],
          ],
        },
        legalNote:
          'Source : barème officiel des frais professionnels URSSAF applicable au 1er janvier 2026 (urssaf.fr et entreprendre.service-public.gouv.fr).',
      },
      {
        id: 'deplacement-et-nuit-interim',
        number: '03.',
        heading: 'Indemnités de petit déplacement et majoration de nuit',
        paragraphs: [
          'Dans le BTP, la logistique et l’industrie, les intérimaires en déplacement perçoivent souvent une indemnité de trajet/transport (petit déplacement) exonérée selon la distance aller-retour quotidienne (barème URSSAF 2026 : par exemple 12,10 €/jour pour 30 à 40 km A/R, 15,20 €/jour pour 40 à 50 km A/R, 18,20 €/jour pour 50 à 60 km A/R).',
          'À l’inverse, la majoration des heures de nuit (souvent +10 % à +25 % entre 21h et 6h selon la convention collective de l’entreprise utilisatrice) constitue un élément de salaire brut à part entière : elle augmente automatiquement votre salaire brut de base, votre IFM de 10 % et votre ICP de 10 % en cascade.',
        ],
        example: {
          title: 'Exemple chiffré 2026 : mission 151,67 h à 13,00 €/h + 150 € prime de nuit + 20 paniers à 7,50 €',
          lines: [
            'Salaire de base (151,67 h × 13,00 €) : 1 971,71 € brut',
            'Prime de nuit soumise : + 150,00 € brut → Brut de base = 2 121,71 €',
            'IFM (10 % sur 2 121,71 €) : + 212,17 € brut',
            'ICP (10 % sur 2 121,71 + 212,17 €) : + 233,39 € brut → Total brut = 2 567,27 €',
            'Net après cotisations (~22 %) : 2 002,47 €',
            'Paniers repas exonérés (20 × 7,50 €) : + 150,00 € net (0 % charges)',
          ],
          result: 'Net total versé sur votre compte (avant PAS) : ≈ 2 152,47 €',
        },
      },
    ],
    faqs: [
      {
        question: 'La prime de panier en intérim est-elle imposable ?',
        answer:
          'Non. Tant qu’elle respecte les conditions d’attribution et les plafonds URSSAF 2026 (7,50 € sur site, 10,40 € sur chantier/hors locaux ou 21,40 € au restaurant), la prime de panier est exonérée de cotisations sociales et d’impôt sur le revenu.',
      },
      {
        question: 'Peut-on cumuler une prime de panier et des titres-restaurant le même jour ?',
        answer:
          'Non. Un même repas ne peut pas être indemnisé deux fois : vous percevez soit une indemnité de panier repas, soit un titre-restaurant pour une même journée travaillée.',
      },
      {
        question: 'La prime de nuit ou d’équipe augmente-t-elle mon IFM de 10 % ?',
        answer:
          'Oui. Toutes les primes liées au travail effectif (nuit, équipe, dimanche, froid, salissure, rendement) s’ajoutent au salaire brut de base et augmentent donc mécaniquement l’IFM (10 %) et l’ICP (10 % en cascade).',
      },
      {
        question: 'Où saisir mes paniers repas dans le simulateur salaire intérim BarèmePaie ?',
        answer:
          'Saisissez le total mensuel de vos paniers et indemnités de trajet dans le champ « Primes exonérées nettes » (ajoutées au net sans cotisations), et vos primes de nuit ou de rendement dans le champ « Primes soumises à IFM/ICP ».',
      },
    ],
  },
  {
    slug: 'fiche-de-paie-interim-heures-sup-cet-2026',
    title: 'Fiche de paie intérim 2026 (Adecco, Manpower, Randstad) : heures sup, CET et vérification du net',
    metaTitle: 'Fiche de paie intérim 2026 : heures sup, CET et calcul net | BarèmePaie',
    metaDescription:
      'Comment lire et vérifier votre fiche de paie intérim en 2026 (Adecco, Manpower, Randstad, Synergie) : décompte des heures sup à la semaine, CET, IFM/ICP et net à payer.',
    excerpt:
      'Un bulletin de paie intérimaire comporte des règles propres : heures supplémentaires décomptées à la semaine civile, indemnités versées en fin de mission ou placées sur un CET, et taux de charges spécifique.',
    category: 'Intérim & Freelance',
    readingTimeMin: 6,
    publishedAt: '2026-11-29',
    updatedAt: '2026-11-29',
    updatedLabel: 'Novembre 2026',
    keyBenchmark: 'Heures sup intérim : calcul à la semaine (36e–43e h à +25 %, ≥44e h à +50 %)',
    primaryKeyword: 'calculer un salaire interim',
    primaryTool: {
      tab: 'salaire-interim',
      label: 'Vérifier ma fiche de paie intérim',
      description:
        'Comparez votre bulletin Adecco, Manpower ou Randstad ligne par ligne avec notre simulateur 2026 (heures sup, CET et IFM/ICP).',
    },
    relatedToolTabs: ['salaire-interim', 'heures-sup', 'centiemes'],
    takeaway:
      'En intérim, les heures supplémentaires se décomptent toujours à la semaine civile (du lundi 0h au dimanche 24h) et bénéficient des majorations +25 % puis +50 % ainsi que de l’exonération salariale sur heures supplémentaires. Si vous utilisez un Compte Épargne Temps (CET), votre IFM est épargnée en brut au lieu d’être virée chaque mois, mais votre ICP reste calculée sur Brut + IFM.',
    sections: [
      {
        id: 'heures-sup-semaine-interim',
        number: '01.',
        heading: 'Heures supplémentaires en intérim : pourquoi le calcul se fait à la semaine',
        paragraphs: [
          'Contrairement à certains salariés mensualisés, les heures supplémentaires d’un intérimaire sont calculées semaine par semaine (du lundi au dimanche), même si votre fiche de paie est établie mensuellement autour du 10 ou du 12 du mois suivant.',
          'Par exemple, si vous travaillez 40 heures la première semaine et 30 heures la deuxième semaine, la première semaine génère bien 5 heures supplémentaires majorées à +25 % (de la 36e à la 40e heure) : les deux semaines ne se compensent pas entre elles, sauf accord d’aménagement du temps de travail applicable dans l’entreprise utilisatrice.',
        ],
        table: {
          caption: 'Barème légal des heures supplémentaires en intérim (base 35h — Art. L3121-36)',
          headers: ['Tranche hebdomadaire', 'Majoration légale', 'Inclus dans IFM + ICP ?'],
          rows: [
            ['De la 1re à la 35e heure', 'Taux normal (100 %)', 'Oui (+21 % en cascade)'],
            ['De la 36e à la 43e heure (8 premières HS)', '+25 % (taux × 1,25)', 'Oui (+21 % sur le montant majoré)'],
            ['À partir de la 44e heure', '+50 % (taux × 1,50)', 'Oui (+21 % sur le montant majoré)'],
          ],
        },
        legalNote:
          'Astuce paie : sur vos bulletins Adecco, Manpower ou Randstad, les heures apparaissent en centièmes d’heure (ex. 38h30 = 38,50 h). Utilisez notre convertisseur heures ↔ centièmes pour vérifier vos relevés d’heures.',
      },
      {
        id: 'fonctionnement-cet-interim',
        number: '02.',
        heading: 'Compte Épargne Temps (CET) : quel impact sur votre virement mensuel ?',
        paragraphs: [
          'La plupart des grandes agences d’intérim proposent un Compte Épargne Temps (CET) permettant de placer tout ou partie de vos IFM (10 %), de vos ICP ou de vos primes. Le capital épargné est souvent rémunéré à un taux fixé par l’accord de l’agence et reste déblocable sur demande.',
          'Attention toutefois lors de la lecture de votre fiche de paie : lorsque vous placez votre IFM sur votre CET, son montant brut est mis de côté sur votre compte épargne au lieu d’être soumis immédiatement aux cotisations salariales et versé sur votre compte bancaire. Les cotisations sociales et l’impôt ne seront prélevés qu’au moment du déblocage en argent.',
        ],
        bullets: [
          'Sans CET : votre IFM et votre ICP sont versées en fin de mission (ou chaque mois selon contrat) dans votre net à payer.',
          'Avec CET sur l’IFM : votre virement mensuel est inférieur d’environ 7,8 % (part nette de l’IFM), mais vous constituez une épargne brute rémunérée à débloquer plus tard.',
          'Calcul de l’ICP : même lorsque l’IFM est placée sur CET, l’ICP de 10 % continue de se calculer sur le total Brut de base + IFM.',
        ],
      },
      {
        id: 'checklist-verification-bulletin',
        number: '03.',
        heading: 'Checklist en 5 points pour vérifier sa fiche de paie intérim',
        paragraphs: [
          'Avant d’archiver votre bulletin mensuel, contrôlez systématiquement ces cinq éléments clés en les saisissant dans notre simulateur salaire intérim.',
        ],
        bullets: [
          '1. Le total d’heures en centièmes : vérifiez que vos relevés hebdomadaires (signés par le chef d’équipe) correspondent aux heures normales et heures sup affichées.',
          '2. Le taux horaire brut : il doit être au moins égal au SMIC 2026 (12,31 €/h) ou au salaire de référence du poste dans l’entreprise utilisatrice.',
          '3. Le versement de l’IFM (10 %) et de l’ICP (10 %) : pour une mission terminée dans le mois (sans embauche immédiate en CDI), les deux lignes doivent apparaître.',
          '4. Les frais exonérés en bas de bulletin : contrôlez le nombre exact de jours de paniers repas et d’indemnités de déplacement.',
          '5. Les acomptes éventuels : si vous avez demandé un acompte en cours de mois, il est déduit tout en bas, juste avant le « Net payé ».',
        ],
        example: {
          title: 'Exemple : 151,67 h normales + 8 h sup (+25 %) à 13,50 €/h — Comparaison Sans CET vs Avec CET (IFM)',
          lines: [
            'Heures normales (151,67 h × 13,50 €) : 2 047,55 € brut',
            'Heures sup +25 % (8 h × 16,875 €) : 135,00 € brut → Brut de base = 2 182,55 €',
            'IFM (10 %) : 218,26 € brut · ICP (10 % sur brut + IFM) : 240,08 € brut',
            'Sans CET → Total brut = 2 640,89 € → Net estimé (~78 %) : 2 059,89 €',
            'Avec IFM placée sur CET → Brut versé = 2 422,63 € → Net estimé : 1 889,65 € + 218,26 € brut sur CET',
          ],
          result: 'Écart de trésorerie immédiate : 170,24 € net placés en épargne CET (218,26 € brut)',
        },
      },
    ],
    faqs: [
      {
        question: 'Les heures supplémentaires en intérim bénéficient-elles de la réduction de cotisations salariales ?',
        answer:
          'Oui. Comme tout salarié du privé, un intérimaire bénéficie de la réduction de cotisations salariales (jusqu’à 11,31 %) et de l’exonération d’impôt sur le revenu sur la rémunération des heures supplémentaires dans la limite annuelle légale.',
      },
      {
        question: 'Quand reçoit-on l’IFM et l’ICP sur une mission qui dure plusieurs mois ?',
        answer:
          'En règle générale, l’IFM et l’ICP sont versées à l’issue de chaque contrat de mission (ou lors du renouvellement selon la pratique de l’agence). Certaines agences proposent le paiement mensuel sur demande ou le placement sur CET.',
      },
      {
        question: 'Pourquoi mon net à payer intérim est-il différent entre deux agences pour le même taux horaire ?',
        answer:
          'L’écart provient généralement du placement éventuel sur CET, de la mutuelle intérimaire (Intérimaires Santé, obligatoire après 414 heures), du taux de prélèvement à la source (PAS) ou de la présence d’acomptes.',
      },
      {
        question: 'L’IFM est-elle calculée sur les heures supplémentaires ?',
        answer:
          'Oui. L’IFM de 10 % s’applique sur la totalité de la rémunération brute totale perçue pendant la mission, ce qui inclut les heures normales, les heures supplémentaires majorées (+25 % / +50 %) et les primes soumises.',
      },
    ],
  },
  {
    slug: 'calcul-conge-maternite-dates-ijss-2026',
    title: 'Congé maternité 2026 : calcul des dates (prénatal, postnatal, report) et indemnités IJSS CPAM',
    metaTitle: 'Calcul congé maternité 2026 : dates exactes et IJSS CPAM (PMSS 4 005 €) | BarèmePaie',
    metaDescription:
      'Comment calculer vos dates de congé maternité et vos indemnités journalières IJSS en 2026 : durées légales (16 à 46 semaines), report de 3 semaines, congé pathologique +14 j et plafond PMSS 4 005 €.',
    excerpt:
      'Barème complet 2026 du congé maternité en France : durées prénatale et postnatale selon le rang de l’enfant, report médical jusqu’à 3 semaines, congé pathologique (+14 j) et calcul exact de l’IJSS CPAM.',
    category: 'Congés, RTT & Temps',
    readingTimeMin: 6,
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-01',
    updatedLabel: 'Décembre 2026',
    keyBenchmark: '16 à 46 semaines · PMSS 2026 : 4 005 € · IJSS max : 104,02 € brut / 97,05 € net/j',
    primaryKeyword: 'calcul congés maternité',
    primaryTool: {
      tab: 'conge-maternite',
      label: 'Calculer mes dates de congé maternité et IJSS',
      description: 'Obtenez votre date exacte de départ, votre date de reprise et votre indemnité journalière CPAM 2026 en quelques secondes.',
    },
    relatedToolTabs: ['conge-maternite', 'conges-rtt', 'brut-net'],
    takeaway:
      'En 2026, le congé maternité dure 16 semaines pour un 1er ou 2e enfant (6 pré + 10 post), 26 semaines à partir du 3e enfant, 34 semaines pour des jumeaux et 46 semaines pour des triplés. Avec accord médical, jusqu’à 3 semaines du congé prénatal peuvent être reportées après l’accouchement (sauf arrêt pathologique). Les IJSS CPAM sont versées sans délai de carence sur la base des 3 derniers salaires bruts plafonnés au PMSS 2026 (4 005 €), soit au maximum 97,05 € net par jour.',
    sections: [
      {
        id: 'durees-legales-conge-maternite',
        number: '01.',
        heading: 'Durées légales du congé maternité selon la situation familiale (Art. L1225-17)',
        paragraphs: [
          'La durée du congé maternité dépend du nombre d’enfants que vous attendez et du nombre d’enfants déjà à votre charge (ou nés viables) avant cette naissance.',
          'Les durées sont exprimées en semaines calendaires (7 jours) : les jours fériés et week-ends tombant pendant le congé maternité ne prolongent donc pas sa durée.',
        ],
        table: {
          caption: 'Barème légal des durées de congé maternité en France (2026)',
          headers: ['Situation familiale', 'Congé prénatal', 'Congé postnatal', 'Durée totale'],
          rows: [
            ['1er ou 2e enfant (0 ou 1 enfant à charge)', '6 semaines', '10 semaines', '16 semaines (112 j)'],
            ['3e enfant ou plus (≥ 2 enfants à charge)', '8 semaines', '18 semaines', '26 semaines (182 j)'],
            ['Grossesse gémellaire (jumeaux)', '12 semaines', '22 semaines', '34 semaines (238 j)'],
            ['Triplés ou plus', '24 semaines', '22 semaines', '46 semaines (322 j)'],
          ],
        },
        legalNote:
          'En cas d’accouchement avant la date prévue (DPA), le congé prénatal non pris est automatiquement reporté sur la période postnatale afin de conserver la durée totale légale.',
      },
      {
        id: 'report-et-conge-pathologique',
        number: '02.',
        heading: 'Report prénatal/postnatal (max 3 semaines) et congé pathologique (+14 jours)',
        paragraphs: [
          'Si votre état de santé le permet et avec avis favorable de votre médecin ou sage-femme, vous pouvez demander à l’Assurance Maladie le report d’une partie de votre congé prénatal sur votre congé postnatal, dans la limite de 3 semaines (4 semaines pour les jumeaux). Votre congé prénatal démarre alors plus tard et vous prolongez d’autant le temps passé avec votre bébé après la naissance.',
          'Attention : si un arrêt maladie (ou un congé pathologique) est prescrit pendant la période initialement reportée, le report est immédiatement annulé par la CPAM et le congé prénatal débute au jour de l’arrêt. Par ailleurs, en cas de grossesse pathologique, votre médecin peut prescrire un congé pathologique prénatal de 14 jours maximum, indemnisé au même taux que le congé maternité.',
        ],
      },
      {
        id: 'calcul-ijss-cpam-2026',
        number: '03.',
        heading: 'Formule 2026 des IJSS CPAM, plafond PMSS 4 005 € et maintien employeur',
        paragraphs: [
          'Pendant le congé maternité (et le congé pathologique prénatal), la CPAM verse des indemnités journalières de Sécurité sociale (IJSS) tous les 14 jours, sans aucun délai de carence. L’indemnité est calculée à partir des 3 derniers salaires bruts mensuels perçus avant l’arrêt, chacun plafonné au Plafond Mensuel de la Sécurité Sociale (PMSS 2026 = 4 005 €).',
          'Si votre salaire brut dépasse 4 005 €/mois, l’IJSS CPAM reste plafonnée à 104,02 € brut/jour (97,05 € net/jour). Toutefois, de nombreuses conventions collectives (Syntec, Métallurgie, Banque, Assurance…) imposent à l’employeur un maintien de salaire à 100 % du net (avec subrogation) complétant les IJSS.',
        ],
        bullets: [
          'Étape 1 — Salaire journalier de base (SJB) : somme des 3 derniers bruts plafonnés à 4 005 € ÷ 91,25.',
          'Étape 2 — Abattement forfaitaire CPAM : SJB × (1 − 21 %) = SJB × 0,79.',
          'Étape 3 — Déduction CSG/CRDS (6,7 %) : IJSS brute × 0,933 = IJSS nette versée (avant prélèvement à la source).',
        ],
        example: {
          title: 'Exemple chiffré 2026 : salaire brut mensuel de 2 800 € (1er enfant, 16 semaines)',
          lines: [
            'Total 3 derniers salaires bruts : 2 800 € × 3 = 8 400 € (inférieur au PMSS)',
            'Salaire journalier de base (SJB) : 8 400 € ÷ 91,25 = 92,05 €/jour',
            'IJSS brute après abattement 21 % : 92,05 € × 0,79 = 72,72 €/jour',
            'IJSS nette après CSG/CRDS (6,7 %) : 72,72 € × 0,933 = 67,85 €/jour',
          ],
          result: 'Équivalent mensuel (30 j) : ≈ 2 035,50 € net · Cumul sur 112 jours : ≈ 7 599,20 € net (avant PAS)',
        },
      },
    ],
    faqs: [
      {
        question: 'Quel est le montant maximum de l’IJSS maternité en 2026 ?',
        answer:
          'Avec un PMSS 2026 fixé à 4 005 € par mois, le salaire journalier de base maximal est de 131,67 € ((4 005 × 3) ÷ 91,25). Après l’abattement de 21 %, l’IJSS brute maximale s’établit à 104,02 €/jour, soit 97,05 € net/jour avant impôt (environ 2 911,50 € net pour 30 jours).',
      },
      {
        question: 'Les indemnités journalières de congé maternité sont-elles imposables ?',
        answer:
          'Oui. Contrairement aux indemnités pour accident du travail (exonérées à 50 %), les IJSS de congé maternité sont soumises à l’impôt sur le revenu : la CPAM applique directement votre taux de prélèvement à la source (PAS) sur l’IJSS nette.',
      },
      {
        question: 'Acquiert-on des congés payés pendant le congé maternité ?',
        answer:
          'Oui. Le congé maternité est intégralement assimilé à du temps de travail effectif (Art. L3141-5 du Code du travail) : vous continuez d’acquérir 2,5 jours ouvrables de congés payés par mois, ainsi que votre ancienneté et vos droits à intéressement/participation.',
      },
      {
        question: 'Que se passe-t-il si j’accouche après la date prévue (DPA) ?',
        answer:
          'Si l’accouchement intervient après la DPA, le congé prénatal est prolongé d’autant jusqu’à la naissance effective, et votre congé postnatal (10, 18 ou 22 semaines) court intégralement à partir du lendemain de l’accouchement sans être réduit.',
      },
    ],
  },
  {
    slug: 'simulateur-eurl-sasu-micro-entreprise-comparatif-2026',
    title: 'EURL, SASU ou Micro-entreprise en 2026 : comparatif chiffré du revenu net, cotisations et dividendes',
    metaTitle: 'Simulateur EURL, SASU vs Micro-entreprise 2026 : comparatif revenu net | BarèmePaie',
    metaDescription:
      'Comparatif chiffré 2026 entre Micro-entreprise (URSSAF 25,6 %), EURL à l’IS (TNS ~45 %) et SASU à l’IS (assimilé salarié ~80 % + dividendes PFU 30 %) : quel statut choisir selon votre CA ?',
    excerpt:
      'Plafond 83 600 € dépassé ou frais professionnels élevés ? Comparez exactement ce qu’il vous reste en poche en Micro, EURL (TNS) et SASU (assimilé salarié) avec les barèmes URSSAF et IS 2026.',
    category: 'Intérim & Freelance',
    readingTimeMin: 7,
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-01',
    updatedLabel: 'Décembre 2026',
    keyBenchmark: 'Micro BNC 25,6% (cap 83 600 €) · EURL TNS ~45% · SASU ~80% · IS 15% ≤ 42 500 €',
    primaryKeyword: 'simulateur eurl',
    primaryTool: {
      tab: 'eurl-sasu',
      label: 'Comparer Micro, EURL et SASU avec mon CA',
      description: 'Ajustez votre chiffre d’affaires, vos frais annuels et votre répartition rémunération/dividendes pour voir le statut le plus rentable.',
    },
    relatedToolTabs: ['eurl-sasu', 'marge-commerciale', 'tjm-freelance', 'brut-net'],
    takeaway:
      'Sous le plafond de 83 600 € de CA et avec peu de frais (< 20 % du CA), la micro-entreprise reste imbattable en net immédiat malgré la hausse BNC à 25,6 % en 2026. Au-delà, l’EURL à l’IS (cotisations TNS ~45 % du net) permet généralement de conserver 6 % à 10 % de revenu net annuel en plus par rapport à la SASU à l’IS, tandis que la SASU se distingue par son statut assimilé salarié et ses dividendes exonérés de cotisations sociales (PFU 30 %).',
    sections: [
      {
        id: 'comparatif-micro-eurl-sasu-2026',
        number: '01.',
        heading: 'Micro-entreprise vs EURL vs SASU : tableau comparatif pour 90 000 € de CA',
        paragraphs: [
          'En 2026, le choix du statut juridique pour un consultant ou freelance dépend avant tout de trois variables : le franchissement du plafond micro-entreprise (83 600 € en prestations de services), le montant de vos charges déductibles (sous-traitance, matériel, déplacements, bureau) et votre priorité entre revenu net immédiat et protection sociale.',
          'Contrairement à la micro-entreprise qui taxe directement votre chiffre d’affaires encaissé sans déduire vos frais réels, l’EURL et la SASU à l’Impôt sur les Sociétés (IS) déduisent l’ensemble de vos charges professionnelles avant le calcul des cotisations et de l’impôt.',
        ],
        table: {
          caption: 'Comparatif indicatif 2026 pour 90 000 € CA HT, 12 000 € frais pro (70 % rémunération / 30 % dividendes)',
          headers: ['Critère annuel', 'Micro BNC (hors plafond > 83,6k)', 'EURL à l’IS (TNS)', 'SASU à l’IS (Assimilé)'],
          rows: [
            ['Cotisations sociales sur rémunération', '23 220 € (25,8 % du CA)', '~16 955 € (~45 % du net)', '~24 267 € (~80 % du net)'],
            ['Rémunération nette (avant IR)', '54 780 € (après frais)', '37 645 €', '30 333 €'],
            ['Impôt sur les sociétés (IS 15 %)', '0 €', '3 510 € (sur 23 400 €)', '3 510 € (sur 23 400 €)'],
            ['Dividendes nets (PFU / règle 10 %)', '0 €', '~11 180 € (TNS + IR > 10 %)', '13 923 € (PFU 30 %)'],
            ['Net total annuel estimé', '54 780 € (si éligible)', '~48 825 € (~4 069 €/mois)', '~44 256 € (~3 688 €/mois)'],
          ],
        },
        relatedLinks: [
          {
            context: 'Calculez vos marges HT/TTC avant de choisir votre statut :',
            label: 'Calculateur Marge Commerciale 2027 (Taux de marque & coefficient)',
            href: '/calculateur-marge-commerciale',
          },
          {
            context: 'Méthode complète :',
            label: 'Guide : Calcul marge commerciale, taux de marque et TVA 2027',
            href: '/guides/calcul-marge-commerciale-taux-de-marque-coefficient',
          },
        ],
      },
      {
        id: 'tns-eurl-vs-assimile-sasu',
        number: '02.',
        heading: 'Gérant EURL (TNS) vs Président SASU (Assimilé salarié) : charges et retraite',
        paragraphs: [
          'En EURL, le gérant associé unique relève du statut de Travailleur Non Salarié (TNS / Sécurité sociale des indépendants). Ses cotisations sociales représentent environ 45 % de sa rémunération nette (soit ~31 % du budget total alloué). En contrepartie, la retraite complémentaire et la prévoyance de base sont moins élevées qu’en SASU, et des cotisations minimales (~1 200 €/an) restent dues même sans rémunération.',
          'En SASU, le président est assimilé salarié (hors assurance chômage). Les cotisations patronales et salariales pèsent environ 80 % du net (~44,4 % du superbrut), ce qui réduit le net versé à coût égal pour la société, mais assure une couverture retraite et prévoyance de cadre plus protectrice et zéro cotisation sociale en l’absence de fiche de paie (situation idéale en cumul ARE France Travail).',
        ],
      },
      {
        id: 'is-2026-et-dividendes',
        number: '03.',
        heading: 'Impôt sur les sociétés (15 % / 25 %) et fiscalité des dividendes (PFU 30 % vs 10 %)',
        paragraphs: [
          'Les EURL et SASU soumises à l’IS bénéficient en 2026 du taux réduit de 15 % jusqu’à 42 500 € de bénéfice fiscal annuel (sous réserve de capital entièrement libéré et détenu à ≥ 75 % par des personnes physiques), puis 25 % au-delà.',
          'La principale divergence fiscale porte sur les dividendes : en SASU, les dividendes ne supportent jamais de cotisations sociales et sont soumis au Prélèvement Forfaitaire Unique (PFU / Flat Tax) de 30 % (12,8 % d’IR + 17,2 % de prélèvements sociaux). En EURL, la fraction des dividendes dépassant 10 % du capital social est réintégrée dans l’assiette des cotisations sociales TNS.',
        ],
        example: {
          title: 'Exemple arbitrage 120 000 € CA · 15 000 € frais · 100 % rémunération vs mixte 70/30',
          lines: [
            'Disponible après frais : 105 000 € (plafond micro 83 600 € largement dépassé)',
            'EURL à 100 % rémunération TNS : ~72 414 € net avant IR (~6 034 €/mois)',
            'EURL mixte 70 % rém. / 30 % dividendes (capital 1 000 €) : ~65 650 € net (~5 471 €/mois)',
            'SASU mixte 70 % rém. / 30 % dividendes (PFU 30 % inclus sur div.) : ~59 560 € net (~4 963 €/mois)',
          ],
          result: 'En EURL, la rémunération TNS est souvent plus efficace que les dividendes soumis aux charges TNS ; en SASU, mixer rémunération minimale + dividendes PFU 30 % limite la facture sociale.',
        },
      },
    ],
    faqs: [
      {
        question: 'Quand faut-il quitter la micro-entreprise pour passer en EURL ou SASU ?',
        answer:
          'Le passage devient obligatoire si votre CA dépasse 83 600 € HT (prestations BNC/BIC) deux années civiles consécutives. Il devient volontairement rentable dès que vos frais professionnels réels dépassent l’abattement micro (34 % en BNC) ou que vous souhaitez conserver du bénéfice en société sans subir l’IR personnel.',
      },
      {
        question: 'Pourquoi choisir la SASU plutôt que l’EURL si les charges sont plus élevées ?',
        answer:
          'La SASU est souvent privilégiée par les créateurs qui perçoivent l’ARE (chômage France Travail) et ne se versent pas de salaire au démarrage (0 € de fiche de paie = 0 € de cotisations), par ceux qui veulent une retraite de cadre au régime général, ou pour distribuer des dividendes soumis au seul PFU de 30 %.',
      },
      {
        question: 'Comment éviter les cotisations TNS sur les dividendes en EURL ?',
        answer:
          'En EURL, seule la part des dividendes dépassant 10 % du capital social (et des primes d’émission / comptes courants) est soumise aux charges TNS. Il est toutefois rarement rentable d’augmenter artificiellement le capital uniquement pour cela : souvent, se verser une rémunération TNS directe (déductible de l’IS) coûte moins cher globalement.',
      },
      {
        question: 'L’ACRE ou le maintien ARE sont-ils cumulables avec une EURL ou SASU ?',
        answer:
          'Oui. L’ACRE peut s’appliquer la première année sur la rémunération du dirigeant (sous conditions) et le cumul intégral de l’ARE est possible en SASU sans rémunération (ou via l’ARCE en capital de 60 % des droits restants).',
      },
    ],
  },
  {
    slug: 'rupture-conventionnelle-arret-maladie-calcul-2026',
    title: 'Rupture conventionnelle pendant un arrêt maladie 2026 : validité, calcul du salaire de référence et délais',
    metaTitle: 'Rupture conventionnelle en arrêt maladie 2026 : validité et calcul | BarèmePaie',
    metaDescription:
      'Peut-on signer une rupture conventionnelle pendant un arrêt maladie ou burn-out en 2026 ? Reconstitution du salaire de référence, délais DREETS (15 j + 15 j ouvrables) et modèle de lettre.',
    excerpt:
      'Un arrêt maladie (y compris pour burn-out ou accident du travail) n’empêche pas de conclure une rupture conventionnelle. Découvrez comment préserver votre salaire de référence et respecter les délais légaux.',
    category: 'Fin de contrat & Chômage',
    readingTimeMin: 6,
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-01',
    updatedLabel: 'Décembre 2026',
    keyBenchmark: 'Délais : 15 j calendaires (rétractation) + 15 j ouvrables (DREETS) · Salaire reconstitué',
    primaryKeyword: 'rupture conventionnelle arret maladie calcul',
    primaryTool: {
      tab: 'rupture-conventionnelle',
      label: 'Calculer mon indemnité de rupture conventionnelle',
      description: 'Estimez votre indemnité minimale légale (1/4 + 1/3) et votre solde de tout compte en renseignant votre salaire reconstitué.',
    },
    relatedToolTabs: ['rupture-conventionnelle', 'chomage-are', 'temps-partiel-therapeutique'],
    takeaway:
      'La Cour de cassation autorise pleinement la signature d’une rupture conventionnelle pendant un arrêt maladie, une maladie professionnelle ou un accident du travail (hors vice du consentement). Pour calculer l’indemnité légale (1/4 de mois ≤ 10 ans + 1/3 > 10 ans), le salaire de référence des 12 ou 3 derniers mois doit être reconstitué sur la base des salaires habituels perçus avant l’arrêt maladie, sans tenir compte de la baisse liée aux IJSS.',
    sections: [
      {
        id: 'validite-arret-maladie-burnout',
        number: '01.',
        heading: 'Validité pendant un arrêt maladie, burn-out ou accident du travail',
        paragraphs: [
          'En droit du travail français, la suspension du contrat de travail pour maladie ordinaire, affection de longue durée (ALD), burn-out ou accident du travail/maladie professionnelle (AT/MP) n’interdit pas de conclure une rupture conventionnelle individuelle homologuée.',
          'La seule limite fixée par la jurisprudence porte sur la liberté du consentement : la rupture conventionnelle ne peut pas être imposée sous la contrainte, ni signée dans un état d’altération mentale rendant le consentement impossible. Il est fortement conseillé de conserver une trace écrite (e-mail ou lettre recommandée) montrant votre démarche volontaire et vos échanges sereins.',
        ],
      },
      {
        id: 'reconstitution-salaire-reference',
        number: '02.',
        heading: 'Reconstitution du salaire de référence avant arrêt (Cour de cassation)',
        paragraphs: [
          'Si vos 3 ou 12 derniers mois ont été réduits à cause de votre arrêt maladie (carence, demi-traitement ou versement d’IJSS CPAM), l’employeur n’a pas le droit de calculer votre indemnité de rupture sur ces montants diminués.',
          'La Cour de cassation impose de prendre en compte la rémunération habituelle brute que vous auriez perçue en travaillant normalement avant l’arrêt (moyenne des 12 ou 3 derniers mois complets précédant l’arrêt, en retenant la plus avantageuse). De même, France Travail neutralise les périodes d’arrêt maladie indemnisées pour calculer votre SJR (allocation chômage ARE).',
        ],
        table: {
          caption: 'Impact de l’arrêt maladie sur la rupture conventionnelle et le chômage ARE (2026)',
          headers: ['Paramètre', 'Règle applicable en arrêt maladie', 'Référence'],
          rows: [
            ['Salaire de référence indemnité', 'Reconstitué sur les 3 ou 12 derniers mois complets avant arrêt', 'Jurisprudence Cass. soc.'],
            ['Ancienneté maladie ordinaire', 'Temps d’absence non assimilé (sauf clause conventionnelle)', 'Art. L1234-9'],
            ['Ancienneté AT / MP', 'Entièrement prise en compte pour le calcul de l’ancienneté', 'Art. L1226-7'],
            ['Calcul chômage ARE (SJR)', 'Jours d’arrêt CPAM neutralisés du diviseur SJR', 'Convention Unédic'],
          ],
        },
      },
      {
        id: 'delais-homologation-modele-lettre',
        number: '03.',
        heading: 'Calendrier des délais légaux (15 j + 15 j ouvrables) et modèle de demande',
        paragraphs: [
          'La procédure suit deux délais incompressibles après la signature du formulaire Cerfa (ou TéléRC) lors de l’entretien préalable : d’abord un délai de rétractation de 15 jours calendaires (commençant le lendemain de la signature), puis un délai d’instruction de 15 jours ouvrables par la DREETS (hors dimanches et jours fériés).',
          'Modèle court de demande écrite : « Madame, Monsieur, occupant le poste de [Intitulé] depuis le [Date], je souhaite solliciter un entretien afin d’envisager d’un commun accord la conclusion d’une rupture conventionnelle (Art. L1237-11 du Code du travail). Je reste à votre disposition pour fixer la date de cet entretien, même durant mon arrêt actuel. »',
        ],
        example: {
          title: 'Exemple : salarié avec 6 ans d’ancienneté en arrêt depuis 4 mois (salaire habituel 2 900 € brut)',
          lines: [
            'Moyenne des 3 derniers mois avant arrêt : 2 900,00 € brut (ne pas retenir les bulletins réduits sous IJSS)',
            'Indemnité minimale légale (1/4 × 2 900 € × 6 ans) : 4 350,00 € brut',
            'Signature Cerfa le 1er du mois → Fin rétractation le 16 → Dépôt TéléRC le 17',
            'Homologation tacite DREETS (15 j ouvrables) : fin de contrat possible ~3 semaines après dépôt',
          ],
          result: 'Indemnité minimale due : 4 350,00 € (plus ICCP sur congés acquis, y compris ceux acquis pendant la maladie)',
        },
      },
    ],
    faqs: [
      {
        question: 'L’employeur peut-il refuser une rupture conventionnelle pendant un arrêt maladie ?',
        answer:
          'Oui. La rupture conventionnelle repose sur un accord mutuel : ni le salarié ni l’employeur ne peuvent l’imposer à l’autre partie, même pendant un arrêt maladie ou à la suite d’un avis d’inaptitude.',
      },
      {
        question: 'Peut-on signer une rupture conventionnelle le jour d’un arrêt maladie ?',
        answer:
          'Oui, à condition que le salarié soit convoqué à un entretien préalable (en présentiel, visio ou avec assistance) et que son consentement soit libre et éclairé.',
      },
      {
        question: 'Les congés payés acquis pendant un arrêt maladie sont-ils payés dans le solde ?',
        answer:
          'Oui. Depuis la loi DDADUE du 22 avril 2024 (Art. L3141-5), les périodes d’arrêt maladie non professionnelle ouvrent droit à 2 jours ouvrables de congés payés par mois (et 2,5 jours en AT/MP), qui doivent être payés en ICCP à la fin du contrat.',
      },
      {
        question: 'Quand démarre le chômage ARE après une rupture conventionnelle en arrêt maladie ?',
        answer:
          'Vous ne pouvez vous inscrire à France Travail qu’à l’issue de votre arrêt maladie (lorsque vous êtes apte à travailler). Les différés (7 jours + ICCP + éventuel différé supra-légal) démarrent à compter de votre inscription.',
      },
    ],
  },
  {
    slug: 'rupture-conventionnelle-syntec-cadre-etam-2026',
    title: 'Rupture conventionnelle Syntec 2026 : calcul Cadre vs ETAM (IDCC 1486) et comparatif légal',
    metaTitle: 'Rupture conventionnelle Syntec 2026 (Cadre & ETAM) : barème et calcul | BarèmePaie',
    metaDescription:
      'Calculez votre indemnité de rupture conventionnelle ou licenciement sous convention Syntec (IDCC 1486) en 2026 : formule Cadre (1/3 dès 2 ans), barème ETAM et comparaison avec le minimum légal.',
    excerpt:
      'Sous la convention Syntec (bureaux d’études, ESN, conseil), l’indemnité conventionnelle des cadres (1/3 de mois dès 2 ans) dépasse rapidement le minimum légal. Comparez les barèmes Cadre et ETAM.',
    category: 'Fin de contrat & Chômage',
    readingTimeMin: 6,
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-01',
    updatedLabel: 'Décembre 2026',
    keyBenchmark: 'Syntec Cadre : 1/3 mois/an dès 2 ans (max 12 mois) · Légal : 1/4 ≤ 10 ans',
    primaryKeyword: 'rupture conventionnelle syntec',
    primaryTool: {
      tab: 'rupture-conventionnelle',
      label: 'Simuler mon indemnité Syntec (Cadre / ETAM)',
      description: 'Activez l’option Convention Syntec Cadre ou ETAM en 1 clic pour comparer automatiquement avec le minimum légal.',
    },
    relatedToolTabs: ['rupture-conventionnelle', 'licenciement', 'preavis-demission'],
    takeaway:
      'En rupture conventionnelle, l’indemnité minimale obligatoire ne peut jamais être inférieure à l’indemnité conventionnelle de licenciement lorsqu’elle est plus favorable que la loi. Sous la convention Syntec (IDCC 1486), les Cadres ayant au moins 2 ans d’ancienneté perçoivent 1/3 de mois par année (plafonné à 12 mois), ce qui dépasse l’indemnité légale (1/4 de mois) sur les 10 premières années. Pour les ETAM, le barème Syntec (0,25 mois ≤ 20 ans) rejoint l’indemnité légale jusqu’à 10 ans puis devient inférieur au légal (qui passe à 1/3) : c’est donc le minimum légal qui s’applique au-delà de 10 ans.',
    sections: [
      {
        id: 'bareme-syntec-cadre-etam',
        number: '01.',
        heading: 'Formules officielles Syntec Cadre vs ETAM (Art. 4.3 / ex-Art. 19)',
        paragraphs: [
          'La convention collective nationale des bureaux d’études techniques, cabinets d’ingénieurs-conseils et sociétés de conseils (Syntec, IDCC 1486) distingue deux grilles distinctes à partir de 2 ans d’ancienneté révolus dans l’entreprise.',
          'Règle impérative en rupture conventionnelle (Art. L1237-13 & avenant n°4 du 18 mai 2009 à l’ANI) : l’employeur doit calculer à la fois l’indemnité légale (1/4 ≤ 10 ans + 1/3 > 10 ans) et l’indemnité conventionnelle Syntec, puis verser obligatoirement le montant le plus élevé.',
        ],
        table: {
          caption: 'Comparatif Indemnité Syntec Cadre vs Syntec ETAM vs Minimum Légal (2026)',
          headers: ['Ancienneté', 'Minimum légal', 'Syntec Cadre (≥ 2 ans)', 'Syntec ETAM (≥ 2 ans)'],
          rows: [
            ['1 an', '0,25 mois', '0 mois → Légal retenu (0,25 m)', '0 mois → Légal retenu (0,25 m)'],
            ['5 ans', '1,25 mois', '1,67 mois (+0,42 m vs légal)', '1,25 mois (égal au légal)'],
            ['10 ans', '2,50 mois', '3,33 mois (+0,83 m vs légal)', '2,50 mois (égal au légal)'],
            ['15 ans', '4,17 mois', '5,00 mois (+0,83 m vs légal)', '3,75 mois → Légal retenu (4,17 m)'],
          ],
        },
      },
      {
        id: 'salaire-reference-syntec',
        number: '02.',
        heading: 'Salaire de référence Syntec : primes, 13e mois et parts variables',
        paragraphs: [
          'Pour le calcul conventionnel Syntec, le salaire de référence correspond au 1/12e de la rémunération des 12 derniers mois précédant la rupture (incluant primes contractuelles, 13e mois et part variable), ou à la moyenne des 3 derniers mois pour la comparaison avec le minimum légal.',
          'Les remboursements de frais professionnels (titres-restaurant, indemnités kilométriques, forfait mobilités) sont exclus de l’assiette. En revanche, la prime de vacances Syntec (au moins 10 % de la masse globale des indemnités de congés payés) fait partie de la rémunération annuelle de référence.',
        ],
        example: {
          title: 'Exemple Cadre Syntec : 6 ans d’ancienneté · salaire brut moyen 4 200 €',
          lines: [
            'Calcul légal (1/4 × 6 × 4 200 €) : 6 300,00 € brut',
            'Calcul Syntec Cadre (1/3 × 6 × 4 200 €) : 8 400,00 € brut',
            'Écart en faveur du barème Syntec Cadre : +2 100,00 € brut',
          ],
          result: 'Indemnité minimale obligatoire en rupture conventionnelle : 8 400,00 € brut',
        },
      },
    ],
    faqs: [
      {
        question: 'Un cadre Syntec avec 1 an d’ancienneté touche-t-il l’indemnité de rupture conventionnelle ?',
        answer:
          'Oui. Même si le barème Syntec Cadre démarre à 2 ans d’ancienneté, la rupture conventionnelle n’impose aucune condition d’ancienneté pour l’indemnité légale : il percevra donc le minimum légal de 1/4 de mois de salaire brut.',
      },
      {
        question: 'Pourquoi les ETAM Syntec touchent-ils le minimum légal après 10 ans d’ancienneté ?',
        answer:
          'Parce que le barème Syntec ETAM accorde 0,25 mois par an jusqu’à 20 ans, alors que la loi accorde 0,333 mois (1/3) par année au-delà de la 10e année. La loi étant plus favorable dès la 11e année, c’est le calcul légal qui s’applique.',
      },
      {
        question: 'Quel est le préavis en cas de licenciement ou démission sous Syntec ?',
        answer:
          'Sous la convention Syntec (hors rupture conventionnelle qui n’a pas de préavis), le préavis est de 3 mois pour les Cadres (IC), et de 1 à 2 mois pour les ETAM selon le coefficient et l’ancienneté.',
      },
      {
        question: 'L’indemnité Syntec est-elle exonérée d’impôt et de cotisations ?',
        answer:
          'Oui, dans la limite de l’indemnité légale ou conventionnelle (et jusqu’à 2 PASS pour les cotisations sociales), elle est exonérée d’impôt sur le revenu et de CSG/CRDS, hors contribution patronale spécifique de 30 % en rupture conventionnelle.',
      },
    ],
  },
  {
    slug: 'salaire-net-imposable-net-a-payer-mutuelle-csg-2026',
    title: 'Salaire net imposable vs net à payer vs Montant Net Social 2026 : formule CSG et mutuelle',
    metaTitle: 'Calcul salaire net imposable 2026 : CSG non déductible et mutuelle | BarèmePaie',
    metaDescription:
      'Pourquoi le salaire net imposable est supérieur au net à payer avant impôt ? Formule exacte 2026 (CSG/CRDS 2,9 %, part patronale mutuelle) et tableau comparatif avec le Montant Net Social CAF.',
    excerpt:
      'Sur votre fiche de paie, le net imposable dépasse presque toujours le net à payer avant impôt de 3 % à 6 %. Comprenez pourquoi (CSG non déductible + mutuelle employeur) et vérifiez votre calcul.',
    category: 'Salaires & Impôts',
    readingTimeMin: 6,
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-01',
    updatedLabel: 'Décembre 2026',
    keyBenchmark: 'CSG/CRDS non déductible : 2,90 % sur 98,25 % du brut (+ part patronale mutuelle)',
    primaryKeyword: 'net imposable calcul',
    primaryTool: {
      tab: 'brut-net',
      label: 'Estimer mon net imposable et net après PAS',
      description: 'Saisissez votre brut et la part patronale de votre mutuelle d’entreprise pour calculer votre net imposable 2026.',
    },
    relatedToolTabs: ['brut-net', 'heures-sup', 'salaire-interim'],
    takeaway:
      'Le salaire net imposable correspond au net avant impôt auquel on réintègre la CSG non déductible (2,40 %) et la CRDS (0,50 %) — soit 2,90 % appliqués sur 98,25 % du salaire brut — ainsi que la part patronale de la mutuelle santé obligatoire. C’est uniquement ce montant net imposable qui sert d’assiette à votre impôt sur le revenu (prélèvement à la source).',
    sections: [
      {
        id: 'pourquoi-net-imposable-superieur',
        number: '01.',
        heading: 'Pourquoi le net imposable est-il plus élevé que le net à payer ?',
        paragraphs: [
          'Beaucoup de salariés s’étonnent de voir sur leur bulletin de paie un « Net imposable » supérieur de 80 € à 160 € au « Net à payer avant impôt sur le revenu ». Cet écart s’explique par deux réintégrations fiscales obligatoires.',
          'Premièrement, une partie des prélèvements sociaux déjà déduits de votre brut (la CRDS de 0,50 % et 2,40 % de CSG sur les 9,20 % totaux) n’est pas déductible fiscalement : vous payez donc l’impôt sur ces sommes. Deuxièmement, la cotisation payée par votre employeur pour votre complémentaire santé obligatoire (mutuelle) est considérée comme un complément de rémunération imposable (contrairement à la prévoyance dans les limites fiscales).',
        ],
      },
      {
        id: 'tableau-trois-nets-bulletin',
        number: '02.',
        heading: 'Net à payer vs Net imposable vs Montant Net Social (CAF)',
        paragraphs: [
          'Depuis la généralisation du Montant Net Social (MNS) sur toutes les fiches de paie françaises, trois lignes « net » coexistent en bas de bulletin. Chacune répond à un usage précis.',
        ],
        table: {
          caption: 'Les 3 montants nets sur une fiche de paie française en 2026',
          headers: ['Mention sur le bulletin', 'Ce qui est inclus / déduit', 'Usage officiel'],
          rows: [
            ['Net à payer (avant/après PAS)', 'Brut − toutes cotisations − mutuelle salarié − acomptes/PAS', 'Virement reçu sur votre compte bancaire'],
            ['Net imposable (Net fiscal)', 'Net avant PAS + CSG/CRDS non déductible (2,9 %) + part employeur mutuelle', 'Base du prélèvement à la source et déclaration impôts'],
            ['Montant Net Social (MNS)', 'Brut − cotisations sociales obligatoires (dont toute la mutuelle/prévoyance)', 'Déclaration trimestrielle Prime d’activité et RSA (CAF)'],
          ],
        },
        legalNote:
          'Exception heures supplémentaires : dans la limite annuelle légale de 7 500 € net par an, la rémunération des heures supplémentaires est exonérée d’impôt sur le revenu et n’entre donc pas dans le net imposable.',
      },
      {
        id: 'exemple-calcul-net-imposable',
        number: '03.',
        heading: 'Formule complète et exemple chiffré sur 2 500 € brut',
        paragraphs: [
          'Pour vérifier rapidement votre bulletin de paie, appliquez la formule : Net imposable = Net avant impôt + (Brut × 98,25 % × 2,90 %) + Part patronale mutuelle (en l’absence d’heures sup exonérées ou de titres-restaurant excédentaires).',
        ],
        example: {
          title: 'Exemple 2026 : salarié non-cadre à 2 500 € brut/mois · mutuelle employeur 50 €/mois',
          lines: [
            'Salaire net avant impôt (~78 %) : 1 950,00 €',
            'CSG/CRDS non déductible (2 500 € × 0,9825 × 2,90 %) : + 71,23 €',
            'Part patronale mutuelle santé obligatoire : + 50,00 €',
            'Net imposable estimé : 1 950,00 + 71,23 + 50,00 = 2 071,23 € / mois',
          ],
          result: 'Avec un taux PAS de 5 %, l’impôt prélevé est de 103,56 € (5 % × 2 071,23 €), soit un net versé de 1 846,44 €',
        },
      },
    ],
    faqs: [
      {
        question: 'Les titres-restaurant augmentent-ils le salaire net imposable ?',
        answer:
          'Non, tant que la participation de l’employeur reste comprise entre 50 % et 60 % de la valeur du titre et ne dépasse pas le plafond d’exonération URSSAF 2026. En revanche, la part salariale des tickets-restaurant diminue le net à payer sans réduire le net imposable.',
      },
      {
        question: 'La part patronale de la prévoyance (incapacité/décès) est-elle imposable ?',
        answer:
          'Non dans la majorité des cas : contrairement à la mutuelle frais de santé (imposable dès le 1er euro), la part employeur de la prévoyance lourde est exonérée d’impôt sur le revenu dans la limite d’un plafond annuel lié au PASS.',
      },
      {
        question: 'Pourquoi mon net imposable et mon Montant Net Social sont-ils différents ?',
        answer:
          'Le Montant Net Social déduit la totalité des cotisations de mutuelle et de prévoyance et intègre certaines primes exonérées d’impôt, alors que le net imposable réintègre la CSG/CRDS non déductible et la part patronale de mutuelle.',
      },
      {
        question: 'Sur quel montant s’applique mon taux de prélèvement à la source (PAS) ?',
        answer:
          'Votre taux de PAS communiqué par la DGFiP s’applique toujours sur votre Net imposable mensuel (et non sur le net à payer avant impôt).',
      },
    ],
  },
  {
    slug: 'temps-partiel-therapeutique-salaire-ijss-2026',
    title: 'Temps partiel thérapeutique 2026 : calcul du salaire, plafond IJSS 1,4 SMIC et écrêtement',
    metaTitle: 'Temps partiel thérapeutique 2026 : calcul salaire et IJSS (1,4 SMIC) | BarèmePaie',
    metaDescription:
      'Comment est payé un temps partiel thérapeutique en 2026 ? Part employeur au prorata, IJSS CPAM plafonnées à 1,4 SMIC (2 613,83 €/mois · 42,97 € brut/j), règle de non-cumul et prévoyance.',
    excerpt:
      'En mi-temps thérapeutique, votre employeur verse le salaire correspondant à vos heures travaillées et la CPAM complète avec des IJSS plafonnées à 1,4 SMIC. Simulez votre perte ou maintien réel.',
    category: 'Salaires & Impôts',
    readingTimeMin: 6,
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-01',
    updatedLabel: 'Décembre 2026',
    keyBenchmark: 'Plafond IJSS 2026 : 1,4 SMIC (2 613,83 €/mois) · Max 42,97 € brut/j',
    primaryKeyword: 'temps partiel thérapeutique calcul salaire',
    primaryTool: {
      tab: 'temps-partiel-therapeutique',
      label: 'Simuler mon salaire en temps partiel thérapeutique',
      description: 'Calculez votre part employeur, vos IJSS CPAM plafonnées à 1,4 SMIC et votre revenu net mensuel total.',
    },
    relatedToolTabs: ['temps-partiel-therapeutique', 'brut-net', 'conge-maternite'],
    takeaway:
      'Pendant un temps partiel thérapeutique (TPT), votre employeur rémunère strictement la quotité travaillée (ex. 50 % ou 70 %) et la CPAM compense la perte via des IJSS maladie plafonnées à 50 % du salaire journalier calculé dans la limite de 1,4 SMIC 2026 (2 613,83 € brut/mois, soit 42,97 € brut/j max). La somme du salaire partiel et des IJSS brutes ne peut jamais dépasser le salaire habituel à temps plein (règle d’écrêtement).',
    sections: [
      {
        id: 'double-remuneration-tpt',
        number: '01.',
        heading: 'Comment fonctionne la double rémunération (Employeur + CPAM) ?',
        paragraphs: [
          'Prescrit par le médecin traitant et validé par le médecin du travail lors de la visite de reprise, le temps partiel thérapeutique (souvent appelé « mi-temps thérapeutique », quelle que soit la quotité de 20 % à 90 %) permet une reprise progressive de l’activité.',
          'Depuis la loi de financement de la Sécurité sociale, il n’est plus obligatoire d’avoir eu un arrêt maladie à temps complet au préalable pour bénéficier d’un temps partiel thérapeutique indemnisé par la CPAM.',
        ],
      },
      {
        id: 'plafond-14-smic-et-ecretement',
        number: '02.',
        heading: 'Plafond 1,4 SMIC (42,97 € brut/j) et règle d’écrêtement en 2026',
        paragraphs: [
          'L’IJSS maladie versée en TPT obéit à deux plafonds simultanés : d’abord le salaire de référence pris en compte par la CPAM est écrêté à 1,4 fois le SMIC mensuel brut (soit 1 867,02 € × 1,4 = 2 613,83 €/mois depuis juin 2026, donnant une IJSS maximale de 42,97 € brut/jour).',
          'Ensuite, en application de l’article L323-3 du Code de la sécurité sociale, le cumul « Salaire brut à temps partiel + IJSS brutes » ne doit jamais excéder votre salaire brut normal à temps plein. Si l’écart est inférieur au plafond journalier, la CPAM écrête le montant d’IJSS versé.',
        ],
        table: {
          caption: 'Simulation TPT à 50 % sur 30 jours (statut non-cadre ~22 % charges, hors prévoyance)',
          headers: ['Salaire temps plein brut', 'Salaire TPT net (50 %)', 'IJSS nettes CPAM (30 j)', 'Revenu net total TPT'],
          rows: [
            ['1 867,02 € (SMIC)', '728,14 €', '870,96 € (non plafonné)', '1 599,10 € (~110 % net, écrêté à perte brute)'],
            ['2 600,00 € (≤ 1,4 SMIC)', '1 014,00 €', '1 195,97 €', '2 209,97 € (~109 % net grâce au taux CSG réduit)'],
            ['4 000,00 € (> 1,4 SMIC)', '1 560,00 €', '1 202,73 € (plafond 42,97 €/j)', '2 762,73 € (88,5 % net, prévoyance utile)'],
          ],
        },
      },
      {
        id: 'prevoyance-et-conges-payes-tpt',
        number: '03.',
        heading: 'Prévoyance d’entreprise, subrogation et acquisition des congés payés',
        paragraphs: [
          'Pour les salaires supérieurs à 2 613,83 € brut/mois, les IJSS de la Sécurité sociale ne couvrent plus la perte de revenu. Vérifiez si votre contrat collectif de prévoyance d’entreprise (obligatoire pour les cadres et de plus en plus fréquent chez les non-cadres) complète les IJSS à hauteur de 80 % à 100 % du salaire net.',
          'Par ailleurs, durant toute la durée du temps partiel thérapeutique, vous restez salarié à part entière : vous acquérez autant de jours de congés payés qu’à temps plein et conservez l’intégralité de votre ancienneté.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Y a-t-il un délai de carence de 3 jours en temps partiel thérapeutique ?',
        answer:
          'Si le temps partiel thérapeutique fait immédiatement suite à un arrêt de travail indemnisé à temps plein, aucun nouveau délai de carence n’est appliqué. En cas de mise en place directe sans arrêt préalable, les 3 jours de carence maladie s’appliquent.',
      },
      {
        question: 'Combien de temps peut durer un temps partiel thérapeutique indemnisé ?',
        answer:
          'La CPAM verse les IJSS pour un TPT dans la limite des durées maximales d’indemnisation de l’assurance maladie (en principe jusqu’à 1 an sur 3 ans en maladie ordinaire, ou jusqu’à 3 à 4 ans en Affection de Longue Durée / ALD).',
      },
      {
        question: 'Pourquoi peut-on parfois toucher légèrement plus en net à 50 % qu’à 100 % sous 2 600 € ?',
        answer:
          'Parce que le plafonnement légal (écrêtement) porte sur les montants BRUTS, alors que les IJSS ne subissent que 6,7 % de CSG/CRDS contre ~22 % de cotisations salariales sur un salaire normal.',
      },
      {
        question: 'Comment sont calculés les congés payés posés pendant un TPT ?',
        answer:
          'La Cour de justice de l’UE et la Cour de cassation rappellent que les jours de congés payés acquis à temps plein mais pris pendant un TPT doivent être indemnisés sur la base de la rémunération à temps plein.',
      },
    ],
  },
  {
    slug: 'solde-de-tout-compte-depart-retraite-indemnite-2026',
    title: 'Indemnité de départ à la retraite 2026 (privé) : barème légal, fiscalité et solde de tout compte',
    metaTitle: 'Prime de départ à la retraite 2026 (privé) : calcul et solde de tout compte | BarèmePaie',
    metaDescription:
      'Calculez votre prime de départ volontaire à la retraite dans le privé (Art. D1237-1 : 0,5 à 2 mois) ou mise à la retraite (Art. L1237-7) en 2026 : barème ancienneté, impôts, cotisations et solde de tout compte.',
    excerpt:
      'Départ volontaire à l’initiative du salarié ou mise à la retraite par l’employeur ? Les deux régimes obéissent à des barèmes d’ancienneté et des régimes fiscaux très différents.',
    category: 'Fin de contrat & Chômage',
    readingTimeMin: 6,
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-01',
    updatedLabel: 'Décembre 2026',
    keyBenchmark: 'Départ volontaire (Art. D1237-1) : 0,5 mois (10a) · 1 m (15a) · 1,5 m (20a) · 2 m (30a)',
    primaryKeyword: 'prime de départ à la retraite dans le privé simulateur',
    primaryTool: {
      tab: 'rupture-solde',
      label: 'Simuler mon indemnité et solde de départ à la retraite',
      description: 'Sélectionnez « Départ à la retraite » ou « Mise à la retraite » pour calculer votre indemnité, ICCP et prorata.',
    },
    relatedToolTabs: ['rupture-solde', 'brut-net', 'conges-rtt'],
    takeaway:
      'Dans le secteur privé, l’indemnité légale de départ volontaire à la retraite (Art. D1237-1) démarre à 10 ans d’ancienneté : 0,5 mois (10–14 ans), 1 mois (15–19 ans), 1,5 mois (20–29 ans) et 2 mois (≥ 30 ans), sauf convention collective plus favorable. Attention : cette prime est intégralement soumise aux cotisations sociales et à l’impôt sur le revenu, contrairement à la mise à la retraite par l’employeur (barème 1/4 + 1/3, exonérée dans les limites légales).',
    sections: [
      {
        id: 'bareme-depart-vs-mise-retraite',
        number: '01.',
        heading: 'Départ volontaire vs Mise à la retraite : les deux barèmes légaux 2026',
        paragraphs: [
          'Lorsqu’un salarié du privé demande lui-même à liquider sa pension de retraite (départ volontaire à la retraite), le Code du travail fixe un barème forfaitaire par paliers d’ancienneté (Art. D1237-1). En dessous de 10 ans d’ancienneté, la loi ne prévoit aucune indemnité (vérifiez toutefois votre convention collective, certaines accordent une prime dès 2 ou 5 ans).',
          'À l’inverse, lorsque l’employeur prend l’initiative de mettre un salarié à la retraite (possible uniquement avec l’accord du salarié entre l’âge d’annulation de la décote et 69 ans, ou d’office dès 70 ans), l’indemnité due est au moins égale à l’indemnité légale de licenciement (Art. L1237-7 : 1/4 de mois ≤ 10 ans + 1/3 > 10 ans).',
        ],
        table: {
          caption: 'Comparatif Départ volontaire vs Mise à la retraite (Code du travail 2026)',
          headers: ['Ancienneté', 'Départ volontaire (Art. D1237-1)', 'Mise à la retraite (Art. L1237-7)', 'Régime fiscal / social'],
          rows: [
            ['< 10 ans', '0 € (sauf CCN)', '1/4 mois / an (dès 8 mois)', 'Volontaire : — · Mise : exonérée'],
            ['10 à 14 ans', '0,5 mois de salaire brut', '2,5 à 3,83 mois', 'Volontaire : imposable + charges · Mise : exonérée'],
            ['15 à 19 ans', '1 mois de salaire brut', '4,17 à 5,50 mois', 'Volontaire : imposable + charges · Mise : exonérée'],
            ['20 à 29 ans', '1,5 mois de salaire brut', '5,83 à 8,83 mois', 'Volontaire : imposable + charges · Mise : exonérée'],
            ['30 ans et +', '2 mois de salaire brut', '9,17 mois et +', 'Volontaire : imposable + charges · Mise : exonérée'],
          ],
        },
      },
      {
        id: 'salaire-ref-et-solde-retraite',
        number: '02.',
        heading: 'Salaire de référence, préavis et autres éléments du solde de tout compte',
        paragraphs: [
          'Comme pour l’indemnité de licenciement, le salaire de référence retenu pour la prime de départ à la retraite est le plus élevé entre la moyenne des 12 derniers mois et la moyenne des 3 derniers mois (Art. R1234-4).',
          'Au-delà de la prime de départ à la retraite, votre dernier bulletin (solde de tout compte) comprend le prorata de votre dernier mois travaillé, l’indemnité compensatrice de congés payés (ICCP) pour les jours acquis non pris, le solde de vos RTT/CET et le prorata de 13e mois si prévu.',
        ],
        example: {
          title: 'Exemple 2026 : salarié partant volontairement à 22 ans d’ancienneté · salaire réf. 3 200 € brut',
          lines: [
            'Indemnité légale de départ à la retraite (palier 20–29 ans = 1,5 mois) : 4 800,00 € brut',
            'ICCP pour 12 jours ouvrés de congés non pris : 3 200 € × (12 ÷ 21,67) = 1 772,04 € brut',
            'Dernier mois complet : 3 200,00 € brut',
          ],
          result: 'Total brut du solde de tout compte : 9 772,04 € brut (soumis aux cotisations ~22 % et au PAS)',
        },
      },
    ],
    faqs: [
      {
        question: 'La prime de départ à la retraite est-elle imposable en 2026 ?',
        answer:
          'Oui en cas de départ volontaire (hors Plan de Sauvegarde de l’Emploi) : depuis 2010, l’indemnité de départ volontaire à la retraite est soumise dès le 1er euro aux cotisations sociales et à l’impôt sur le revenu (avec possibilité d’opter pour le système du quotient fiscal). En cas de mise à la retraite par l’employeur, elle reste exonérée dans les limites légales (Art. 80 duodecies CGI).',
      },
      {
        question: 'Quel est le préavis à respecter pour un départ à la retraite ?',
        answer:
          'La durée légale du préavis de départ volontaire à la retraite est identique à celle du licenciement (Art. L1237-10) : 1 mois entre 6 mois et 2 ans d’ancienneté, et 2 mois à partir de 2 ans d’ancienneté (sauf convention collective plus courte).',
      },
      {
        question: 'Les conventions collectives prévoient-elles souvent plus que les 0,5 à 2 mois légaux ?',
        answer:
          'Oui, de nombreuses conventions (Syntec, Métallurgie, Banque, Commerce de gros, BTP) prévoient des primes nettement plus avantageuses (souvent 3 à 6 mois après 25–35 ans). Le salarié perçoit toujours la formule la plus favorable entre la loi et sa convention.',
      },
      {
        question: 'Doit-on remettre un reçu pour solde de tout compte lors d’un départ à la retraite ?',
        answer:
          'Oui. L’employeur remet obligatoirement le certificat de travail, le dernier bulletin de paie et le reçu pour solde de tout compte (contestable pendant 6 mois après signature, ou 3 ans pour les rappels de salaire s’il n’est pas signé).',
      },
    ],
  },
  {
    slug: 'calcul-prime-activite-2026-bareme-caf-montant-net-social',
    title: 'Prime d’activité 2026 : barème CAF d’avril 2026, Montant Net Social et exemples chiffrés',
    metaTitle: 'Calcul Prime d’activité 2026 : barème CAF et Montant Net Social | BarèmePaie',
    metaDescription:
      'Tout savoir sur le calcul de la Prime d’activité 2026 (Décret n° 2026-222) : montant forfaitaire 638,28 €, bonification jusqu’à 240,63 €, forfait logement, Montant Net Social et 2 exemples chiffrés.',
    excerpt:
      'Depuis le 1er avril 2026 (Décret n° 2026-222), le barème CAF de la Prime d’activité retient une base de 638,28 €, une part de 59,85 % des revenus professionnels, une bonification maximale de 240,63 € et le Montant Net Social pré-rempli.',
    category: 'Salaires & Impôts',
    readingTimeMin: 6,
    publishedAt: '2026-12-07',
    updatedAt: '2026-12-07',
    updatedLabel: 'Décembre 2026',
    keyBenchmark: 'Base 638,28 € · +59,85 % rev. pro · Bonif. max 240,63 € · Seuil versement 15 €',
    primaryKeyword: 'calcul prime d activite 2026',
    primaryTool: {
      tab: 'prime-activite',
      label: 'Simuler ma Prime d’activité 2026',
      description:
        'Estimez votre prime mensuelle et trimestrielle en 10 secondes avec les montants forfaitaires, la bonification individuelle et le forfait logement d’avril 2026.',
    },
    relatedToolTabs: ['prime-activite', 'brut-net', 'salaire-interim', 'conge-maternite'],
    takeaway:
      'Pour la période du 1er avril 2026 au 31 mars 2027 (Décret n° 2026-222), la Prime d’activité se calcule sur le Montant Net Social via la formule : (Montant forfaitaire [638,28 € seul, 957,42 € couple] + 59,85 % × revenus pro + bonification individuelle jusqu’à 240,63 € par actif) − (revenus pro + autres ressources + forfait logement). Elle n’est pas versée en dessous de 15 €/mois.',
    sections: [
      {
        id: 'formule-et-montant-forfaitaire-2026',
        number: '01.',
        heading: 'Formule légale 2026 et barème des montants forfaitaires CAF',
        paragraphs: [
          'La Prime d’activité est calculée par la CAF ou la MSA chaque trimestre à partir de la moyenne mensuelle de vos ressources des 3 mois précédents, puis versée à montant constant pendant les 3 mois suivants.',
          'La formule réglementaire applicable du 1er avril 2026 au 31 mars 2027 est : Prime = (Montant forfaitaire [éventuellement majoré pour parent isolé] + 59,85 % × Revenus professionnels du foyer + Bonifications individuelles) − (Revenus professionnels + Autres ressources + Forfait logement si applicable).',
        ],
        table: {
          caption: 'Montants forfaitaires mensuels de la Prime d’activité (1er avril 2026 – 31 mars 2027)',
          headers: ['Composition du foyer', 'Barème non majoré', 'Majoration parent isolé', 'Enfant suppl. (≥ 3e)'],
          rows: [
            ['0 enfant (ou grossesse isolée)', '638,28 € (seul) · 957,42 € (couple)', '819,63 € (grossesse)', '—'],
            ['1 enfant à charge', '957,42 € (seul) · 1 148,90 € (couple)', '1 092,84 €', '—'],
            ['2 enfants à charge', '1 148,90 € (seul) · 1 340,38 € (couple)', '1 366,05 €', '+255,31 € (base) / +273,21 € (isolé)'],
            ['3 enfants à charge', '1 404,21 € (seul) · 1 595,69 € (couple)', '1 639,26 €', '+255,31 € (base) / +273,21 € (isolé)'],
          ],
        },
        legalNote:
          'Sources officielles & références légales (2026) : Décret n° 2026-222 du 30 mars 2026 (barèmes en vigueur du 1er avril 2026 au 31 mars 2027) et articles L842-3 et D843-1 du Code de la sécurité sociale.',
        legalSources: [
          {
            label: "CAF — Barème officiel Prime d'activité (1er avril 2026)",
            url: 'https://www.caf.fr/professionnels/offres-et-services/accompagnement-des-allocataires/bareme-prime-d-activite',
          },
          {
            label: "Service-Public.gouv.fr — Fiche Prime d'activité (F2882)",
            url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2882',
          },
          {
            label: 'Economie.gouv.fr — Conditions et calcul 2026',
            url: 'https://www.economie.gouv.fr/particuliers/vie-en-entreprise/prime-dactivite-pouvez-vous-en-beneficier',
          },
        ],
      },
      {
        id: 'bonification-et-forfait-logement-2026',
        number: '02.',
        heading: 'Bonification individuelle (max 240,63 €) et forfait logement 2026',
        paragraphs: [
          'En plus des 59,85 % appliqués sur les revenus d’activité du foyer, chaque travailleur perçoit une bonification individuelle dès que son revenu professionnel atteint 59 × SMIC horaire (soit 726,29 €/mois avec le SMIC horaire à 12,31 €). Elle croît linéairement jusqu’à 138 × SMIC (1 698,78 €/mois), où elle atteint son plafond de 240,63 €/mois.',
          'Par ailleurs, si le foyer perçoit une aide au logement (APL, ALF, ALS), est logé gratuitement ou est propriétaire sans prêt immobilier en cours, la CAF déduit un forfait logement mensuel fixe selon la taille du foyer.',
        ],
        table: {
          caption: 'Bonification individuelle par actif et forfait logement déduit (barème 2026)',
          headers: ['Critère / Tranche 2026', 'Règle de calcul CAF', 'Montant mensuel 2026'],
          rows: [
            ['Bonification : revenu < 726,29 €/mois', 'En dessous de 59 × SMIC horaire', '0,00 € / actif'],
            ['Bonification : 726,29 € à 1 698,78 €', 'Interpolation linéaire : 240,63 × (rev − 726,29) ÷ 972,49', 'De 0,01 € à 240,62 € / actif'],
            ['Bonification : revenu ≥ 1 698,78 €/mois', 'Plafond atteint dès 138 × SMIC horaire', '240,63 € / actif (max)'],
            ['Forfait logement : 1 personne', 'Déduit uniquement si APL, logé gratuit ou proprio sans prêt', '− 76,59 € / mois'],
            ['Forfait logement : 2 personnes', 'Couple sans enfant ou parent + 1 enfant', '− 153,19 € / mois'],
            ['Forfait logement : 3 personnes ou plus', 'Couple + 1 enfant ou plus / personne seule + 2 enfants ou plus', '− 189,57 € / mois'],
          ],
        },
      },
      {
        id: 'montant-net-social-et-etudiants',
        number: '03.',
        heading: 'Montant Net Social (MNS), conditions étudiants/apprentis et seuil de 15 €',
        paragraphs: [
          'Depuis 2024 et généralisé en 2026 dans la déclaration trimestrielle pré-remplie CAF, le revenu salarié à retenir est exclusivement le Montant Net Social affiché sur votre bulletin de paie.',
        ],
        bullets: [
          'Montant Net Social (MNS) ≠ Net à payer : le MNS est calculé avant prélèvement à la source (PAS), avant retenues titres-restaurant ou saisie sur salaire, mais intègre la part salariale (et patronale en réintégration) des cotisations sociales légales.',
          'Étudiants, apprentis et stagiaires : pour être éligible sans être parent isolé, chaque mois de la période de référence doit afficher un revenu professionnel supérieur à 1 117,26 € net social.',
          'Seuil minimal de versement : si le calcul final aboutit à un montant strictement inférieur à 15 € par mois, la Prime d’activité n’est pas versée (0 €).',
          'Revenu d’activité obligatoire : un foyer sans aucun revenu professionnel (0 €) ne peut pas percevoir la Prime d’activité.',
        ],
      },
      {
        id: 'exemples-chiffres-prime-activite-2026',
        number: '04.',
        heading: 'Deux exemples chiffrés complets (barème avril 2026)',
        paragraphs: [
          'Voici deux cas concrets comparant une personne seule au SMIC sans APL et un couple avec 1 enfant percevant les APL.',
        ],
        table: {
          caption: 'Détail comparatif : Célibataire SMIC sans APL vs Couple + 1 enfant avec APL (2026)',
          headers: ['Poste de calcul CAF', 'Ex. 1 : Célibataire (1 480 € MNS, sans APL)', 'Ex. 2 : Couple + 1 enf. (1 500 € + 1 200 €, avec APL)'],
          rows: [
            ['Montant forfaitaire retenu', '638,28 € (1 pers.)', '1 148,90 € (couple + 1 enf.)'],
            ['+ 59,85 % des revenus pro', '+ 885,78 € (59,85 % × 1 480 €)', '+ 1 615,95 € (59,85 % × 2 700 €)'],
            ['+ Bonification(s) individuelle(s)', '+ 186,50 € (actif 1)', '+ 308,65 € (191,44 € + 117,21 €)'],
            ['− Revenus professionnels', '− 1 480,00 €', '− 2 700,00 €'],
            ['− Forfait logement CAF', '0,00 € (sans APL)', '− 189,57 € (3 personnes avec APL)'],
            ['= Prime mensuelle versée (et trimestrielle)', '230,56 € / mois (691,68 € / trim.)', '183,93 € / mois (551,79 € / trim.)'],
          ],
        },
        example: {
          title: 'Impact APL pour un célibataire à 1 480 € Montant Net Social (2026)',
          lines: [
            'Base forfaitaire (638,28 €) + 59,85 % revenu (885,78 €) + Bonification (186,50 €) = 1 710,56 €',
            'Sans APL (ou proprio avec crédit) : 1 710,56 € − 1 480,00 € = 230,56 € / mois',
            'Avec APL (forfait logement 1 pers. = 76,59 €) : 1 710,56 € − 1 480,00 € − 76,59 € = 153,97 € / mois',
          ],
          result: 'Versement trimestriel (× 3) : 691,68 € sans APL ou 461,91 € avec APL',
        },
      },
    ],
    faqs: [
      {
        question: 'Quel est le montant maximum de la Prime d’activité pour une personne seule en 2026 ?',
        answer:
          'Pour une personne seule sans enfant et sans APL (ni autres ressources), le montant maximal est atteint juste avant la baisse liée à la déduction intégrale du revenu, autour de 726 € à 1 698 € : à titre d’exemple, à 726 € de Montant Net Social sans bonification, la prime vaut 638,28 − 40,15 % × 726 = 346,79 €, tandis qu’à 1 480 € (SMIC net social) avec la bonification de 186,50 €, elle atteint 230,56 €/mois.',
      },
      {
        question: 'L’indemnité chômage ARE ou les pensions sont-elles déduites de la Prime d’activité ?',
        answer:
          'Oui. Les allocations chômage (ARE), les indemnités journalières (IJSS), les pensions alimentaires reçues et la plupart des autres revenus de remplacement sont déduits à 100 % des ressources du foyer, sans bénéficier de l’abattement de 59,85 % ni de la bonification individuelle.',
      },
      {
        question: 'Quand le montant de ma Prime d’activité est-il révisé ?',
        answer:
          'Votre droit est calculé sur la moyenne des 3 mois déclarés lors de votre Déclaration Trimestrielle de Ressources (DTR) et reste fixe pendant les 3 mois suivants, même si votre salaire varie entre-temps, jusqu’à la DTR suivante.',
      },
      {
        question: 'La Prime d’activité est-elle imposable à l’impôt sur le revenu ?',
        answer:
          'Non. La Prime d’activité est totalement exonérée d’impôt sur le revenu et de cotisations sociales ; elle n’entre pas dans le calcul de votre taux de prélèvement à la source.',
      },
    ],
  },
  {
    slug: 'calcul-marge-commerciale-taux-de-marque-coefficient',
    title: 'Calcul marge commerciale 2027 : taux de marque, coefficient multiplicateur et TVA',
    metaTitle: 'Calcul Marge Commerciale 2027 : Taux de Marque & Coefficient | BarèmePaie',
    metaDescription:
      'Comment calculer une marge commerciale brute en 2027 ? Formules HT/TTC, différence taux de marge vs taux de marque, tableau des coefficients multiplicateurs, micro-entreprise sans TVA et réforme TVA 2027.',
    excerpt:
      'Maîtriser le calcul de la marge commerciale, du taux de marque et du coefficient multiplicateur est indispensable pour fixer des prix rentables en France sans confondre montant hors taxes (HT) et toutes taxes comprises (TTC), notamment avec les changements TVA 2027 et les cotisations URSSAF en micro-entreprise.',
    category: 'Intérim & Freelance',
    readingTimeMin: 7,
    publishedAt: '2026-12-13',
    updatedAt: '2026-12-13',
    updatedLabel: 'Décembre 2026 · Barème 2027',
    keyBenchmark: 'Marge HT = Vente HT − Achat HT · Taux de marge ≠ Taux de marque · Réforme TVA 01/01/2027',
    primaryKeyword: 'calculer une marge commerciale',
    primaryTool: {
      tab: 'marge-commerciale',
      label: 'Calculer ma marge & fixer mon prix 2027',
      description:
        'Calculez instantanément votre marge brute HT, taux de marge, taux de marque et coefficient multiplicateur HT/TTC (TVA 20 % à 0 % micro) ou fixez votre prix depuis un objectif.',
    },
    relatedToolTabs: ['marge-commerciale', 'eurl-sasu', 'tjm-freelance'],
    takeaway:
      'Pour calculer une marge commerciale fiable, raisonnez toujours hors taxes (HT) : Marge brute HT = Prix de vente HT − Coût d’achat HT. Le taux de marge rapporte cette marge au coût d’achat HT, tandis que le taux de marque la rapporte au prix de vente HT. En micro-entreprise sans TVA (0 %), déduisez impérativement vos cotisations URSSAF (12,3 % à 25,6 % du CA) pour connaître votre marge nette réelle.',
    sections: [
      {
        id: 'marge-commerciale-brute-formule-ht',
        number: '01.',
        heading: 'Marge commerciale et marge brute : définition et formule HT',
        paragraphs: [
          'En gestion commerciale et en comptabilité française, la marge commerciale représente la richesse brute dégagée par la vente d’une marchandise ou d’une prestation après déduction de son coût d’achat direct. La formule fondamentale est : Marge commerciale HT = Prix de vente HT − Coût d’achat HT (également appelé coût de revient des marchandises vendues, incluant le prix d’achat net, les frais de transport sur achat et les éventuels droits de douane).',
          'Il est impératif de toujours effectuer ce calcul de la marge hors taxes (HT) pour toute entreprise assujettie à la TVA. En effet, la TVA facturée à vos clients est simplement collectée pour le compte de l’État, tandis que la TVA payée à vos fournisseurs est récupérée dans votre déclaration. Intégrer la TVA dans le calcul fausserait artificiellement votre rentabilité en gonflant votre chiffre d’affaires apparent.',
          'Attention également à ne pas confondre la marge brute calcul (ou marge commerciale) avec la marge nette. La marge commerciale brute ne couvre que le coût direct du produit vendu : elle doit encore financer vos charges fixes et de structure (loyer, salaires, cotisations sociales, logiciels, frais bancaires, assurance et impôts) pour dégager votre bénéfice net réel.',
        ],
        bullets: [
          'Marge commerciale unitaire HT = Prix de vente unitaire HT − Coût d’achat unitaire HT.',
          'Marge brute globale sur une période = Chiffre d’affaires HT − Coût d’achat HT des marchandises vendues (hors variations de stocks non vendus).',
          'Marge nette = Marge commerciale brute − Ensemble des charges fixes, frais généraux, dotations aux amortissements et charges financières.',
        ],
        relatedLinks: [
          {
            context: 'Appliquez ces formules en ligne :',
            label: 'Calculateur Marge Commerciale, Taux de Marque & Coefficient 2027',
            href: '/calculateur-marge-commerciale',
          },
        ],
      },
      {
        id: 'taux-de-marge-vs-taux-de-marque',
        number: '02.',
        heading: 'Taux de marge vs Taux de marque : ne plus les confondre',
        paragraphs: [
          'La confusion entre taux de marge et taux de marque est l’erreur de tarification la plus fréquente chez les créateurs d’entreprise, commerçants et freelances. Pourtant, la nuance est simple : les deux ratios utilisent exactement la même marge commerciale HT au numérateur, mais ils ne la divisent pas par le même montant.',
          'Le taux de marge mesure la rentabilité par rapport au coût d’achat HT du produit : Taux de marge (%) = (Marge commerciale HT ÷ Coût d’achat HT) × 100. Il répond à la question « Quel pourcentage est-ce que j’ajoute à mon prix d’achat fournisseur ? » et peut dépasser 100 % (par exemple si vous achetez 20 € HT et revendez 50 € HT, votre taux de marge est de 150 %).',
          'À l’inverse, le calcul taux de marque mesure la part de marge contenue dans le prix de vente HT facturé au client : Taux de marque (%) = (Marge commerciale HT ÷ Prix de vente HT) × 100. Comme le souligne la fiche de référence de Bpifrance Création, le taux de marque est toujours strictement inférieur à 100 % et reste mathématiquement inférieur au taux de marge. Il sert notamment à comparer vos performances aux moyennes sectorielles et à fixer votre remise commerciale maximale sans vendre à perte.',
        ],
        bullets: [
          'Formule pour passer du taux de marque (M) au taux de marge (m) : m = M ÷ (1 − M) — ainsi, un taux de marque de 50 % équivaut à un taux de marge de 100 % (coefficient multiplicateur HT de 2,00).',
          'Formule pour passer du taux de marge (m) au taux de marque (M) : M = m ÷ (1 + m) — ainsi, un taux de marge de 50 % correspond à un taux de marque de 33,33 %.',
          'Pour fixer un prix de vente HT depuis un taux de marque cible (M < 100 %), divisez le coût d’achat HT par (1 − M / 100), et non en multipliant par (1 + M / 100).',
        ],
        relatedLinks: [
          {
            context: 'Pour fixer votre tarif journalier ou prestations de services :',
            label: 'Simulateur TJM Freelance & Micro-entreprise URSSAF 2026',
            href: '/calculateur-tjm-freelance',
          },
        ],
      },
      {
        id: 'coefficient-multiplicateur-ht-et-ttc',
        number: '03.',
        heading: 'Coefficient multiplicateur HT et TTC : fixer ses prix rapidement',
        paragraphs: [
          'Dans le commerce de détail, l’e-commerce et la restauration, les professionnels utilisent le coefficient multiplicateur pour passer directement du prix d’achat HT fournisseur au prix de vente final. Il existe deux variantes complémentaires : le coefficient multiplicateur HT (= Prix de vente HT ÷ Coût d’achat HT = 1 + Taux de marge / 100) et le coefficient multiplicateur TTC (= Prix de vente TTC ÷ Coût d’achat HT = Coefficient HT × (1 + Taux de TVA)).',
          'Le tableau de correspondance ci-dessous permet de convertir immédiatement un coefficient HT en taux de marge, taux de marque et coefficient TTC au taux normal de TVA de 20 %. Par exemple, appliquer un coefficient HT de 2,00 revient à doubler le prix d’achat HT (taux de marge de 100 %, taux de marque de 50 %), ce qui donne un coefficient TTC de 2,40 une fois la TVA à 20 % ajoutée.',
        ],
        table: {
          caption: 'Tableau de correspondance : Coefficient multiplicateur HT, Taux de marge, Taux de marque & Coefficient TTC (TVA 20 %)',
          headers: ['Coefficient HT', 'Taux de marge (%)', 'Taux de marque (%)', 'Coefficient TTC (TVA 20 %)'],
          rows: [
            ['× 1,25', '25,00 %', '20,00 %', '× 1,50'],
            ['× 1,40', '40,00 %', '28,57 %', '× 1,68'],
            ['× 1,50', '50,00 %', '33,33 %', '× 1,80'],
            ['× 1,75', '75,00 %', '42,86 %', '× 2,10'],
            ['× 2,00', '100,00 %', '50,00 %', '× 2,40'],
            ['× 2,50', '150,00 %', '60,00 %', '× 3,00'],
            ['× 3,00', '200,00 %', '66,67 %', '× 3,60'],
          ],
        },
      },
      {
        id: 'tva-2027-micro-entreprise-revente-perte',
        number: '04.',
        heading: 'Nouveautés TVA 2027, micro-entreprise et seuil de revente à perte (art. L442-5)',
        paragraphs: [
          'Sur le plan fiscal, l’année 2027 marque une évolution importante pour la gestion de trésorerie des TPE et PME : au 1er janvier 2027, le régime réel simplifié d’imposition de TVA (RSI, qui permettait une déclaration annuelle CA12 avec deux acomptes) est supprimé au profit d’un régime déclaratif unique. Les entreprises concernées basculent automatiquement vers des déclarations de TVA CA3 trimestrielles lorsque leur chiffre d’affaires annuel reste inférieur à 1 M€, ou mensuelles au-delà (source Service-Public Entreprendre). Même si la TVA reste neutre sur votre marge brute HT, ce rythme trimestriel ou mensuel impose de suivre précisément votre marge HT dès la facturation.',
          'Pour calculer sa marge commerciale en micro-entreprise sans TVA (régime de la franchise en base, TVA à 0 %), deux règles pratiques s’appliquent : d’abord, comme vous ne récupérez pas la TVA payée à vos fournisseurs, votre coût de revient unitaire correspond au prix d’achat TTC. Ensuite, les cotisations sociales URSSAF étant prélevées directement sur le chiffre d’affaires brut (en 2026–2027 : 12,3 % pour l’achat-revente de marchandises BIC, 21,2 % pour les prestations commerciales/artisanales BIC et 25,6 % pour les prestations libérales BNC, hors CFP et versement libératoire), vous devez impérativement déduire ces cotisations de votre marge brute pour vérifier que votre opération reste bénéficiaire.',
          'Enfin, quel que soit votre statut juridique, l’article L442-5 du Code de commerce interdit strictement en France la revente à perte, c’est-à-dire la vente d’un produit en l’état à un prix inférieur à son prix d’achat effectif HT (hors exceptions très encadrées comme les soldes réglementaires, les produits périssables menacés d’altération rapide ou la cessation d’activité).',
        ],
        example: {
          title: 'Exemple chiffré complet : produit acheté 40,00 € HT, revendu 70,00 € HT (TVA 20 %)',
          lines: [
            'Coût d’achat unitaire HT : 40,00 € · Prix de vente HT : 70,00 € · TVA (20 %) : 14,00 € → Prix TTC : 84,00 €',
            'Marge commerciale unitaire HT : 70,00 € − 40,00 € = 30,00 € HT',
            'Taux de marge : (30,00 € ÷ 40,00 €) × 100 = 75,00 %',
            'Taux de marque : (30,00 € ÷ 70,00 €) × 100 = 42,86 %',
            'Coefficient multiplicateur HT : 70,00 ÷ 40,00 = × 1,750 · Coefficient TTC : 84,00 ÷ 40,00 = × 2,100',
            'En micro-entreprise achat-revente (0 % TVA, achat 48 € TTC → vente 84 €) : marge brute 36,00 € − URSSAF (12,3 % × 84 € = 10,33 €) = 25,67 € net avant impôt',
          ],
          result: 'Marge commerciale HT : 30,00 € / unité · Taux de marge 75,00 % · Taux de marque 42,86 %',
        },
        relatedLinks: [
          {
            context: 'Comparez l’impact de vos charges et de votre statut sur votre revenu net :',
            label: 'Comparateur EURL, SASU vs Micro-entreprise',
            href: '/calculateur-eurl-sasu',
          },
          {
            context: 'Dossier complet sur les statuts d’indépendant :',
            label: 'Guide : EURL, SASU ou Micro-entreprise (comparatif chiffré)',
            href: '/guides/simulateur-eurl-sasu-micro-entreprise-comparatif-2026',
          },
        ],
        legalNote:
          'Sources officielles & références comptables et fiscales (2026–2027) : Bpifrance Création (taux de marque et de marge), article L442-5 du Code de commerce (revente à perte), Service-Public Entreprendre (réforme TVA au 1er janvier 2027) et Economie.gouv.fr (cotisations URSSAF micro-entreprise).',
        legalSources: [
          {
            label: 'Bpifrance Création — Définition taux de marque & marge',
            url: 'https://bpifrance-creation.fr/taux-marque',
          },
          {
            label: 'Service-Public Entreprendre — TVA au 1er janvier 2027 (suppression RSI)',
            url: 'https://entreprendre.service-public.gouv.fr/actualites/A19171',
          },
          {
            label: 'Economie.gouv.fr — Montant des cotisations sociales micro-entreprise',
            url: 'https://www.economie.gouv.fr/entreprises/gerer-sa-micro-entreprise/micro-entreprises-quel-est-le-montant-de-vos-cotisations-sociales',
          },
        ],
      },
    ],
    faqs: [
      {
        question: 'Quelle est la différence entre marge brute et marge nette ?',
        answer:
          'La marge commerciale brute mesure uniquement la différence entre le prix de vente HT et le coût d’achat HT des marchandises vendues. La marge nette va plus loin en retranchant toutes les autres charges d’exploitation de l’entreprise (loyers, salaires, cotisations sociales, frais marketing, assurances, amortissements et impôts) pour obtenir le résultat net final.',
      },
      {
        question: 'Un taux de marque de 50 % correspond à quel taux de marge ?',
        answer:
          'Un taux de marque de 50 % correspond exactement à un taux de marge de 100 % et à un coefficient multiplicateur HT de 2,00. En effet, si vous achetez un produit 50 € HT et le revendez 100 € HT, votre marge de 50 € représente 100 % du prix d’achat (taux de marge) mais 50 % du prix de vente (taux de marque).',
      },
      {
        question: 'Comment calculer sa marge en micro-entreprise sans TVA ?',
        answer:
          'En franchise en base de TVA (0 %), retenez votre prix d’achat TTC comme coût de revient (puisque vous ne récupérez pas la TVA) et comparez-le à votre prix de vente facturé. Déduisez ensuite les cotisations URSSAF calculées sur la totalité du chiffre d’affaires encaissé (12,3 % en achat-revente BIC, 21,2 % en services BIC, 25,6 % en BNC) ainsi que le versement libératoire éventuel pour connaître votre marge nette avant impôt.',
      },
      {
        question: 'Quel est l’impact de la réforme TVA 2027 sur le coefficient multiplicateur ?',
        answer:
          'La suppression du régime simplifié de TVA (RSI) au 1er janvier 2027 modifie la périodicité des déclarations (passage en CA3 trimestrielle sous 1 M€ de CA ou mensuelle au-delà), mais ne change pas les taux de TVA (20 %, 10 %, 5,5 %, 2,1 %). Vos coefficients multiplicateurs HT et TTC restent donc identiques, tout en exigeant un suivi plus régulier de la TVA collectée et déductible.',
      },
      {
        question: 'Quand parle-t-on de revente à perte en France ?',
        answer:
          'Selon l’article L442-5 du Code de commerce, il y a revente à perte lorsqu’un commerçant revend un produit en l’état à un prix inférieur à son prix d’achat effectif HT (tel qu’il figure sur la facture d’achat, minoré des remises acquises et majoré des taxes sur le produit et frais de transport). Cette pratique est sanctionnée, sauf exceptions légales strictes (soldes, fin de saison, produits périssables ou cessation d’activité).',
      },
    ],
  },
];

export function getGuideBySlug(slug: string | null): GuideArticle | undefined {
  if (!slug) return undefined;
  return GUIDES_ARTICLES.find((a) => a.slug === slug);
}

export function getGuidesForCalculator(tab: ActiveTab): GuideArticle[] {
  return GUIDES_ARTICLES.filter(
    (article) => article.primaryTool.tab === tab || article.relatedToolTabs.includes(tab),
  ).slice(0, 4);
}
