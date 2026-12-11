# MIRAE 2026 – Web bình chọn "Thí sinh được yêu thích nhất" tại hội trường

Cuộc thi Nữ sinh Thanh lịch MIRAE 2026 – Khoa Cơ bản và Ngoại ngữ Kinh tế, Học viện Chính sách và Phát triển (APD).
Đây là hệ thống bình chọn **trực tiếp tại hội trường** (quét QR → bầu trên điện thoại), **tách riêng** với bình chọn qua like/share Facebook. Không trộn với repo `Voting-Serene-Grace`.

Người phụ trách: Thái (repo owner `ThaiDang24`). Trả lời bằng tiếng Việt.

## Kiến trúc

```
Điện thoại khán giả ──► GitHub Pages (index.html)        ─┐
Màn chiếu hội trường ─► GitHub Pages (manchieu.html)     ─┼─► Google Apps Script Web App (JSON API) ─► Google Sheet
                                                          ─┘
```

- **Frontend (repo này, nhánh `main`)** – GitHub Pages, tự deploy khi push (~1–2 phút).
  - Trang khán giả: https://thaidang24.github.io/mirae-2026/
  - Màn chiếu: https://thaidang24.github.io/mirae-2026/manchieu.html (QR tự trỏ về trang khán giả)
- **Backend** – Google Apps Script project **"MIRAE 2026 - Binh chon hoi truong"** (trên Google account của Thái, script.google.com), triển khai Web App, quyền "Bất kỳ ai". URL `/exec` nằm trong `config.js` (`API_URL`).
- **Dữ liệu** – Google Sheet **"MIRAE 2026 – Bình chọn tại hội trường"** (Sheet do script tự tạo, ID lưu trong Script Properties `SHEET_ID`). 3 trang:
  - `CauHinh`: `TEN_SU_KIEN`, `TIEU_DE`, `PHU_DE`, `TRANG_THAI` (ô B5: `CHUA_MO` / `MO` / `DONG`), `KHOA_THIET_BI` (CO/KHONG), `AN_KET_QUA` (CO/KHONG).
  - `ThiSinh`: SBD | Họ tên | Lớp | Link poster Google Drive (hiện dự kiến 8 thí sinh, SBD 01–08; trang hiện đúng số dòng có trong Sheet).
  - `PhieuBau`: thời gian | MSV/SĐT | họ tên | SBD | mã thiết bị | trình duyệt.

### Vì sao không host trang trên Apps Script
Link `script.google.com/.../exec` mở trực tiếp trên điện thoại **bị lỗi "Rất tiếc, không thể mở tệp"** khi máy đăng nhập nhiều tài khoản Google. Vì vậy trang nằm trên GitHub Pages, gọi API bằng `fetch` (không gửi cookie → không dính lỗi). Không chuyển ngược lại.

## Files

| File | Vai trò |
|---|---|
| `index.html` | Trang khán giả: lưới thí sinh (2 cột điện thoại, 4 cột màn rộng) → chọn → nhập MSV/SĐT + họ tên → gửi. Tự thử lại khi nghẽn, hỏi trạng thái cổng 7–13 s/lần (có jitter). |
| `manchieu.html` | Màn chiếu: QR + **chỉ hiện người đang dẫn đầu** (poster, vương miện; hoà thì "đồng dẫn đầu", tối đa 3). **Không hiện điểm từng thí sinh** – yêu cầu của BTC vì nhạy cảm. Chỉ hiện tổng lượt. Hỗ trợ màn dọc (iPad). |
| `config.js` | `API_URL`, link logo MIRAE / logo khoa / sao 3D / nền (Drive qua `lh3.googleusercontent.com/d/<id>`), `REFRESH_SECONDS`. |
| `sparkle.js` | Hiệu ứng nền sao kim tuyến (canvas) + `sparkleBurst()`, `heartBurst()`, `confettiRain()`, `celebrate()`. Tự dừng khi tab ẩn. |
| `deco.js` | Trang trí dùng chung: dây sao treo (`data-garland`), đốm sáng bokeh, cành nguyệt quế vàng (`data-laurel`), đường kẻ hoa văn `.orn-div`. |
| `Code.gs` | **Bản sao** code Apps Script (xem lưu ý bên dưới). |
| `HUONG-DAN.md` | Hướng dẫn cũ (thời còn dùng GitHub Pages của repo khác) – một số bước đã lỗi thời; ưu tiên file này. |

Khi sửa `config.js`/`sparkle.js`/`deco.js`, **tăng số `?v=` trong thẻ `<script src="config.js?v=…">`** ở cả 2 trang để điện thoại không dùng bản cache cũ.

## API (Apps Script `doGet` / `doPost`)

- `GET ?action=info&device=<id>` → `{ok, event, title, subtitle, status, round, candidates[], voted?}` (cache 8 s).
- `GET ?action=results` → info + `total`, `hidden`, `candidates[].votes` (cache 3 s).
- `POST` body text/plain JSON `{action:'vote', sbd, msv, name, device, ua}` → `{ok, sbd}` hoặc `{ok:false, code}` với `code` ∈ `CLOSED`, `BAD_ID`, `BAD_NAME`, `BAD_SBD`, `DUP_ID`, `DUP_DEVICE`, `BUSY`.
- Chống trùng: mỗi MSV/SĐT 1 phiếu + mỗi thiết bị 1 phiếu (kiểm tra trên Sheet trong `LockService`). MSV/SBD/device ghi kèm dấu `'` để Sheet không bỏ số 0 đầu.
- "Vòng" (`round`, Script Property `VONG`): `xoaHetPhieu()` đổi vòng → mọi điện thoại tự quên trạng thái "đã bầu".

### Hàm điều khiển nhanh (chọn hàm trong editor Apps Script rồi bấm Chạy)
- `moCong()` – mở cổng · `dongCong()` – đóng cổng
- `xoaHetPhieu()` – xoá toàn bộ phiếu + đổi vòng + đưa cổng về `CHUA_MO`
- `setup()` – chỉ dùng lần đầu (tạo Sheet + 3 trang + 8 thí sinh mẫu)

## ⚠️ Sửa backend

`Code.gs` trong repo **không tự đồng bộ** với Apps Script. Muốn backend thay đổi phải:
1. Sửa code trong editor Apps Script (và cập nhật `Code.gs` ở repo cho khớp).
2. Triển khai → Quản lý tuỳ chọn triển khai → ✏️ (bút chì, **không phải** nút lưu trữ) → Phiên bản: **Phiên bản mới** → Triển khai. URL `/exec` giữ nguyên.

Project Apps Script còn 2 file `Index.html`, `ManChieu.html` – bản cũ khi trang còn host trên Apps Script, không dùng nữa (giữ để `doGet` không lỗi).

## Tải & kiểm thử

- Apps Script giới hạn ~30 lượt xử lý đồng thời/tài khoản. Đã đo: 300 người mở trang rải trong 15 s → 300/300 thành công, p90 ≈ 2,4 s. Ghi phiếu tuần tự (~0,5–1 s/phiếu), client tự thử lại tối đa 8 lần.
- **Không** tự ghi phiếu thử vào Sheet thật khi chưa được Thái cho phép; thử xong phải `xoaHetPhieu()`.
- Test cục bộ: copy site, thay `API_URL` bằng mock, chạy Playwright (route `lh3.googleusercontent.com` / `drive.google.com` sang ảnh local; Google Fonts dùng `@fontsource/montserrat`, `@fontsource/be-vietnam-pro`).

## Nhánh `video-assets`

Video hướng dẫn bình chọn 16:9 (~62 s, giọng đọc vi-VN-HoaiMyNeural, nhạc + SFX tự tổng hợp). Nhánh này có GitHub Actions `build-video-assets` tải ảnh từ Drive và tạo giọng đọc (`tools/build.py`, `tools/lines.json`) rồi commit vào `assets/`. Không merge vào `main`.

## Phong cách giao diện

Đồng bộ trang Bảng xếp hạng MIRAE (Facebook): nền tím đêm + ảnh nền "Back chốt", logo APD + logo khoa (file gốc nền đen → trang tự xoá nền đen & cắt sát bằng canvas, hàm `keyBlack`), chữ MIRAE lớn, dòng chữ xanh ngọc giãn cách (Montserrat 800), tiêu đề chữ in hoa không chân đậm gradient hồng–tím (Montserrat 900), viền vàng `#f3d48a` cho thí sinh được chọn/dẫn đầu, poster hiện **trọn khung không cắt** (`object-fit:contain` + ảnh mờ lấp nền, tỉ lệ khung `--ar` tự đo theo ảnh thật), vài ngôi sao 3D (`sao.png`) – **ít thôi**. Không dùng bục neon. Poster thí sinh là ảnh **vuông 1:1**, đã có sẵn tên + SBD bên trái → không đặt nhãn đè lên ảnh (SBD nằm ở huy hiệu vàng dưới ảnh). Ảnh thật để test có ở nhánh `video-assets` (`assets/img/`).
