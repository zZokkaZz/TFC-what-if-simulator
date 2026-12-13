import openpyxl

def dump_excel_model():
    wb = openpyxl.load_workbook('notes/team_excel/TFC_Model_R0_-_R1.xlsx', data_only=True)
    wb_f = openpyxl.load_workbook('notes/team_excel/TFC_Model_R0_-_R1.xlsx', data_only=False)
    print("SHEETS:", wb.sheetnames)
    for name in wb.sheetnames:
        ws = wb[name]
        ws_f = wb_f[name]
        print(f"\n==================== SHEET: {name} (rows={ws.max_row}, cols={ws.max_column}) ====================")
        for r in range(1, min(ws.max_row + 1, 140)):
            row_vals = []
            for c in range(1, min(ws.max_column + 1, 20)):
                v = ws.cell(r, c).value
                vf = ws_f.cell(r, c).value
                if v is not None or vf is not None:
                    col_let = openpyxl.utils.get_column_letter(c)
                    if isinstance(vf, str) and vf.startswith('='):
                        row_vals.append(f"{col_let}{r}={v!r} [f:{vf}]")
                    else:
                        row_vals.append(f"{col_let}{r}={v!r}")
            if row_vals:
                print(f"R{r}: " + " | ".join(row_vals))

if __name__ == '__main__':
    dump_excel_model()
