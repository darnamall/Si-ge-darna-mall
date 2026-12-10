import {
  AgentData,
  CameraPreset,
  DepartmentId,
  DepartmentInfo,
  HQApproval,
  HQReport,
  Vec3Tuple,
} from '../types/hq';

export const DEPARTMENTS: Record<DepartmentId, DepartmentInfo> = {
  reception: {
    id: 'reception',
    name: 'Réception & Atrium',
    subtitle: 'Accueil Principal DARNA MALL HQ',
    description:
      'Hall architectural en marbre émeraude et laiton doré accueillant partenaires, marchands VIP et flux visiteurs.',
    accentHex: '#D4AF37',
    kpis: [
      { label: 'Visiteurs du jour', value: '148' },
      { label: 'Partenaires accueillis', value: '14' },
      { label: 'Temps d’orientation', value: '1 min 20' },
    ],
    cameraPos: { x: 0, y: 12, z: 23 },
    cameraTarget: { x: 0, y: 1.0, z: 8.5 },
    doorWaypoint: { x: 0, y: 0, z: 4.4 },
    corridorWaypoint: { x: 0, y: 0, z: 0 },
    visitSpot: { x: -1.6, y: 0, z: 6.8 },
  },
  ceo: {
    id: 'ceo',
    name: 'Bureau du Directeur Général',
    subtitle: 'Suite Exécutive & Gouvernance',
    description:
      'Espace de commandement du Directeur Général pour la validation stratégique, l’arbitrage budgétaire et la supervision globale.',
    accentHex: '#D4AF37',
    kpis: [
      { label: 'Décisions validées', value: '27' },
      { label: 'Score opérationnel', value: '96,4 %' },
      { label: 'Agents actifs', value: '9 / 9' },
    ],
    cameraPos: { x: -2.2, y: 11, z: 2.5 },
    cameraTarget: { x: -2.2, y: 1.0, z: -8.5 },
    doorWaypoint: { x: 0, y: 0, z: -4.2 },
    corridorWaypoint: { x: 0, y: 0, z: 0 },
    visitSpot: { x: -2.0, y: 0, z: -7.2 },
  },
  marketing: {
    id: 'marketing',
    name: 'Département Marketing',
    subtitle: 'Croissance, Campagnes & Marque',
    description:
      'Pilotage des campagnes d’acquisition, calendrier éditorial, partenariats créateurs et promotions saisonnières DARNA MALL.',
    accentHex: '#10B981',
    kpis: [
      { label: 'ROAS campagnes', value: '4,6x' },
      { label: 'Trafic qualifié', value: '+31 %' },
      { label: 'Campagnes actives', value: '6' },
    ],
    cameraPos: { x: -12, y: 12.5, z: 18 },
    cameraTarget: { x: -10.5, y: 0.9, z: 7.0 },
    doorWaypoint: { x: -10.5, y: 0, z: 2.5 },
    corridorWaypoint: { x: -10.5, y: 0, z: 0 },
    visitSpot: { x: -8.8, y: 0, z: 6.4 },
  },
  analytics: {
    id: 'analytics',
    name: 'Département Analytics',
    subtitle: 'Données, Prix & Conversion',
    description:
      'Analyse temps réel des paniers, élasticité des prix, entonnoirs de conversion et prévisions de stock.',
    accentHex: '#34D399',
    kpis: [
      { label: 'Taux de conversion', value: '3,84 %' },
      { label: 'Panier moyen', value: '8 420 DA' },
      { label: 'Précision prédictive', value: '94,2 %' },
    ],
    cameraPos: { x: -13, y: 12.5, z: 3 },
    cameraTarget: { x: -11.0, y: 0.9, z: -7.0 },
    doorWaypoint: { x: -10.5, y: 0, z: -2.5 },
    corridorWaypoint: { x: -10.5, y: 0, z: 0 },
    visitSpot: { x: -9.0, y: 0, z: -6.5 },
  },
  support: {
    id: 'support',
    name: 'Département Support',
    subtitle: 'Relation Client & Marchands',
    description:
      'Assistance multicanale acheteurs, accompagnement des boutiques partenaires et résolution proactive des litiges.',
    accentHex: '#FBBF24',
    kpis: [
      { label: 'Satisfaction CSAT', value: '98,1 %' },
      { label: 'Délai 1re réponse', value: '42 sec' },
      { label: 'Tickets résolus', value: '312' },
    ],
    cameraPos: { x: 12, y: 12.5, z: 18 },
    cameraTarget: { x: 10.5, y: 0.9, z: 7.0 },
    doorWaypoint: { x: 10.5, y: 0, z: 2.5 },
    corridorWaypoint: { x: 10.5, y: 0, z: 0 },
    visitSpot: { x: 8.8, y: 0, z: 6.4 },
  },
  operations: {
    id: 'operations',
    name: 'Salle des Opérations',
    subtitle: 'Coordination, Logistique & Qualité',
    description:
      'Supervision de la chaîne logistique, contrôle qualité catalogue, SLA livraisons et coordination stratégique inter-pôles.',
    accentHex: '#D4AF37',
    kpis: [
      { label: 'Livraisons à l’heure', value: '97,4 %' },
      { label: 'Commandes suivies', value: '1 840' },
      { label: 'Conformité catalogue', value: '99,2 %' },
    ],
    cameraPos: { x: 5.5, y: 12.5, z: 3 },
    cameraTarget: { x: 5.4, y: 0.9, z: -7.0 },
    doorWaypoint: { x: 5.2, y: 0, z: -2.5 },
    corridorWaypoint: { x: 5.2, y: 0, z: 0 },
    visitSpot: { x: 3.4, y: 0, z: -5.2 },
  },
  meeting: {
    id: 'meeting',
    name: 'Grande Salle de Réunion',
    subtitle: 'Conseil Stratégique & Synchronisation',
    description:
      'Salle vitrée de conseil équipée d’un mur de projection exécutif et d’une table de conférence 10 places.',
    accentHex: '#D4AF37',
    kpis: [
      { label: 'Capacité', value: '10 places' },
      { label: 'Réunions aujourd’hui', value: '3' },
      { label: 'Décisions actées', value: '11' },
    ],
    cameraPos: { x: 14.5, y: 11.5, z: 3.5 },
    cameraTarget: { x: 12.2, y: 1.0, z: -7.0 },
    doorWaypoint: { x: 12.2, y: 0, z: -2.5 },
    corridorWaypoint: { x: 12.2, y: 0, z: 0 },
    visitSpot: { x: 12.2, y: 0, z: -4.4 },
  },
};

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Vue Globale',
    position: { x: 22, y: 21, z: 25 },
    target: { x: 0, y: 0.5, z: 0 },
  },
  {
    id: 'reception',
    label: 'Réception',
    departmentId: 'reception',
    position: DEPARTMENTS.reception.cameraPos,
    target: DEPARTMENTS.reception.cameraTarget,
  },
  {
    id: 'ceo',
    label: 'Bureau DG',
    departmentId: 'ceo',
    position: DEPARTMENTS.ceo.cameraPos,
    target: DEPARTMENTS.ceo.cameraTarget,
  },
  {
    id: 'marketing',
    label: 'Marketing',
    departmentId: 'marketing',
    position: DEPARTMENTS.marketing.cameraPos,
    target: DEPARTMENTS.marketing.cameraTarget,
  },
  {
    id: 'analytics',
    label: 'Analytics',
    departmentId: 'analytics',
    position: DEPARTMENTS.analytics.cameraPos,
    target: DEPARTMENTS.analytics.cameraTarget,
  },
  {
    id: 'support',
    label: 'Support',
    departmentId: 'support',
    position: DEPARTMENTS.support.cameraPos,
    target: DEPARTMENTS.support.cameraTarget,
  },
  {
    id: 'operations',
    label: 'Opérations',
    departmentId: 'operations',
    position: DEPARTMENTS.operations.cameraPos,
    target: DEPARTMENTS.operations.cameraTarget,
  },
  {
    id: 'meeting',
    label: 'Salle Réunion',
    departmentId: 'meeting',
    position: DEPARTMENTS.meeting.cameraPos,
    target: DEPARTMENTS.meeting.cameraTarget,
  },
];

// 10-seat positions around the Grand Conference Table at (+12.2, 0, -7.2)
// Seat 0 is reserved at the head for the CEO (North end), seats 1..9 for the 9 AI agents!
export const MEETING_SEATS: { pos: Vec3Tuple; yaw: number }[] = [
  // 1..4 on the West side of the table facing East (+X)
  { pos: { x: 10.65, y: 0, z: -9.0 }, yaw: Math.PI / 2 },
  { pos: { x: 10.65, y: 0, z: -7.7 }, yaw: Math.PI / 2 },
  { pos: { x: 10.65, y: 0, z: -6.4 }, yaw: Math.PI / 2 },
  { pos: { x: 10.65, y: 0, z: -5.1 }, yaw: Math.PI / 2 },
  // 5..8 on the East side of the table facing West (-X)
  { pos: { x: 13.75, y: 0, z: -9.0 }, yaw: -Math.PI / 2 },
  { pos: { x: 13.75, y: 0, z: -7.7 }, yaw: -Math.PI / 2 },
  { pos: { x: 13.75, y: 0, z: -6.4 }, yaw: -Math.PI / 2 },
  { pos: { x: 13.75, y: 0, z: -5.1 }, yaw: -Math.PI / 2 },
  // 9 at the South foot facing North (-Z)
  { pos: { x: 12.2, y: 0, z: -4.05 }, yaw: Math.PI },
];

export const INITIAL_AGENTS: AgentData[] = [
  {
    id: 'agent-amira',
    name: 'Amira Mansouri',
    role: 'Directrice Stratégie & Coordination',
    shortRole: 'Stratégie IA',
    homeDepartment: 'operations',
    currentDepartment: 'operations',
    deskLabel: 'Bureau 01 · Direction Ops',
    seatPos: { x: 4.2, y: 0, z: -9.62 },
    seatYaw: Math.PI,
    standPos: { x: 4.2, y: 0, z: -8.65 },
    meetingChairIndex: 0,
    behavior: 'working',
    currentActivityText: 'Synthèse des indicateurs trimestriels pour le DG',
    efficiency: 98,
    appearance: {
      skinColor: 0xdba987,
      hairColor: 0x1b1512,
      suitColor: 0x064e3b,
      accentColor: 0xd4af37,
      hairStyle: 'bun',
      hasGlasses: true,
    },
    tasks: [
      {
        id: 't-amira-1',
        title: 'Arbitrage roadmap T4 DARNA MALL',
        priority: 'haute',
        status: 'en_cours',
        progress: 78,
        dueLabel: 'Aujourd’hui, 17h00',
      },
      {
        id: 't-amira-2',
        title: 'Consolidation SLA inter-départements',
        priority: 'moyenne',
        status: 'en_cours',
        progress: 62,
        dueLabel: 'Demain, 11h00',
      },
    ],
    activities: [
      {
        id: 'act-a1',
        time: '09:14',
        action: 'A préparé le dossier d’approbation budget T4',
        department: 'operations',
      },
      {
        id: 'act-a2',
        time: '08:45',
        action: 'Briefing matinal avec le pôle Analytics',
        department: 'analytics',
      },
    ],
  },
  {
    id: 'agent-karim',
    name: 'Karim Benali',
    role: 'Responsable Marketing & Campagnes',
    shortRole: 'Lead Marketing',
    homeDepartment: 'marketing',
    currentDepartment: 'marketing',
    deskLabel: 'Bureau 02 · Marketing',
    seatPos: { x: -12.62, y: 0, z: 5.2 },
    seatYaw: -Math.PI / 2,
    standPos: { x: -11.65, y: 0, z: 5.2 },
    meetingChairIndex: 1,
    behavior: 'working',
    currentActivityText: 'Optimisation du ciblage campagne Maison & Déco',
    efficiency: 95,
    appearance: {
      skinColor: 0xc9926b,
      hairColor: 0x161414,
      suitColor: 0x13382c,
      accentColor: 0xe5c158,
      hairStyle: 'short',
    },
    tasks: [
      {
        id: 't-karim-1',
        title: 'Lancement campagne Collection Automne',
        priority: 'haute',
        status: 'en_cours',
        progress: 84,
        dueLabel: 'Aujourd’hui, 16h00',
      },
      {
        id: 't-karim-2',
        title: 'Négociation créateurs vitrine premium',
        priority: 'moyenne',
        status: 'en_cours',
        progress: 50,
        dueLabel: 'Jeudi',
      },
    ],
    activities: [
      {
        id: 'act-k1',
        time: '09:10',
        action: 'Soumission de la rallonge média +18 % pour approbation',
        department: 'marketing',
      },
      {
        id: 'act-k2',
        time: '08:30',
        action: 'Revue des créas vidéo haute conversion',
        department: 'marketing',
      },
    ],
  },
  {
    id: 'agent-sonia',
    name: 'Sonia Haddad',
    role: 'Spécialiste Contenu & Réseaux Sociaux',
    shortRole: 'Contenu & Social',
    homeDepartment: 'marketing',
    currentDepartment: 'marketing',
    deskLabel: 'Bureau 03 · Marketing',
    seatPos: { x: -12.62, y: 0, z: 9.5 },
    seatYaw: -Math.PI / 2,
    standPos: { x: -11.65, y: 0, z: 9.5 },
    meetingChairIndex: 2,
    behavior: 'working',
    currentActivityText: 'Planification des capsules vidéos marchands vedettes',
    efficiency: 93,
    appearance: {
      skinColor: 0xe4b899,
      hairColor: 0x2d1b12,
      suitColor: 0x1e3a34,
      accentColor: 0xf3e5ab,
      hairStyle: 'bob',
    },
    tasks: [
      {
        id: 't-sonia-1',
        title: 'Calendrier éditorial 30 jours',
        priority: 'moyenne',
        status: 'en_cours',
        progress: 71,
        dueLabel: 'Demain, 14h00',
      },
      {
        id: 't-sonia-2',
        title: 'Kit visuel partenaires Golden Mall',
        priority: 'basse',
        status: 'termine',
        progress: 100,
        dueLabel: 'Terminé',
      },
    ],
    activities: [
      {
        id: 'act-s1',
        time: '09:05',
        action: 'Publication de la sélection tendances hebdomadaire',
        department: 'marketing',
      },
    ],
  },
  {
    id: 'agent-youssef',
    name: 'Youssef El Amrani',
    role: 'Lead Data & Analytics',
    shortRole: 'Lead Analytics',
    homeDepartment: 'analytics',
    currentDepartment: 'analytics',
    deskLabel: 'Bureau 04 · Analytics',
    seatPos: { x: -12.62, y: 0, z: -5.2 },
    seatYaw: -Math.PI / 2,
    standPos: { x: -11.65, y: 0, z: -5.2 },
    meetingChairIndex: 3,
    behavior: 'working',
    currentActivityText: 'Modélisation du taux de conversion par catégorie',
    efficiency: 97,
    appearance: {
      skinColor: 0xc28a64,
      hairColor: 0x18181b,
      suitColor: 0x172522,
      accentColor: 0x34d399,
      hairStyle: 'parted',
      hasGlasses: true,
    },
    tasks: [
      {
        id: 't-youssef-1',
        title: 'Analyse cohortes acheteurs récurrents',
        priority: 'haute',
        status: 'en_cours',
        progress: 89,
        dueLabel: 'Aujourd’hui, 15h30',
      },
      {
        id: 't-youssef-2',
        title: 'Détection des abandons panier mobile',
        priority: 'haute',
        status: 'en_cours',
        progress: 64,
        dueLabel: 'Demain',
      },
    ],
    activities: [
      {
        id: 'act-y1',
        time: '09:16',
        action: 'A généré le rapport BI conversion mobile',
        department: 'analytics',
      },
    ],
  },
  {
    id: 'agent-nadia',
    name: 'Nadia Khelifi',
    role: 'Analyste Prix & Conversion',
    shortRole: 'Pricing & Data',
    homeDepartment: 'analytics',
    currentDepartment: 'analytics',
    deskLabel: 'Bureau 05 · Analytics',
    seatPos: { x: -12.62, y: 0, z: -9.5 },
    seatYaw: -Math.PI / 2,
    standPos: { x: -11.65, y: 0, z: -9.5 },
    meetingChairIndex: 4,
    behavior: 'working',
    currentActivityText: 'Calibration des seuils de remise dynamique',
    efficiency: 94,
    appearance: {
      skinColor: 0xdfb190,
      hairColor: 0x241610,
      suitColor: 0x0b3b2e,
      accentColor: 0xd4af37,
      hairStyle: 'bun',
    },
    tasks: [
      {
        id: 't-nadia-1',
        title: 'Matrice élasticité prix High-Tech',
        priority: 'haute',
        status: 'en_cours',
        progress: 74,
        dueLabel: 'Aujourd’hui, 18h00',
      },
    ],
    activities: [
      {
        id: 'act-n1',
        time: '08:52',
        action: 'Proposition d’ajustement tarifaire soumise au DG',
        department: 'analytics',
      },
    ],
  },
  {
    id: 'agent-tariq',
    name: 'Tariq Belkacem',
    role: 'Responsable Support Client',
    shortRole: 'Lead Support',
    homeDepartment: 'support',
    currentDepartment: 'support',
    deskLabel: 'Bureau 06 · Support',
    seatPos: { x: 12.62, y: 0, z: 5.2 },
    seatYaw: Math.PI / 2,
    standPos: { x: 11.65, y: 0, z: 5.2 },
    meetingChairIndex: 5,
    behavior: 'working',
    currentActivityText: 'Supervision des tickets prioritaires VIP',
    efficiency: 96,
    appearance: {
      skinColor: 0xb87e58,
      hairColor: 0x141414,
      suitColor: 0x16332b,
      accentColor: 0xfbbf24,
      hairStyle: 'short',
    },
    tasks: [
      {
        id: 't-tariq-1',
        title: 'Réduction délai traitement litiges < 2h',
        priority: 'haute',
        status: 'en_cours',
        progress: 91,
        dueLabel: 'Aujourd’hui',
      },
      {
        id: 't-tariq-2',
        title: 'Base de réponses automatisées FR/AR',
        priority: 'moyenne',
        status: 'en_cours',
        progress: 55,
        dueLabel: 'Vendredi',
      },
    ],
    activities: [
      {
        id: 'act-t1',
        time: '09:12',
        action: 'Résolution de 24 demandes express sans escalade',
        department: 'support',
      },
    ],
  },
  {
    id: 'agent-lina',
    name: 'Lina Toumi',
    role: 'Chargée Expérience Marchands',
    shortRole: 'Succès Marchands',
    homeDepartment: 'support',
    currentDepartment: 'support',
    deskLabel: 'Bureau 07 · Support',
    seatPos: { x: 12.62, y: 0, z: 9.5 },
    seatYaw: Math.PI / 2,
    standPos: { x: 11.65, y: 0, z: 9.5 },
    meetingChairIndex: 6,
    behavior: 'working',
    currentActivityText: 'Onboarding de 5 nouvelles boutiques partenaires',
    efficiency: 94,
    appearance: {
      skinColor: 0xe6be9e,
      hairColor: 0x382217,
      suitColor: 0x1c3d35,
      accentColor: 0xd4af37,
      hairStyle: 'bob',
      hasGlasses: true,
    },
    tasks: [
      {
        id: 't-lina-1',
        title: 'Vérification dossiers nouveaux vendeurs',
        priority: 'moyenne',
        status: 'en_cours',
        progress: 80,
        dueLabel: 'Aujourd’hui, 16h30',
      },
    ],
    activities: [
      {
        id: 'act-l1',
        time: '08:58',
        action: 'Formation catalogue envoyée à 5 marchands',
        department: 'support',
      },
    ],
  },
  {
    id: 'agent-mehdi',
    name: 'Mehdi Bouzid',
    role: 'Coordinateur Opérations & Logistique',
    shortRole: 'Ops & Logistique',
    homeDepartment: 'operations',
    currentDepartment: 'operations',
    deskLabel: 'Bureau 08 · Opérations',
    seatPos: { x: 4.2, y: 0, z: -5.42 },
    seatYaw: Math.PI,
    standPos: { x: 4.2, y: 0, z: -4.45 },
    meetingChairIndex: 7,
    behavior: 'working',
    currentActivityText: 'Suivi temps réel des tournées de livraison express',
    efficiency: 95,
    appearance: {
      skinColor: 0xc58e69,
      hairColor: 0x171412,
      suitColor: 0x0f2f27,
      accentColor: 0xd4af37,
      hairStyle: 'parted',
    },
    tasks: [
      {
        id: 't-mehdi-1',
        title: 'Rééquilibrage capacité transporteurs Centre',
        priority: 'haute',
        status: 'en_cours',
        progress: 68,
        dueLabel: 'Aujourd’hui, 15h00',
      },
    ],
    activities: [
      {
        id: 'act-m1',
        time: '09:08',
        action: 'Alerte préventive levée sur le hub Est',
        department: 'operations',
      },
    ],
  },
  {
    id: 'agent-rania',
    name: 'Rania Ziani',
    role: 'Contrôleuse Qualité & Conformité',
    shortRole: 'Qualité & Audit',
    homeDepartment: 'operations',
    currentDepartment: 'operations',
    deskLabel: 'Bureau 09 · Opérations',
    seatPos: { x: 6.42, y: 0, z: -7.8 },
    seatYaw: Math.PI / 2,
    standPos: { x: 5.55, y: 0, z: -7.8 },
    meetingChairIndex: 8,
    behavior: 'working',
    currentActivityText: 'Audit visuel et tarifaire des fiches produits',
    efficiency: 97,
    appearance: {
      skinColor: 0xd9a784,
      hairColor: 0x1c1310,
      suitColor: 0x114235,
      accentColor: 0xf3e5ab,
      hairStyle: 'bun',
      hasGlasses: true,
    },
    tasks: [
      {
        id: 't-rania-1',
        title: 'Audit conformité 450 nouvelles références',
        priority: 'moyenne',
        status: 'en_cours',
        progress: 86,
        dueLabel: 'Aujourd’hui, 17h30',
      },
    ],
    activities: [
      {
        id: 'act-r1',
        time: '09:02',
        action: 'Validation qualité de 128 fiches marchands',
        department: 'operations',
      },
    ],
  },
];

export const INITIAL_REPORTS: HQReport[] = [
  {
    id: 'rep-1',
    title: 'Performance Acquisition & ROAS — Semaine 49',
    department: 'marketing',
    authorId: 'agent-karim',
    authorName: 'Karim Benali',
    createdAt: 'Aujourd’hui · 09:00',
    summary:
      'Les formats carrousel Maison & Déco surperforme de +28 % l’objectif initial avec une baisse du coût d’acquisition de 14 %.',
    metrics: [
      { label: 'ROAS net', value: '4,6x' },
      { label: 'Clics qualifiés', value: '42 800' },
      { label: 'CPA moyen', value: '310 DA' },
    ],
  },
  {
    id: 'rep-2',
    title: 'Analyse Entonnoir Mobile & Abandon Panier',
    department: 'analytics',
    authorId: 'agent-youssef',
    authorName: 'Youssef El Amrani',
    createdAt: 'Aujourd’hui · 08:45',
    summary:
      'L’étape d’estimation des frais de livraison concentre 61 % des sorties sur Android. Une estimation précoce permettrait un gain estimé de +0,45 pt.',
    metrics: [
      { label: 'Conversion Android', value: '3,84 %' },
      { label: 'Potentiel gain', value: '+11,7 %' },
      { label: 'Panier moyen', value: '8 420 DA' },
    ],
  },
  {
    id: 'rep-3',
    title: 'Qualité Service Client & Onboarding Vendeurs',
    department: 'support',
    authorId: 'agent-tariq',
    authorName: 'Tariq Belkacem',
    createdAt: 'Hier · 18:20',
    summary:
      'Temps de première réponse maintenu sous la barre des 45 secondes sur 312 demandes. 18 nouvelles boutiques activées cette semaine.',
    metrics: [
      { label: 'CSAT global', value: '98,1 %' },
      { label: 'SLA respecté', value: '99,0 %' },
      { label: 'Nouveaux vendeurs', value: '18' },
    ],
  },
  {
    id: 'rep-4',
    title: 'Rapport Logistique Hub Centre & Conformité Catalogue',
    department: 'operations',
    authorId: 'agent-mehdi',
    authorName: 'Mehdi Bouzid',
    createdAt: 'Aujourd’hui · 08:15',
    summary:
      '97,4 % des colis livrés dans les délais. Recommandation de basculer 15 % du flux Est vers le partenaire Express Sud avant le pic du week-end.',
    metrics: [
      { label: 'Ponctualité', value: '97,4 %' },
      { label: 'Colis traités', value: '1 840' },
      { label: 'Taux litiges', value: '0,6 %' },
    ],
  },
];

export const INITIAL_APPROVALS: HQApproval[] = [
  {
    id: 'app-1',
    title: 'Rallonge budget campagne Automne VIP',
    description:
      'Réallocation budgétaire vers les créneaux soirée pour capter la hausse de trafic mobile sur la catégorie Décoration & Électroménager.',
    department: 'marketing',
    requestedById: 'agent-karim',
    requestedByName: 'Karim Benali',
    impact: '+24 % commandes estimées sur 10 jours',
    budgetOrMetric: '+180 000 DA',
    createdAt: 'Il y a 18 min',
    status: 'pending',
  },
  {
    id: 'app-2',
    title: 'Règle de remise dynamique paniers > 12 000 DA',
    description:
      'Livraison offerte automatique sur les paniers multi-boutiques éligibles afin de réduire l’abandon au checkout mobile.',
    department: 'analytics',
    requestedById: 'agent-nadia',
    requestedByName: 'Nadia Khelifi',
    impact: '+0,52 pt de conversion checkout',
    budgetOrMetric: 'Marge nette +3,1 %',
    createdAt: 'Il y a 42 min',
    status: 'pending',
  },
  {
    id: 'app-3',
    title: 'Activation du transporteur relais Express Sud',
    description:
      'Délestage de 15 % des expéditions vers le corridor Sud pour absorber le pic de commandes de fin de semaine.',
    department: 'operations',
    requestedById: 'agent-mehdi',
    requestedByName: 'Mehdi Bouzid',
    impact: 'Délai moyen réduit de 6h',
    budgetOrMetric: 'Coût neutre',
    createdAt: 'Il y a 1 h',
    status: 'pending',
  },
];

export const MEETING_TOPICS = [
  {
    id: 'weekly-sync',
    title: 'Comité Exécutif Hebdomadaire',
    topic: 'Revue des KPIs globaux, arbitrages budgétaires et priorités de la semaine.',
    agenda: [
      'Point Acquisition & ROAS (Marketing)',
      'Conversion Mobile & Pricing (Analytics)',
      'Capacité Livraison & SLA (Opérations & Support)',
    ],
  },
  {
    id: 'peak-readiness',
    title: 'Préparation Pic Promotionnel',
    topic: 'Synchronisation des campagnes, stocks marchands, support VIP et logistique.',
    agenda: [
      'Validation des offres phares',
      'Renforcement astreinte Support Marchands',
      'Plan de continuité transporteurs',
    ],
  },
  {
    id: 'merchant-quality',
    title: 'Comité Qualité & Expérience Marchands',
    topic: 'Amélioration de l’onboarding boutiques et réduction des retours produits.',
    agenda: [
      'Audit conformité fiches produits',
      'Analyse des motifs de retour',
      'Nouveaux standards visuels DARNA MALL',
    ],
  },
];

/**
 * Computes a collision-free path of 3D waypoints through doorways and the central corridor
 * from `from` (inside `fromDept`) to `to` (inside `toDept`).
 */
export function computeCorridorPath(
  from: Vec3Tuple,
  fromDept: DepartmentId,
  to: Vec3Tuple,
  toDept: DepartmentId
): Vec3Tuple[] {
  if (fromDept === toDept) {
    return [{ x: to.x, y: 0, z: to.z }];
  }

  const pts: Vec3Tuple[] = [];
  const startInfo = DEPARTMENTS[fromDept];
  const endInfo = DEPARTMENTS[toDept];

  // 1. Exit current room through its doorway
  pts.push({ ...startInfo.doorWaypoint });

  // 2. Step into central corridor node
  pts.push({ ...startInfo.corridorWaypoint });

  // 3. Walk along Z=0 East-West corridor if X differs
  if (Math.abs(startInfo.corridorWaypoint.x - endInfo.corridorWaypoint.x) > 0.3) {
    pts.push({ ...endInfo.corridorWaypoint });
  }

  // 4. Enter target room through its doorway
  pts.push({ ...endInfo.doorWaypoint });

  // 5. Walk to final target position inside room
  pts.push({ x: to.x, y: 0, z: to.z });

  // Deduplicate adjacent identical waypoints
  const filtered: Vec3Tuple[] = [];
  for (const p of pts) {
    const prev = filtered[filtered.length - 1];
    if (!prev || Math.hypot(prev.x - p.x, prev.z - p.z) > 0.25) {
      filtered.push(p);
    }
  }
  return filtered;
}
