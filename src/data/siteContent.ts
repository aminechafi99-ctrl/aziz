export type PageRoute = 'home' | 'masterclass' | 'workshop';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  location: string;
  compensation: string;
  context: string;
  quote: string;
}

export interface PlacementItem {
  role: string;
  company: string;
  salary: string;
  category: 'Tech & Produit' | 'Conseil & Finance' | 'Opérations & RH';
}

export interface PackItem {
  number: string;
  code: string;
  name: string;
  tagline: string;
  objective: string;
  highlights: string[];
  details: string[];
  closing: string;
  recommended?: boolean;
}

export const SITE_CONFIG = {
  brandName: 'Aziz Chafi',
  regions: ['Canada', 'Maroc', 'France', 'Algérie', 'Tunisie'],
  multinationals: ['Salesforce', 'Oracle', 'Zoho', 'Nielsen'],
  consultation: {
    price: '150 CAD',
    duration: '1 heure',
    format: 'En ligne via Google Meet',
    deliverable: 'Plan stratégique immédiat',
    localization: 'Adapté à votre localisation',
    paymentOptions: ['Carte bancaire', 'Virement Interac', 'Réservation Google Calendar'],
  },
  masterclass: {
    dateLabel: '18 décembre 2026 · 12 h 00 · Toronto',
    dateShort: '18 décembre 2026',
    isoTarget: '2026-12-18T12:00:00-05:00',
    timezone: 'America/Toronto',
    price: '97 $ CAD',
    duration: '90 minutes en direct sur Google Meet',
    paymentNote: 'Paiement sécurisé via Stripe',
  },
  workshop: {
    title: 'The 60% to Market-Ready Experience',
    dateLabel: '18 décembre 2026 · 12 h 00 · America/Toronto',
    isoTarget: '2026-12-18T12:00:00-05:00',
    timezone: 'America/Toronto',
    price: '$290 CAD',
    paymentLabel: 'Paiement unique',
    paymentLabelEn: 'One-time payment',
    status: 'closed' as 'open' | 'closed',
    stripeUrl: '',
    closedMessage: 'Réservations indisponibles pour le moment.',
  },
};

export const SHARED_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'khalil',
    name: 'S. Khalil',
    role: 'Auditeur junior',
    location: 'Toronto',
    compensation: '105K CAD/an',
    context: 'Repositionnement ciblé et préparation entretiens sur le marché torontois',
    quote:
      "Avant l'accompagnement, mes candidatures restaient sans réponse malgré mon diplôme. En restructurant mon CV pour les ATS et en maîtrisant les codes d'entretien canadiens, j'ai décroché un poste d'auditeur junior à 105K à Toronto.",
  },
  {
    id: 'benhaddou',
    name: 'N. Benhaddou',
    role: 'Project Manager',
    location: 'Canada (signé avant arrivée)',
    compensation: '115K CAD/an',
    context: 'Préparation avant l’arrivée au Canada et stratégie marché caché',
    quote:
      "Grâce au travail effectué en parallèle de mon projet d'immigration, je n'ai pas eu à repartir de zéro. J'ai signé mon contrat de Project Manager à 115K avant même de poser le pied au Canada.",
  },
  {
    id: 'amrani',
    name: 'M. Amrani',
    role: 'Directeur en cybersécurité',
    location: 'Ottawa',
    compensation: '250K CAD/an',
    context: 'Positionnement exécutif, réseau décideurs et négociation salariale',
    quote:
      "L'approche terrain d'Aziz m'a permis de valoriser mon expérience internationale au niveau exécutif, d'accéder aux décideurs et de négocier une offre de directeur en cybersécurité à 250K à Ottawa.",
  },
];

export const HOME_CONTENT = {
  hero: {
    kicker: 'Résidence permanente + stratégie de carrière',
    title: '+100K après la RP',
    description:
      'Une approche structurée et différenciante pour obtenir ta résidence permanente et accéder à des emplois qualifiés au Canada.',
    presentation:
      'Aziz — 15+ ans en top management au sein de multinationales : Salesforce, Oracle, Zoho et Nielsen',
    metrics: [
      { value: '15+ ans', label: 'en multinationales' },
      { value: '100K–250K+', label: 'Fourchette ciblée' },
      { value: '50%+', label: 'Postes non publiés (marché caché)' },
      { value: '2-en-1', label: 'RP + Carrière' },
    ],
  },
  expertise: {
    eyebrow: 'Notre expertise',
    leaderName: 'Aziz Chafi',
    leaderTitle: 'Executive Career Strategist',
    items: [
      {
        number: '01',
        title: 'Coaching de carrière',
        description:
          'Accès à des emplois qualifiés & évolution (100K–250K+ selon profil et expérience)',
      },
      {
        number: '02',
        title: 'Candidatures',
        description: 'CV multiples & stratégie ATS (par rôle et industrie)',
      },
      {
        number: '03',
        title: 'Entretiens',
        description: 'Préparation & négociation (standards canadiens)',
      },
      {
        number: '04',
        title: 'Négociation & offre',
        description: 'Salaire, package & préparation au background check',
      },
      {
        number: '05',
        title: 'Études & certificats professionnels',
        description: 'Choix ciblé + insertion sur le marché',
      },
      {
        number: '06',
        title: 'Immigration',
        description: 'Résidence permanente (stratégie alignée carrière)',
      },
    ],
  },
  reality: {
    kicker: 'La réalité qu’on ne te dit pas',
    title: 'Tu peux immigrer… et tout perdre.',
    description:
      'Sans stratégie de carrière, tu risques tes économies, ton moral et des années dans des emplois qui ne te correspondent pas.',
    situations: [
      {
        number: '01',
        title: '200 CV, zéro réponse',
        description:
          "Les ATS filtrent ton CV en 6 secondes. Sans optimisation, tu n'existes pas.",
      },
      {
        number: '02',
        title: 'Qualifié, mal positionné',
        description:
          'Mauvais rôles, mauvaises industries. Tes compétences valent plus que ça.',
      },
      {
        number: '03',
        title: 'Marché caché invisible',
        description:
          '80% des postes ne sont jamais publiés. Sans réseau stratégique, tu passes à côté.',
      },
      {
        number: '04',
        title: 'Immigration sans plan carrière',
        description:
          "Les agences obtiennent ton visa. Personne ne prépare ta carrière avant l'arrivée.",
      },
    ],
    figuresSubtitle: 'La réalité en chiffres',
    figures: [
      {
        value: '6 sec',
        label: 'Filtrage ATS',
        detail: 'Temps moyen avant qu’un CV non adapté aux intitulés de postes canadiens soit écarté.',
      },
      {
        value: 'Intitulés',
        label: 'Décalage de titres',
        detail: 'Des titres internationaux traduits littéralement ne correspondent pas aux postes recherchés au Canada.',
      },
      {
        value: 'Sous-emploi',
        label: 'Nouveaux arrivants qualifiés',
        detail: 'Faute de positionnement marché, des profils diplômés acceptent des emplois loin de leur niveau réel.',
      },
      {
        value: '50% – 80%',
        label: 'Postes qualifiés non publiés',
        detail: 'Une large part des postes qualifiés circulent en interne et via le réseau stratégique avant publication.',
      },
    ],
  },
  costOfInaction: {
    kicker: 'Ce que personne ne te dit',
    title: 'Chaque mois sans stratégie te coûte plus que tu ne penses.',
    paragraphs: [
      "Des milliers de professionnels arrivent avec des diplômes et des économies. En 6 à 12 mois sans résultats, tout s'effondre.",
      'Une approche structurée et ciblée change radicalement ce délai — de plusieurs années à quelques mois.',
    ],
    metrics: [
      { label: 'Perte financière', value: '40K$+', tone: 'risk' as const },
      { label: 'Perte de temps', value: '2 à 3 ans', tone: 'risk' as const },
      { label: 'Approche structurée', value: '2 à 3 mois', tone: 'solution' as const },
    ],
  },
  uniqueApproach: {
    kicker: 'Une approche unique',
    title: 'Immigration + Carrière Élite. Une seule stratégie. Un seul objectif.',
    description:
      "Résidence permanente et stratégie de carrière, intégrées pour accélérer l'accès à des postes qualifiés dès l'arrivée.",
    pillars: [
      {
        title: 'Résidence Permanente Stratégique',
        subtitle: 'Stratégie RP alignée avec ton objectif de carrière',
        note: 'Inclut un accompagnement carrière dès le départ',
        points: [
          'Évaluation complète du profil',
          'Choix entre Entrée Express, PNP et programmes provinciaux',
          'Optimisation du score CRS',
          'Alignement du parcours d’immigration avec la carrière',
          'Évaluation réaliste des délais et options',
          'Préparation structurée avant l’arrivée au Canada',
        ],
      },
      {
        title: 'Coaching de Carrière Élite',
        subtitle:
          'Positionnement stratégique + accès à des postes qualifiés (100K–250K+ selon profil et expérience)',
        note: 'Exécution complète sur les standards du marché canadien',
        points: [
          'Analyse du profil et des compétences',
          'Identification des rôles et industries cibles',
          'Transfert de compétences et transition de rôle ou d’industrie',
          'CV multi-versions optimisés ATS & profil LinkedIn stratégique',
          'Préparation aux entretiens, accès au marché caché et candidatures par province',
          'Négociation salariale et préparation au background check',
        ],
      },
    ],
    closingStatement: 'Immigrer ne suffit pas. Le positionnement fait toute la différence.',
  },
  process: {
    kicker: 'Le processus',
    title: '4 étapes pour accéder à un poste qualifié',
    description:
      'Un processus structuré de coaching de carrière, intégrant le volet immigration pour les profils concernés.',
    steps: [
      {
        number: '01',
        title: 'Consultation Stratégique',
        description:
          '1h en ligne — point de départ de votre projet : carrière seule ou immigration + carrière.',
      },
      {
        number: '02',
        title: 'Positionnement',
        description:
          'Rôle cible, industries adaptées, repositionnement et transfert de compétences pour profils juniors, expérimentés ou en transition.',
      },
      {
        number: '03',
        title: 'Accès au Marché',
        description:
          'CV multi-versions optimisés ATS, LinkedIn stratégique, candidatures ciblées et accès au marché caché.',
      },
      {
        number: '04',
        title: 'Entretiens & Résultat',
        description:
          "Préparation aux entretiens, background check, négociation salariale et accompagnement jusqu'à la signature — intégration du volet immigration si nécessaire.",
      },
    ],
  },
  placements: {
    kicker: 'Postes obtenus par nos clients au sein de ces entreprises',
    title: 'Grâce à un coaching de carrière structuré et orienté marché',
    items: [
      {
        role: 'Directeur Cybersécurité',
        company: 'IBM',
        salary: '250K+ CAD/an + bonus',
        category: 'Tech & Produit',
      },
      {
        role: 'Management Consultant',
        company: 'Accenture',
        salary: '180K CAD/an + bonus',
        category: 'Conseil & Finance',
      },
      {
        role: 'Senior Finance Analyst',
        company: 'Deloitte',
        salary: '145K CAD/an',
        category: 'Conseil & Finance',
      },
      {
        role: 'Account Executive',
        company: 'Salesforce',
        salary: '135K CAD/an + commission',
        category: 'Tech & Produit',
      },
      {
        role: 'Program Manager',
        company: 'Shopify',
        salary: '125K CAD/an + equity',
        category: 'Tech & Produit',
      },
      {
        role: 'Marketing Manager',
        company: 'TELUS',
        salary: '118K CAD/an',
        category: 'Opérations & RH',
      },
      {
        role: 'Supply Chain Manager',
        company: 'Hydro-Québec',
        salary: '112K CAD/an + avantages',
        category: 'Opérations & RH',
      },
      {
        role: 'IT Project Manager',
        company: 'ArcelorMittal',
        salary: '110K CAD/an',
        category: 'Tech & Produit',
      },
      {
        role: 'Talent Acquisition Partner',
        company: 'Scotiabank',
        salary: '95K CAD/an',
        category: 'Opérations & RH',
      },
    ] as PlacementItem[],
    rangeLabel: 'Fourchette salariale : 100K – 250K+ CAD/an',
    rangeNote: 'Selon profil, expérience et industrie',
  },
  consultation: {
    kicker: 'Consultation Stratégique',
    title: 'Ce que vous obtenez lors de la consultation',
    description:
      '1 heure. Coaching de carrière seul ou résidence permanente + carrière. Une stratégie claire.',
    careerScope: {
      title: 'Coaching de Carrière',
      items: [
        'Analyse approfondie du profil',
        'Identification des blocages actuels',
        'Définition des rôles et industries cibles',
        'Stratégie de repositionnement',
        'Cartographie des compétences transférables',
        'Optimisation du CV pour les systèmes ATS',
        'Évaluation des entretiens et des soft skills',
      ],
    },
    rpScope: {
      title: 'Résidence Permanente (si applicable)',
      items: [
        'Analyse du profil d’immigration',
        'Choix du programme adapté',
        'Optimisation des points CRS',
        'Positionnement pour une invitation ITA',
        'Stratégie d’immigration personnalisée',
        'Alignement complet entre immigration et carrière',
      ],
    },
    afterTitle: "À l'issue de la consultation",
    outcomes: [
      {
        title: 'Autonomie',
        description:
          'Vous repartez avec une stratégie claire et directement applicable.',
      },
      {
        title: 'Accompagnement',
        description:
          "Stratégie déployée sur plusieurs séances via l'un de nos packs (coaching de carrière et/ou résidence permanente) — jusqu'à l'atteinte de votre objectif.",
      },
    ],
  },
  packs: {
    kicker: 'Nos packs',
    title: "Carrière Élite au Canada. Un système d'exécution stratégique.",
    description:
      'Choisissez selon votre priorité : préparer votre profil, décrocher des entretiens ou négocier votre prochaine offre.',
    items: [
      {
        number: '01',
        code: 'Pack 1',
        name: 'Positionnement et Préparation Marché',
        tagline: 'Structuration stratégique du profil et préparation au marché canadien',
        objective: 'Profil structuré et prêt à candidater efficacement',
        highlights: ['CV adaptés aux ATS', '3 séances de coaching'],
        details: [
          'Double CV optimisé ATS',
          'Repositionnement stratégique du profil',
          'Construction du discours professionnel',
          'Préparation du pitch d’entretien',
          'Audit complet du profil LinkedIn',
          'Méthode de candidature ciblée',
        ],
        closing:
          "3 séances structurées pour construire une base solide, un positionnement clair et une stratégie d'application efficace",
      },
      {
        number: '02',
        code: 'Pack 2',
        name: "Accès Marché et Génération d'Entretiens",
        tagline: "Exécution stratégique et génération d'entretiens réels",
        objective: 'Entretiens obtenus et pipeline actif de candidatures',
        highlights: ['Inclut le Pack 1', '5 à 10 candidatures ciblées', '6 séances de coaching'],
        details: [
          'Candidatures exécutées ensemble et adaptation fine du CV',
          'Stratégie multi-provinces et activation du marché caché',
          'Structuration d’un pipeline actif de candidatures',
          'Simulation d’entretiens aux standards canadiens',
          'Optimisation LinkedIn, gestion des références et repositionnement',
          'Orientation études et certificats professionnels si nécessaire',
        ],
        closing:
          '6 séances en "learning by doing" : exécution ensemble, application entre les séances, puis correction et ajustement continus jusqu\'à l\'obtention d\'entretiens',
        recommended: true,
      },
      {
        number: '03',
        code: 'Pack 3',
        name: 'Signature du Contrat',
        tagline: "Stratégie avancée jusqu'à signature du contrat",
        objective: 'Offre signée et prise de poste validée',
        highlights: [
          'Inclut tous les packs',
          'Négociation salariale',
          'Accompagnement jusqu’à la signature',
        ],
        details: [
          'Jusqu’à 100 candidatures ciblées',
          'Accès avancé au marché caché et networking par industrie',
          'Coaching complet des entretiens et des étapes finales',
          'Préparation au background check et validation finale',
          'Négociation salariale et package global',
          'Comparaison des offres et accompagnement à la prise de décision',
        ],
        closing:
          'Accompagnement en "learning by doing" jusqu\'à l\'obtention d\'une offre signée',
      },
    ] as PackItem[],
    hesitationTitle: 'Vous hésitez entre deux packs ?',
    hesitationText:
      'Accès direct via le coaching de carrière — ou intégration via la résidence permanente, avec un accompagnement carrière structuré dès le départ.',
  },
  executiveBio: {
    kicker: 'Parcours Exécutif',
    name: 'Aziz Chafi',
    role: 'Vice-Président — Stratégie de Carrière & Immigration',
    background:
      "15+ ans d'expérience en top management au sein de multinationales, avec un parcours multi-industries.",
    companies: ['Salesforce', 'Oracle', 'Nielsen', 'Zoho'],
    impact: [
      {
        value: 'VP régional',
        label: "Pilotage d'équipes en Amérique du Nord, croissance & performance business",
      },
      {
        value: '250+',
        label: 'équipes accompagnées',
      },
      {
        value: '1 000+',
        label: 'professionnels coachés',
      },
    ],
    approach:
      '"Learning by doing" — une approche concrète, construite dans l\'exigence des multinationales, orientée vers l\'exécution, la performance et la transformation réelle.',
  },
  faqs: [
    {
      question: "En quoi votre programme est-il différent d'une agence classique ?",
      answer:
        "Les agences classiques s'arrêtent à l'obtention du visa ou de la résidence permanente. Notre approche 2-en-1 intègre dès le départ votre positionnement professionnel, l'optimisation ATS, l'accès au marché caché et la préparation aux entretiens canadiens pour vous permettre de viser un poste qualifié dès votre arrivée.",
    },
    {
      question: 'Je suis au Maghreb ou en Europe, est-ce que ce programme est pour moi ?',
      answer:
        "Oui. Nous accompagnons des professionnels basés au Maroc, en France, en Algérie, en Tunisie et au Canada. Toutes les séances se déroulent en ligne via Google Meet, avec une stratégie adaptée à votre fuseau horaire, votre localisation et votre calendrier d'arrivée.",
    },
    {
      question:
        "Est-ce que ce programme est pour moi si je suis déjà au Canada ou avant d'immigrer ?",
      answer:
        "Les deux. Avant d'immigrer, nous alignons votre projet de résidence permanente avec votre stratégie de carrière afin de préparer le marché en amont. Si vous êtes déjà au Canada, nous travaillons directement sur votre repositionnement, vos candidatures et vos entretiens.",
    },
    {
      question:
        'Je suis au Canada et je cherche un emploi, ou je veux évoluer ou changer de carrière. Puis-je bénéficier du programme ?',
      answer:
        "Tout à fait. Vous pouvez accéder directement aux packs de coaching de carrière seuls — sans volet immigration — pour accélérer votre recherche d'emploi, viser une évolution vers un poste à 100K–250K+ ou réussir une transition de rôle ou d'industrie.",
    },
    {
      question:
        'Le coaching carrière se fait-il en parallèle avec la RP ? Puis-je réserver juste une séance ?',
      answer:
        "Oui, le coaching carrière peut être déployé en parallèle de votre démarche de résidence permanente. Vous pouvez également commencer par réserver uniquement la Consultation Stratégique d'une heure (150 CAD), puis décider de continuer en autonomie ou via un pack d'accompagnement.",
    },
    {
      question: "Le Pack 1 est-il vraiment offert avec l'immigration ?",
      answer:
        "Oui. Dans le cadre de notre package Résidence Permanente + Carrière, le Pack 1 (Positionnement et Préparation Marché) est inclus dès le départ afin que votre profil professionnel soit structuré en parallèle de votre dossier d'immigration.",
    },
    {
      question:
        'Combien coûte la consultation initiale ? Ce prix est-il déduit si je prends un package ?',
      answer:
        'La consultation coûte CAD 150. Si vous prenez un package immigration + coaching carrière, ce montant est déduit automatiquement.',
    },
    {
      question: "Est-ce que j'ai besoin d'expérience canadienne pour réussir ?",
      answer:
        "Non. Ce que les employeurs canadiens recherchent avant tout, c'est votre capacité à traduire vos réalisations internationales dans les standards, le vocabulaire et les attentes du marché local. C'est précisément l'objet du repositionnement et du transfert de compétences.",
    },
    {
      question: 'Quel salaire puis-je viser au Canada ?',
      answer:
        "La fourchette ciblée se situe entre 100K et 250K+ CAD/an, selon votre profil, votre niveau d'expérience, votre fonction et votre industrie. Lors de la consultation stratégique, nous définissons une cible réaliste basée sur le marché canadien actuel.",
    },
    {
      question:
        'Puis-je utiliser ce programme si je veux travailler dans un autre pays que le Canada ?',
      answer:
        "Le programme est spécifiquement calibré pour le marché nord-américain et les standards corporatifs canadiens. Toutefois, les méthodologies de repositionnement, d'optimisation ATS, de marché caché et de négociation restent applicables à d'autres marchés internationaux anglophones et francophones.",
    },
    {
      question: 'Comment puis-je payer la consultation ou les services ?',
      answer:
        "Les paiements sont adaptés à votre localisation : par carte bancaire internationale (Visa / Mastercard), par virement Interac au Canada, ou selon les modalités convenues lors de la confirmation de votre créneau via Google Calendar.",
    },
  ] as FaqItem[],
  booking: {
    title: 'Prêt à lancer ta carrière au Canada ?',
    description:
      'La consultation stratégique est le point de départ pour votre Coaching de Carrière ou votre pack RP + Carrière',
  },
};

export const MASTERCLASS_CONTENT = {
  hero: {
    eyebrow: 'Décrocher un poste qualifié au Canada',
    statHighlight: '+ 100K',
    title: 'Canadian — Le Blueprint',
    description:
      'Positionne ton expérience, cible les bons postes et prépare tes entretiens pour le marché canadien.',
    host: 'Animée par Aziz Chafi',
    countdownLabel: 'La session commence dans',
  },
  program: {
    kicker: 'Programme — Ce que tu vas apprendre',
    title: '5 piliers exécutables pour le marché canadien',
    description: "90 minutes. Du concret, du système, de l'exécutable. Rien d'autre.",
    modules: [
      {
        number: '01',
        title: 'Décoder le marché canadien — ce que les recruteurs ne disent jamais',
        description:
          "Les codes non écrits du marché canadien. Ce qui fait qu'un profil est retenu ou écarté en moins de 30 secondes — vu de l'intérieur, après 15 ans dans des postes de top management.",
      },
      {
        number: '02',
        title: 'Repositionner ton profil pour les postes à +100K',
        description:
          'Transformer un parcours international en narration qui percute les décideurs canadiens. CV, LinkedIn, discours professionnel — tout aligné avec les attentes du marché.',
      },
      {
        number: '03',
        title: "Accéder aux opportunités avant qu'elles soient publiées",
        description:
          '50% des postes ne sont jamais affichés. Les frameworks exacts pour accéder au marché caché — réseau stratégique, approche directe, contacts décideurs.',
      },
      {
        number: '04',
        title: "Maîtriser l'entretien corporate canadien",
        description:
          "Les structures de réponse attendues, les pièges comportementaux — et comment se positionner comme le candidat qui s'impose, pas qui supplie.",
      },
      {
        number: '05',
        title: 'Négocier ton salaire avec autorité',
        description:
          'La méthode exacte pour décrocher 10K à 20K de plus — sur le même poste, avec le même profil. Ce que font les meilleurs candidats que les autres ne font pas.',
      },
    ],
  },
  beliefs: {
    kicker: 'Pour qui — Ce que tu crois peut-être, et ce qu’il en est vraiment',
    title: 'Ce qui bloque les professionnels qualifiés',
    description:
      'Ces 4 convictions freinent des centaines de professionnels chaque jour. Reconnais-toi.',
    items: [
      {
        number: '01',
        myth: "Mon niveau de langue m'empêche de viser des postes à 6 chiffres.",
        reality:
          "Tu te censures avant même de postuler. Tu attends d'être prêt — et tu perds des mois.",
      },
      {
        number: '02',
        myth: "Mon expérience à l'étranger ne compte pas au Canada.",
        reality:
          'Tu acceptes des postes en dessous de ta valeur parce que tu penses devoir repartir de zéro.',
      },
      {
        number: '03',
        myth: 'Sans réseau local, les portes resteront fermées pour moi.',
        reality:
          'Tu envoies des CVs dans le vide. Tu attends une réponse qui ne vient pas.',
      },
      {
        number: '04',
        myth: 'Je dois accepter la première offre sinon je risque de la perdre.',
        reality:
          'Tu laisses des milliers de dollars sur la table. Par peur. Par manque de méthode.',
      },
    ],
  },
  host: {
    kicker: 'Qui anime cette Masterclass',
    title: "15 ans à l'intérieur. Maintenant, je t'ouvre les portes.",
    text: "Ingénieur. MBA. 15+ ans en top management dans les multinationales les plus exigeantes d'Amérique du Nord — Salesforce, Oracle, Nielsen. J'ai dirigé des équipes haute performance dans des environnements corporatifs complexes, accompagné plus de 250 professionnels dans leur transformation de carrière, et coaché plus de 1 000 équipes en développement et en performance. Ce que je t'apporte ici, c'est le regard de quelqu'un qui a décidé — qui a recruté, évalué, sélectionné. Je sais exactement ce qui fait qu'un profil passe ou disparaît. Et je vais te le montrer, sans filtre.",
  },
  pricing: {
    kicker: 'Prochaine session et tarif',
    title: 'Réserve ta place pour le 18 décembre 2026',
    priceLabel: 'Tarif de la Masterclass — 97 $ CAD',
    durationLabel: '90 minutes en direct sur Google Meet',
    securityLabel: 'Paiement sécurisé via Stripe',
  },
  faqs: [
    {
      question: 'Quand a lieu la Masterclass ?',
      answer: 'La session se tient le 18 de chaque mois à midi, heure de Toronto.',
    },
    {
      question: 'Combien de temps dure la session ?',
      answer: 'Elle dure 90 minutes et se déroule en direct sur Google Meet.',
    },
    {
      question: 'Puis-je suivre la Masterclass avant d’arriver au Canada ?',
      answer:
        'Oui. Le programme aide aussi les professionnels à préparer leur recherche d’emploi avant leur arrivée.',
    },
  ] as FaqItem[],
};

export const WORKSHOP_CONTENT = {
  hero: {
    eyebrow: 'Exclusive live workshop',
    title: 'The 60% to Market-Ready Experience',
    leadStatement: "You Don't Need to Start From Zero.",
    subStatement: 'Discover Your Value. Close Your Gaps. Accelerate Your Career.',
    description:
      'En trois heures avec Aziz Chafi, identifiez vos compétences transférables, repérez les écarts à combler et construisez votre positionnement sur le marché canadien.',
  },
  credibility: [
    { value: '15+ ans', label: 'Expérience professionnelle en top management' },
    { value: '350+', label: 'Professionnels qualifiés accompagnés' },
    { value: 'Oracle · Salesforce · Nielsen · Zoho', label: 'Parcours en multinationales' },
    { value: '100K–250K+ CAD', label: 'Résultats clients observés sur le marché' },
  ],
  method60: {
    kicker: 'La méthode 60 %',
    title: 'From Existing Experience to Market Readiness.',
    description:
      'Identifiez les compétences que vous possédez déjà, comprenez leur valeur sur le marché et développez celles qui vous ouvriront de nouvelles opportunités.',
    segments: [
      {
        percent: '60%',
        label: 'Existing Experience & Transferable Skills',
        detail: 'Votre socle déjà acquis : réalisations, responsabilités et résolution de problèmes.',
      },
      {
        percent: '40%',
        label: 'Potential Skills Gap',
        detail: 'Les écarts ciblés à combler stratégiquement selon les exigences canadiennes.',
      },
      {
        percent: '100%',
        label: 'Market-Ready Target',
        detail: 'Un positionnement professionnel clair, crédible et aligné sur les postes visés.',
      },
    ],
    steps: [
      {
        number: '01',
        title: 'Discover Your Hidden Assets',
        description:
          'Recensez vos réalisations, les problèmes que vous savez résoudre et les responsabilités que vous avez déjà assumées.',
      },
      {
        number: '02',
        title: 'Identify Transferable Skills',
        description:
          'Traduisez vos compétences en exemples concrets, utilisables dans d’autres rôles et secteurs.',
      },
      {
        number: '03',
        title: 'Understand Market Requirements',
        description:
          'Comparez plusieurs offres canadiennes pour distinguer les exigences récurrentes des critères secondaires.',
      },
      {
        number: '04',
        title: 'Identify Your Skills Gaps',
        description:
          'Repérez les écarts qui comptent pour les postes que vous avez choisis.',
      },
      {
        number: '05',
        title: 'Develop Missing Competencies',
        description:
          'Priorisez des formations et des projets pratiques qui vous donnent des preuves de vos nouvelles compétences.',
      },
      {
        number: '06',
        title: 'Build Your Strategic Positioning',
        description:
          'Reliez vos acquis, vos preuves et votre plan de développement à un positionnement professionnel clair.',
      },
    ],
    disclaimer:
      'Ces pourcentages illustrent la méthode. Les compétences acquises et les écarts varient selon chaque participant et les postes visés.',
  },
  learningOutcomes: {
    kicker: 'Résultats d’apprentissage visés',
    title: 'From Uncertainty to Strategic Clarity.',
    before: [
      'Unclear career positioning',
      'Random job applications',
      'Underestimated experience',
      'Limited market knowledge',
      'Unstructured learning',
      'Lack of career direction',
      'Missed opportunities',
    ],
    after: [
      'Clearer professional positioning',
      'Targeted career opportunities',
      'Identified transferable skills',
      'Structured competency gap analysis',
      'Targeted learning priorities',
      'Professional development roadmap',
      'Strategic career execution',
    ],
  },
  curriculum: {
    kicker: 'Le programme',
    title: '180 Minutes. Real Work. Strategic Transformation.',
    description:
      'Sept modules pour mettre la méthode en pratique, des premiers exercices aux questions en direct.',
    totalMinutes: 180,
    modules: [
      {
        number: '01',
        title: 'Professional Identity & Hidden Assets',
        duration: '30 minutes',
        minutes: 30,
        description:
          'Identifier son identité professionnelle, ses actifs cachés, ses compétences transférables, ses réalisations et son avantage compétitif.',
        exercise: 'Professional Asset Mapping',
      },
      {
        number: '02',
        title: 'Canadian Market Intelligence',
        duration: '25 minutes',
        minutes: 25,
        description:
          'Comprendre les exigences du marché canadien, les secteurs, les fonctions, les intitulés de postes, les attentes des employeurs, les opportunités et les décisions des recruteurs.',
        exercise: 'Market Opportunity Mapping',
      },
      {
        number: '03',
        title: 'Strategic Career Positioning',
        duration: '30 minutes',
        minutes: 30,
        description:
          'Définir son positionnement principal et alternatif, les fonctions adjacentes, les possibilités de transition, sa proposition de valeur et les postes visés.',
        exercise: 'Target Role Selection',
      },
      {
        number: '04',
        title: 'Skills Mapping & Gap Analysis',
        duration: '30 minutes',
        minutes: 30,
        description:
          'Analyser des offres d’emploi, comparer son expérience aux exigences, repérer les compétences acquises et manquantes, puis prioriser les formations.',
        exercise: 'Transferable Skills Matrix',
      },
      {
        number: '05',
        title: 'Professional Branding & Market Readiness',
        duration: '25 minutes',
        minutes: 25,
        description:
          'Construire sa proposition de valeur et son discours, positionner son CV et son LinkedIn, et valoriser ses réalisations.',
        exercise: 'Professional Value Proposition',
      },
      {
        number: '06',
        title: '30/60/90-Day Career Roadmap',
        duration: '25 minutes',
        minutes: 25,
        description:
          'Définir ses objectifs, ses priorités, ses formations, ses projets pratiques, son réseau et sa stratégie de candidature.',
        exercise: 'Career Execution Roadmap',
      },
      {
        number: '07',
        title: 'Live Strategic Q&A',
        duration: '15 minutes',
        minutes: 15,
        description:
          'Questions en direct avec Aziz Chafi, clarification des méthodes, recommandations générales et prochaines étapes.',
        exercise: 'Direct Strategic Feedback',
      },
    ],
  },
  frameworks: {
    kicker: 'Cinq frameworks professionnels',
    title: "Don't Just Learn. Leave Equipped.",
    description: 'Les cinq outils sont inclus dans le Workshop.',
    items: [
      {
        number: '01',
        title: 'Target Role Profile',
        description:
          'Définir précisément vos postes cibles principaux et alternatifs selon les standards du marché canadien.',
      },
      {
        number: '02',
        title: 'Transferable Skills Matrix',
        description:
          'Organiser et traduire vos compétences transférables en preuves concrètes reconnues par les employeurs.',
      },
      {
        number: '03',
        title: 'Skills Gap Assessment',
        description:
          'Analyser les écarts réels entre votre profil actuel et les exigences récurrentes des postes ciblés.',
      },
      {
        number: '04',
        title: '30/60/90-Day Career Roadmap',
        description:
          'Planifier vos prochaines étapes : priorités de formation, projets pratiques, réseau et candidatures.',
      },
      {
        number: '05',
        title: 'Professional Positioning Statement',
        description:
          'Formuler une proposition de valeur professionnelle claire pour votre CV, LinkedIn et vos entretiens.',
      },
    ],
  },
  experience: {
    kicker: 'L’expérience',
    title: 'More Than a Training. A Strategic Working Session.',
    steps: [
      {
        number: '01',
        title: 'Prepare',
        description:
          'Préparez votre CV, votre profil LinkedIn et quelques exemples de postes qui vous intéressent.',
      },
      {
        number: '02',
        title: 'Discover',
        description:
          'Identifiez vos actifs cachés, vos compétences transférables et votre potentiel professionnel.',
      },
      {
        number: '03',
        title: 'Execute',
        description:
          'Appliquez les méthodologies, réalisez les exercices et construisez votre positionnement.',
      },
      {
        number: '04',
        title: 'Accelerate',
        description:
          'Définissez votre feuille de route et vos prochaines étapes professionnelles.',
      },
    ],
  },
  audience: {
    kicker: 'Pour qui',
    title: 'Designed for Ambitious Professionals.',
    description:
      'Ce workshop s’adresse aux professionnels qualifiés qui souhaitent accéder à des opportunités à la hauteur de leur expérience, de leurs qualifications et de leurs ambitions.',
    profiles: [
      'Skilled Newcomers',
      'Future Canadian Immigrants',
      'International Professionals',
      'Experienced Managers',
      'Career Transition Professionals',
      'Ambitious Job Seekers',
    ],
    sectorsTitle: 'Secteurs et fonctions',
    sectors: [
      'Engineering',
      'IT',
      'Finance',
      'Banking',
      'Sales',
      'Marketing',
      'Operations',
      'Human Resources',
      'Project Management',
      'Consulting',
      'Business Analysis',
      'Management',
    ],
  },
  positioning: {
    kicker: 'Positionnement',
    title: 'Your Experience Is Worth More Than You Think.',
    description:
      'Vous avez de l’expérience, des diplômes solides et des compétences recherchées. Pour les transformer en opportunités au Canada, il faut savoir identifier, positionner et communiquer votre valeur professionnelle.',
    closing: 'Stop Starting Over. Start Positioning Smarter.',
    problems: [
      'Unclear Positioning',
      'Hidden Experience',
      'Endless Applications',
      'Starting From Zero',
      'Wrong Learning Strategy',
      'Untapped Potential',
    ],
  },
  comparison: {
    kicker: 'Masterclass ou Workshop',
    title: 'Learning Is Important. Execution Changes Everything.',
    rows: [
      {
        criterion: 'Format & durée',
        masterclass: 'Séance de 90 minutes en direct',
        workshop: 'Session de travail pratique de 180 minutes en direct',
      },
      {
        criterion: 'Objectif principal',
        masterclass: 'Comprendre les stratégies et codes du marché canadien',
        workshop: 'Appliquer concrètement les méthodes sur votre propre profil',
      },
      {
        criterion: 'Exercices guidés',
        masterclass: 'Exemples commentés et blueprint stratégique',
        workshop: '6 exercices pratiques intégrés en direct + mise en application',
      },
      {
        criterion: 'Livrables & outils',
        masterclass: 'Blueprint stratégique +100K Canadian',
        workshop:
          'Analyse des compétences, positionnement, feuille de route 30/60/90 jours et 5 frameworks',
      },
      {
        criterion: 'Interaction',
        masterclass: 'Présentation structurée en direct',
        workshop: 'Travail guidé en groupe et 15 minutes de Q&A stratégique en direct',
      },
      {
        criterion: 'Tarif',
        masterclass: '97 $ CAD',
        workshop: '$290 CAD (Paiement unique)',
      },
    ],
  },
  speaker: {
    kicker: 'Votre intervenant',
    title: 'Learn From Experience. Not Just Theory.',
    name: 'Aziz Chafi',
    role: 'Executive Career Coach & Career Strategist',
    paragraphs: [
      'Ingénieur de formation et titulaire d’un MBA, Aziz Chafi possède plus de 15 ans d’expérience professionnelle, notamment dans des fonctions de management et de direction commerciale chez Oracle, Salesforce, Nielsen et Zoho.',
      'Son expertise repose sur une compréhension des attentes des entreprises, de l’évaluation des talents et des mécanismes de recrutement.',
      'Il a accompagné plus de 350 professionnels qualifiés dans leur positionnement et leur recherche d’opportunités à forte valeur ajoutée.',
    ],
  },
  testimonialsIntro: {
    kicker: 'Témoignages clients',
    title: 'Real People. Real Careers. Real Results.',
    description:
      'Expériences individuelles de clients d’Aziz Chafi. Voir les témoignages sur le site.',
  },
  booking: {
    kicker: 'Réservation',
    title: 'Invest in Your Next Career Move.',
    description:
      'Trois heures de travail en groupe avec Aziz Chafi, des exercices et cinq frameworks pour structurer votre prochaine étape professionnelle.',
    includedTitle: 'Everything included',
    included: [
      'Trois heures en direct sur Google Meet avec Aziz Chafi',
      'Sept modules structurés (180 minutes de travail réel)',
      'Exercices pratiques guidés tout au long de la session',
      'Analyse du marché canadien et lecture des exigences',
      'Cartographie des compétences transférables',
      'Définition de votre positionnement stratégique',
      'Analyse structurée des écarts de compétences (Skills Gap)',
      'Feuille de route professionnelle 30/60/90 jours',
      'Les cinq frameworks professionnels inclus',
      'Session de Q&A stratégique en direct',
    ],
  },
  faqs: [
    {
      question: 'Dois-je avoir une expérience canadienne ?',
      answer:
        "Non. La méthode 60 % est précisément conçue pour valoriser votre expérience internationale existante, identifier vos compétences transférables et cibler les écarts prioritaires pour le marché canadien.",
    },
    {
      question: 'Puis-je participer depuis l’extérieur du Canada ?',
      answer:
        "Oui. Le Workshop se déroule entièrement en ligne via Google Meet. Vous pouvez y participer depuis n'importe quel pays, y compris avant votre arrivée au Canada (horaire référence : America/Toronto).",
    },
    {
      question: 'Quelle est la différence entre la Masterclass et le Workshop ?',
      answer:
        "La Masterclass (90 minutes) présente les stratégies clés pour décoder le marché canadien et viser des postes à +100K. Le Workshop (180 minutes) est une session d'exécution pratique en groupe avec exercices guidés, analyse des compétences, positionnement, feuille de route 30/60/90 jours, cinq frameworks et Q&A en direct.",
    },
    {
      question: 'Dois-je préparer mon CV ?',
      answer:
        'Oui. Pour tirer pleinement parti des exercices en direct, il est recommandé de préparer votre CV actuel, votre profil LinkedIn ainsi que quelques offres de postes qui vous intéressent.',
    },
    {
      question: 'Le workshop est-il adapté à mon secteur ?',
      answer:
        'Oui. Les méthodologies et frameworks couvrent les fonctions et secteurs majeurs du marché canadien : Engineering, IT, Finance, Banking, Sales, Marketing, Operations, Human Resources, Project Management, Consulting, Business Analysis et Management.',
    },
    {
      question: 'Est-ce un accompagnement individuel ?',
      answer:
        "Non, le Workshop est une session de travail en groupe, en ligne via Google Meet. Pour un accompagnement individuel sur mesure, vous pouvez réserver une Consultation Stratégique ou l'un des packs de coaching individuel.",
    },
    {
      question: 'Quelle est la durée ?',
      answer:
        'Le Workshop dure trois heures (180 minutes), réparties en sept modules progressifs incluant les exercices pratiques et 15 minutes de questions-réponses en direct.',
    },
    {
      question: 'Quel est le tarif ?',
      answer:
        'Le tarif est de 290 dollars canadiens ($290 CAD) par participant, en paiement unique, incluant la session de trois heures en direct et les cinq frameworks professionnels.',
    },
    {
      question: 'Est-ce que le workshop garantit un emploi ?',
      answer:
        "Non. Le Workshop fournit une méthodologie structurée, des exercices pratiques et cinq frameworks professionnels pour clarifier votre positionnement, mais il ne garantit ni emploi ni niveau de rémunération.",
    },
  ] as FaqItem[],
  conclusion: {
    title: 'Your Experience Deserves Better Opportunities.',
    subtitle: 'Stop Starting Over. Start Positioning Smarter.',
    description:
      'Transformez votre expérience en avantage compétitif. Identifiez votre véritable potentiel et construisez une stratégie professionnelle à la hauteur de vos ambitions.',
    signature: 'Remember, with Aziz, careers rise with ease.',
  },
};
