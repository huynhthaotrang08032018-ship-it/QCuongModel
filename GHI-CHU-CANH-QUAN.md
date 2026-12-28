# Đại học Đồng Tháp 3D · H1, A1 và Vườn Địa Cầu

Mốc so sánh là [QCuongModel 34ab60b](https://github.com/huynhthaotrang08032018-ship-it/QCuongModel/commit/34ab60b4f52e33a33645143e8ca7709c90fd3d02), bản đã có Nhà xe 1 và đường ra Cổng A. Các thay đổi được tích hợp vào game Three.js hiện có. Tỉ lệ chi tiết, độ rủ của rèm, đá, cây và các mặt khuất được ước lượng theo ảnh.

## Cách xem

Giải nén và mở **DThU-3D.html** trên Chrome hoặc Edge có WebGL 2. Bản chơi gói chung mô hình, hình ảnh và mã vào một tệp. Mở **Địa điểm** và chọn góc muốn kiểm tra.

| Góc trong game | Chi tiết cần xem | Mã chính trong thư mục js |
| --- | --- | --- |
| Sảnh H1, Hồ sen | Mặt đứng xanh nhạt, 6 nhịp cửa đôi, khung kính, rèm có nếp mở khác nhau, lưới quạt dàn nóng, hai cây cắt tầng cạnh bậc thềm | h1-west.js, h1-ceremony.js |
| Lễ trao bằng H1, Góc chụp kỷ niệm | Phông, hoa, chữ nổi và thảm đỏ hiện theo góc sự kiện. Đổi về Sảnh H1 để trở lại ngày thường. Các vật cản và bản đồ dẫn đường đổi theo cảnh | h1-ceremony.js, main.js |
| Hòn non bộ, Đá và sen | Các khối đá lệch vai, vân đá và vệt rêu, mặt nước màu trà, mép gạch xanh, lá sen cong có gân, cánh hoa và ba cá chép bơi theo lòng hồ | lotus-garden.js, environment/lotus-details.js, environment/finishes.js |
| Dãy A1 | Lan can ốp gạch bo cong gần tháp kính, gờ trên, đáy sàn, tay nắm cửa, biển phòng 201 và quạt trần | a1.js |
| Đài phun nước | Dòng nước rơi qua ba tầng, gợn nước ở chân tia và âm thanh thay đổi theo khoảng cách, hướng nhìn | environment/falls.js, environment/foley.js, gate-garden.js |
| Quả địa cầu, Lối gạch vòng cung, Ngã rẽ Cổng A | Vỏ cây, lá sát đất, thảm cỏ, hạt sỏi và độ nhám mặt đường. Dương xỉ, dừa cạn và cỏ lay nhẹ theo gió | environment/field.js, foliage.js, avenue-life.js, paving.js |
| Nhà xe 1 · Lối chính | Thêm vân bê tông mòn trên nền. Giữ nguyên mái, trụ, vạch sơn và mặt bằng theo bản gộp | parking-hall.js |

Nhấn **Khám phá** và dùng **WASD** để đi bộ. Kéo chuột để nhìn quanh. Phím **V** đổi góc nhìn, **B** mở bản đồ, **M** bật hoặc tắt âm thanh. Tiếng bước chân thay đổi theo mặt đường và thảm cỏ.

## Phạm vi và kiểm tra

- Giữ vị trí địa cầu, tâm đài phun nước, trục đường, cửa ra vào và mặt bằng nhà xe. Không thêm xe. Giữ các tệp Blender, GLB kiến trúc và khu Khát Vọng, khu Futsal, dãy B hiện có.
- Dùng 10 bộ tài nguyên CC0 của Poly Haven. Xem nguồn và cách nối vật liệu trong `textures/real/SOURCES.md` của mã nguồn hoặc `Giay-phep/Poly-Haven.md` của bản chơi.
- 24 ảnh WebP và 1 GLB mới chứa 8 biến thể cây tầng thấp. Các bản sao dùng chung lưới và được ẩn theo khoảng cách. Đặt 178 cụm với 874 cây, bụi và nhánh cỏ nhỏ. Kiểm tra tâm từng bản sao với vùng lát sân và đường.
- Kiểm tra 2.490 vị trí trên 8 tuyến, bao gồm hai phía đài phun nước, nhánh qua địa cầu, lối dọc A1 và lối vòng cung. Không phát hiện va chạm tại các điểm lấy mẫu. Trong nhóm 32 cây chính quanh vườn, khoảng hở nhỏ nhất theo bán kính tán ước lượng là 0,32 m. Đây là số đo trong mô hình, chưa phải số đo ngoài trường.
- Kiểm tra 7 vật cản của lễ trao bằng khi đổi chế độ. Thử âm thanh nước ở gần và xa, bước chân trên cỏ và nền cứng, khi đứng yên, nhảy và tắt tiếng.
- Bản này là trò chơi WebGL. Việc kiểm tra tập trung vào các góc đã sửa và các tuyến đi bộ nêu trên. Chưa đo FPS trên thiết bị của người chơi, chưa kiểm chứng hiện trường bằng bản vẽ đo đạc.

## Chạy lại từ mã nguồn

Trong thư mục QCuongModel, chạy `python -m http.server 8000` và mở `http://localhost:8000/?view=sanhh1`. Thử thay tham số bằng `hosen`, `honbo`, `daya1`, `letraobang`, `diacau`, `voiphun`, `raconga` hoặc `nxin`.

Chạy `python tools/build_portable.py DThU-3D.html` để tạo lại tệp chơi độc lập với Python 3. Ghi chú của lần gộp trước vẫn nằm trong `GHI-CHU-GOP.md`.
