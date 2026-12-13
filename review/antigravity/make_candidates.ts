import { readFileSync, writeFileSync } from 'node:fs';

const raw = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'));
const base = raw[0].patch;

function clone<T>(x: T): T { return structuredClone(x); }
function merge(a: any, b: any): any {
  if (Array.isArray(b) || typeof b !== 'object' || b === null) return b;
  const o = { ...(a ?? {}) };
  for (const k of Object.keys(b)) o[k] = merge(a?.[k], b[k]);
  return o;
}

const safeOps = {
  ops: { fgFte: 4, rmPalletLocations: 800, fgPalletLocations: 1500, rmInspection: { Mango: true, 'Vitamin C': true } },
  sc: { components: { PET: { safetyStockWeeks: 1.8 } } },
};

const dropExp = {
  purchasing: { terms: { Mango: { quality: 'Poor', agreedReliability: 0.96 } } },
  sales: { customers: { Convi: { shelfLife: 0.68 } } },
};

const candidates = [
  { name: '0. CHOT (baseline)', obj: 'CHOT', seed: 'baseline', patch: clone(base) },
  {
    name: '1. CHOT + RM Inspection (Mango, VitC)',
    obj: 'ALT1', seed: 'Insp(M,V)',
    patch: merge(base, { ops: { rmInspection: { Mango: true, 'Vitamin C': true } } }),
  },
  {
    name: '2. SafeOps (Insp + fgFte4 + WH 800/1500 + PET SS 1.8) + giu thi nghiem',
    obj: 'ALT2', seed: 'SafeOps+Exp',
    patch: merge(base, safeOps),
  },
  {
    name: '3. SafeOps (Insp + fgFte4 + WH 800/1500 + PET SS 1.8) + bo 3 thi nghiem',
    obj: 'ALT3', seed: 'SafeOps-NoExp',
    patch: merge(merge(base, safeOps), dropExp),
  },
  {
    name: '4. Bo 3 thi nghiem (giu cac o khac nhu CHOT)',
    obj: 'ALT4', seed: 'CHOT-NoExp',
    patch: merge(base, dropExp),
  },
  {
    name: '5. SafeOps + giu E3b/E5/E6 + ha rieng SAVE SL 91%',
    obj: 'ALT5', seed: 'SafeOps+SAVE91',
    patch: merge(merge(base, safeOps), { sales: { customers: { SAVE: { serviceLevel: 0.91 } } } }),
  },
  {
    name: '6. CHOT + ha SL ca 3 khach xuong 91%',
    obj: 'ALT6', seed: 'CHOT+SL91',
    patch: merge(base, { sales: { customers: { Super: { serviceLevel: 0.91 }, Convi: { serviceLevel: 0.91 }, SAVE: { serviceLevel: 0.91 } } } }),
  },
];

writeFileSync('review/antigravity/candidates.json', JSON.stringify(candidates, null, 2));
console.log(`Wrote ${candidates.length} candidates to review/antigravity/candidates.json`);
