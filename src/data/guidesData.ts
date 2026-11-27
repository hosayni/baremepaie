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
    relatedToolTabs: ['tjm-freelance', 'brut-net', 'jours-ouvres'],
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
];

export function getGuideBySlug(slug: string | null): GuideArticle | undefined {
  if (!slug) return undefined;
  return GUIDES_ARTICLES.find((a) => a.slug === slug);
}

export function getGuidesForCalculator(tab: ActiveTab): GuideArticle[] {
  const exact = GUIDES_ARTICLES.filter(
    (a) => a.primaryTool.tab === tab || a.relatedToolTabs.includes(tab),
  );
  if (exact.length > 0) return exact.slice(0, 3);
  return GUIDES_ARTICLES.slice(0, 2);
}
