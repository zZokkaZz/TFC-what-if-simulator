import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('C:\\Users\\PC\\.gemini\\antigravity\\brain\\cbd03cbc-c955-452c-86ea-24af5203851f\\scratch\\pw\\node_modules\\playwright-core');

const UI_DIR = path.resolve('review/antigravity/ui');
fs.mkdirSync(UI_DIR, { recursive: true });
const URL = 'file:///G:/code/TFC-check/dist/index.html?mock=1';

const consoleErrors = [];
const pageErrors = [];

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});

const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
page.setDefaultTimeout(10000);

page.on('console', (msg) => {
  if (msg.type() === 'error' || msg.type() === 'warning') {
    consoleErrors.push(`[${msg.type()}] ${msg.text()}`);
  }
});
page.on('pageerror', (err) => {
  pageErrors.push(String(err));
});
page.on('dialog', async (dialog) => {
  console.log('  [dialog]', dialog.type(), dialog.message());
  await dialog.accept();
});

const readHeaderRoi = async () => {
  const txt = await page.locator('body').innerText();
  const m = txt.match(/ROI[\s\S]{0,60}?([−-]?\d+[.,]\d+%)/);
  return m ? m[1] : 'NOT_FOUND';
};

const clickTab = async (label) => {
  const btn = page.locator('nav button, .tabs button, header button').filter({ hasText: label }).first();
  await btn.click();
  await page.waitForTimeout(200);
};

console.log('1. Opening:', URL);
await page.goto(URL, { waitUntil: 'load' });
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(UI_DIR, '00_gate.png'), fullPage: false });

// Click "Dùng một mình (không đồng bộ)"
console.log('2. Clicking solo mode...');
await page.getByRole('button', { name: /Dùng một mình/i }).click();
await page.waitForTimeout(400);
const roiR0 = await readHeaderRoi();
console.log('   Solo R0 ROI on header:', roiR0);
await page.screenshot({ path: path.join(UI_DIR, '01_solo_r0.png'), fullPage: false });

// Click "Nạp R2 đang nhập"
console.log('3. Clicking "Nạp R2 đang nhập"...');
const loadR2Btn = page.getByRole('button', { name: /Nạp R2 đang nhập/i });
console.log('   Load R2 button visible:', await loadR2Btn.isVisible());
await loadR2Btn.click();
await page.waitForTimeout(400);
const roiR2 = await readHeaderRoi();
console.log('   After Nạp R2 đang nhập ROI on header:', roiR2);
await page.screenshot({ path: path.join(UI_DIR, '02_r2_start.png'), fullPage: false });

// Check tabs list
const navTexts = await page.locator('nav button, .tabs button').allInnerTexts();
console.log('   Tabs found:', navTexts);

// ==================== OPS TAB ====================
console.log('\n4. Auditing Operations tab...');
await clickTab(/^Ops$/i);
await page.screenshot({ path: path.join(UI_DIR, '03_ops_tab.png'), fullPage: true });
const opsText0 = await page.locator('main, .content, body').first().innerText();
console.log('   Ops has "Dây chuyền thêm 1":', /Dây chuyền thêm 1/i.test(opsText0));

// Select "MultiFlex 1" in "Dây chuyền thêm 1" dropdown
let addedLine = false;
for (let i = 0; i < (await page.locator('select').count()); i++) {
  const s = page.locator('select').nth(i);
  const opts = await s.locator('option').allInnerTexts();
  if (opts[0]?.includes('(không)') && opts.some((o) => o.includes('MultiFlex 1'))) {
    await s.selectOption('MultiFlex 1');
    addedLine = true;
    await page.waitForTimeout(300);
    break;
  }
}
const roiAfterAddLine = await readHeaderRoi();
console.log('   Added MultiFlex 1:', addedLine, '| ROI after adding 2nd line (default 2ca, no SMED/spd):', roiAfterAddLine);

// Now assign the 3 PET SKUs (last 3 line allocation selects, which have options ['Swiss Fill 1', 'MultiFlex 1'])
const lineAllocSelects = [];
for (let i = 0; i < (await page.locator('select').count()); i++) {
  const s = page.locator('select').nth(i);
  const opts = await s.locator('option').allInnerTexts();
  if (opts.length === 2 && opts.includes('Swiss Fill 1') && opts.includes('MultiFlex 1')) {
    lineAllocSelects.push(s);
  }
}
console.log('   SKU->line allocation dropdowns found:', lineAllocSelects.length);
if (lineAllocSelects.length === 6) {
  for (const idx of [3, 4, 5]) {
    await lineAllocSelects[idx].selectOption('MultiFlex 1');
    await page.waitForTimeout(100);
  }
}
await page.waitForTimeout(300);
const roiMulti = await readHeaderRoi();
console.log('   ROI after assigning 3 PET SKUs to MultiFlex 1:', roiMulti);
await page.screenshot({ path: path.join(UI_DIR, '04_ops_multiline.png'), fullPage: true });

// Also visit Round 2 tab WHILE 2 lines are active to inspect Round2Tab.tsx:79-82!
await clickTab(/Round 2/i);
await page.waitForTimeout(250);
await page.screenshot({ path: path.join(UI_DIR, '13_round2_multiline.png'), fullPage: true });
const r2MultiText = await page.locator('body').innerText();
console.log('   Round2Tab stale labels check (with 2 lines):', {
  chuaCo2DayChuyen: /chưa có 2 dây chuyền/i.test(r2MultiText),
  vanDungR0Ncc: /vẫn dùng số Round 0 cho các NCC này/i.test(r2MultiText),
  giaDinhForecastDaChinh: /giả định forecast đã chỉnh/i.test(r2MultiText),
});

// Test OpsTab.tsx:100 primary-line duplicate bug!
await clickTab(/^Ops$/i);
await page.waitForTimeout(200);
// Find primary line select (has 4 options: Swiss Fill 1, TopSpeed 1, MultiFlex 1, Swiss Fill 2)
for (let i = 0; i < (await page.locator('select').count()); i++) {
  const s = page.locator('select').nth(i);
  const opts = await s.locator('option').allInnerTexts();
  if (opts.length === 4 && opts.some((o) => o.includes('Swiss Fill 1')) && opts.some((o) => o.includes('MultiFlex 1'))) {
    await s.selectOption('MultiFlex 1');
    await page.waitForTimeout(300);
    break;
  }
}
const opsAfterDup = await page.locator('body').innerText();
const dupStorage = await page.evaluate(() => localStorage.getItem('tfc-sim:inputs:v1:official'));
const dupExtra = dupStorage ? JSON.parse(dupStorage).ops.extraLines : null;
console.log('   [BUG TEST OpsTab.tsx:100] After changing primary line to MultiFlex 1 (same as extraLine[0]):');
console.log('     Allocate products still visible?', /Allocate products to bottling lines/i.test(opsAfterDup), '| ROI:', await readHeaderRoi(), '| ghost extraLines in state:', JSON.stringify(dupExtra));
await page.screenshot({ path: path.join(UI_DIR, '04b_ops_primary_dup_bug.png'), fullPage: false });

// Reload R2 start cleanly
await loadR2Btn.click();
await page.waitForTimeout(300);

// ==================== SUPPLY CHAIN TAB ====================
console.log('\n5. Auditing Supply Chain tab...');
await clickTab(/Supply Chain/i);
await page.screenshot({ path: path.join(UI_DIR, '05_sc_tab.png'), fullPage: true });
const scText = await page.locator('body').innerText();
console.log('   SC stale labels check:', {
  hangHuyChuaKeoTheo: /hàng hủy chưa kéo theo sản xuất bù/i.test(scText),
  slOrderLinesBangR0: /Service level \(order lines\) = số R0 \+ cùng thay đổi/i.test(scText),
});

// ==================== PURCHASING TAB ====================
console.log('\n6. Auditing Purchasing tab...');
await clickTab(/Purchasing/i);
await page.screenshot({ path: path.join(UI_DIR, '06_purchasing_tab.png'), fullPage: true });
// Select secondary supplier "Caro" for Vitamin C (check all selects for option containing Caro AND first option containing 'không'/'Không')
let dualSelected = false;
const purSelects = page.locator('select');
for (let i = 0; i < (await purSelects.count()); i++) {
  const s = purSelects.nth(i);
  const opts = await s.locator('option').allInnerTexts();
  const vals = await s.locator('option').evaluateAll((els) => els.map((e) => e.value));
  if (vals[0] === '' && vals.includes('Caro')) {
    await s.selectOption('Caro');
    dualSelected = true;
    await page.waitForTimeout(300);
    break;
  }
}
const roiDual = await readHeaderRoi();
const purDualText = await page.locator('body').innerText();
console.log('   Dual sourcing Caro selected:', dualSelected, '| ROI:', roiDual, '| shows 20.000 fee:', /20\.000|20,000/.test(purDualText));
await page.screenshot({ path: path.join(UI_DIR, '07_purchasing_dual.png'), fullPage: true });

// Reload R2 start cleanly
await loadR2Btn.click();
await page.waitForTimeout(300);

// ==================== SALES TAB ====================
console.log('\n7. Auditing Sales tab...');
await clickTab(/^Sales$/i);
await page.screenshot({ path: path.join(UI_DIR, '08_sales_tab.png'), fullPage: true });
const salesText0 = await page.locator('body').innerText();
console.log('   Sales stale/buggy labels check:', {
  chuaCoO_catMgmt: /Chưa có ô:.*SKU bán cho khách/i.test(salesText0),
  deadlineChuaMoHinh: /Order deadline.*Chưa mô hình/i.test(salesText0),
  thuongChuaTinh: /thưởng khi vượt chưa tính/i.test(salesText0),
  falseCiStaleOrange: /Chưa tính phần giá tăng\/giảm \(CI\)/i.test(salesText0),
});

// Inspect Forecast dropdown options range (SalesTab.tsx:102 bug!)
let fcMin = null, fcMax = null, fcCount = 0;
let fcFirstSelect = null;
const salesSelects = page.locator('select');
for (let i = 0; i < (await salesSelects.count()); i++) {
  const s = salesSelects.nth(i);
  const opts = await s.locator('option').allInnerTexts();
  if (opts.some((o) => o.includes('-100%') || o.includes('−100%'))) {
    fcMin = opts[0];
    fcMax = opts[opts.length - 1];
    fcCount = opts.length;
    if (!fcFirstSelect) fcFirstSelect = s;
    break;
  }
}
console.log('   [BUG TEST SalesTab.tsx:102] Forecast dropdown options:', { count: fcCount, min: fcMin, max: fcMax, expectedMax: '+305%' });

// Inspect cat.mgmt checkboxes (15 open + 3 locked Convi 1L?)
const catCbs = page.locator('input[type="checkbox"]');
const cbTotal = await catCbs.count();
let cbDisabled = 0, cbChecked = 0;
for (let i = 0; i < cbTotal; i++) {
  if (await catCbs.nth(i).isDisabled()) cbDisabled++;
  if (await catCbs.nth(i).isChecked()) cbChecked++;
}
console.log('   Sales checkboxes:', { total: cbTotal, checked: cbChecked, disabled: cbDisabled });

// Untick 1st enabled cat.mgmt checkbox (Super x Orange 1L)
for (let i = 0; i < cbTotal; i++) {
  const cb = catCbs.nth(i);
  if (!(await cb.isDisabled()) && (await cb.isChecked())) {
    await cb.uncheck();
    await page.waitForTimeout(300);
    break;
  }
}
const roiAfterCat = await readHeaderRoi();
console.log('   ROI after unticking 1st cat.mgmt cell (Super|Orange 1L):', roiAfterCat);
await page.screenshot({ path: path.join(UI_DIR, '09_sales_catmgmt.png'), fullPage: true });

// Check SalesTab.tsx:154-155 false CI warning text
const hasFalseCiWarn = /CI ước lượng|chưa nhập CI game|Chưa có CI game/i.test(salesText0);
console.log('   SalesTab.tsx:154 false CI warning check:', hasFalseCiWarn);

// Change Orange 1L forecast to -20% (re-locate first forecast select dynamically!)
for (let i = 0; i < (await page.locator('select').count()); i++) {
  const s = page.locator('select').nth(i);
  const opts = await s.locator('option').allInnerTexts();
  const vals = await s.locator('option').evaluateAll((els) => els.map((e) => e.value));
  if (opts.some((o) => /[-−]100%/.test(o))) {
    const idx20 = opts.findIndex((o) => /^[-−]20%/.test(o.trim()));
    if (idx20 >= 0) {
      await s.selectOption(vals[idx20]);
      await page.waitForTimeout(300);
    }
    break;
  }
}
const roiAfterFc = await readHeaderRoi();
console.log('   ROI after setting Orange 1L forecast to -20%:', roiAfterFc);
await page.screenshot({ path: path.join(UI_DIR, '10_sales_forecast.png'), fullPage: true });

// Reload R2 start cleanly
await loadR2Btn.click();
await page.waitForTimeout(300);

// ==================== FINANCE TAB ====================
console.log('\n8. Auditing Finance tab...');
await clickTab(/Finance/i);
await page.screenshot({ path: path.join(UI_DIR, '11_finance_tab.png'), fullPage: true });
const finText = await page.locator('body').innerText();
console.log('   Finance text checks:', {
  hasTrialR0365589: /365\.589/.test(finText),
  hasInterestR0Note: /Interest.*giữ R0|giữ số R0/i.test(finText),
  hasOfficialOnlyR0: /chỉ kiểm ở R0/i.test(finText),
});

// ==================== ROUND 2 MỚI TAB ====================
console.log('\n9. Auditing Round 2 mới tab (at R2 start)...');
await clickTab(/Round 2/i);
await page.screenshot({ path: path.join(UI_DIR, '12_round2_tab.png'), fullPage: true });
const r2Text = await page.locator('body').innerText();
console.log('   Round 2 tab check:', {
  showsTool120141: /120\.141|120,141/.test(r2Text),
  shows907h: /90,7|90\.7/.test(r2Text),
});

// ==================== ASSUMPTIONS / OTHER TABS ====================
console.log('\n10. Checking remaining tabs (Dashboard, Assumptions)...');
for (const tabRe of [/Tổng quan|Dashboard/i, /Giả định/i]) {
  const b = page.locator('nav button, .tabs button').filter({ hasText: tabRe }).first();
  if (await b.isVisible()) {
    await b.click();
    await page.waitForTimeout(250);
    const t = await page.locator('body').innerText();
    if (/Giả định/i.test(await b.innerText())) {
      await page.screenshot({ path: path.join(UI_DIR, '14_assumptions_tab.png'), fullPage: false });
      console.log('   Assumptions tab checks:', {
        hasR0OnlyWarning: /chỉ kiểm ở R0|chưa có kết quả R1/i.test(t),
        hasPromoLockedR2: /vẫn khóa ở R2|khóa ở Round 2/i.test(t),
      });
    }
  }
}

console.log('\n=== CONSOLE ERRORS / WARNINGS ===');
console.log('Console errors/warnings:', consoleErrors.length, consoleErrors);
console.log('Page errors:', pageErrors.length, pageErrors);

await browser.close();
