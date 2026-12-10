# Bình chọn trực tiếp tại hội trường – Hướng dẫn cài đặt (~15 phút)

Hệ thống này **tách riêng** với bình chọn Facebook: dùng một Google Sheet mới và một trang web mới.

## Gồm các file
| File | Dùng để |
|---|---|
| `Code.gs` | Backend: dán vào Apps Script của Google Sheet mới |
| `index.html` | Trang khán giả quét QR vào để bình chọn |
| `manchieu.html` | Màn chiếu trên LED/máy chiếu: mã QR to + bảng xếp hạng cập nhật trực tiếp |
| `config.js` | Nơi dán link Apps Script; logo (tên.png), logo khoa, ảnh nền (Back chốt) đã trỏ sẵn về Drive |


## Bước 1 – Google Sheet + Apps Script
1. Tạo **Google Sheet mới** (vd: "Bình chọn hội trường MIRAE").
2. Tiện ích mở rộng → Apps Script → xóa code mẫu → dán toàn bộ `Code.gs` → Lưu.
3. Chọn hàm `setup` → **Chạy** → cấp quyền. Sheet sẽ có 3 trang: **CauHinh**, **ThiSinh**, **PhieuBau**.
4. Trang **ThiSinh** đã được **điền sẵn 15 thí sinh** (SBD 01–15, họ tên, lớp, link poster trên Drive). Hãy rà lại họ tên cho đúng dấu, nhất là SBD 05, 09, 11, 13, 14.
   - ⚠️ **Bắt buộc:** vào Drive, chia sẻ 2 thư mục (poster thí sinh + tài nguyên) ở chế độ **Bất kỳ ai có đường liên kết – Người xem**. Nếu không, khán giả sẽ không thấy ảnh, logo và nền.
5. Triển khai → **Triển khai mới** → loại **Ứng dụng web**
   - Thực thi dưới dạng: **Tôi**
   - Ai có quyền truy cập: **Bất kỳ ai**
   → Copy URL kết thúc bằng `/exec`.

> Sửa code sau này: Triển khai → Quản lý triển khai → ✏️ → Phiên bản: **Mới** (giữ nguyên URL).

## Bước 2 – Đưa web lên GitHub Pages
1. Mở `config.js` → dán URL `/exec` vào `API_URL`.
2. Tạo repo mới (vd: `binh-chon-mirae`) → upload `index.html`, `manchieu.html`, `config.js`.
3. Settings → Pages → Branch `main` / root → Save.
   - Trang bình chọn: `https://thaidang24.github.io/binh-chon-mirae/`
   - Màn chiếu: `https://thaidang24.github.io/binh-chon-mirae/manchieu.html`

Mã QR trên màn chiếu **tự tạo** trỏ về trang bình chọn. Muốn in QR ra standee thì chụp màn hình trang màn chiếu, hoặc tạo QR từ link trang bình chọn.

## Bước 3 – Điều khiển trong đêm sự kiện (trang CauHinh)
| Ô | Giá trị |
|---|---|
| `TRANG_THAI` | `CHUA_MO` (khán giả chỉ xem trước thí sinh) → `MO` (bắt đầu bầu, trang tự mở sau ~5 giây) → `DONG` (khóa cổng) |
| `AN_KET_QUA` | `CO` = màn chiếu chỉ hiện tổng lượt bầu, giấu điểm từng người (giữ hồi hộp) → đổi `KHONG` lúc công bố |
| `KHOA_THIET_BI` | `CO` = mỗi điện thoại chỉ bầu 1 lần. Đổi `KHONG` nếu cho phép nhiều người dùng chung máy |
| `TEN_SU_KIEN`, `TIEU_DE`, `PHU_DE` | Chữ hiển thị trên trang |

## Đảm bảo "mỗi người 1 phiếu" như thế nào
- **Khóa theo MSV**: mỗi MSV (khách mời thì dùng SĐT) chỉ bầu được 1 lần, kiểm tra trên server.
- **Khóa theo thiết bị**: điện thoại đã bầu sẽ không bầu tiếp được, kể cả khi nhập MSV khác.
- Server xử lý phiếu lần lượt (LockService) nên không bị trùng khi cả hội trường bấm cùng lúc.
- Tất cả phiếu nằm ở trang **PhieuBau** (thời gian, MSV, họ tên, SBD) → hậu kiểm, xóa phiếu gian lận nếu cần.

⚠️ Nếu ai đó dùng tab ẩn danh/điện thoại khác **và** MSV của người khác thì vẫn qua được khóa thiết bị. Lúc đó trang PhieuBau sẽ là bằng chứng để BTC hậu kiểm, nên nhớ đối chiếu MSV khi công bố kết quả.

## Mẹo cho buổi diễn
- Test trước 1 lượt bằng 2–3 điện thoại, sau đó **xóa các dòng test trong PhieuBau** (giữ dòng tiêu đề).
- Nên phát WiFi riêng cho hội trường nếu sóng 4G yếu.
- Mở `manchieu.html` trên máy chiếu → bấm "⛶ Toàn màn hình" (góc dưới trái).
