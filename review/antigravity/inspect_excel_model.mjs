import XLSX from 'xlsx';

const wb = XLSX.readFile('notes/team_excel/TFC_Model_R0_-_R1.xlsx');
console.log('SHEETS:', wb.SheetNames);

for (const name of wb.SheetNames) {
  const ws = wb.Sheets[name];
  const ref = ws['!ref'];
  console.log(`\n==================== SHEET: ${name} (${ref}) ====================`);
  if (!ref) continue;
  const range = XLSX.utils.decode_range(ref);
  for (let r = range.s.r; r <= Math.min(range.e.r, 150); r++) {
    const parts = [];
    for (let c = range.s.c; c <= Math.min(range.e.c, 22); c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      const cell = ws[addr];
      if (!cell) continue;
      if (cell.v === undefined && !cell.f) continue;
      const val = typeof cell.v === 'number' ? (Number.isInteger(cell.v) ? cell.v : Number(cell.v.toFixed(6))) : cell.v;
      parts.push(cell.f ? `${addr}=${JSON.stringify(val)} [f:=${cell.f}]` : `${addr}=${JSON.stringify(val)}`);
    }
    if (parts.length) console.log(`R${r + 1}: ` + parts.join(' | '));
  }
}
