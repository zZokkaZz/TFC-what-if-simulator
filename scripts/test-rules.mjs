// Kiểm thử firestore.rules bằng Firestore Emulator (không đụng project thật).
// Cần: Java 11+, rồi:
//   npm i -D firebase-tools @firebase/rules-unit-testing
//   npx firebase emulators:exec --only firestore --project demo-tfc "node scripts/test-rules.mjs"
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, addDoc, deleteDoc, updateDoc, collection, query, orderBy, limit, serverTimestamp } from 'firebase/firestore';

const rulesPath = process.env.RULES ?? new URL('../firestore.rules', import.meta.url).pathname;
const env = await initializeTestEnvironment({ projectId: 'demo-tfc', firestore: { rules: readFileSync(rulesPath, 'utf8') } });
const TEAM = 'team-abc-12345';
const alice = env.authenticatedContext('alice').firestore();
const bob = env.authenticatedContext('bob').firestore();
const anon = env.unauthenticatedContext().firestore();

const ops = {
  rmInspection: { Pack: false, PET: true, Orange: false, Mango: false, 'Vitamin C': false },
  rmPalletLocations: 900, rmFte: 5, intakeDays: 5, mixer: 'Fruitmix MQ', preventiveMaintenance: 'None',
  breakdownTraining: false, bottlingLine: 'Swiss Fill 2', shifts: 2, smed: false, increaseSpeed: false, fgPalletLocations: 1500, fgFte: 4,
};
const decision = (uid, role, data, extra = {}) => ({ data, uid, role, clientId: 'c1', rev: 1, updatedAt: serverTimestamp(), ...extra });
let pass = 0, fail = 0;
const t = async (name, p) => { try { await p; pass++; console.log('✔', name); } catch (e) { fail++; console.log('✖', name, '—', e.message); } };

await t('ghi decisions/ops hợp lệ', assertSucceeds(setDoc(doc(alice, 'teams', TEAM, 'decisions', 'ops'), decision('alice', 'ops', ops))));
await t('đọc decisions (đã đăng nhập)', assertSucceeds(getDocs(collection(bob, 'teams', TEAM, 'decisions'))));
await t('chưa đăng nhập: không đọc được', assertFails(getDoc(doc(anon, 'teams', TEAM, 'decisions', 'ops'))));
await t('không liệt kê được danh sách teams', assertFails(getDocs(collection(alice, 'teams'))));
await t('không đọc document gốc của team', assertFails(getDoc(doc(alice, 'teams', TEAM))));
await t('mã đội quá ngắn bị chặn', assertFails(setDoc(doc(alice, 'teams', 'abc', 'decisions', 'ops'), decision('alice', 'ops', ops))));
await t('uid giả mạo bị chặn', assertFails(setDoc(doc(alice, 'teams', TEAM, 'decisions', 'ops'), decision('bob', 'ops', ops))));
await t('role khác phòng bị chặn', assertFails(setDoc(doc(alice, 'teams', TEAM, 'decisions', 'ops'), decision('alice', 'sc', ops))));
await t('trường lạ trong ops bị chặn', assertFails(setDoc(doc(alice, 'teams', TEAM, 'decisions', 'ops'), decision('alice', 'ops', { ...ops, hack: 1 }))));
await t('sai kiểu (shifts là chuỗi) bị chặn', assertFails(setDoc(doc(alice, 'teams', TEAM, 'decisions', 'ops'), decision('alice', 'ops', { ...ops, shifts: '3' }))));
await t('shifts = 7 bị chặn', assertFails(setDoc(doc(alice, 'teams', TEAM, 'decisions', 'ops'), decision('alice', 'ops', { ...ops, shifts: 7 }))));
await t('phòng không tồn tại bị chặn', assertFails(setDoc(doc(alice, 'teams', TEAM, 'decisions', 'hr'), decision('alice', 'hr', {}))));
await t('ghi decisions/sc hợp lệ', assertSucceeds(setDoc(doc(bob, 'teams', TEAM, 'decisions', 'sc'), decision('bob', 'sc', { components: { PET: { safetyStockWeeks: 2, lotSizeWeeks: 4 } }, products: {}, frozenPeriodWeeks: 3 }))));
const scDoc = (f) => decision('bob', 'sc', { components: {}, products: {}, frozenPeriodWeeks: f });
const scRef = doc(bob, 'teams', TEAM, 'decisions', 'sc');
await t('sc: frozen 1 và 6 hợp lệ (khoảng game)', assertSucceeds(setDoc(scRef, scDoc(1)).then(() => setDoc(scRef, scDoc(6)))));
await t('sc: frozen 0 bị chặn (game tối thiểu 1)', assertFails(setDoc(scRef, scDoc(0))));
await t('sc: frozen 7 bị chặn (game tối đa 6)', assertFails(setDoc(scRef, scDoc(7))));
await t('sc: frozen 2.5 bị chặn (game chỉ nhận số nguyên)', assertFails(setDoc(scRef, scDoc(2.5))));
await t('ghi decisions/purchasing hợp lệ', assertSucceeds(setDoc(doc(bob, 'teams', TEAM, 'decisions', 'purchasing'), decision('bob', 'purchasing', { suppliers: { PET: 'Plantin PET' } }))));
const terms = { transport: 'Truck', tradeUnit: 'Pallet', quality: 'High', deliveryWindow: '1 day', paymentTermWeeks: 4, agreedReliability: 0.95, ciGame: null, reliabilityActual: null, rejectionActual: null };
const pur = (t) => decision('bob', 'purchasing', { suppliers: { PET: 'Plantin PET' }, terms: { PET: t } });
const purRef = doc(bob, 'teams', TEAM, 'decisions', 'purchasing');
await t('purchasing: điều kiện hợp đồng hợp lệ (ô số game bỏ trống)', assertSucceeds(setDoc(purRef, pur(terms))));
await t('purchasing: nhập CI game / reliability / rejection hợp lệ', assertSucceeds(setDoc(purRef, pur({ ...terms, ciGame: 1.012, reliabilityActual: 0.9, rejectionActual: 0.02 }))));
await t('purchasing: đủ 5 nguyên liệu (có "Vitamin C")', assertSucceeds(setDoc(purRef, decision('bob', 'purchasing', { suppliers: {}, terms: { Pack: terms, PET: terms, Orange: terms, Mango: terms, 'Vitamin C': terms } }))));
const full = { ...terms, ciGame: 1.0518, reliabilityActual: 0.88, rejectionActual: 0.012 };
await t('purchasing: 5 nguyên liệu, điền đủ CI/reliability/rejection (ca tốn biểu thức nhất) hợp lệ', assertSucceeds(setDoc(purRef, decision('bob', 'purchasing', { suppliers: { Pack: 'Brit Pack', PET: 'Plantin PET', Orange: "Arancia d'Espana", Mango: 'Dalima Mango', 'Vitamin C': 'SYI' }, terms: { Pack: full, PET: full, Orange: full, Mango: full, 'Vitamin C': full } }))));
await t('purchasing: payment term 60 tuần bị chặn', assertFails(setDoc(purRef, pur({ ...terms, paymentTermWeeks: 60 }))));
await t('purchasing: payment term lẻ bị chặn', assertFails(setDoc(purRef, pur({ ...terms, paymentTermWeeks: 4.5 }))));
await t('purchasing: reliability cam kết 0,3 bị chặn', assertFails(setDoc(purRef, pur({ ...terms, agreedReliability: 0.3 }))));
await t('purchasing: CI game 5 bị chặn', assertFails(setDoc(purRef, pur({ ...terms, ciGame: 5 }))));
await t('purchasing: rejection 0,9 bị chặn', assertFails(setDoc(purRef, pur({ ...terms, rejectionActual: 0.9 }))));
await t('purchasing: CI game là chuỗi bị chặn', assertFails(setDoc(purRef, pur({ ...terms, ciGame: '1.0' }))));
await t('purchasing: trường lạ trong điều kiện bị chặn', assertFails(setDoc(purRef, pur({ ...terms, price: 1 }))));
await t('purchasing: nguyên liệu lạ bị chặn', assertFails(setDoc(purRef, decision('bob', 'purchasing', { suppliers: {}, terms: { Sugar: terms } }))));
await t('purchasing: trade unit quá dài bị chặn', assertFails(setDoc(purRef, pur({ ...terms, tradeUnit: 'x'.repeat(21) }))));
await t('ghi decisions/sales hợp lệ (rỗng)', assertSucceeds(setDoc(doc(bob, 'teams', TEAM, 'decisions', 'sales'), decision('bob', 'sales', {}))));
const salesRef = doc(bob, 'teams', TEAM, 'decisions', 'sales');
const cust = { tradeUnit: 'Pallet layer', orderDeadline: '20.00', ciGame: null };
const sal = (customers) => decision('bob', 'sales', { customers });
await t('sales: điều khoản 1 khách hợp lệ (CI game trống)', assertSucceeds(setDoc(salesRef, sal({ 'LAND Market': cust }))));
await t('sales: đủ 3 khách, điền CI game (có "Dominick\'s", "Food & Groceries") hợp lệ', assertSucceeds(setDoc(salesRef, sal({ 'Food & Groceries': { ...cust, tradeUnit: 'Box (outer box)', ciGame: 1.02 }, 'LAND Market': { ...cust, ciGame: 0.97 }, "Dominick's": { tradeUnit: 'Pallet', orderDeadline: '12.00', ciGame: 1.0166 } }))));
await t('sales: CI game 5 bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...cust, ciGame: 5 } }))));
await t('sales: CI game là chuỗi bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...cust, ciGame: '1.0' } }))));
await t('sales: trade unit quá dài bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...cust, tradeUnit: 'x'.repeat(21) } }))));
await t('sales: trade unit là số bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...cust, tradeUnit: 3 } }))));
await t('sales: trường lạ trong điều khoản bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...cust, price: 1 } }))));
await t('sales: khách lạ bị chặn', assertFails(setDoc(salesRef, sal({ Hacker: cust }))));
await t('sales: khóa lạ ở gốc (dạng phẳng cũ) bị chặn', assertFails(setDoc(salesRef, decision('bob', 'sales', { shelfLife: 0.7 }))));
const full9 = { tradeUnit: 'Pallet layer', orderDeadline: '20.00', ciGame: null, serviceLevelType: 'Order lines', serviceLevel: 0.95, shelfLife: 0.75, paymentTermWeeks: 4, promotionalPressure: 'Middle', promotionHorizon: 'Short' };
await t('sales: đủ 9 trường × 3 khách, điền CI game (ca tốn biểu thức nhất) hợp lệ', assertSucceeds(setDoc(salesRef, sal({ 'Food & Groceries': { ...full9, ciGame: 1.01, serviceLevelType: 'Orders' }, 'LAND Market': { ...full9, ciGame: 0.97 }, "Dominick's": { ...full9, ciGame: 1.0166, tradeUnit: 'Pallet', orderDeadline: '12.00' } }))));
await t('sales: SL hứa 0,7 bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...full9, serviceLevel: 0.7 } }))));
await t('sales: SL hứa 1,2 bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...full9, serviceLevel: 1.2 } }))));
await t('sales: shelf life 0,9 bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...full9, shelfLife: 0.9 } }))));
await t('sales: shelf life 0,3 bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...full9, shelfLife: 0.3 } }))));
await t('sales: payment term 9 bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...full9, paymentTermWeeks: 9 } }))));
await t('sales: payment term 0 bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...full9, paymentTermWeeks: 0 } }))));
await t('sales: payment term lẻ (4,5) bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...full9, paymentTermWeeks: 4.5 } }))));
await t('sales: promotion quá dài bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...full9, promotionalPressure: 'x'.repeat(21) } }))));
await t('sales: SL hứa là chuỗi bị chặn', assertFails(setDoc(salesRef, sal({ 'LAND Market': { ...full9, serviceLevel: '95' } }))));
await t('sales: shortage rule + thứ tự ưu tiên khách hợp lệ', assertSucceeds(setDoc(salesRef, decision('bob', 'sales', { customers: { 'LAND Market': full9 }, shortageRule: 'First come, first served', customerPriority: ['Food & Groceries', "Dominick's", 'LAND Market'] }))));
await t('sales: shortage rule quá dài bị chặn', assertFails(setDoc(salesRef, decision('bob', 'sales', { customers: {}, shortageRule: 'x'.repeat(31) }))));
await t('sales: thứ tự ưu tiên có khách lạ bị chặn', assertFails(setDoc(salesRef, decision('bob', 'sales', { customers: {}, customerPriority: ['Hacker'] }))));
await t('sales: thứ tự ưu tiên không phải danh sách bị chặn', assertFails(setDoc(salesRef, decision('bob', 'sales', { customers: {}, customerPriority: 'Food & Groceries' }))));
// Vòng chính thức (02/12/2026): bản chung ở mã đội + "-official", khách Super / Convi / SAVE
const TEAM_OFF = `${TEAM}-official`;
const salesOff = doc(bob, 'teams', TEAM_OFF, 'decisions', 'sales');
const fullOff = { ...full9, tradeUnit: 'Box', orderDeadline: '17.00', serviceLevel: 0.9, shelfLife: 0.75, paymentTermWeeks: 5, promotionalPressure: 'Light', promotionHorizon: 'Middle' };
await t('official: mã đội + "-official" ghi được', assertSucceeds(setDoc(doc(alice, 'teams', TEAM_OFF, 'decisions', 'ops'), decision('alice', 'ops', { ...ops, bottlingLine: 'Swiss Fill 1', shifts: 3 }))));
await t('official: đủ 9 trường × 3 khách Super / Convi / SAVE, điền CI game (ca tốn biểu thức nhất) hợp lệ', assertSucceeds(setDoc(salesOff, sal({ Super: { ...fullOff, ciGame: 0.95 }, Convi: { ...fullOff, ciGame: 0.9 }, SAVE: { ...fullOff, ciGame: 0.89 } }))));
await t('official: thứ tự ưu tiên Super > Convi > SAVE hợp lệ', assertSucceeds(setDoc(salesOff, decision('bob', 'sales', { customers: { SAVE: fullOff }, shortageRule: 'Proportional', customerPriority: ['Super', 'Convi', 'SAVE'] }))));
await t('official: SL hứa 0,7 của SAVE bị chặn', assertFails(setDoc(salesOff, sal({ SAVE: { ...fullOff, serviceLevel: 0.7 } }))));
await t('official: thứ tự ưu tiên 4 khách bị chặn', assertFails(setDoc(salesOff, decision('bob', 'sales', { customers: {}, customerPriority: ['Super', 'Convi', 'SAVE', 'LAND Market'] }))));
// Round 2 (11/12/2026): Sales > forecasting — % từng SKU (tỷ lệ), −100% … +305%
const fc6 = { 'Orange 1L': 0.05, 'C-power 1L': 0.05, 'Mango 1L': 0.1, 'Orange PET': -0.05, 'C-power PET': 0, 'Mango PET': 3.05 };
await t('official R2: forecast 6 SKU + 9 trường × 3 khách + CI game + shortage + ưu tiên (ca tốn biểu thức nhất) hợp lệ', assertSucceeds(setDoc(salesOff, decision('bob', 'sales', { customers: { Super: { ...fullOff, ciGame: 0.95 }, Convi: { ...fullOff, ciGame: 0.9 }, SAVE: { ...fullOff, ciGame: 0.89 } }, shortageRule: 'Customer priority', customerPriority: ['Super', 'Convi', 'SAVE'], forecastPct: fc6 }))));
await t('official R2: forecast −100% hợp lệ', assertSucceeds(setDoc(salesOff, decision('bob', 'sales', { customers: {}, forecastPct: { 'Orange 1L': -1 } }))));
await t('official R2: forecast −105% bị chặn', assertFails(setDoc(salesOff, decision('bob', 'sales', { customers: {}, forecastPct: { 'Orange 1L': -1.05 } }))));
await t('official R2: forecast +310% bị chặn', assertFails(setDoc(salesOff, decision('bob', 'sales', { customers: {}, forecastPct: { 'Mango PET': 3.1 } }))));
await t('official R2: forecast SKU lạ bị chặn', assertFails(setDoc(salesOff, decision('bob', 'sales', { customers: {}, forecastPct: { 'Apple 1L': 0 } }))));
await t('official R2: forecast là chuỗi bị chặn', assertFails(setDoc(salesOff, decision('bob', 'sales', { customers: {}, forecastPct: { 'Orange 1L': '5' } }))));
await t('official R2: forecast không phải map bị chặn', assertFails(setDoc(salesOff, decision('bob', 'sales', { customers: {}, forecastPct: 0.05 }))));
// Round 2 (12/12/2026): nhiều dây chuyền / máy trộn + gán SKU (Ops), category management (Sales), dual sourcing (Purchasing)
const opsRef = doc(alice, 'teams', TEAM, 'decisions', 'ops');
const line = (name, shifts = 2) => ({ name, shifts, smed: false, increaseSpeed: true });
const skuMap = (v) => ({ 'Orange 1L': v, 'C-power 1L': v, 'Mango 1L': v, 'Orange PET': v, 'C-power PET': v, 'Mango PET': v });
await t('R2 ops: 2 dây chuyền thêm + 2 máy trộn thêm + gán đủ 6 SKU (ca tốn biểu thức nhất) hợp lệ', assertSucceeds(setDoc(opsRef, decision('alice', 'ops', { ...ops, extraLines: [line('Swiss Fill 1', 3), line('MultiFlex 1', 5)], extraMixers: ['FMM 4000', 'Fruitmix XS'], skuLine: skuMap('MultiFlex 1'), skuMixer: skuMap('FMM 4000') }))));
await t('R2 ops: bản cũ không có trường mới vẫn hợp lệ', assertSucceeds(setDoc(opsRef, decision('alice', 'ops', ops))));
await t('R2 ops: 3 dây chuyền thêm (tổng 4) bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, extraLines: [line('A'), line('B'), line('C')] }))));
await t('R2 ops: dây chuyền thêm 6 ca bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, extraLines: [line('Swiss Fill 1', 6)] }))));
await t('R2 ops: dây chuyền thêm 2,5 ca bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, extraLines: [line('Swiss Fill 1', 2.5)] }))));
await t('R2 ops: dây chuyền thêm có trường lạ bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, extraLines: [{ ...line('Swiss Fill 1'), hack: 1 }] }))));
await t('R2 ops: 3 máy trộn thêm bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, extraMixers: ['A', 'B', 'C'] }))));
await t('R2 ops: gán SKU lạ bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, skuLine: { 'Apple 1L': 'Swiss Fill 1' } }))));
const SK6 = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const cells15 = ['Super', 'Convi', 'SAVE'].flatMap((c) => SK6.map((k) => `${c}|${k}`)).slice(0, 15);
await t('R2 sales: category management 15 ô hợp lệ', assertSucceeds(setDoc(salesOff, decision('bob', 'sales', { customers: {}, catMgmtOff: cells15 }))));
await t('R2 sales: category management ô trial (Dominick\'s|Mango PET) hợp lệ', assertSucceeds(setDoc(salesOff, decision('bob', 'sales', { customers: {}, catMgmtOff: ["Dominick's|Mango PET"] }))));
await t('R2 sales: category management ô lạ ("Super|SKU 1") bị chặn', assertFails(setDoc(salesOff, decision('bob', 'sales', { customers: {}, catMgmtOff: ['Super|SKU 1'] }))));
await t('R2 sales: category management phần tử là số bị chặn', assertFails(setDoc(salesOff, decision('bob', 'sales', { customers: {}, catMgmtOff: [1] }))));
await t('R2 sales: category management 19 ô bị chặn', assertFails(setDoc(salesOff, decision('bob', 'sales', { customers: {}, catMgmtOff: Array.from({ length: 19 }, (_, i) => `x${i}`) }))));
await t('R2 sales: category management không phải danh sách bị chặn', assertFails(setDoc(salesOff, decision('bob', 'sales', { customers: {}, catMgmtOff: 'Super|Mango 1L' }))));
await t('R2 purchasing: NCC phụ Orange / Mango / Vitamin C hợp lệ', assertSucceeds(setDoc(purRef, decision('bob', 'purchasing', { suppliers: {}, terms: {}, secondary: { Orange: 'Laranja Grande', Mango: 'Fruta del Sol', 'Vitamin C': 'Caro' } }))));
await t('R2 purchasing: NCC phụ cho PET bị chặn (game không cho)', assertFails(setDoc(purRef, decision('bob', 'purchasing', { suppliers: {}, secondary: { PET: 'Plantin PET' } }))));
await t('R2 purchasing: NCC phụ không phải map bị chặn', assertFails(setDoc(purRef, decision('bob', 'purchasing', { suppliers: {}, secondary: 'Caro' }))));
await t('R2 purchasing: NCC phụ trùng NCC chính bị chặn', assertFails(setDoc(purRef, decision('bob', 'purchasing', { suppliers: { 'Vitamin C': 'Caro' }, secondary: { 'Vitamin C': 'Caro' } }))));
await t('R2 purchasing: NCC phụ khác NCC chính hợp lệ', assertSucceeds(setDoc(purRef, decision('bob', 'purchasing', { suppliers: { 'Vitamin C': 'Dose' }, secondary: { 'Vitamin C': 'Caro' } }))));
await t('R2 purchasing: tên NCC phụ là số bị chặn', assertFails(setDoc(purRef, decision('bob', 'purchasing', { suppliers: {}, secondary: { Orange: 7 } }))));
await t('R2 ops: tên máy trộn thêm là số bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, extraMixers: [123] }))));
await t('R2 ops: gán SKU → giá trị là số bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, skuLine: { 'Orange 1L': 5 } }))));
// 12/12: khoảng GAME (R2_Ops_o_nhap_thu, R2_Pur_options) — Antigravity R2 #14
await t('ops: pallet 0 / 10.000, FTE 0 / 50, intake 1 / 20 hợp lệ', assertSucceeds(setDoc(opsRef, decision('alice', 'ops', { ...ops, rmPalletLocations: 0, fgPalletLocations: 10000, rmFte: 0, fgFte: 50, intakeDays: 20 })).then(() => setDoc(opsRef, decision('alice', 'ops', { ...ops, intakeDays: 1 })))));
await t('ops: pallet 10.001 bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, rmPalletLocations: 10001 }))));
await t('ops: FTE 51 bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, fgFte: 51 }))));
await t('ops: FTE 2,5 bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, rmFte: 2.5 }))));
await t('ops: intake 21 bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, intakeDays: 21 }))));
await t('purchasing: payment term 0 và 9 bị chặn, 1 và 8 hợp lệ', Promise.all([
  assertFails(setDoc(purRef, pur({ ...terms, paymentTermWeeks: 0 }))),
  assertFails(setDoc(purRef, pur({ ...terms, paymentTermWeeks: 9 }))),
]).then(() => assertSucceeds(setDoc(purRef, pur({ ...terms, paymentTermWeeks: 1 })))).then(() => assertSucceeds(setDoc(purRef, pur({ ...terms, paymentTermWeeks: 8 })))));
await t('purchasing: CI game 3,2735 (reliability 100%) hợp lệ', assertSucceeds(setDoc(purRef, pur({ ...terms, ciGame: 3.2735 }))));
await t('official: CI game khách 0,123 (SL hứa 75%) hợp lệ', assertSucceeds(setDoc(salesOff, sal({ Super: { ...fullOff, ciGame: 0.123 } }))));
await t('official: mã đội quá dài (> 64 ký tự sau hậu tố) bị chặn', assertFails(setDoc(doc(alice, 'teams', `${'a'.repeat(56)}-official`, 'decisions', 'ops'), decision('alice', 'ops', ops))));
// Round 3: ô mới bật được, giá trị lạ bị chặn, bản lược ô tắt (leanR3) vẫn ghi được
await t('R3 ops: tự thổi chai + thuê ngoài MCC hợp lệ', assertSucceeds(setDoc(opsRef, decision('alice', 'ops', { ...ops, inflatePet: true, outsourceFg: 'MCC', mccPartner: 'Metro' }))));
await t('R3 ops: kiểu thuê ngoài lạ bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, outsourceFg: 'Khác' }))));
await t('R3 ops: inflatePet là chuỗi bị chặn', assertFails(setDoc(opsRef, decision('alice', 'ops', { ...ops, inflatePet: 'yes' }))));
const flags = { Pack: true, PET: true, Orange: true, Mango: true, 'Vitamin C': true };
const sup5 = { Pack: 'a', PET: 'b', Orange: 'c', Mango: 'd', 'Vitamin C': 'e' };
const term5 = { Pack: full, PET: full, Orange: full, Mango: full, 'Vitamin C': full };
await t('R3 purchasing: 5 NL đủ ô + VMI + supplier development (ca tốn biểu thức nhất) hợp lệ', assertSucceeds(setDoc(purRef, decision('bob', 'purchasing', { suppliers: sup5, terms: term5, vmi: flags, supplierDevelopment: flags }))));
await t('R3 purchasing: VMI = chuỗi bị chặn', assertFails(setDoc(purRef, decision('bob', 'purchasing', { suppliers: sup5, terms: term5, vmi: { Orange: 'yes' } }))));
await t('R3 purchasing: VMI nguyên liệu lạ bị chặn', assertFails(setDoc(purRef, decision('bob', 'purchasing', { suppliers: sup5, terms: term5, vmi: { Sugar: true } }))));
await t('R3 sales: VMI 3 khách hợp lệ', assertSucceeds(setDoc(salesOff, sal({ Super: { ...fullOff, vmi: true }, Convi: { ...fullOff, vmi: true }, SAVE: { ...fullOff, vmi: true } }))));
await t('R3 sales: VMI = 1 bị chặn', assertFails(setDoc(salesOff, sal({ Super: { ...fullOff, vmi: 1 } }))));
await t('không xóa được decisions', assertFails(deleteDoc(doc(alice, 'teams', TEAM, 'decisions', 'ops'))));
const log = { uid: 'alice', role: 'ops', dept: 'ops', summary: 'Ops đổi số ca 2 → 3', changes: [{ path: 'ops.shifts', label: 'số ca', from: '2', to: '3' }], at: serverTimestamp() };
let logRef;
await t('thêm nhật ký', assertSucceeds(addDoc(collection(alice, 'teams', TEAM, 'log'), log).then((r) => { logRef = r; })));
await t('đọc 50 dòng nhật ký', assertSucceeds(getDocs(query(collection(bob, 'teams', TEAM, 'log'), orderBy('at', 'desc'), limit(50)))));
await t('đọc nhật ký không giới hạn bị chặn', assertFails(getDocs(collection(bob, 'teams', TEAM, 'log'))));
await t('không xóa được nhật ký', assertFails(deleteDoc(doc(alice, 'teams', TEAM, 'log', logRef?.id ?? 'x'))));
await t('không sửa được nhật ký', assertFails(updateDoc(doc(alice, 'teams', TEAM, 'log', logRef?.id ?? 'x'), { summary: 'sửa' })));
await t('nhật ký tóm tắt quá dài bị chặn', assertFails(addDoc(collection(alice, 'teams', TEAM, 'log'), { ...log, summary: 'x'.repeat(301) })));
let snapRef;
const inputs = { ops, sc: { components: {}, products: {}, frozenPeriodWeeks: 3 }, purchasing: { suppliers: {} }, sales: {} };
await t('chụp snapshot', assertSucceeds(addDoc(collection(alice, 'teams', TEAM, 'snapshots'), { name: 'R1 – phương án 1', uid: 'alice', role: 'ops', inputs, at: serverTimestamp() }).then((r) => { snapRef = r; })));
await t('đọc 30 snapshot', assertSucceeds(getDocs(query(collection(bob, 'teams', TEAM, 'snapshots'), orderBy('at', 'desc'), limit(30)))));
await t('không sửa snapshot', assertFails(updateDoc(doc(bob, 'teams', TEAM, 'snapshots', snapRef?.id ?? 'x'), { name: 'khác' })));
await t('xóa snapshot', assertSucceeds(deleteDoc(doc(bob, 'teams', TEAM, 'snapshots', snapRef?.id ?? 'x'))));
await t('đường dẫn khác bị chặn', assertFails(setDoc(doc(alice, 'other', 'x'), { a: 1 })));

await env.cleanup();
console.log(`\n${pass} đạt, ${fail} lỗi`);
process.exit(fail ? 1 : 0);
