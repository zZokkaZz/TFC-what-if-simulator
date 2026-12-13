import XLSX from 'xlsx';

for (const file of ['data/official/TFC_Official_R0.xlsx', 'data/official/TFC_Official_R1.xlsx']) {
  const wb = XLSX.readFile(file);
  console.log(`\n=== FILE: ${file} | SHEETS:`, wb.SheetNames);
  for (const name of wb.SheetNames) {
    if (!/(luat|info|moi)/i.test(name)) continue;
    const ws = wb.Sheets[name];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
    console.log(`\n--- TAB ${name} (${rows.length} rows) ---`);
    rows.forEach((r, idx) => {
      const nonEmpty = r.map((x) => (x === null || x === undefined ? '' : String(x).trim())).filter(Boolean);
      if (nonEmpty.length) console.log(`R${idx + 1}: ${nonEmpty.join(' || ')}`);
    });
  }
}
