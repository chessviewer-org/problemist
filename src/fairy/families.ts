import { FAIRY_WALKS } from './catalogue.ts';

const NAMED_FAMILIES = [
  { id: 'orthodox', label: 'Orthodox', codes: 'K Q R B S P' },
  { id: 'pawns', label: 'Pawns', codes: 'BP BS CP PP SP' },
  {
    id: 'leapers',
    label: 'Leapers',
    codes:
      '15 16 24 25 35 36 37 AL AN BI BU CA DA FE GI GN MA MO OK RF RK SQ WE Z ZE'
  },
  { id: 'riders', label: 'Riders', codes: 'N CR GR ZR AO OA FR WR' },
  { id: 'combined', label: 'Combined', codes: 'AM AR EM PR DR' },
  {
    id: 'hoppers',
    label: 'Hoppers',
    codes:
      'G G2 G3 CG DG DB DK KH KP BH RH NH CH GH AH OH ZH EQ NE EE EN QE QF KA TH LH GF GE EA BE RE M BM RM SW BW RW'
  },
  {
    id: 'lions',
    label: 'Lions & Chinese',
    codes: 'LI BL RL NL KL ML MM RN PA VA LE NA RA'
  },
  { id: 'locusts', label: 'Locusts', codes: 'L LB LR LN LS' },
  { id: 'bouncers', label: 'Bouncers', codes: 'B1 B2 B3 BK BN RB' },
  { id: 'spirals', label: 'Spirals & roses', codes: 'DS S1 S2 S3 S4 SS RO RP' },
  { id: 'marine', label: 'Marine', codes: 'SI TR ND MS MP MH PO' }
].map((family) => ({ ...family, codes: family.codes.split(' ') }));

const familyCodes = new Set(NAMED_FAMILIES.flatMap(({ codes }) => codes));

export const FAIRY_FAMILIES: readonly {
  id: string;
  label: string;
  codes: readonly string[];
}[] = [
  ...NAMED_FAMILIES,
  {
    id: 'other',
    label: 'Other',
    codes: FAIRY_WALKS.map(({ code }) => code).filter(
      (code) => !familyCodes.has(code)
    )
  }
];
