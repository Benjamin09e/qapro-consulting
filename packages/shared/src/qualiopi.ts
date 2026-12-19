export interface QualiopiCriterion {
  number: number;
  title: string;
  description: string;
}

export interface QualiopiIndicatorSeed {
  number: number;
  criterion: number;
  title: string;
  description: string;
  v10Changes: string;
  expectedProofs: string[];
  nonConformityRisks: string;
  cfaSpecific?: boolean;
}

export const QUALIOPI_CRITERIA: QualiopiCriterion[] = [
  {
    number: 1,
    title: 'Conditions d’information du public',
    description: 'Information accessible, exacte et à jour sur les prestations, délais, tarifs et résultats.',
  },
  {
    number: 2,
    title: 'Identification précise des objectifs',
    description: 'Analyse du besoin, objectifs opérationnels et évaluation des acquis.',
  },
  {
    number: 3,
    title: 'Adaptation aux publics bénéficiaires',
    description: 'Accueil, suivi pédagogique, accompagnement et prévention des ruptures.',
  },
  {
    number: 4,
    title: 'Adéquation des moyens pédagogiques et techniques',
    description: 'Locaux, équipements, ressources pédagogiques et encadrement.',
  },
  {
    number: 5,
    title: 'Qualification et développement des compétences',
    description: 'Maîtrise des compétences des formateurs et plan de développement.',
  },
  {
    number: 6,
    title: 'Inscription dans l’environnement professionnel',
    description: 'Veille légale, pédagogique et technologique, réseau socio-économique et handicap.',
  },
  {
    number: 7,
    title: 'Recueil et prise en compte des appréciations',
    description: 'Évaluation de la satisfaction, traitement des réclamations et amélioration continue.',
  },
];

export const QUALIOPI_INDICATORS_SEED: QualiopiIndicatorSeed[] = [
  {
    number: 1,
    criterion: 1,
    title: 'Information accessible sur les prestations',
    description: 'Diffuser une information publique accessible, détaillée et vérifiable sur les prestations proposées (prérequis, objectifs, durée, modalités, délais d’accès, tarifs, contacts, méthodes, évaluation, accessibilité PSH).',
    v10Changes: 'V10 renforce la traçabilité des mises à jour des fiches programmes et la transparence des frais annexes.',
    expectedProofs: ['Site web à jour', 'Plaquette / fiche programme datée', 'CGV et tarifs publics'],
    nonConformityRisks: 'Absence de délais d’accès ou d’accessibilité PSH sur le site vitrine.',
  },
  {
    number: 2,
    criterion: 1,
    title: 'Indicateurs de résultats adaptés',
    description: 'Diffuser des indicateurs de résultats chiffrés adaptés à la nature des prestations (taux de satisfaction, réussite, insertion, abandon).',
    v10Changes: 'V10 exige la mention de la période de référence et du périmètre exact des indicateurs publiés.',
    expectedProofs: ['Page résultats sur le site', 'Tableau de bord annuel daté', 'Méthode de calcul'],
    nonConformityRisks: 'Chiffres obsolètes (> 12 mois) ou sans effectif de référence.',
  },
  {
    number: 3,
    criterion: 1,
    title: 'Taux d’obtention des certifications (RNCP/RS)',
    description: 'Informer sur les taux d’obtention des certifications préparées et les possibilités de valider un ou des blocs de compétences.',
    v10Changes: 'Alignement avec les données France Compétences et mention des passerelles.',
    expectedProofs: ['Fiches RNCP/RS à jour', 'Taux de réussite publiés par session'],
    nonConformityRisks: 'Oubli de publication pour une certification active.',
  },
  {
    number: 4,
    criterion: 2,
    title: 'Analyse du besoin du bénéficiaire',
    description: 'Analyser le besoin du bénéficiaire en lien avec l’entreprise et/ou le financeur avant l’entrée en formation.',
    v10Changes: 'V10 demande une preuve horodatée du recueil de besoin préalable à la convention.',
    expectedProofs: ['Questionnaire d’analyse du besoin', 'Compte-rendu d’entretien préalable'],
    nonConformityRisks: 'Analyse réalisée après le démarrage de l’action.',
  },
  {
    number: 5,
    criterion: 2,
    title: 'Définition des objectifs opérationnels et évaluables',
    description: 'Définir des objectifs pédagogiques opérationnels et mesurables pour chaque action.',
    v10Changes: 'Cohérence stricte entre objectifs annoncés, déroulé et grille d’évaluation.',
    expectedProofs: ['Programme détaillé', 'Référentiel d’évaluation'],
    nonConformityRisks: 'Objectifs trop vagues ou non évalués en fin de parcours.',
  },
  {
    number: 6,
    criterion: 2,
    title: 'Contenus et modalités adaptés aux objectifs',
    description: 'Établir les contenus et modalités de mise en œuvre en adéquation avec les objectifs définis.',
    v10Changes: 'Justification des modalités distancielles ou hybrides (temps synchrone/asynchrone).',
    expectedProofs: ['Scénario pédagogique', 'Séquençage FOAD'],
    nonConformityRisks: 'Absence de séquençage détaillé pour le e-learning.',
  },
  {
    number: 7,
    criterion: 2,
    title: 'Adéquation des contenus aux certifications',
    description: 'Pour les actions certifiantes, vérifier l’adéquation des contenus aux compétences visées par la certification.',
    v10Changes: 'Cartographie explicite blocs de compétences / modules.',
    expectedProofs: ['Tableau de correspondance référentiel/programme'],
    nonConformityRisks: 'Écart non justifié avec le référentiel certificateur.',
  },
  {
    number: 8,
    criterion: 2,
    title: 'Positionnement et évaluation des acquis à l’entrée',
    description: 'Déterminer les procédures de positionnement et d’évaluation des acquis à l’entrée.',
    v10Changes: 'Traçabilité des dispenses ou adaptations suite au positionnement.',
    expectedProofs: ['Test de positionnement', 'Grille de niveau initial'],
    nonConformityRisks: 'Test identique sans adaptation du parcours.',
  },
  {
    number: 9,
    criterion: 3,
    title: 'Information des publics sur les conditions de déroulement',
    description: 'Informer les publics bénéficiaires des conditions de déroulement de la prestation (règlement intérieur, horaires, contacts).',
    v10Changes: 'Remise traçable avant le démarrage effectif.',
    expectedProofs: ['Livret d’accueil', 'Convocation', 'Accusé de réception'],
    nonConformityRisks: 'Livret d’accueil non remis ou non daté.',
  },
  {
    number: 10,
    criterion: 3,
    title: 'Adaptation de la prestation et accompagnement',
    description: 'Mettre en œuvre et adapter la prestation, l’accompagnement et le suivi aux publics bénéficiaires.',
    v10Changes: 'Suivi individualisé renforcé sur les parcours longs ou multimodaux.',
    expectedProofs: ['Feuilles d’émargement', 'Logs LMS', 'Comptes-rendus de suivi'],
    nonConformityRisks: 'Absence de preuves d’assiduité ou de suivi des absents.',
  },
  {
    number: 11,
    criterion: 3,
    title: 'Évaluation de l’atteinte des objectifs',
    description: 'Évaluer l’atteinte par les publics bénéficiaires des objectifs de la prestation.',
    v10Changes: 'Conservation des grilles corrigées et attestations de fin de formation.',
    expectedProofs: ['Évaluations à chaud des acquis', 'Attestations de réalisation'],
    nonConformityRisks: 'Confusion entre questionnaire de satisfaction et évaluation des acquis.',
  },
  {
    number: 12,
    criterion: 3,
    title: 'Engagement des bénéficiaires et prévention des ruptures',
    description: 'Décrire et mettre en œuvre les mesures pour favoriser l’engagement et prévenir les ruptures de parcours.',
    v10Changes: 'Protocole d’alerte formalisé dès la première absence non justifiée.',
    expectedProofs: ['Procédure de relance', 'Journal des interventions'],
    nonConformityRisks: 'Aucune trace d’action en cas d’abandon.',
  },
  {
    number: 13,
    criterion: 3,
    title: 'Alternance et articulation entreprise / organisme (CFA)',
    description: 'Pour les formations en alternance, assurer la coordination entre les périodes en organisme et en entreprise.',
    v10Changes: 'V10 renforce le suivi du livret d’apprentissage numérique.',
    expectedProofs: ['Livret d’apprentissage', 'Comptes-rendus de visite en entreprise'],
    nonConformityRisks: 'Visites tuteur non tracées.',
    cfaSpecific: true,
  },
  {
    number: 14,
    criterion: 3,
    title: 'Accompagnement socio-professionnel et citoyenneté (CFA)',
    description: 'Mettre en œuvre un accompagnement socio-professionnel, éducatif et relatif à l’exercice de la citoyenneté.',
    v10Changes: 'Preuves d’actions concrètes (ateliers, référent dédié).',
    expectedProofs: ['Programme d’accompagnement', 'Attestations d’ateliers'],
    nonConformityRisks: 'Actions uniquement déclaratives sans preuves.',
    cfaSpecific: true,
  },
  {
    number: 15,
    criterion: 3,
    title: 'Information des apprentis sur leurs droits et devoirs (CFA)',
    description: 'Informer les apprentis de leurs droits et devoirs en tant qu’apprentis et salariés et des règles applicables en matière de santé et sécurité.',
    v10Changes: 'Support remis et signé à l’entrée en CFA.',
    expectedProofs: ['Charte de l’apprenti', 'Support santé/sécurité'],
    nonConformityRisks: 'Absence de preuve de diffusion.',
    cfaSpecific: true,
  },
  {
    number: 16,
    criterion: 3,
    title: 'Présentation aux examens (CFA / Certifiant)',
    description: 'Veiller au respect des conditions de présentation des bénéficiaires à la certification.',
    v10Changes: 'Suivi exhaustif des inscriptions aux épreuves.',
    expectedProofs: ['Registre des inscriptions', 'Convocations aux examens'],
    nonConformityRisks: 'Candidats non inscrits dans les délais.',
  },
  {
    number: 17,
    criterion: 4,
    title: 'Locaux, équipements et moyens humains dédiés',
    description: 'Mettre à disposition ou s’assurer de l’existence de moyens humains et techniques adaptés et d’un environnement approprié.',
    v10Changes: 'Vérification documentaire des salles louées et des outils numériques.',
    expectedProofs: ['Baux / contrats de location', 'Inventaire matériel', 'ERP / sécurité'],
    nonConformityRisks: 'Absence de vérification de conformité des salles externes.',
  },
  {
    number: 18,
    criterion: 4,
    title: 'Coordination des intervenants internes et externes',
    description: 'Mobiliser et coordonner les différents intervenants internes et/ou externes.',
    v10Changes: 'Organigramme fonctionnel et réunions de coordination tracées.',
    expectedProofs: ['Organigramme', 'Comptes-rendus de réunion pédagogique'],
    nonConformityRisks: 'Aucun échange formalisé avec les sous-traitants.',
  },
  {
    number: 19,
    criterion: 4,
    title: 'Ressources pédagogiques mises à disposition',
    description: 'Mettre à disposition des ressources pédagogiques et permettre aux bénéficiaires de se les approprier.',
    v10Changes: 'Accessibilité numérique des supports.',
    expectedProofs: ['Supports de cours', 'Accès plateforme LMS'],
    nonConformityRisks: 'Supports obsolètes ou inaccessibles après la session.',
  },
  {
    number: 20,
    criterion: 4,
    title: 'Personnels dédiés à la mobilité et aux fonctions CFA',
    description: 'Disposer d’un personnel dédié à l’appui à la mobilité nationale et internationale (CFA).',
    v10Changes: 'Nomination explicite du référent mobilité.',
    expectedProofs: ['Fiche de poste référent mobilité', 'Supports d’information'],
    nonConformityRisks: 'Référent non identifié.',
    cfaSpecific: true,
  },
  {
    number: 21,
    criterion: 5,
    title: 'Détermination et mobilisation des compétences des intervenants',
    description: 'Déterminer, mobiliser et évaluer les compétences des différents intervenants internes et externes.',
    v10Changes: 'V10 exige des dossiers formateurs complets (CV, diplômes, habilitations) à jour.',
    expectedProofs: ['CV actualisés', 'Diplômes / certifications', 'Grille de sélection'],
    nonConformityRisks: 'Dossier sous-traitant incomplet.',
  },
  {
    number: 22,
    criterion: 5,
    title: 'Entretien et développement des compétences des personnels',
    description: 'Entretenir et développer les compétences des salariés et intervenants.',
    v10Changes: 'Plan de formation / veille individuelle tracé sur les 12 derniers mois.',
    expectedProofs: ['Plan de développement des compétences', 'Attestations de formation'],
    nonConformityRisks: 'Aucune action de montée en compétences sur l’année.',
  },
  {
    number: 23,
    criterion: 6,
    title: 'Veille légale et réglementaire',
    description: 'Réaliser une veille légale et réglementaire sur le champ de la formation professionnelle et en exploiter les enseignements.',
    v10Changes: 'V10 insiste sur l’impact concret de la veille (pas seulement des liens).',
    expectedProofs: ['Journal de veille', 'Actions correctives associées'],
    nonConformityRisks: 'Veille passive sans trace d’exploitation.',
  },
  {
    number: 24,
    criterion: 6,
    title: 'Veille sur les compétences, métiers et emplois',
    description: 'Réaliser une veille sur les évolutions des compétences, des métiers et des emplois dans ses secteurs d’intervention.',
    v10Changes: 'Mise à jour documentée des programmes suite à la veille.',
    expectedProofs: ['Notes de veille sectorielle', 'Historique des révisions de programmes'],
    nonConformityRisks: 'Programmes figés depuis plusieurs années.',
  },
  {
    number: 25,
    criterion: 6,
    title: 'Veille sur les innovations pédagogiques et technologiques',
    description: 'Réaliser une veille sur les innovations pédagogiques et technologiques permettant une évolution des prestations.',
    v10Changes: 'Intégration encadrée des outils numériques et d’IA pédagogique.',
    expectedProofs: ['Benchmarks outils', 'Tests pédagogiques'],
    nonConformityRisks: 'Absence de veille pédagogique distincte.',
  },
  {
    number: 26,
    criterion: 6,
    title: 'Mobilisation des expertises pour le handicap',
    description: 'Mobiliser les expertises, outils et réseaux nécessaires pour accueillir, accompagner/former ou orienter les publics en situation de handicap.',
    v10Changes: 'Référent handicap identifié et réseau actif (AGEFIPH, Cap Emploi, RHF).',
    expectedProofs: ['Nomination référent handicap', 'Annuaire partenaires', 'Registre d’adaptation'],
    nonConformityRisks: 'Référent handicap non formé ou réseau inexistant.',
  },
  {
    number: 27,
    criterion: 6,
    title: 'Conformité de la sous-traitance et du portage',
    description: 'S’assurer de la conformité de ses sous-traitants au regard du référentiel national qualité.',
    v10Changes: 'V10 renforce les obligations de contrôle sur les sous-traitants (contrat, NDA, qualité).',
    expectedProofs: ['Contrats de sous-traitance', 'NDA / Qualiopi du sous-traitant', 'Grille d’audit interne'],
    nonConformityRisks: 'Sous-traitance non encadrée ou sans NDA.',
  },
  {
    number: 28,
    criterion: 6,
    title: 'Réseaux socio-économiques et insertion (CFA / Période en entreprise)',
    description: 'Mobiliser des réseaux de partenaires socio-économiques pour co-construire l’ingénierie et favoriser l’insertion.',
    v10Changes: 'Preuves de partenariats actifs.',
    expectedProofs: ['Conventions partenaires', 'Comptes-rendus de comités'],
    nonConformityRisks: 'Partenariats purement théoriques.',
  },
  {
    number: 29,
    criterion: 6,
    title: 'Actions d’insertion et de poursuite d’études (CFA)',
    description: 'Développer des actions qui concourent à l’insertion professionnelle ou à la poursuite d’études.',
    v10Changes: 'Suivi post-formation formalisé.',
    expectedProofs: ['Enquêtes d’insertion', 'Ateliers CV / emploi'],
    nonConformityRisks: 'Absence de suivi des sortants.',
    cfaSpecific: true,
  },
  {
    number: 30,
    criterion: 7,
    title: 'Recueil des appréciations des parties prenantes',
    description: 'Recueillir les appréciations des bénéficiaires, financeurs, équipes pédagogiques et entreprises.',
    v10Changes: 'Recueil systématique auprès de toutes les parties prenantes concernées.',
    expectedProofs: ['Questionnaires à chaud et à froid', 'Enquêtes financeurs / formateurs'],
    nonConformityRisks: 'Seuls les stagiaires sont interrogés.',
  },
  {
    number: 31,
    criterion: 7,
    title: 'Traitement des difficultés, réclamations et aléas',
    description: 'Mettre en œuvre des modalités de traitement des difficultés rencontrées, des réclamations et des aléas.',
    v10Changes: 'Registre des réclamations même s’il est vierge, avec délai de réponse défini.',
    expectedProofs: ['Procédure de réclamation', 'Registre daté'],
    nonConformityRisks: 'Absence de registre ou de canal de réclamation.',
  },
  {
    number: 32,
    criterion: 7,
    title: 'Mesures d’amélioration continue',
    description: 'Mettre en œuvre des mesures d’amélioration à partir de l’analyse des appréciations et des réclamations.',
    v10Changes: 'Plan d’actions annuel piloté avec responsables et échéances.',
    expectedProofs: ['Plan d’amélioration continue', 'Bilans pédagogiques'],
    nonConformityRisks: 'Retours collectés mais jamais analysés.',
  },
  {
    number: 33,
    criterion: 1,
    title: 'Information sur l’accessibilité et les frais (CFA / Spécifique)',
    description: 'Informer sur les modalités d’accueil, les frais annexes, l’hébergement, la restauration et les aides financières mobilisables.',
    v10Changes: 'V10 étend la transparence des frais annexes et aides sur les supports publics.',
    expectedProofs: ['Rubrique vie pratique / aides', 'Grille des frais annexes'],
    nonConformityRisks: 'Frais cachés ou information absente.',
    cfaSpecific: true,
  },
];

export type SelfAssessmentAnswer = 'yes' | 'partial' | 'no' | 'na';

export interface CriterionScore {
  criterion: number;
  title: string;
  score: number; // 0-100
  answered: number;
  applicable: number;
  total: number;
}

export function computeSelfAssessmentScore(answers: Record<string, SelfAssessmentAnswer>): {
  overallScore: number;
  byCriterion: CriterionScore[];
} {
  const byCriterion: CriterionScore[] = QUALIOPI_CRITERIA.map((c) => {
    const indicators = QUALIOPI_INDICATORS_SEED.filter((i) => i.criterion === c.number);
    let points = 0;
    let applicable = 0;
    let answered = 0;

    for (const ind of indicators) {
      const ans = answers[String(ind.number)];
      if (!ans) continue;
      answered += 1;
      if (ans === 'na') continue;
      applicable += 1;
      if (ans === 'yes') points += 1;
      else if (ans === 'partial') points += 0.5;
    }

    const score = applicable > 0 ? Math.round((points / applicable) * 100) : 0;
    return {
      criterion: c.number,
      title: c.title,
      score,
      answered,
      applicable,
      total: indicators.length,
    };
  });

  const valid = byCriterion.filter((c) => c.applicable > 0);
  const overallScore =
    valid.length > 0
      ? Math.round(valid.reduce((acc, c) => acc + c.score, 0) / valid.length)
      : 0;

  return { overallScore, byCriterion };
}
