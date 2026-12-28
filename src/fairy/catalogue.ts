/** Piece codes, names and conventional diagram glyphs from Popeye's English
 * manual and piecenam.txt. These are composition identities, not inferred moves.
 * https://github.com/thomas-maeder/popeye/blob/develop/py-engl.txt
 * https://github.com/thomas-maeder/popeye/blob/develop/piecenam.txt
 */
export interface FairyWalk {
  code: string;
  name: string;
  glyph?: string;
}

const WALK_LINE = /^(\S+) (.+?)(?: = (\S+))?$/;

function readWalk(line: string): FairyWalk {
  const [, code = '', name = '', glyph] = WALK_LINE.exec(line.trim()) ?? [];
  return glyph ? { code, name, glyph } : { code, name };
}

export const FAIRY_WALKS: readonly FairyWalk[] = `
  DS Diagonal Spiral Springer = N270
  S1 Diagonal Spiral Springer (1,1) = N90
  S2 Spiral Springer (2,0) = N90
  S3 Diagonal Spiral Springer (3,3) = N90
  S4 Spiral Springer (4,0) = N90
  SS Spiral Springer = N90
  15 1,5-leaper = B180
  16 1,6-leaper = Q270
  24 2,4-leaper = N270
  25 2,5-leaper = B90
  35 3,5-leaper = N270
  36 3,6-leaper = N90
  37 3,7-leaper = B90
  AL Alfil = B90
  AM Amazon = Q270
  AN Antelope = B90
  AR Archbishop = B180
  BP Berolina pawn = P180
  BS Berolina superpawn = P90
  B Bishop = B
  B3 Bishop bouncer
  BE Bishop eagle = B270
  BH Bishop hopper = B180
  LB Bishop locust
  BM Bishop moose = B90
  BW Bishop sparrow = B180
  BL Bishop-lion = B270
  BR Bishop/rook hunter = R270
  BI Bison
  BO Bob
  B1 Bouncer
  BK Bouncy knight = N90
  BN Bouncy nightrider = N90
  BT Boyscout = B180
  CA Camel = N270
  CR Camelrider = R270
  CH Camelrider hopper = R270
  C Cardinal = B90
  CT CAT = B90
  CY Charybdis
  CP Chinese pawn = P90
  CG Contra grasshopper
  HC ContraHamster
  DA Dabbaba = R90
  DO Dolphin
  DB Doublebishopper = B90
  DG Doublegrasshopper = R180
  DK Doublerookhopper = R90
  DR Dragon = N90
  DU Dummy = K270
  EA Eagle = R270
  EE Eagle equihopper
  EN Eagle nonstop equihopper
  EH Edgehog = Q270
  ET Elephant
  EM Empress = R180
  EQ Equihopper = Q90
  QE Equistopper
  EK Erlking = R90
  FA Faro = R270
  FR Fersrider
  FE Ferz = B270
  F Friend
  GI Giraffe = B270
  GT Girlscout = R90
  GN Gnu = B90
  GR Gnurider = N90
  GH Gnurider hopper = N270
  GL Gral
  G Grasshopper = Q180
  G2 Grasshopper-2
  G3 Grasshopper-3
  GF Greater leafhopper
  GE Greater treehopper
  GY Gryphon = B90
  HA Hamster = Q90
  KA Kangaroo = Q270
  KL Kangaroo lion
  KO Kao
  K King = K
  KH Kinghopper = Q90
  S Knight = N
  KP Knight hopper = N90
  LH Leaf hopper
  LE Leo = Q90
  LI Lion = Q270
  LO Loco = B270
  L Locust = Q90
  MA Mao = N90
  AH Mao hopper = N270
  AO Maorider = N90
  ML Maorider lion
  MG Marguerite
  MS Marine knight = N90
  MP Marine pawn = P90
  MH Marine ship = R90
  MO Moa = N270
  OH Moa hopper = N90
  OA Moarider = N270
  MM Moarider lion
  M Moose = Q270
  NA Nao
  ND Nereide = B180
  N Nightrider = N180
  NH Nightrider hopper = B90
  NL Nightrider lion
  LN Nightrider locust
  QF Non-stop equistopper
  NE Nonstop equihopper = Q90
  OK Okapi = B270
  OR Orix = Q270
  NO Orix (non-stop)
  O Orphan = C
  PA Pao = R270
  P Pawn = P
  PO Poseidon = K90
  PR Princess = B180
  Q Queen = Q
  QQ Querquisite
  QN Quintessence
  RT Rabbit
  RK Radial leaper = N90
  RA Rao = R180
  RB Reflecting bishop = B270
  PP Reverse pawn
  R Rook = R
  B2 Rook bouncer
  RE Rook eagle = R270
  RH Rook hopper = R180
  LR Rook locust
  RM Rook moose = R90
  RW Rook sparrow = R180
  RL Rook-lion = R270
  RR Rook/bishop hunter = R90
  BU Root-25-leaper = B180
  RF Root-50-leaper = R180
  RO Rose = R90
  LS Rose locust = N90
  RP Rose-hopper
  RN Rose-lion
  SA Saltador = N270
  SC Scarabeus
  SO Scorpion
  SE Senora = Q270
  SH Ship = R90
  SI Sirene = Q270
  SK Skylla
  SW Sparrow = N90
  SQ Squirrel = N90
  ST Sting = K180
  SP Superpawn = P270
  TH Tree hopper
  TR Triton = R270
  UU Ubiubi = N90
  VA Vao = B270
  WA Waran = R90
  WE Wazir = R180
  WR Wazirrider
  Z Zebra = N90
  ZR Zebrarider = N90
  ZH Zebrarider hopper = N90
  ZE Zebu = N90
`
  .trim()
  .split('\n')
  .map(readWalk);
