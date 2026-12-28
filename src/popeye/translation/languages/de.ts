import { type PopeyeLanguageTables, walkCodes, words } from './tables.ts';

export const DE: PopeyeLanguageTables = {
  begin: 'AnfangProblem',
  problemEnd: words(`EndeProblem WeiteresProblem`),
  twinEnd: words(`Zwilling NullStellung`),
  commands: words(
    `
    Bemerkung sForderung Autor Quelle Steine Bedingung Option Forderung
    Protokoll Titel LaTeX LaTeXSteine Auszeichnung PartieAnfangsStellung
    Forsyth
    `
  ),
  colours: words(`Weiss Schwarz Neutral TotalUnsichtbar`),
  attributes: words(
    `
    Koeniglich Kamikaze Paralysierend Chamaeleon Jigger Volage Beamtet
    HalbNeutral SprungbockFarbeWechselnd Proteisch Magisch Unschlagbar
    Patrouille Frischauf Bul Dob Anda AndaInvers AliceA AliceB
    `
  ),
  conditions: words(
    `
    Circe SpiegelCirce Madrasi Volage Hypervolage BichromesSchach
    MonochromesSchach Gitterschach KoeKo SchwarzerRandzueger
    WeisserRandzueger Leofamily ChinesischesSchach PatrouilleSchach
    PlatzwechselCirce Ohneschlag Immunschach SpiegelImmunschach
    KontaktGitter Imitator CavalierMajeur HaanerSchach ChamaeleonCirce
    CouscousCirce EquipollentsCirce FileCirce SchwarzerLaengstzueger
    SchwarzerKuerzestzueger WeisserLaengstzueger WeisserKuerzestzueger
    MagischeFelder Sentinelles TibetSchach DoppeltibetSchach DiagrammCirce
    Loch SchwarzerSchlagzwang WeisserSchlagzwang ReflektierendeKoenige
    TransmutierendeKoenige SchwarzerVerfolgungszueger
    WeisserVerfolgungszueger Duellantenschach CirceParrain OhneIUW
    SymmetrieCirce VogtlaenderSchach EinsteinSchach Bicolores NeuKoeko
    CirceClone AntiCirce SpiegelFileCirce AntipodenCirce SpiegelCirceclone
    AntiSpiegelCirce AntiDiagrammCirce AntiFileCirce AntiSymmetrieCirce
    AntiSpiegelFileCirce AntiAntipodenCirce AntiEquipollentsCirce
    FileImmunSchach DiagrammImmunSchach SpiegelFileImmunSchach
    SymmetrieImmunSchach AntipodenImmunSchach EquipollentsImmunSchach
    ReversesEinsteinSchach SuperCirce Degradierung NorskSjakk TraitorChess
    AndernachSchach WeissesZwangsfeld WeissesKonsequentesZwangsfeld
    SchwarzesZwangsfeld SchwarzesKonsequentesZwangsfeld ChamaeleonSchach
    BeamtenSchach GlasgowSchach AntiAndernachSchach FrischAufCirce
    VertikalesSpiegelCirce Isardam OhneSchach DiametralCirce UWnur RankCirce
    ExklusivSchach MarsCirce MarsSpiegelCirce PhantomSchach
    WeisserReflektierenderKoenig SchwarzerReflektierenderKoenig
    WeisserTransmutierenderKoenig SchwarzerTransmutierenderKoenig
    AntiEinsteinSchach SpiegelCouscousCirce SchwarzesKoeniglichesFeld
    WeissesKoeniglichesFeld BrunnerSchach PlusSchach AssassinCirce
    PatienceSchach RepublikanerSchach AusrottungsSchach ZentralSchach
    ActuatedRevolvingBoard MessignySchach Woozles BiWoozles Heffalumps
    BiHeffalumps UWFeldWeiss UWFeldSchwarz OhneWeissUW OhneSchwarzUW
    EiffelSchach SchwarzerUltraSchachZwang WeisserUltraSchachZwang
    ActuatedRevolvingCentre SchutzKoenige ZURZEITUNVERWENDET
    LinienChamaeleonSchach WeisserOhneSchlag SchwarzerOhneSchlag Aprilschach
    AlphabetischesSchach TurncoatCirce DoppelAgentenCirce AMU
    NurPartiesatzSteine MAFF OWU WeisseOszillierendeKoenige
    SchwarzeOszillierendeKoenige AntiKoenige AntiMarsCirce
    AntiMarsMalefiqueCirce AntiMarsAntipodeanCirce
    WeisserSuperTransmutierenderKoenig SchwarzerSuperTransmutierenderKoenig
    AntiSuperCirce UltraPatrouille TauschKoenige KoenigsDynastie SAT
    StrictSAT Take&MakeSchach SchwarzerSynchronZueger WeisserSynchronZueger
    SchwarzerAntiSynchronZueger WeisserAntiSynchronZueger Masand BGL
    SchwarzSchaecher Annanschach NormalBauern Elliuortap VaultingKings
    WeisserVaultingKing SchwarzerVaultingKing ProteischesSchach GenferSchach
    ChamaeleonVerfolgung AntiKoeko RochadeSchach Schlagschach Disparate
    Geisterschach Spukschach ProvokationSchach KaefigCirce Dummy Fussball
    KontraParrain KobulKoenige PlatzwechselRochade
    WeissesAlphabetischesSchach SchwarzesAlphabetischesSchach CirceTake&Make
    SuperDeckungen Wurmloecher MarinesSchach UltramarinesSchach NachHause
    AngesichtZuAngesicht RueckenAnRuecken WangeAnWange Chamaeleonsequenz
    AntiCloneCirce SnekSchach SnekZirkulaerSchach LetzterSchlag
    ArgentinischesSchach VerloreneSteine PartielleParalyse
    VertikaleSymmetrieCirce HorizontaleSymmetrieCirce
    VertikaleAntiSymmetrieCirce HorizontaleAntiSymmetrieCirce
    ImmuneVertikaleSymmetrie ImmuneHorizontaleSymmetrie LeseMajeste Rokagogo
    Breton Make&TakeSchach Punktspiegelung Nannaschach MasandVerallgemeinert
    Bolero BoleroInvers Influencer Rollentausch SchwarzerMaxDister
    SchwarzerMinDister WeisserMaxDister WeisserMinDister SerienSchlag
    DarkSide Leffie Pepo CASTSchach Bicaptures FuddledMen TransmissionMenace
    KraftTransfer MultiCaptures AntiDeckungen FrankfurtSchach Anda
    AndaInvers HalfInChess AllInChess MainlyInChess AliceSchach Immobilio
    PADSchach GefahrenCirce #C
    `
  ),
  extraConditions: words(`Laengstzueger UltraSchachZwang`),
  options: words(
    `
    Widerlegung Satzspiel WeissBeginnt Varianten Zugnummern StartZugnummer
    OhneWk Duplex OhneSk Drohung OhneDrohung Verfuehrung MaxLoesungen
    MaxFluchtFelder Suchen MehrereLoesungen KeineSymmetrie NichtTrivial
    HalteMattsetzendenStein EnPassant OhneBrett OhneKurzVarianten HalbDuplex
    NachSchluessel Intelligent MaxZeit KeineRochade Quodlibet
    StopNachKurzloesungen Pieps OhneGitter ZeichneGitter
    RochadenGegenseitigAusschliessend ZielIstEnde nichtpublizierteoption
    NullZuege BisZugnummer TrivialeFehlversucheUnterdruecken MattsIn1
    `
  ),
  twinnings: words(
    `
    versetze tausche Forderung SForderung hinzufuegen entferne ferner
    Drehung Bedingung Farbwechsel Spiegelung Verschiebung ersetze
    `
  ),
  variants: {
    circe: words(
      `
      RexInklusive RexExklusive Spiegel Assassin Diametral VertikalSpiegel
      Clone Chamaeleon Turncoat Couscous LetzterZug Equipollents Parrain
      ContraParrain Kaefig Reihe File Symmetrie VertikaleSymmetrie
      HorizontaleSymmetrie Diagramm Platzwechsel Antipoden Take&Make Super
      April Frischauf Calvet Cheylan Strikt Locker Vulkan Fallschirm Einstein
      ReversesEinstein NaechsterSchlag Schlagfeld
      `
    ),
    anticirce: words(`Calvet Cheylan`),
    lettered: words(`TypA TypB TypC TypD`),
    numbered: words(`Typ1 Typ2 Typ3`),
    sentinelles: words(
      `
      PionPropre PionAdvers PionNeutre MaximumSchwarz MaximumWeiss
      MaximumTotal ParaSentinelles Berolina
      `
    ),
    grid: words(
      `
      VertikalVerschieben HorizontalVerschieben DiagonalVerschieben Orthogonal
      Unregelmaessig GitterLinie
      `
    ),
    kobul: words(`Weiss Schwarz`),
    koeko: words(`Nachbar`),
    vaulting: words(`Transmutierende`),
    mummer: words(`exakt Ultra`),
    breton: words(`Advers Chromatisch PY`),
    cast: words(`Invers`),
    takeMake: words(`Absolut`)
  },
  walks: walkCodes(
    `
    DS S1 S2 S3 S4 SS 15 16 24 25 35 36 37 AL AM AN ER BB BS L B3 LA LH HL LC
    LS LL LJ BI BO B1 RS NR PF CA CR CH KL CT CY CB KG HK DA DE DL DG DT DR DU
    AD AE AQ RD ET KN EQ QE EK FA FR FE F GI PN GN GR GH GL G G2 G3 GB GU GY HA
    KA LK KO K KH S SH BH LE LI LO H MA AH AO ML MG MS MB MC MO OH OA MM EL NA
    ND N NH NL HN QF NE OK OR NO O PA B PO PR D OD QN HE RP RA RL RB T B2 TA TH
    HT TC TS TL TJ BU WF RO LR RH RN SA SR SO SE SC SI SK SP EI ST SB UH TR UU
    VA WA WE WR Z ZR ZH ZE
    `
  )
};
