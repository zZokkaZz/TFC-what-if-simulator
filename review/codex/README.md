# Codex · Official R2

Dùng model ở commit 35ff79c. Tất cả ROI dưới đây là [model].

- [Báo cáo và bảng nhập game](r2_phuong_an.md)
- [3 phương án chính](r2_phuong_an.json)
- [Bộ loại 32,44%](r2_loai_32_44.json) có ROBUST 30,65%. Trọng tài eval không báo đỏ. Bảng vấn đề Ops trên web báo đỏ vì thuê ngoài 0,0881 giờ/tuần vượt 0,05.
- [161 bộ đối chứng](r2_tham_khao.json) gồm cả bộ loại trên, bỏ nhóm, biến thể, thử tương tác, đề xuất VP và các bộ dẫn đầu từng đợt tìm kiếm. Có bộ vi phạm ngưỡng. Chỉ dùng để phản biện. Ký hiệu A, B, C theo mục 6 của báo cáo.
- [2 biến thể giữ Tight](scripts/du_phong_tight.json)
- [Độ nhạy](do_nhay.csv) và [dữ liệu từng ô](scripts/scan.json). Các tệp kết quả trung gian và nhật ký tìm kiếm nằm trong scripts thuộc thư mục này.

Chạy từ thư mục gốc trong PowerShell. Có thể thay tên tệp bằng một trong các JSON phương án ở trên.

```powershell
$env:OFFICIAL_R2='1'
npx tsx scripts/eval.ts review/codex/r2_loai_32_44.json
```
