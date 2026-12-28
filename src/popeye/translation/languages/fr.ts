import { type PopeyeLanguageTables, walkCodes, words } from './tables.ts';

export const FR: PopeyeLanguageTables = {
  begin: 'DebutProbleme',
  problemEnd: words(`FinProbleme asuivre`),
  twinEnd: words(`jumeau zeroposition`),
  commands: words(
    `
    remarque senonce auteur source pieces condition option enonce protocol
    titre LaTeX PiecesLaTeX prix PositionInitialePartie Forsyth
    `
  ),
  colours: words(`Blanc Noir Neutre TotalInvisible`),
  attributes: words(
    `
    Royale Kamikaze Paralysante Cameleon Jigger Volage Fonctionnaire
    DemiNeutre CouleurEchangeantSautoir Protee Magique Imprenable Patrouille
    Frischauf Bul Dob Anda AndaInverse AliceA AliceB
    `
  ),
  conditions: words(
    `
    Circe CirceMalefique Madrasi Volage Hypervolage Bichromatique
    Monochromatique Grille Koeko NoirBordCoup BlancBordCoup Leofamily
    Chinoises Patrouille CirceEchange SansPrises Immun ImmunMalefique
    ContactGrille Imitator CavalierMajeur Haan CirceCameleon CirceCouscous
    CirceEquipollents FileCirce NoirMaximum NoirMinimum BlancMaximum
    BlancMinimum CaseMagique Sentinelles Tibet DoubleTibet CirceDiagramme
    Trou NoirPriseForce BlancPriseForce RoisReflecteurs RoisTransmutes
    NoirPoursuite BlancPoursuite Duelliste CirceParrain SansIProm
    CirceSymetrique EchecsVogtlaender EchecsEinstein Bicolores KoekoNouveaux
    CirceClone AntiCirce FileCirceMalefique CirceAntipoden
    CirceCloneMalefique AntiCirceMalefique AntiCirceDiagramme AntiFileCirce
    AntiCirceSymetrique AntiFileCirceMalefique AntiCirceAntipoden
    AntiCirceEquipollents ImmunFile ImmunDiagramme ImmunFileMalefique
    ImmunSymmetrique ImmunAntipoden ImmunEquipollents ReversEchecsEinstein
    SuperCirce Degradierung NorskSjakk EchecsTraitor EchecsAndernach
    BlancCaseForce BlancCaseForceConsequent NoirCaseForce
    NoirCaseForceConsequent EchecsCameleon EchecsFonctionnaire EchecsGlasgow
    EchecsAntiAndernach FrischAufCirce CirceMalefiqueVerticale Isardam
    SansEchecs CirceDiametrale PromSeul RankCirce EchecsExclusif MarsCirce
    MarsCirceMalefique EchecsPhantom BlancRoiReflecteur NoirRoiReflecteur
    BlancRoiTransmute NoirRoiTransmute EchecsAntiEinstein
    CirceCouscousMalefique NoirCaseRoyal BlancCaseRoyal EchecsBrunner
    EchecsPlus CirceAssassin EchecsPatience EchecsRepublicains
    EchecsExtinction EchecsCentral ActuatedRevolvingBoard EchecsMessigny
    Woozles BiWoozles Heffalumps BiHeffalumps BlancCasePromotion
    NoirCasePromotion SansBlancPromotion SansNoirPromotion EchecsEiffel
    NoirUltraSchachZwang BlancUltraSchachZwang ActuatedRevolvingCentre
    ShieldedKings NONUTILISEACTUELLEMENT EchecsCameleonLigne BlancSansPrises
    NoirSansPrises EchecsAvril EchecsAlphabetiques CirceTurncoats
    CirceDoubleAgents AMU SingleBox MAFF OWU BlancRoisOscillant
    NoirRoisOscillant AntiRois AntiMarsCirce AntiMarsMalefiqueCirce
    AntiMarsAntipodeanCirce BlancSuperRoiTransmute NoirSuperRoiTransmute
    AntiSuperCirce UltraPatrouille RoisEchanges DynastieRoyale SAT StrictSAT
    Take&MakeEchecs NoirSynchronCoup BlancSynchronCoup NoirAntiSynchronCoup
    BlancAntiSynchronCoup Masand BGL NoirEchecs AnnanEchecs PionNormale
    Elliuortap VaultingKings BlancVaultingKing NoirVaultingKing EchecsProtee
    EchecsGeneve CameleonPoursuite AntiKoeko EchecsRoque QuiPerdGagne
    Disparate EchecsGhost EchecsHantes EchecsProvacateurs CirceCage Dummy
    Football ContraParrain RoisKobul EchangeRoque BlancEchecsAlphabetiques
    NoirEchecsAlphabetiques CirceTake&Make Supergardes TrousDeVer
    EchecsMarins EchecsUltramarins Retour FaceAFace DosADos JoueAJoue
    CameleonSequence AntiCloneCirce EchecsSnek EchecsSnekCirculaires
    DernierePrise EchecsArgentins PiecesPerdues ParalysePartielle
    CirceSymetriqueVerticale CirceSymetriqueHorizontale
    AntiCirceSymetriqueVerticale AntiCirceSymetriqueHorizontale
    ImmuneSymetriqueVerticale ImmuneSymetriqueHorizontale LeseMajeste
    Rokagogo Breton Make&TakeEchecs ReflexionCentrale AnnanEchecs
    MasandGeneralise Bolero BoleroInverse Influenceur EchangeRole
    NoirMaxDister NoirMinDister BlancMaxDister BlancMinDister SerieCapture
    DarkSide Leffie Pepo CASTEchecs Bicaptures FuddledMen TransmissionMenace
    TransfertPouvoir MultiCaptures Antigardes Francfort Anda AndaInverse
    HalfInChess AllInChess MainlyInChess Alice Immobilio PADechecs
    CirceDanger #C
    `
  ),
  extraConditions: words(`Maximum UltraSchachZwang`),
  options: words(
    `
    Defense Apparent ApparentSeul Variantes Trace Enroute SansRB Duplex
    SansRN Menace SansMenace Essais MaxSolutions MaxCasesFuites Search
    MultiSolutions NonSymetrique NonTrivial RetiensPieceMatante EnPassant
    SansEchiquier SansVariantesCourtes DemiDuplex ApresCle Intelligent
    MaxTemps SansRoquer Quodlibet FinApresSolutionsCourtes Bip SansGrille
    AjouteGrille RoquesMutuellementExclusifs ButEstFin optionnonpubliee
    CoupsVides JusquAuCoup TrivialEssaiSupprimer MatsEn1
    `
  ),
  twinnings: words(
    `
    deplacement echange enonce senonce ajoute ote enplus rotation condition
    CouleurEchange miroir translation remplace
    `
  ),
  variants: {
    circe: words(
      `
      RexInclusif RexExclusif Malefique Assassin Diametral MalefiqueVerticale
      Clone Chameleon Turncoats Couscous CoupDernier Equipollents Parrain
      ContraParrain Cage Rangee Colonne Symetrie VerticaleSymetrique
      HorizontaleSymetrique Diagramme Echange Antipodes Take&Make Super Avril
      Frischauf Calvet Cheylan Stricte Relache Volcanique Parachute Einstein
      ReversEinstein PriseProchaine CaseDePrise
      `
    ),
    anticirce: words(`Calvet Cheylan`),
    lettered: words(`TypeA TypeB TypeC TypeD`),
    numbered: words(`Type1 Type2 Type3`),
    sentinelles: words(
      `
      PionPropre PionAdvers PionNeutre MaximumNoir MaximumBlanc MaximumTotal
      ParaSentinelles Berolina
      `
    ),
    grid: words(
      `
      VerticalDecalage HorizontalDecalage DiagonalDecalage Orthogonale
      Irreguliere LigneGrille
      `
    ),
    kobul: words(`Blancs Noirs`),
    koeko: words(`Voisin`),
    vaulting: words(`Transmute`),
    mummer: words(`exact ultra`),
    breton: words(`Adverse Chromatique PY`),
    cast: words(`Invverse`),
    takeMake: words(`Absolu`)
  },
  walks: walkCodes(
    `
    CD N1 N2 N3 N4 CS 15 16 24 25 35 36 37 AL AM AN AR PB BS F B3 AF SF LF EF
    MF FL FC BI BO B1 CR NR BT CH CN SC CA CT CY PC SA HC DA DN DF DS DT DR PI
    AI AE AQ EH EL IM EA QA RE FA FS FE A GI GT G GN SG GL S S2 S3 SU SM GY HA
    KA KL KO R SR C SV SE LE LI LO L MA AS AO ML MG CM PM BM MO OS OA MM E NA
    NE N SN NL LN QF EQ OK OR NO O PA P PO PR D QQ QN LA CL RA FR PV T B2 AT ST
    LT ET MT TL TC BU CC RO LR RS RL SL SS SO DG BA SI SK M EC EP SP SB TR UU
    VA V VI VS Z ZN SZ ZE
    `
  )
};
