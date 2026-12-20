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
  - `ThiSinh`: SBD | Họ tên | Lớp | Link poster Google Drive. **Từ 12/12/2026 còn 8 thí sinh vào bình chọn tại hội trường** (giữ SBD gốc): 01 Bùi Thị Diệu Hương, 02 Nguyễn Thùy Dương, 05 Vũ Quỳnh Chi, 06 Cao Thị Duyến, 07 Lò Lan Anh, 09 Tiêu Kim Ngân, 10 Lê Phương Nhi, 15 Hoàng Quỳnh Mai. (`setup()` trong Code.gs vẫn chứa danh sách 15 người ban đầu – không chạy lại.)
  - `PhieuBau`: thời gian | MSV/SĐT | họ tên | SBD | mã thiết bị | trình duyệt.

### Vì sao không host trang trên Apps Script
Link `script.google.com/.../exec` mở trực tiếp trên điện thoại **bị lỗi "Rất tiếc, không thể mở tệp"** khi máy đăng nhập nhiều tài khoản Google. Vì vậy trang nằm trên GitHub Pages, gọi API bằng `fetch` (không gửi cookie → không dính lỗi). Không chuyển ngược lại.

## Files

| File | Vai trò |
|---|---|
| `index.html` | Trang khán giả: lưới thí sinh (8) → chọn → nhập MSV/SĐT + họ tên → gửi. Tự thử lại khi nghẽn, hỏi trạng thái cổng 7–13 s/lần (có jitter). |
| `manchieu.html` | Màn chiếu: QR + **chỉ hiện người đang dẫn đầu** (poster, vương miện; hoà thì "đồng dẫn đầu", tối đa 3). **Không hiện điểm từng thí sinh** – yêu cầu của BTC vì nhạy cảm. Chỉ hiện tổng lượt. Hỗ trợ màn dọc (iPad). |
| `config.js` | `API_URL`, link logo MIRAE / logo khoa / sao 3D / nền (Drive qua `lh3.googleusercontent.com/d/<id>`), `REFRESH_SECONDS`. |
| `sparkle.js` | Hiệu ứng sao kim tuyến nền (canvas) + `sparkleBurst()`. |
| `Code.gs` | **Bản sao** code Apps Script (xem lưu ý bên dưới). |
| `HUONG-DAN.md` | Hướng dẫn cũ (thời còn dùng GitHub Pages của repo khác) – một số bước đã lỗi thời; ưu tiên file này. |

Khi sửa `config.js`/`sparkle.js`, **tăng số `?v=` trong thẻ `<script src="config.js?v=…">`** ở cả 2 trang để điện thoại không dùng bản cache cũ.

## API (Apps Script `doGet` / `doPost`)

- `GET ?action=info&device=<id>` → `{ok, event, title, subtitle, status, round, candidates[], voted?}` (cache 8 s).
- `GET ?action=results` → info + `total`, `hidden`, `candidates[].votes` (cache 3 s).
- `POST` body text/plain JSON `{action:'vote', sbd, msv, name, device, ua}` → `{ok, sbd}` hoặc `{ok:false, code}` với `code` ∈ `CLOSED`, `BAD_ID`, `BAD_NAME`, `BAD_SBD`, `DUP_ID`, `DUP_DEVICE`, `BUSY`.
- Chống trùng: mỗi MSV/SĐT 1 phiếu + mỗi thiết bị 1 phiếu (kiểm tra trên Sheet trong `LockService`). MSV/SBD/device ghi kèm dấu `'` để Sheet không bỏ số 0 đầu.
- "Vòng" (`round`, Script Property `VONG`): `xoaHetPhieu()` đổi vòng → mọi điện thoại tự quên trạng thái "đã bầu".

### Hàm điều khiển nhanh (chọn hàm trong editor Apps Script rồi bấm Chạy)
- `moCong()` – mở cổng · `dongCong()` – đóng cổng
- `xoaHetPhieu()` – xoá toàn bộ phiếu + đổi vòng + đưa cổng về `CHUA_MO`
- `setup()` – chỉ dùng lần đầu (tạo Sheet + 3 trang + 15 thí sinh)
- `taoTabTongHop()` – tạo/làm mới tab `TongHop` trong Sheet (số phiếu, xếp hạng, tỷ lệ từng thí sinh – công thức tự cập nhật, dấu `;` theo locale VN). Đã chạy 20/12.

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

Đồng bộ trang Bảng xếp hạng MIRAE (Facebook): nền tím đêm + ảnh nền "Back chốt", logo APD + logo khoa (file gốc nền đen → trang tự xoá nền đen & cắt sát bằng canvas, hàm `keyBlack`), chữ MIRAE lớn, dòng chữ xanh ngọc giãn cách (Montserrat 800), tiêu đề chữ in hoa không chân đậm gradient hồng–tím (Montserrat 900), viền vàng `#f3d48a` cho thí sinh được chọn/dẫn đầu, vài ngôi sao 3D (`sao.png`) – **ít thôi**. Không dùng bục neon.

## Mini game "Vườn Sao MIRAE" (thư mục `vuon/`)

**Từ 13/12/2026: bỏ tưới/bón/bắt sâu → khán giả viết lời chúc.** 10 lời chúc/ngày/khán giả (MSV/SĐT, làm mới 0:00; `LUOT_MOI_NGAY`, `LUOT_THIET_BI_MOI_NGAY`=30 – `capNhatLuotNgay()` đã chạy), chọn Công khai (hiện tên) hoặc Riêng tư (ẩn danh; UI ghi "chỉ thí sinh đọc được" – theo yêu cầu Thái không nhắc BTC, nhưng BTC vẫn thấy trong Sheet). Người gửi chọn kiểu giấy (10 hình `PAPER_K` × 6 màu, cột I `Kiểu giấy` = `hinh:mau`). **Cây Sao luôn hoàn chỉnh** (`stageOf` luôn trả st=4, không còn giai đoạn/khoá đồ/thưởng giai đoạn); `state.gardens[].hang` = 36 lời chúc mới nhất `[hình, màu, riêng tư]` treo trên cây. Mỗi lời chúc +10 xu (`COIN_PER_NOTE`), mỗi ngày mỗi vườn tự nhận +50 xu (`DAILY_COINS`, `daily_()` chạy khi đọc state, cột Q `Ngày nhận thưởng`, cộng bù nếu bỏ lỡ ngày). Thí sinh không gửi lời chúc. Trang Sheet `LoiChuc` (Thời gian | SBD | Mã | Họ tên | CONG_KHAI/RIENG_TU | Nội dung | Trạng thái | Thiết bị) – BTC gõ `XOA` ở cột Trạng thái để ẩn lời chúc ác ý (vẫn tính vào cây). Lọc từ tục ở cả client lẫn server (`BAD_WORDS`). API: `GET ?action=notes&sbd=&code=` (cache 10 s), `POST {action:'note', sbd, text, mode:'pub'|'priv', id, name, device}`. `capNhatLoiChuc()` chạy 1 lần để tạo trang `LoiChuc`. Vuon cột E/F = số lời chúc công khai/riêng tư, I = lúc nhận lời chúc gần nhất.

Game vườn của 8 thí sinh, **tách riêng** khỏi bình chọn (Sheet + Apps Script riêng). Chỉ để vui, không tính điểm.

- Link: https://thaidang24.github.io/mirae-2026/vuon/ (vườn từng thí sinh: `#/v/05`; thử giờ: `?time=day|dawn|dusk|night`)
- Backend: project Apps Script **"MIRAE 2026 - Vuon Sao"**, Sheet **"MIRAE 2026 – Vườn Sao (game)"** (ID trong Script Properties `SHEET_ID`). URL `/exec` trong `vuon/config.js`. `API_URL` để trống = chế độ thử (lưu localStorage).
- Sheet: `CauHinh` (TRANG_THAI, LUOT_MOI_BUOI=1, LUOT_TS_MOI_BUOI=3, LUOT_THIET_BI_MOI_BUOI=3, NGUONG=15,40,90,160). Lượt tính theo buổi: sáng 5–12h, chiều 12–18h, tối 18–5h, `Vuon` (mã thí sinh ở cột D – **không** đưa mã vào repo), `NguoiChoi`, `NhatKy`.
- Hàm điều khiển: `moGame()`, `dongGame()`, `xoaHetLuotCham()`; `setup()` và `capNhatCauHinh()` đã chạy, không chạy lại.
- Xu sao: mỗi lượt chăm +1 xu cho vườn, lên giai đoạn thưởng 30/50/80/120, khởi đầu 50. Cửa hàng (`catalog.js` ↔ `CATALOG` trong Code.gs, giá kiểm tra phía server): ~48 món trang trí theo vị trí đặt (1 món/vị trí) + ~35 món trang phục (outfit/head/hand/back). Cột Sheet `Vuon` N–P: Xu, Đồ đã mua (JSON), Trang bị (JSON). `capNhatCuaHang()` đã chạy.
- Đảo có nhân vật đi dạo + bóng thoại, nhãn trạng thái, pháo hoa (tối), nút Toàn cảnh / Bay vòng quanh / Ngày-Đêm (localStorage `vs_time`).
- Trang chính kiểu bảng điều khiển (giống "LB Editor Island"): thanh tiêu đề + nút Toàn cảnh/Bay vòng quanh/Ngày-Đêm/Tạm dừng, cột trái danh sách thí sinh (trạng thái đi dạo), giữa là hòn đảo (lớp tĩnh `.isl-base` + lớp động `.isl-ov` cho nhân vật/nhãn/pháo hoa), cột phải: lượt của bạn, tiến độ, hoạt động mới (`feed` từ NhatKy). Chạm khu vườn → zoom + thẻ xem trước → Vào vườn.
- Hiệu năng: nhân vật trên đảo & nhãn là **thẻ HTML** (`.wkr`, `.itag`) dịch chuyển bằng `transform` (GPU); camera bay dùng CSS transform trên `.isl-base`, xong mới đổi `viewBox`; pháo hoa/hạt sáng vẽ trên canvas bằng ảnh mẫu (`sprite`). Trang vườn: SVG cảnh tĩnh (`.scn`, tắt animation) + nhân vật trong `#charBox` (HTML) + `.fxov` cho hiệu ứng chăm. **Không dùng filter SVG** (dùng bản sao `.shd`/`.sil` cho bóng & viền), không mix-blend/backdrop-filter; mọi animation trong `.isl-base` bị tắt. Web bình chọn (`index.html` gốc) có nút ngôi sao Mi góc phải dưới mở `vuon/` ở tab mới.
- Đảo kiểu đồ chơi 3D (đảo nhiều tầng, đài sen pha lê, khu vườn nổi khối) + canvas `.isl-fx` (hạt sáng, sao băng); vườn cũng có hạt sáng. Âm thanh: `audio.js` (Web Audio, nhạc hộp nhạc tự sinh + tiếng tưới/bón/bắt sâu/mua/lên giai đoạn), nút 🎵 góc trái dưới, lưu `vs_sound`. Tránh `filter: blur` trên lớp chuyển động (rất nặng).
- Files: `index.html` (UI giấy cắt), `game.js` (cảnh SVG, ngày/đêm theo giờ VN, Cây Sao, nội thất, phản ứng nhân vật, trợ lý Mi), `chibi.js` (nhân vật chibi tự vẽ theo đặc điểm từng thí sinh + Mi), `Code.gs` (bản sao backend, sửa xong phải triển khai "Phiên bản mới").
- **Cập nhật 13/12 tối:** tên đúng là **Cao Thị Duyến** (`capNhatTenDuyen()` đã chạy). Header chỉ còn logo chữ Mirae (bỏ logo khoa). Hai thẻ riêng: **Cư dân MIRAE** (người chơi, có Đăng xuất) và **Thí sinh** (đăng nhập mã, có Đăng xuất); bỏ thẻ Tiến độ. Đảo rộng 1000 (`IW`, `CAM_FULL=[0,50,1000,1040]`), vòng vườn trên + khu chung dưới (`PLACES`: Công viên, Đài phun nước, Quán Trà Sữa) – nhân vật đi tới, gặp nhau thì trò chuyện + thả tim (`arrive`, `heartsAt`); nút 👋 Vẫy chào ở thẻ xem trước. Note có hoa văn (`PAPER_PAT`, pattern SVG `#pt-*` trong index.html, Sheet lưu `hinh:mau:hoavan`). Cửa hàng: xem trước đồ trên trời đúng vùng, tab **Sắp xếp** kéo thả (`equip.pos`), 17 món mới (slot mới `skyD`), một số quần áo free. **Tạo dáng nhân vật** (`equip.look`: skin/hair/bang/hc/ex; chibi.js `SKINS/HAIRC/HAIRS/BANGS`). Ban ngày: mây trôi + tia nắng + lấp lánh trên canvas (`skyFx`). Nhạc: tự bật lại khi quay về Safari (`revive`), `navigator.audioSession='playback'`. Mi chào bằng giọng `vuon/audio/mi-hello.mp3` (edge-tts HoaiMy, tạo qua GitHub Actions nhánh tạm). Modal mở/đóng có chuyển cảnh.
- **Cập nhật 13/12 khuya:** bỏ ngày/đêm → **4 mùa** (`season()`: `?season=` / localStorage `vs_season` / theo tháng thật; nút trên thanh tiêu đề xoay Xuân→Hạ→Thu→Đông→tự động). Mùa ánh xạ sang bảng màu cũ qua `SEASON_PD` (xuân=dawn, hạ=day, thu=dusk, đông=night), bảng `SKY` đã đổi màu đồi/cỏ theo mùa; hạt rơi theo mùa trên canvas (`fallSprite`: hoa đào, bướm, lá phong, tuyết). Đảo rộng hơn: `IW={icy:700,rx:520,ry:480}`, `CAM_FULL=[-20,40,1040,1260]`; hàng khu thứ 2 (`stage` Sân khấu MIRAE, `ferris` Vòng quay Ngôi Sao, `lake` Hồ Thiên Nga, lối đi nối từ hàng 1 qua `from`); cảnh quan `sceneryItems()` (cây đổi màu theo mùa/thông phủ tuyết, luống hoa, đèn, ghế, cối xay gió, hải đăng). **Phông nền vườn miễn phí** (`bgSVG`, 9 loại `bg_*`, tab 🏞️ Phông nền trong cửa hàng, `equip.bg`, server `cleanEquip_` nhận `bg`).
- Không ghi lượt chăm thử vào Sheet thật khi chưa được Thái cho phép.
- **Màn chiếu Vườn Sao (20/12):** `vuon/manchieu.html` – trái: QR vào `vuon/`, tổng lời chúc, 3 lời chúc mới nhất; phải: iframe `index.html?kiosk=1`. Chế độ `?kiosk=1` trong game.js: ẩn mọi khung/nút, **luôn hiện toàn cảnh cả đảo, không bay** (theo yêu cầu Thái 20/12; `kbox()` còn giữ nếu cần bật lại tour), camera đổi viewBox từng khung (không dùng transform), gửi số liệu lên trang cha bằng `postMessage({vs:'state',…})` (`kioskPost`). Trang tự tải lại iframe mỗi 30 phút.
