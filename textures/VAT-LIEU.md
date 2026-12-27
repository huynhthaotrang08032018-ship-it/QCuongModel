# Vật liệu và cấp độ chi tiết

| Thành phần | Dữ liệu và cách dùng |
|---|---|
| Đường | rdasphalt.jpg 1024², asphalt-normal.jpg 2048², asphalt-rough.jpg 1024². Shader trong js/paving.js dùng UV theo mét và trộn hai tỉ lệ. road-mask.png, road-pbr.jpg và road-vien.jpg 4096 × 2400 là tài nguyên trong gói, không đại diện cho mọi bề mặt. |
| H1 và A1 | Mặt kính theo lô, độ nhám 0,185. Phản xạ dùng chung mẫu khu vực sân trong chụp từ hồ, có sai lệch thị sai ở xa. Bản đồ sơn vữa tuyến tính RGBA 256² sinh trong js/environment/finishes.js. Các kênh lần lượt điều khiển loang, vệt đứng, độ nhám và hạt mịn. |
| Bóng tiếp xúc | Dữ liệu một kênh 2048² trên máy tính và 1024² khi nhận diện di động. Vùng phủ 320 × 320 m, suy từ vật cản tĩnh sát mặt đất. Tác động lên nền, gạch, đường và nền nhà xe. Bóng chiếu hướng mặt trời và trường ánh sáng dãy B chạy riêng. |
| Hồ sen | 6 mặt JPEG 512² trong campus, hệ màu sRGB, chụp một lần từ cảnh 3D. Pháp tuyến nước thay đổi theo hai lớp gợn. Vật liệu nước bán trong, đá vôi 512² có độ gồ, đá viền 256², gạch 128², gân lá 256², họa tiết chậu 1024 × 256. |
| Nhà xe và căn tin | Biển mái vòm 2048 × 288, biển làn 640 × 104, biển căn tin 768 × 478, bảng triết lý 1024 × 544 và gạch cột 128 × 1024. CanvasTexture dùng font cục bộ Be Vietnam Pro. |
| Khát Vọng | Giữ atlas và UV gốc. H3_PowderCoat dùng chung cho bốn nhóm gờ, UV theo mét. Cấp 0 từ gần, cấp 1 từ 119 m, cấp 2 từ 185 m tính từ gốc công trình, có vùng trễ. Gờ cửa bổ sung ẩn từ 72 m. |
| Cảnh quan | Cây theo cụm giữ lần lượt 100%, 75%, 50% số lớp tán. Mốc 52 và 99 m trên máy tính, 29 và 66 m khi ở cấu hình nhẹ. js/environment/range.js chọn ba cấp cho các nhóm tĩnh H1, A1, B, cây và chậu. Mốc ra xa 37 và 83 m, lại gần 32 và 76 m tính theo tâm trừ bán kính giới hạn. Di động nhân hệ số 0,82. |
| Va chạm | Va chạm theo hộp có hướng, kiểm tra độ cao và mặt đi lại độc lập với LOD. Cột, bàn, lan can, mép hồ và cánh cửa đi bộ có vật cản riêng. Không thay lưới va chạm bằng từng tam giác. |

Ảnh trong views là hình thu nhỏ của trình chọn góc. Phông chữ, nhạc có sẵn và tài liệu pháp lý của dự án được giữ nguyên. Không thêm xe hoặc âm thanh.

## Mái hiên đối diện A4 và sảnh cong

- `loi-ra/TonVom.png` 512 × 512 tạo bởi `tools/build_exit.py` và nhúng trong GLB. Vật liệu Ton xanh dùng chung ảnh cho màu và độ gồ, bumpScale 0,004, lọc bất đẳng hướng 8. Ba cấp lưới dùng độ trễ 11%. Va chạm từng chân cột, bóng dưới mái và chân trụ được thêm trong `js/exit-a4.js` theo `js/mai-a4.js`.
- `a4/Co bac.png` 512 × 512 dùng cho mặt đứng của bậc cong ở hai cấp gần. `a4/BeTong.png` 1024 × 1024 dùng cho sân. `a4/ViaHe.png` 512 × 512 khác với `loi-ra/DaViaHe.png` 1024 × 1024. Biển A4 dùng canvas 512 × 600. Cửa sảnh điều khiển trong `js/main.js`.
- Các số tam giác dưới đây đếm theo chỉ mục của tệp GLB, chưa xét che khuất hay số lần lặp lúc chạy.

## A4 và sân trong

- textures/a4/ gồm BeTong 1024 × 1024 và bảy ảnh 512 × 512 cho gạch đỏ, men trắng, chân tường, mặt bậc, cổ bậc, ngói, vỉa hè. Tạo lại bằng tools/build_a4.py. Sáu ảnh dùng trong GLB. Hai ảnh BeTong và ViaHe dùng trực tiếp trên nền sân bằng MeshStandardMaterial, roughness 0,89. Tường gạch, chân tường và sân dùng kênh sáng làm bump, UV tính theo mét. Sắc độ theo đỉnh giúp làm tối dưới sàn và trong hốc. Biển A4 tạo từ canvas 512 × 600.
- Mô hình A4 có 13 vật liệu và 46.152 / 11.960 / 3.920 tam giác, LOD theo khoảng cách 0 / 48 / 100 m, trễ 13%. Cây sân trong có ba cấp 0 / 29 / 64 m, trễ 12%. Phần sát mặt đất dùng hộp xoay, vỏ thang dùng 16 đoạn, bậc sảnh ghép các dải theo cung tròn, mỗi vế thang có mặt dốc và chiếu nghỉ riêng. Không đổi vật cản khi đổi cấp.
- js/a4.js kiểm soát LOD, vật liệu sân, cây, biển, bàn ghế, dãy đối diện và lớp va chạm. Lưới Blender dùng UV theo phương chính, quấn quanh vỏ thang. Bo cạnh gần 6 mm và Weighted Normal ở LOD0.

## Đường ra A4

- `loi-ra/DaViaHe.png` và `loi-ra/RanhGach.png` có kích thước 1024 × 1024, chu kỳ 3,2 m gồm 8 viên theo mỗi chiều. Mặt vỉa hè dùng MeshStandardMaterial, roughness 0,83 và bumpScale 0,012.
- `loi-ra/DaChau.png` 512 × 512, gốm đen và nhũ vàng nằm trong `models/loi-ra.glb`. Tám chậu dùng InstancedMesh. Ba lưới riêng có 19.620, 3.708 và 708 tam giác mỗi chậu. Ngưỡng ra xa là 7 và 21 m, ngưỡng lại gần là 6 và 18 m. Mái vòm có 37.424, 6.920 và 2.700 tam giác, ngưỡng 33 và 75 m. Vật cản giữ nguyên khi đổi lưới.
- Tán và cỏ dùng hai bản đồ alpha 512 × 512 tạo bằng mã. Vỏ cành 256 × 512, vân cau 512 × 512, đất 512 × 512, vân gạch kê và bóng tiếp xúc 128 × 128. Hạt ngẫu nhiên cố định để đối chiếu cùng vị trí. Vùng lọc chi tiết đổi theo cụm ở 37 và 83 m trên máy tính, nhân 0,82 trên thiết bị được game nhận là di động. Lá khô và cỏ nhỏ chỉ hiện ở cấp gần.
- `js/exit-plan.js` dùng mét. Trục u hướng ra đường, trục v dọc hàng cau. Đổi vị trí cây chính trong tệp này để ô trồng và thân đi cùng nhau. Khi cập nhật mô hình cũng cần kiểm tra cây chống cọc, dây và các vật nhỏ trong `js/detail-trees.js` cùng bộ lọc vị trí của `QA-DayA4/tools/bake.js`.

## Nhà xe sinh viên số 1

| Tệp JPG trong nha-xe | Kích thước | Cách dùng |
|---|---|---|
| be-tong, be-tong-n, nham | 2048 × 2048 | Màu nền và sơn, pháp tuyến, độ nhám. Vết trám và vùng bám bẩn theo mặt bằng. |
| gach, gach-n | 1024 × 1024 | Màu và pháp tuyến gạch hoa hành lang. |
| ma-kem | 512 × 512 | Bề mặt thép và biến thiên độ sáng theo tọa độ thế giới. |
| vo-cay, vo-cay-n | 512 × 512 | Màu và rãnh vỏ cây ở thân, rễ và nhánh. |

Ảnh màu dùng sRGB. Ảnh pháp tuyến và độ nhám dùng dữ liệu tuyến tính. Mã tạo ảnh ở tools/parking_materials.py. Khi dịch các gốc cây trong js/parking-hall.js cần sửa cả vùng bám bẩn theo mặt bằng trong mã tạo ảnh. Biển dùng canvas tiếng Việt. Ô khoét và viền mái theo vị trí cây, giữ biên ở cả ba LOD. Mái đổi cấp tại 44 và 93 m với hệ số trễ 0,065. Kết cấu thép lặp dùng InstancedMesh. Vật cản giữ nguyên theo khoảng cách.

## Cửa bên H1, vườn và trạm

- H1 dùng lại cặp gạch màu và pháp tuyến, cặp vỏ cây và bản đồ độ sáng từ tôn kẽm. Kính, rèm, ống và mép đá dùng vật liệu tạo trong js/h1-side.js. Bóng mềm dưới cây, cột dùng mặt phẳng alpha 128 × 128.
- Lá chia theo ô, giảm mật độ tại 43 và 83 m. Mái cong H1 có ba lưới tại 0, 39 và 81 m. Mái nối ngắn giữ một lưới. Khung, thân và vật cản không đổi khi chuyển cấp.
- Vườn phía tây dùng cỏ 256 × 512 tạo theo hạt cố định, sỏi 512 × 512, tranh sen 1536 × 256. Mã nằm ở js/h1-ceremony.js. Hoa và biển được minh họa lại, chi tiết chữ nhỏ có giới hạn theo tư liệu.
