import XLSX from 'xlsx';

function dump(wb, fileLabel, sheets) {
  console.log(`\n==================== ${fileLabel} ====================`);
  for (const name of sheets) {
    const ws = wb.Sheets[name];
    if (!ws) { console.log(`MISSING: ${name}`); continue; }
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });
    console.log(`\n=== [${fileLabel}] ${name} (rows: ${rows.length}) ===`);
    rows.forEach((r, idx) => {
      if (r.some((c) => c !== null && c !== '')) {
        console.log(`R${idx + 1}: ${JSON.stringify(r)}`);
      }
    });
  }
}

const wb0 = XLSX.readFile('data/TFC_Round0.xlsx');
dump(wb0, 'TFC_Round0.xlsx', ['2_Finance', '4_Purchasing', '5_Operations', '6_Sales', '7_Supply Chain']);

const wb1 = XLSX.readFile('data/TFC_Round1.xlsx');
dump(wb1, 'TFC_Round1.xlsx', [
  'R1_Finance', 'R1_Sales_customer', 'R1_Sales_product', 'R1_Sales_decisions',
  'R1_Pur_supplier', 'R1_Pur_decisions', 'R1_Ops_mixing_bottling', 'R1_Ops_warehousing',
  'R1_Ops_decisions', 'R1_SC_component', 'R1_SC_product', 'R1_SC_decisions',
  'R2_Sales_negotiate', 'R2_Pur_negotiate'
]);

const wb2 = XLSX.readFile('data/TFC_Round2.xlsx');
dump(wb2, 'TFC_Round2.xlsx', [
  'R2_Finance', 'R2_Sales_customer', 'R2_Sales_product', 'R2_Sales_decisions',
  'R2_Pur_supplier', 'R2_Pur_decisions', 'R2_Ops_mixing_bottling', 'R2_Ops_warehousing',
  'R2_Ops_decisions', 'R2_SC_component', 'R2_SC_product', 'R2_SC_decisions'
]);

const wba = XLSX.readFile('data/TFC_Analysis_R-2_R2.xlsx');
dump(wba, 'TFC_Analysis_R-2_R2.xlsx', ['Bottling line', 'Mixers', 'Customer', 'Product', 'Component', 'Supplier', 'Warehouse, Salesarea']);
