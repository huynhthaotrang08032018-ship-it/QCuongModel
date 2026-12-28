# Nhà xe 1, H1 và đường ra Cổng A

Bản đối chiếu là [QCuongModel ở commit 01f50ce](https://github.com/huynhthaotrang08032018-ship-it/QCuongModel/commit/01f50ced06141078b0cf14ac823d57616ef5e078). Bản gộp mở ở góc nhìn từ sân trước H1. Chọn **Địa điểm** để chuyển khu, rồi nhấn **Khám phá** để đi bộ.

## Phần giữ từ bản nhà xe

- Giữ nhà xe 1, trạm vào, mái, khung thép, nền bê tông, vạch đỗ, cây bên trạm và lối đi dọc hông. Giữ cách đặt camera khi đi vào gian có mái.
- Giữ sân H1, hồ sen, khán đài, khu A4, lối ra và phần sân tròn dưới tháp kính A1.
- Giữ nguyên các tệp Blender trong `source/`, toàn bộ `models/` cùng mã nhà xe trong `js/parking-hall.js`, `js/parking-plan.js` và `js/h1-side.js`. Không thêm xe.

## Phần thay đổi so với 01f50ce

| Khu vực | Thay đổi | Góc kiểm tra |
| --- | --- | --- |
| Quả địa cầu | Chuyển tâm cụm từ (37,11 · 44,74) đến (41,85 · 39,90). Dùng lại mô hình cầu, dựng cụm chữ I ♥ DThU, bệ và sân lát đá. Bỏ vật cản ở tâm cũ. | `diacau`, `nhintoa` |
| Vườn tượng | Nối lối đá từ sân địa cầu sang đường gạch, bố trí tượng trên bệ đỏ, bồn sen, đèn, chậu cây và hai nhánh qua vườn. | `loida`, `tuongda`, `tuongchim` |
| Đài phun nước | Đặt bồn ba tầng ở (56,68 · 50,72). Chừa lối đi hai bên, thêm đảo cỏ, hàng cau và lối vòng cung. | `voiphun`, `vongcay` |
| Tòa A và Cổng A | Bổ sung sảnh, bậc và mái che nhìn từ vườn, chỉnh mặt trong cổng, vạch qua đường và nét sơn vàng. | `duongtoa`, `raconga` |
| Tháp A1 | Dịch điểm bắt đầu đi bộ 34 cm theo trục Z. Vạch qua đường bám theo vị trí sân tròn của tháp trong bản nhà xe. | `doca1` |
| Mục Địa điểm | Thêm 10 góc trên. Bổ sung 16 ảnh còn thiếu của nhà xe, H1, sân bóng và khán đài. | `nxgrove`, `h1nguoc`, `flyseat` |

Tọa độ theo trục X và Z, đơn vị mét trong game. Các khoảng cách được dựng theo hình ảnh và video tham chiếu, chưa có số đo khảo sát tại trường.

## Kiểm tra khi đi bộ

1. Từ **Nhà xe 1 · Lối chính**, bật **Khám phá**, tìm **Vườn Địa Cầu** trên bản đồ và chọn chỉ đường. Đi ngược lại bằng cách tìm **Nhà để xe 1**.
2. Từ **Quả địa cầu**, đi qua lối đá đến đài nước. Thử cả hai phía của bồn, sau đó đi tiếp về **Cổng A**. Chọn **Dọc đường A1** để xem đoạn vỉa hè vòng qua tháp.
3. Chọn **Từ sảnh A4**, kiểm tra đường ra và đổi về **H1 · Flycam từ sân trước**. Có thể dùng lệnh `python start.py --view h1nguoc` để trở lại góc mặc định.

## Mã đã gộp

- `js/gate-garden.js` dựng vườn, quản lý mặt nền, cây, tượng, va chạm, vị trí dẫn đường và hình vẽ trên bản đồ.
- `js/main.js` nạp địa cầu trước khi vào game, kết nối các bản đồ, thêm góc nhìn và chuyển sang góc thứ nhất tại 10 vị trí mới. Nhà xe vẫn dùng camera riêng.
- `js/landscape.js`, `js/lotus-garden.js` và `js/paving.js` phối hợp cây, nền vườn và đường. Sân H1 tiếp tục lấy cao độ từ bản nhà xe.
- `index.html`, `js/boot.js`, `js/campus-play.js`, `textures/views/` và `start.py` cập nhật danh sách, ảnh và lệnh chọn góc.
- `tools/build_portable.py` đóng gói bản ngoại tuyến bằng thư viện chuẩn Python.
