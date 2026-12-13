import fs from 'node:fs';

const s2 = JSON.parse(fs.readFileSync('review/antigravity/r2_data/opt_stage2_results.json', 'utf8')).savedPlans;
const s3 = JSON.parse(fs.readFileSync('review/antigravity/r2_data/opt_stage3_polished.json', 'utf8')).results;
const mainPlans = JSON.parse(fs.readFileSync('review/antigravity/r2_phuong_an.json', 'utf8'));

const cbPatch = mainPlans[1].patch;
const tcPatch = mainPlans[2].patch;

const tcNoTs = structuredClone(tcPatch);
tcNoTs.ops.bottlingLine = 'Swiss Fill 2';

const tcNoDl = structuredClone(tcPatch);
delete tcNoDl.sales.customers.Convi.orderDeadline;
delete tcNoDl.sales.customers.SAVE.orderDeadline;
tcNoDl.sales.customers.SAVE.serviceLevel = 0.96;

const cbNoSuperHeavy = structuredClone(cbPatch);
cbNoSuperHeavy.sales.customers.Super.promotionalPressure = 'None';

const cbNoTu = structuredClone(cbPatch);
delete cbNoTu.sales.customers.Super.tradeUnit;
delete cbNoTu.sales.customers.Convi.tradeUnit;

const refs = [
  {
    name: 'THAM KHẢO 1 (LOẠI: double-cut Squeeze 83%/VitC 86% + P=16 + đỏ sc-sl) — TS1 4ca 32.39%',
    patch: s3['5_TAN_CONG_4CA_ZERO_RED'].patch,
  },
  {
    name: 'THAM KHẢO 2 (LOẠI: 3 ca đỏ sc-sl 6 SKU + tăng ca 3.6h) — TS1 3ca 31.80%',
    patch: s3['6_TAN_CONG_3CA_MAX'].patch,
  },
  {
    name: 'THAM KHẢO 3 (LOẠI: tắt RM inspection Mango/VitC lợi ảo + 3 ca) — TS1 3ca stage2 31.10%',
    patch: s2['TAN_CONG_3CA_MAX'].patch,
  },
  {
    name: 'THAM KHẢO 4 (LOẠI: 3 ca đỏ sc-sl 6 SKU + tăng ca 4.3h) — SF2 3ca 30.86%',
    patch: s3['4_CAN_BANG_3CA'].patch,
  },
  {
    name: 'THAM KHẢO 5 (Biến thể TẤN CÔNG giữ deadline gốc, dùng TS1 4ca, 0 đỏ) — 31.02%',
    patch: tcNoDl,
  },
  {
    name: 'THAM KHẢO 6 (Biến thể TẤN CÔNG đổi TS1→SF2, vẫn đổi deadline SAVE 12.00, 0 đỏ) — 30.82%',
    patch: tcNoTs,
  },
  {
    name: 'THAM KHẢO 7 (Biến thể CÂN BẰNG Super=None, SF2 4ca, 0 đỏ) — 30.57%',
    patch: cbNoSuperHeavy,
  },
  {
    name: 'THAM KHẢO 8 (Biến thể CÂN BẰNG giữ Trade unit gốc Box/Layer, 0 đỏ) — 30.47%',
    patch: cbNoTu,
  },
];

fs.writeFileSync('review/antigravity/r2_phuong_an_tham_khao.json', JSON.stringify(refs, null, 2));
console.log(`Wrote ${refs.length} reference/rejected plans to review/antigravity/r2_phuong_an_tham_khao.json`);
