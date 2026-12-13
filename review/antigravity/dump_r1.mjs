import XLSX from 'xlsx';

function dumpSheet(wb, name, maxRows = 450) {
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

const wb1 = XLSX.readFile('data/official/TFC_Official_R1.xlsx');
for (const s of [
  'R1_Sales_negotiate',
  'R1_Pur_negotiate',
  'R1_Ops_decisions',
  'R1_SC_decisions',
  'R1_Pur_decisions',
  'R1_Sales_decisions',
  'R1_Sales_ordmgmt',
]) {
  dumpSheet(wb1, s, 450);
}
