import XLSX from 'xlsx';
import * as fs from 'node:fs';
import * as path from 'node:path';

const wb = XLSX.readFile('data/official/TFC_Official_R2.xlsx');
const outDir = 'review/antigravity/r2_data';
fs.mkdirSync(outDir, { recursive: true });

console.log(`Total sheets in TFC_Official_R2.xlsx: ${wb.SheetNames.length}`);
console.log('Sheets:', wb.SheetNames.join(', '));

const targetTabs = [
  'R2_Ops_decisions', 'R2_Ops_machines', 'R2_Ops_moi', 'R2_Ops_costs', 'GHI_CHU_i_OPS',
  'R2_Ops_production_interval_tool', 'R2_Ops_interval_thu', 'R2_Ops_day_chuyen_thu', 'R2_Ops_o_nhap_thu', 'R2_Ops_ket_luan_thu',
  'R2_Pur_decisions', 'R2_Pur_market', 'R2_Pur_options', 'R2_Pur_moi', 'R2_Pur_negotiate', 'GHI_CHU_i_PUR',
  'R2_Sales_decisions', 'R2_Sales_options', 'R2_Sales_ordmgmt', 'R2_Sales_catmgmt', 'R2_Sales_catmgmt_thu',
  'R2_Sales_forecasting', 'R2_Sales_forecast_thu', 'R2_Sales_ket_luan_thu', 'R2_Sales_negotiate', 'R2_Sales_moi', 'GHI_CHU_i_SALES',
  'R2_SC_decisions', 'R2_SC_moi', 'R2_SC_interval_tool', 'GHI_CHU_i_SC', 'R2_SC_thu_o_nhap',
];

const summary: Record<string, { rows: number; cols: number }> = {};

for (const name of wb.SheetNames) {
  if (/inbox/i.test(name)) {
    // Skip inbox tabs to avoid copying person names (only print row count)
    const ws = wb.Sheets[name];
    const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: '' });
    summary[name] = { rows: rows.length, cols: Math.max(0, ...rows.map((r) => r.length)) };
    continue;
  }
  const ws = wb.Sheets[name];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: '' });
  summary[name] = { rows: rows.length, cols: Math.max(0, ...rows.map((r) => r.length)) };
  const csv = XLSX.utils.sheet_to_csv(ws);
  fs.writeFileSync(path.join(outDir, `${name}.csv`), csv, 'utf8');
}

fs.writeFileSync(path.join(outDir, '_summary.json'), JSON.stringify(summary, null, 2), 'utf8');

// Print key compact tabs for immediate inspection
const printTabs = [
  'R2_Ops_decisions', 'R2_Ops_machines', 'R2_Ops_moi', 'R2_Ops_costs', 'GHI_CHU_i_OPS', 'R2_Ops_o_nhap_thu', 'R2_Ops_ket_luan_thu',
  'R2_Pur_decisions', 'R2_Pur_market', 'R2_Pur_options', 'R2_Pur_moi', 'GHI_CHU_i_PUR',
  'R2_Sales_decisions', 'R2_Sales_options', 'R2_Sales_ordmgmt', 'R2_Sales_catmgmt', 'R2_Sales_forecasting', 'R2_Sales_moi', 'GHI_CHU_i_SALES', 'R2_Sales_ket_luan_thu',
  'R2_SC_decisions', 'R2_SC_moi', 'GHI_CHU_i_SC', 'R2_SC_thu_o_nhap',
];

const dumpLines: string[] = [];
for (const name of printTabs) {
  if (!wb.Sheets[name]) {
    dumpLines.push(`\n=== MISSING TAB: ${name} ===`);
    continue;
  }
  const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[name], { header: 1, defval: '' });
  dumpLines.push(`\n================ TAB: ${name} (${rows.length} rows) ================`);
  rows.forEach((r, idx) => {
    const nonEmpty = r.some((x) => String(x).trim() !== '');
    if (nonEmpty) {
      dumpLines.push(`R${idx + 1}: ${r.map((x) => String(x).replace(/\r?\n/g, ' \\n ')).join(' | ')}`);
    }
  });
}

fs.writeFileSync(path.join(outDir, '_key_tabs_dump.txt'), dumpLines.join('\n'), 'utf8');
console.log(`Done. Wrote ${wb.SheetNames.length} tab summaries and _key_tabs_dump.txt (${dumpLines.length} lines).`);
