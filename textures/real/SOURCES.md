# Tư liệu cho bản DThU 3D · Cảnh quan

Mười bộ tài nguyên tải từ [Poly Haven](https://polyhaven.com/). Các mô hình và bản đồ vật liệu này được công bố theo [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), theo [trang giấy phép của Poly Haven](https://polyhaven.com/license). Phạm vi CC0 chỉ áp dụng cho các tài nguyên liệt kê ở đây.

| Nguồn gốc | Tác giả | Tệp WebP | Ứng dụng trong game |
| --- | --- | --- | --- |
| [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Rob Tuytel | `asphalt-n.webp`, `asphalt-r.webp`, `asphalt.webp` | Đường nhựa, độ nhám và vết nứt |
| [Leafy Grass](https://polyhaven.com/a/leafy_grass) | Charlotte Baglioni | `turf.webp` | Thảm cỏ xen lá khô |
| [Palm Tree Bark](https://polyhaven.com/a/palm_tree_bark) | Dimitrios Savva, Rico Cilliers | `palm-n.webp`, `palm.webp` | Thân cau |
| [Grey Plaster 03](https://polyhaven.com/a/grey_plaster_03) | Rob Tuytel | `stone-n.webp`, `stone.webp` | Vân hạt trên mặt gạch, đá và nền lối đi |
| [Worn Concrete Floor](https://polyhaven.com/a/worn_concrete_floor) | Dimitrios Savva | `concrete-n.webp`, `concrete.webp` | Vết mòn nền nhà xe |
| [Fern 02](https://polyhaven.com/a/fern_02) | Rob Tuytel, Rico Cilliers | `fern-a.webp`, `fern-n.webp`, `fern.webp` | Dương xỉ, 3 biến thể |
| [Grass Bermuda 01](https://polyhaven.com/a/grass_bermuda_01) | Rico Cilliers | `grass-a.webp`, `grass.webp` | Cỏ Bermuda, 3 biến thể |
| [Periwinkle Plant](https://polyhaven.com/a/periwinkle_plant) | Amal Kumar | `flower-a.webp`, `flower-n.webp`, `flower.webp` | Dừa cạn, 2 biến thể |
| [Marble Cliff 02](https://polyhaven.com/a/marble_cliff_02) | Amal Kumar | `crag.webp`, `crag-n.webp`, `crag-r.webp` | Vách đá hòn non bộ H1, khử bớt sắc màu và thêm rêu ở mép nước |
| [Japanese Camphor Bark](https://polyhaven.com/a/japanese_camphor_bark) | Charlotte Baglioni | `camphor.webp`, `camphor-n.webp`, `camphor-r.webp` | Vỏ cây thân gỗ và nhánh cây |

## Tệp trong bản mã nguồn

Các ảnh đã chuyển sang WebP 512 hoặc 1024 px. Tệp không hậu tố lưu màu sRGB. Hậu tố `-n` là pháp tuyến OpenGL, `-r` là độ nhám, `-a` là mặt nạ lá. Ba loại dữ liệu này đọc theo không gian tuyến tính.

`models/campus-understory.glb` chứa 8 lưới cây đã chọn và giữ UV, pháp tuyến gốc. `js/environment/field.js` gắn vật liệu rời khi chạy game. Khi nhập GLB riêng vào phần mềm 3D, gắn ảnh cùng tên loài thủ công, đặt vật liệu lá hai mặt và dùng ngưỡng alpha 0,43.

Tên lưới gồm `fern0`, `fern2`, `fern3`, `grass5`, `grass8`, `grass10`, `flower0` và `flower1`. Game dùng chung bản sao lưới cho các cụm cây và ẩn theo khoảng cách. Bản chơi ngoại tuyến đã nhúng toàn bộ các tệp trên.
