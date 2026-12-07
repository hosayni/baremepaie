# BarèmePaie — Master Blueprint SEO Technique, UI/UX, Outils & Articles (29/11/2026)

> **Instructions pour le développeur IA (`baremepaie.com`)** :  
> Ce document est le cahier des charges complet à appliquer sur `baremepaie.com` (React 19 + TypeScript + Vite 8 + Tailwind CSS 4, hébergé sur **Cloudflare Pages**).  
> **Ordre d'exécution recommandé aujourd'hui** :  
> 1. **Section 1 (SEO Technique Statique — Prerendering + `_headers` + Code Splitting)** : corrige le plus gros frein SEO actuel (SPA pur) pour que Google, Bing, ChatGPT/Perplexity et les aperçus sociaux lisent 100 % du HTML de chaque route.  
> 2. **Section 2 (UI/UX, Styles & Thème)** : améliore la rétention mobile, la confiance E-E-A-T et la navigabilité pour passer de 19 à 25+ outils.  
> 3. **Section 3 (Vague 1.5 — Intérim + Centièmes + 2 Articles TypeScript complets)** : prêt à copier-coller (Top 3 Google France à **0 backlink**).  
> 4. **Section 4 (Vague 2 — Nouveaux outils High-CPC 0-Backlink)** : **Congé Maternité ($4.06 CPC)**, **EURL/SASU ($2.53 CPC)** et tweak **Pajemploi ($2.25 CPC)**.  
> 5. **Section 5 & 6** : Vagues suivantes conservées (Rupture Maladie/Syntec, Net Imposable $1.93, TPT, Retraite) + **Vague 5 Scaling** inspirée de `travail-industrie.com` (0 → 130.4K visites/mois en 7 mois : **Prime d'activité $4.48 CPC**, **APL**, **Calendriers Dates de versement 2026**, **Saisie sur salaire**, **Période d'essai**).

## 1. SEO Technique Statique (PRIORITÉ #0 — À appliquer AUJOURD'HUI)

**Diagnostic constaté dans le repo** : `public/_redirects` redirige `/* /index.html 200` et `vite.config.ts` ne génère aucun HTML par route. Résultat : toutes les 39+ URLs servent initialement le même `index.html` avec `<link rel="canonical" href="https://baremepaie.com/" />`, les 8 FAQ de la homepage et un `<div id="root"></div>` vide avant exécution JS.

### Tâche 0.1 — Créer un script de Prerendering HTML statique (`scripts/prerender-routes.ts`)

- [x] **Créer `scripts/prerender-routes.ts`** (exécuté automatiquement après `vite build` via `"build": "vite build && tsx scripts/prerender-routes.ts"` dans `package.json`, sans aucune dépendance lourde type Puppeteer).
- [x] **Fonctionnement exact du script** :
  1. Lit `dist/index.html` (template généré par Vite avec les bons hash JS/CSS).
  2. Importe `ROUTE_SEO` depuis `src/utils/seoRoutes.ts` et `GUIDES_ARTICLES` depuis `src/data/guidesData.ts`.
  3. Pour **chaque route** (sauf `/` qui met à jour `dist/index.html`) et **chaque guide `/guides/<slug>`**, génère `dist/<chemin>/index.html` (ex. `dist/calculateur-salaire-interim/index.html`, `dist/guides/prime-panier-nuit-deplacement-interim-2026/index.html`) en remplaçant dans le HTML statique :
     - `<title>` → `route.title` (ou `guide.metaTitle`)
     - `<meta name="description">` → `route.description` (ou `guide.metaDescription`)
     - `<link rel="canonical">`, `hreflang="fr-FR"`, `hreflang="x-default"` et `og:url` → `https://baremepaie.com<path>` (jamais la racine `/` sur une sous-page !)
     - `og:title`, `og:description`, `twitter:title`, `twitter:description` → métadonnées exactes de la page.
     - **JSON-LD spécifique à la route** (remplacer le bloc `FAQPage` global de `index.html`) :
       - Sur les pages outils : `WebApplication` + `BreadcrumbList` (`Accueil → Outil`) + `FAQPage` contenant **uniquement** `route.routeFaqs` (si non vide).
       - Sur les pages `/guides/<slug>` : `Article` (`headline`, `datePublished`, `dateModified`, `author: Organization BarèmePaie`, `inLanguage: "fr-FR"`) + `BreadcrumbList` (`Accueil → Guides → Titre`) + `FAQPage` contenant `guide.faqs`.
     - **Contenu HTML sémantique initial dans `<div id="root">...</div>`** : injecter un bloc minimal propre (`<main><h1>...</h1><p>{geoSummary ou takeaway}</p>...</main>`) qui sera hydraté/remplacé instantanément par React au chargement. Ainsi, Googlebot, Bingbot, ChatGPT, Perplexity et les aperçus sociaux lisent 100 % du contenu sans attendre JavaScript.
  4. **Générer automatiquement `dist/sitemap.xml`** (ou synchroniser `public/sitemap.xml`) à partir de `ROUTE_SEO` + `GUIDES_ARTICLES` pour ne jamais oublier une URL.

### Tâche 0.2 — Core Web Vitals, Code Splitting & Headers Cloudflare (`public/_headers`)

- [x] **Lazy-loading des calculateurs dans `src/App.tsx`** : utiliser `React.lazy(() => import(...))` + `<Suspense fallback={<CalculatorSkeleton />}>` pour chaque composant calculateur (`InterimSalaryCalculator`, `TjmFreelanceCalculator`, `RuptureSoldeCalculator`, etc.) afin de diviser la taille du bundle JS initial par ~2 et obtenir **LCP < 1,2 s** sur mobile.
- [x] **Nettoyer les imports client** : vérifier qu'aucun package serveur (`express`, `@google/genai`, `dotenv` présents dans `package.json`) n'est importé dans `src/`.
- [x] **Créer `public/_headers`** pour Cloudflare Pages (cache long terme sur assets hashés + headers sécurité) :

```text
/assets/*
  Cache-Control: public, max-age=31536000, immutable

/*.png
  Cache-Control: public, max-age=604800

/*.jpg
  Cache-Control: public, max-age=604800

/*.webp
  Cache-Control: public, max-age=604800

/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
```

- [x] **Optimiser le maillage interne (Internal Linking)** :
  - Sur chaque page outil, afficher un bloc **"Guides pratiques associés"** filtré automatiquement depuis `GUIDES_ARTICLES` où `guide.primaryTool.tab === activeTab || guide.relatedToolTabs.includes(activeTab)`.
  - Sur chaque article de `/guides/<slug>`, afficher **2 boutons CTA vers l'outil principal** : un encart compact **en haut** (après le `takeaway`) et un bloc complet **en bas** (avant la FAQ).

## 2. Optimisations UI/UX, Styles & Thème (`baremepaie.com`)

**Identité actuelle à conserver (très forte pour le SEO/E-E-A-T France)** : Bleu institutionnel `#002395`, Rouge accent `#C9191E`, fond `bg-slate-50`, cartes blanches `border-slate-200/90`, typographie `Bricolage Grotesque` (titres), `Plus Jakarta Sans` (corps), `IBM Plex Mono` avec `tabular-nums` (montants € et heures).

### Tâche 0.3 — Améliorations visuelles & rétention mobile (À appliquer dans `src/App.tsx` & `src/index.css`)

- [x] **Filet tricolore discret en haut du site (`2px`)** : ajouter une fine barre top `h-[3px]` en 3 segments (`#002395` / `#FFFFFF` / `#ED2939`) au-dessus du header pour renforcer immédiatement l'identité "Barème officiel France 2026".
- [x] **Barre de recherche rapide des outils dans le header / menu mobile** : avec 20 à 25+ outils, ajouter un champ compact `Rechercher un simulateur…` (filtrage instantané client-side sur `navLabel`, `h1` et mots-clés) + regroupement clair en **4 catégories** dans le menu déroulant (`Temps & Horaires`, `Salaires & Indépendants`, `Fin de contrat & Chômage`, `Aides CAF & Famille`).
- [x] **Bandeau résultat "Sticky" sur mobile (`lg:hidden`)** : sur les calculateurs longs (`InterimSalaryCalculator`, `BrutNetCalculator`, `RuptureSoldeCalculator`, `TjmFreelanceCalculator`), afficher une barre fixe discrète en bas d'écran mobile montrant le résultat clé (ex. `Net estimé : 1 762,14 €`) dès que l'utilisateur scrolle dans les champs — augmente fortement le temps passé sur page et réduit le taux de rebond.
- [x] **Badge de confiance E-E-A-T unifié sous le H1** : afficher sur chaque outil une puce sobre `Barèmes officiels 2026 vérifiés · 100 % local (zéro donnée envoyée)` avec lien discret vers `/a-propos`.
- [x] **Bouton "Partager la simulation" (optionnel léger)** : en plus de `Copier la fiche` et `Exporter Excel (.csv)`, permettre de réinitialiser les champs en 1 clic (`Réinitialiser`).
- [x] **Zone Monétisation / Affiliation "Zéro CLS" (préparée pour activation future)** : prévoir un composant `<PartnerCallout />` discret **sous le résultat** (jamais au-dessus du formulaire, hauteur réservée propre, bordure `slate-200`, mention `Partenaire`) activable par flag sur `/calculateur-tjm-freelance` et `/calculateur-eurl-sasu` (**Qonto**, **Indy**, **Legalstart**), puis sur `/calculateur-apl` (**LesFurets**).

## 3. Vague 1.5 (PRIORITÉ IMMÉDIATE — Intérim + Centièmes + 2 Articles Complets)

**Validation Semrush + Ahrefs FR (29/11/2026)** : `calcul salaire interim` = 4 460 vol/mois, **KD moyen 11 %**, **Top 3 entier à 0 backlink** (`#1 travail-industrie.com` 1.8K/m, `#2 make-your-job.com` DR 7, `#3 financepeople.fr` DR 14). `convertisseur heures en centiemes` = Top 10 dominé par des sites/PDF 2013–2017.

### Tâche 1.5.1 — Optimiser `src/utils/seoRoutes.ts` (`'salaire-interim'` & `'centiemes'`)

- [x] **Mettre à jour `'salaire-interim'`** (lignes ~416–444) :
  - **`title`** : `'Simulateur Salaire Intérim 2026 : Calcul Brut en Net (IFM + ICP +21%) – BarèmePaie'`
  - **`description`** : `'Simulateur gratuit de salaire intérim 2026 : calculez votre net réel avec taux horaire, heures sup +25%/+50%, primes (panier, nuit, déplacement), CET et cascade IFM 10% + ICP 10% (+21%).'`
  - **`h1`** : `'Simulateur Salaire Intérim 2026 : Calcul Brut en Net (IFM + ICP +21%)'`
  - **`subtitleParts`** : `['IFM 10% (L1251-32) + ICP 10% (L1251-19) = +21%', 'Heures sup, primes panier/nuit & option CET', 'Export Excel (.csv) & PDF gratuit']`
  - **Ajouter 2 questions à `routeFaqs`** (en conservant les 2 existantes) :
    1. `question`: `'Les primes de panier et de déplacement entrent-elles dans le calcul de l’IFM et de l’ICP ?'`  
       `answer`: `'Non. Les indemnités de repas (panier), de petit déplacement et de transport sont des remboursements de frais professionnels exonérés de cotisations sociales dans les limites du barème URSSAF 2026 (7,50 €, 10,40 € ou 21,40 € par repas). Elles s’ajoutent directement à votre net à payer sans entrer dans l’assiette de l’IFM ni de l’ICP.'`
    2. `question`: `'Que se passe-t-il si je place mon IFM sur un Compte Épargne Temps (CET) ?'`  
       `answer`: `'Si vous placez votre IFM (10 %) sur le CET de votre agence d’intérim (Adecco, Manpower, Randstad, Synergie…), elle n’est pas versée sur votre virement mensuel mais épargnée en brut (avec rémunération selon l’accord d’agence). L’ICP de 10 % reste néanmoins calculée sur la base Brut + IFM.'`

- [x] **Enrichir `'centiemes'`** (lignes ~474–491, actuellement `routeFaqs: []`) :
  - **`title`** : `'Convertisseur Heures en Centièmes 2026 (Tableau Minutes ↔ Base 100) – BarèmePaie'`
  - **`description`** : `'Convertissez gratuitement vos heures et minutes en centièmes d’heure (base 100) pour vos fiches de paie françaises, feuilles d’heures intérim et déclarations Pajemploi.'`
  - **Ajouter 3 questions à `routeFaqs`** :
    1. `question`: `'Comment convertir des minutes en centièmes d’heure sur une fiche de paie ?'`  
       `answer`: `'Divisez le nombre de minutes par 60 puis arrondissez à deux décimales : 15 min = 0,25 h, 30 min = 0,50 h, 45 min = 0,75 h et 40 min = 0,67 h (d’où 151h40 = 151,67 h pour un temps plein 35h/semaine).'`
    2. `question`: `'Pourquoi les bulletins de paie français utilisent-ils les centièmes d’heure ?'`  
       `answer`: `'Les logiciels de paie multiplient directement le nombre d’heures travaillées par le taux horaire brut en base décimale (base 100) afin d’éviter les erreurs d’arrondi liées à la base sexagésimale (60 minutes par heure).'`
    3. `question`: `'Comment convertir 7h30, 7h45 ou 35h30 en centièmes ?'`  
       `answer`: `'7h30 correspond à 7,50 h, 7h45 correspond à 7,75 h et 35h30 correspond à 35,50 h. Pour une heure décimale vers minutes, multipliez la partie décimale par 60 (ex. 0,35 × 60 = 21 minutes).'`

### Tâche 1.5.2 — Enrichir `src/components/InterimSalaryCalculator.tsx` (Primes exonérées + CET + Export CSV)

- [x] **Ajouter dans `StoredInterim` et l'état React** (rétrocompatible `localStorage`) :
  - `primesExonerees: number` (défaut `0`, min `0`, max `20000`) — label : `Primes exonérées nettes (panier, trajet, repas — € net)`
  - `placeIfmOnCet: boolean` (défaut `false`) — checkbox : `Placer l'IFM sur mon CET (Compte Épargne Temps — épargnée en brut, hors virement mensuel)` (désactivée si `includeIfm === false`).
- [x] **Mettre à jour la logique de calcul** :
  - `baseBrut = roundCents(normalPay + hs25Pay + hs50Pay + primes)`
  - `ifmAmount = includeIfm ? roundCents(baseBrut * 0.1) : 0`
  - `icpAmount = roundCents((baseBrut + ifmAmount) * 0.1)` *(cascade maintenue même avec CET)*
  - `ifmCetBrut = includeIfm && placeIfmOnCet ? ifmAmount : 0`
  - `brutVerseMois = roundCents(baseBrut + (placeIfmOnCet ? 0 : ifmAmount) + icpAmount)`
  - `netBeforePas = roundCents(brutVerseMois * Math.max(0, 1 - chargesPct / 100))`
  - `netAfterPas = roundCents(netBeforePas * Math.max(0, 1 - pasPct / 100))`
  - `netTotalAvecFrais = roundCents(netAfterPas + primesExonerees)` *(afficher en résultat principal ; afficher ligne `+ Épargne placée sur CET (IFM brut)` si `ifmCetBrut > 0`)*.
- [x] **Ajouter le bouton `Exporter Excel (.csv)`** (UTF-8 BOM `\uFEFF`, séparateur `;`, nom `simulation-salaire-interim-2026.csv`) à côté de `Copier la fiche`, et mettre à jour `handleCopySummary`.

### Tâche 1.5.3 — Ajouter 2 articles SEO complets dans `src/data/guidesData.ts`

- [x] **Coller les 2 objets `GuideArticle` suivants** dans `GUIDES_ARTICLES` (`src/data/guidesData.ts`) — barèmes vérifiés sur [URSSAF Frais professionnels 2026](https://www.urssaf.fr/accueil/outils-documentation/taux-baremes/frais-professionnels.html) et [Service-Public Entreprendre](https://entreprendre.service-public.gouv.fr/actualites/A17991) :

```ts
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
      description: 'Séparez vos primes soumises (nuit, équipe, rendement) et vos primes exonérées nettes (panier, trajet) pour obtenir votre net exact.',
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
      description: 'Comparez votre bulletin Adecco, Manpower ou Randstad ligne par ligne avec notre simulateur 2026 (heures sup, CET et IFM/ICP).',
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
```

## 4. Vague 2 (NOUVELLE PRIORITÉ HAUTE — 0 Backlink + CPC $2.25 à $4.06)

Validé par **Semrush Pro SERP Analysis (29/11/2026)** :

### Tâche 2.1 — Nouvel outil : Simulateur Congé Maternité & IJSS 2026 (`/calculateur-conge-maternite`)
- **Validation SEO** : `calcul congés maternité` = 1 000 vol/mois, **KD 12 %**, **CPC $4.06** ; **Top 7 entier à 0 backlink / Page AS 0** dont **2 forums** (`forum-assures.ameli.fr` #4 et `commentcamarche.com` #7). `travail-industrie.com` fait 730 vis/mois avec 0 BL.
- [x] **Créer `src/components/CongeMaterniteCalculator.tsx`** + route `'conge-maternite'` (`/calculateur-conge-maternite`) dans `seoRoutes.ts` :
  - **Entrées** : Date prévue d'accouchement (DPA), nombre d'enfants à charge avant naissance (`0 ou 1` → 16 sem. = 6 pré + 10 post ; `2 ou plus` → 26 sem. = 8 pré + 18 post ; `Jumeaux` → 34 sem. = 12 pré + 22 post ; `Triplés ou plus` → 46 sem. = 24 pré + 22 post), option congé pathologique prénatal (+14 j), et 3 derniers salaires bruts mensuels (pour estimer l'IJSS CPAM 2026).
  - **Sorties** : Date exacte de début du congé prénatal, date exacte de reprise du travail, durée totale en semaines/jours, **estimation IJSS journalière & mensuelle nette** (plafonnée au PMSS 2026, abattement forfaitaire 21 % CPAM, sans délai de carence) + bouton Export PDF / Copier le calendrier.
  - **Guide SEO associé** : `/guides/calcul-conge-maternite-dates-ijss-2026` (durées légales, report prénatal/postnatal max 3 semaines, maintien employeur, 4 FAQ).

### Tâche 2.2 — Nouvel outil : Simulateur Rémunération EURL / SASU vs Micro 2026 (`/calculateur-eurl-sasu`)
- **Validation SEO** : `simulateur eurl` = 720 vol/mois, **KD 7 %**, **CPC $2.53** ; `#1 kyonos.fr`, `#4 jurixa.fr`, `#6 jsaexpertise.com` tous à **0 backlink / Page AS 0** (`#2 mon-salaire-en-net.fr` prouve que ça ranke sur un site de paie !).
- [x] **Créer `src/components/EurlSasuCalculator.tsx`** + route `'eurl-sasu'` (`/calculateur-eurl-sasu`) dans `seoRoutes.ts` (placé juste à côté de `TJM Freelance`) :
  - **Entrées** : Chiffre d'affaires annuel HT (€), charges/frais professionnels annuels (€), statut à comparer (**Micro-entreprise BNC/BIC** vs **EURL à l'IS** vs **SASU à l'IS**), part rémunération vs dividendes.
  - **Calculs 100 % client-side** :
    - **Micro** : taux URSSAF 2026 (25,6 % BNC / 21,2 % BIC, alerte si CA > 83 600 €).
    - **EURL (TNS)** : cotisations sociales ~45 % sur rémunération nette (ou ~31 % du superbrut) + IS 15 % jusqu'à 42 500 € de bénéfice puis 25 %.
    - **SASU (Assimilé salarié)** : charges sociales ~80 % du net (~44,5 % du superbrut) + IS 15 % / 25 % + PFU (Flat Tax 30 %) sur dividendes.
  - **Affichage** : tableau comparatif côte à côte (Net annuel, Net mensuel, Cotisations, Impôt Société, Taux de conservation %) + bloc `<PartnerCallout />` prêt pour **Qonto / Indy / Legalstart**.
  - **Guide SEO associé** : `/guides/simulateur-eurl-sasu-micro-entreprise-comparatif-2026`.

### Tâche 2.3 — Quick Win SEO sur `/calculateur-conges-payes-assistante-maternelle` (`pajemploi simulation` — CPC $2.25)
- [x] Enrichir le `title`, `h1` et un H2 sur la page Assmat + le guide existant pour capter **`pajemploi simulation`** (2 400 vol/mois, KD 23 %, **CPC $2.25**).

## 5. Vagues 3 & 4 (Backlog existant validé & conservé)

### Vague 3 (J+7) — Rupture conventionnelle (Arrêt maladie + Syntec) & Salaire Net Imposable ($1.93 CPC)
- [x] **Guide `/guides/rupture-conventionnelle-arret-maladie-calcul-2026`** (`#3 stephanielambert-avocat.fr` DR 1 / 0 BL) : validité pendant arrêt/burn-out, reconstitution du salaire de référence (Cour de cassation), délais (15 j + 15 j ouvrables DREETS), modèle lettre + lien `/calculateur-rupture-conventionnelle`.
- [x] **Guide + Option Syntec** : sélecteur 1-clic **"Convention Syntec (Cadre / ETAM)"** dans `RuptureSoldeCalculator.tsx` + guide `/guides/rupture-conventionnelle-syntec-cadre-etam-2026`.
- [x] **Guide + Option Net Imposable (`net imposable calcul` : 1 600 + 1 900 vol/m, KD 16–25 %, CPC $1.93)** : afficher une ligne **Net imposable estimé** (+ champ part patronale mutuelle €) dans `BrutNetCalculator.tsx` + guide `/guides/salaire-net-imposable-net-a-payer-mutuelle-csg-2026` (tableau **Net à payer vs Net imposable vs Montant Net Social CAF**).

### Vague 4 (J+14) — Temps partiel thérapeutique & Départ à la retraite
- [x] **Simulateur + Guide Temps partiel thérapeutique (`/calculateur-temps-partiel-therapeutique`)** : 0 outil en Page 1 (`travail-industrie.com` = 688 vis/m, 0 BL) + plafonds IJSS 2026 (1,4 SMIC).
- [x] **Mode Retraite + Guide (`/guides/solde-de-tout-compte-depart-retraite-indemnite-2026`)** : Semrush confirme `prime de départ à la retraite dans le privé simulateur` (4 400 vol/m) + `simulateur indemnité départ retraite gratuit` (2 900 vol/m, CPC $0.75). Ajouter le mode Départ/Mise à la retraite (Art. D1237-1) dans `RuptureSoldeCalculator.tsx`.

## 6. Vague 5 — Scaling Trafic (Blueprint `travail-industrie.com` : 0 → 130.4K/mois en 7 mois)

| Outil / Feature à créer | Volume / CPC (Semrush FR) | Trafic `travail-industrie.com` (0 BL) | Priorité |
| :--- | :--- | :--- | :--- |
| **Simulateur Prime d'activité 2026** (`/calculateur-prime-activite`) | **4 400+** (13K+ cluster) · KD 18 % · **CPC $4.48** | **10.8K / mois** (0 BL) | **#1 Scaling** `[x]` |
| **Simulateur APL 2026** (`/calculateur-apl`) | **135K + 74K** · **CPC $0.88** | **9.5K / mois** (0 BL) | **#2 Scaling** |
| **Calendriers "Dates de versement 2026"** (4 pages statiques : France Travail, Paie fonctionnaires, Agirc-Arrco, CNRACL) | Fort trafic récurrent mensuel | **~6.0K / mois** (0 BL) | **#3 Quick Win statique** |
| **Simulateur Arrêt Maladie IJSS** (`/calculateur-arret-maladie-ijss`) | Plafond 1,4 SMIC 2026 | **1.0K / mois** (0 BL) | **#4** |
| **Simulateur Saisie sur Salaire 2026** (`/calculateur-saisie-sur-salaire`) | Barème officiel par tranches | **816 / mois** (0 BL) | **#5** |
| **Calculateur Délai de Prévenance (Période d'essai)** | Art. L1221-25 (10 lignes JS) | **414 / mois** (0 BL) | **#6 Quick Win** |
| **Simulateur AAH et Salaire 2026** | 720 vol/m · KD 17 % · **CPC $2.09** | Niche faible concurrence | **#7 Bonus High-CPC** |

> **Écartés (ne pas perdre de temps)** : `calcul frais kilometrique` (Top 10 verrouillé DR 80–91 : `impots.gouv.fr`, `qonto.com`, `economie.gouv.fr`), `rupture conventionnelle btp` (<100 vol), `solde de tout compte décès` (<100 vol).

### Vague 5B — Silo Indépendants & Facturation (Backlog)
- [ ] **`/calculateur-marge-commerciale`** + guide pratique associé
- [ ] **`/calculateur-tva`** + guide pratique associé
- [ ] **`/generateur-facture-freelance`** + guide pratique associé

### Passe de sécurisation juridique & conformité
- [x] **Créer `src/components/ToolDisclaimer.tsx` et l'intégrer dans `src/App.tsx`** sous le calculateur actif (routes calculateurs uniquement, sans duplication dans `scripts/prerender-routes.ts`).
- [x] **Mettre à jour `src/components/PartnerCallout.tsx`** : badge `Lien partenaire · Publicité` + attributs forcés `rel="sponsored noopener noreferrer"` et `target="_blank"` sur tous les liens sortants affiliés.
- [x] **Renforcer `src/components/TrustPages.tsx`** : clause « Nature indicative des calculs & limitation de responsabilité » (non-affiliation État / URSSAF / CAF / impots.gouv.fr) dans `/mentions-legales` et mention explicite du traitement 100 % local + architecture prête pour une CMP conforme IAB TCF 2.2 dans `/politique-confidentialite`.

## 7. Checklist de Validation avant chaque Push GitHub

- [ ] `npm run lint` (`tsc --noEmit`) → **0 erreur TypeScript**.
- [ ] `npm run build` → génère `dist/` + **1 fichier `.html` plat pré-rendu par route (sans trailing slash)** : `dist/index.html` pour `/` et `dist/<route>.html` pour chaque sous-page (ex. `dist/calculateur-salaire-interim.html`, `dist/guides.html`, `dist/guides/<slug>.html`), contenant le bon `<title>` et `<link rel="canonical">`.
- [ ] `dist/sitemap.xml` (et `public/sitemap.xml` / `public/llms.txt`) à jour avec le nombre exact d'URLs sans trailing slash.
- [ ] Après déploiement Cloudflare Pages : vérifier 2 URLs en navigation privée (`Ctrl+U` afficher le code source HTML brut pour confirmer le prerendering) → soumettre `sitemap.xml` dans **Google Search Console** + demander indexation des nouvelles pages.