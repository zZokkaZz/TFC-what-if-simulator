import XLSX from 'xlsx';

function dumpSheet(wb, name, maxRows = 120) {
  const ws = wb.Sheets[name];
  if (!ws) {
    console.log(`\n=== MISSING SHEET: ${name} ===`);
    return;
  }
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });
  console.log(`\n=== SHEET: ${name} (rows: ${rows.length}) ===`);
  rows.slice(0, maxRows).forEach((r, idx) => {
    if (r.some((c) => c !== null && c !== '')) {
      console.log(`R${idx + 1}: ${JSON.stringify(r)}`);
    }
  });
}

const wb0 = XLSX.readFile('data/official/TFC_Official_R0.xlsx');
for (const s of [
  'R0_Finance',
  'R0_Finance_khac',
  'R0_San_pham',
  'R0_Nguyen_lieu',
  'R0_Pur_supplier',
  'R0_Pur_component',
  'R0_Pur_decisions',
  'R0_Ops_warehousing',
  'R0_Ops_mixing_bottling',
  'R0_Ops_decisions',
  'R0_Sales_customer',
  'R0_Sales_product',
  'R0_Sales_decisions',
  'R0_SC_component',
  'R0_SC_product',
  'R0_SC_decisions',
  'AN_Bottling_line',
  'AN_Supplier',
  'AN_Customer',
  'AN_Product',
]) {
  dumpSheet(wb0, s, 80);
}
