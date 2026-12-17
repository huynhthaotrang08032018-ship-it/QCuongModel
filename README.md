# Đại học Đồng Tháp · Khuôn viên 3D

Bản web nâng cấp của University Map Simulator. Khuôn viên, mô hình và hoạt động trong game dựa trên dự án sinh viên trong gói DThU 3D gốc.

## Mở game

Giải nén gói ZIP. Mở terminal trong thư mục chứa `index.html` và chạy lệnh sau.

```sh
python -m http.server 3000
```

Mở [http://localhost:3000](http://localhost:3000) bằng trình duyệt có WebGL 2. Three.js và phông chữ đã đi kèm gói. Có thể đưa nguyên thư mục lên dịch vụ lưu trữ web tĩnh.

## Cây xanh và chữ tiếng Việt

Mở [cụm chữ Đồng Tháp](?view=dongthap) để xem đủ chữ Đ, Ồ và Á cùng linh vật sen ở bên phải. [Kéo thanh so sánh](cay-va-chu/index.html) để xem sự thay đổi của cây và biển hiệu từ tám góc trong game.

Phông Be Vietnam Pro được lưu trong thư mục `fonts`. Mô-đun `js/vietnamese.js` tải các kiểu chữ trước khi vẽ biển, đưa dấu về dạng Unicode NFC và căn theo mép thật của chữ. Chữ nổi dùng đường viền của phông trong `js/kv-letters.js`.

Khi sửa cây, đặt gốc ở `js/landscape.js` hoặc trong bồn của `js/row-b.js`. Mô-đun `js/garden-spacing.js` chia khoảng trống giữa các tán cây, chừa khoảng hở cho lá chuyển động. Các chậu và cây cắt tỉa thấp quanh hồ được bố trí riêng trong `js/lotus-garden.js`.

## Dãy A1 và sân trước H1

Game mở ở đường trước dãy A1. Trong **Địa điểm**, chọn một góc nhìn, rồi chọn **Khám phá** để đi bộ tại đó. [Bộ ảnh lần dựng A1 và H1 trước](a1-h1/index.html) lưu các góc nhìn trước khi tỉa cây.

- [Dãy A1](?view=daya1) có hành lang mở, dải lan can gạch trắng, băng rôn và khối kính tròn cuối dãy. [Cổng chào](?view=congchao) nằm bên đầu hồi có tranh môi trường.
- [Sảnh H1](?view=sanhh1) nhìn về vườn. Đi theo lối lát gạch cạnh [hồ sen](?view=hosen) để sang [Trung tâm Học liệu](?view=hoclieu).
- Hàng ô tô cũ trước A1 được ẩn mặc định. [Mở lại với xe đỗ](?view=daya1&xe=1).
- Tỉ lệ công trình và vị trí cây được ước lượng theo ảnh. Tranh tường và biển hiệu được vẽ lại. Các mô-đun chính là `js/a1.js`, `js/h1-west.js`, `js/lotus-garden.js` và `js/court-craft.js`.

## Nhà Khát Vọng

[So sánh trước và sau ở 7 góc nhìn](h3/index.html). Trong mục **Địa điểm**, chọn **H3 từ trên cao**, **Cánh trái H3** hoặc **Từ Hồ Con Rùa**. Chọn **Khám phá**, đi qua cửa giữa và đến sát thang máy để lên tầng 2–9 hoặc sân thượng.

Khối thang bên trái nhô ra phía sân. Mỗi hành lang chạy đến mặt trong của đầu hồi, có sàn, lan can và cửa. Logo và chữ **NHÀ KHÁT VỌNG** nằm trên khối này. Hai giàn chữ lớn đặt ở mái khối chính. Ảnh từ trên cao là căn cứ để đặt các ô xanh và màn hình ở tầng 3. Màn hình hiển thị nội dung minh họa.

Tỷ lệ được ước lượng từ ảnh. Cấu trúc phía sau, phòng thang máy, mặt khuất của hành lang và kết cấu trên mái chưa có bản vẽ để kiểm chứng. Các thư mục `khat-vong`, `mo-hinh`, `san-trong` và `day-b` lưu ảnh các lần dựng trước.

Mô hình mới nằm ở `js/khat-vong.js`. Các thông số ở đầu tệp cũng dùng cho cầu thang, va chạm và điểm dừng thang máy trong `js/main.js`. Chữ nổi sử dụng nét chữ Be Vietnam Pro trong `js/kv-letters.js`. Xem giấy phép ở `fonts/OFL-BeVietnamPro.txt`.

## Đối chiếu kiến trúc

[Xem trước và sau ở 16 vị trí](mo-hinh/index.html). Trong game, bấm **Địa điểm → Sân trường** để xem cả khu trung tâm. Từ đây có thể chuyển thẳng sang **Góc kính A1**, **Mái vòm H1**, **Nhà Khát Vọng** và **Sảnh H2**. Chọn **Giảng đường B1** rồi đi về phía vòm cờ để xem dãy B theo thứ tự từ cổng vào.

Mái H1 có ba nhịp cong, trên đầu hồi có phù hiệu. A1 có tháp kính nối hai cánh nhà. Nhà Khát Vọng có lô gia, biển tầng và bảng tên trên mái. Sảnh H2 có mái đón, bậc đá, máy bán nước và hàng lan can. Dãy B có cầu thang ngoài, mái ngói, bạt che, quầy hàng và sân lưới. Mô hình dựa trên ảnh, sa bàn và video do người dùng cung cấp. Các kích thước, mặt khuất và khoảng lùi đều được ước lượng. Biển quảng cáo, bảng thông báo và phù điêu được vẽ lại.

Mã dựng kiến trúc nằm trong `js/main.js`, `js/flycam-architecture.js`, `js/school-buildings.js` và `js/row-b.js`. Vật liệu biển hiệu nằm ở `js/row-b-art.js`. Cây xanh và chi tiết đường phố nằm ở `js/landscape.js` và `js/avenue-life.js`.

## Từ Futsal đến Cổng B

Chọn **Địa điểm → Futsal → Cổng B** để tới lối lát gạch bên sân Futsal. Bấm **Đi theo tuyến** để xem quãng đi bộ khoảng một phút từ góc nhìn thứ nhất. Bấm tạm dừng trên thanh chỉ đường khi muốn quan sát. Kéo để tự xoay camera. Khi bạn đi bằng bàn phím hoặc cần điều khiển, nhân vật sẽ dừng đi tự động.

- Mở **Địa điểm** rồi chọn **Futsal → Cổng B** để bắt đầu lại. Để đi tự do từ một vị trí khác, chọn **Cổng C**, **Nhà xe số 3** hoặc **Hồ cá heo** rồi bấm **Khám phá**.
- Đi đến gần Cổng C để cánh cửa trượt sang bên. Sau khi vào, rẽ phải, đi theo đường Côn Đảo đến nhà xe số 3. Cầu thang phía tây B1 nối với các hành lang tầng 2 và 3.
- [Xem 11 góc mô hình 3D](futsal-b/index.html). Các khối nhà, vườn, pano và chi tiết trang trí được mô phỏng theo ảnh và video. Kích thước và nhịp đi là ước lượng. Cổng C tự mở để nhân vật đi qua.

Mã cảnh mới nằm ở `js/futsal-walk.js`, `js/row-b.js`, `js/row-b-art.js` và `js/school-buildings.js`. Các góc máy và tuyến tự đi nằm trong `js/main.js`. Để cập nhật mặt đường và bản đồ sau khi chỉnh tọa độ, chạy `python tools/build_paving.py` với Shapely 2.

Khoảng trống giữa mặt nam B1 và hàng rào gồm hàng đa có bồn xây, hồ sen, lối đi lát gạch rộng khoảng 5,3 m, dải cây sát rào và chỗ để xe. Nhà xe số 3 nằm giữa vườn cau và thang ngoài trời B1. Các mặt nhà phía đối diện cổng là cảnh nền ước dựng. Xem các ảnh của tuyến đường trong thư mục `futsal-b`.

## Khoảng sân và lối đi

[Xem 10 góc trước và sau khi nới khuôn viên](khoang-san/index.html). Kéo vạch dọc hoặc dùng phím mũi tên sau khi chọn thanh trượt. Các số đo dưới đây là khoảng cách giữa mép các khối nhà trên mặt bằng game, chưa trừ cầu thang, mái đua hay cây.

| Vị trí | Bản Cổng B | Bản mới |
|---|---:|---:|
| B1 – B2 | 14,7 m | 27,1 m |
| B2 – B3 | 13,7 m | 15,5 m |
| B3 – B4 | 12,6 m | 14,5 m |
| B4 – B5 | 10,8 m | 12,6 m |
| B5 – B6 | 4,4 m | 6,2 m |
| Trung tâm Học liệu – H1 | 7,3 m | 9,1 m |
| A2 – A3 | 6,8 m | 8,9 m |
| T1 – T2 | 2,6 m | 5,1 m |
| Hai nhà thực hành | 1,0 m | 4,4 m |

Trên trục Cổng B, dãy B1 đến B5 lùi khoảng 2,4 m và lòng đường tăng từ 7,2 m lên 8,1 m. Sân lưới, mái che, xe máy, cụm chữ và bồn cây lấy vị trí theo tâm các tòa. Các lối đi mới dẫn tới B6, GĐ1, khu C, hai nhà thực hành và các tòa phía đông. Mở [góc A2 – A3](./?view=pair) hay [dãy B](./?view=full) để tự quan sát.

## Đi từ Cổng B

Chọn **Địa điểm → Cổng B** để đến trục đường Cổng B. Bấm **Khám phá** để đi bộ. Dùng WASD hoặc phím mũi tên để đi, kéo để xoay góc nhìn. Trên điện thoại, dùng cần điều khiển bên trái. Nút đổi góc nhìn cho phép chuyển sang góc nhìn thứ nhất.

- **Địa điểm → Cổng B** đưa camera về đầu đường. Rẽ trái để xem rèm sọc ở B1 và nhà xe mái vòm. Đi tiếp là sân lưới, cửa hàng, B2, Phòng Truyền thống B3, B4 và căn tin B5.
- **Địa điểm → Sân B2 – B3** nhìn về cụm chữ I ♥ DThU. Có thể leo hết hai vế cầu thang ngoài ở B2 và B4. **Cửa hàng** và **Căn tin B5** cũng có góc nhìn riêng.
- Xem lần dựng dãy B trước khi nới sân trong [bộ ảnh Cổng B](day-b/index.html). Chọn góc chụp rồi kéo thanh dọc. Hình khối, màu và vị trí dựa theo ảnh tham chiếu, kích thước ước lượng. Nội dung biển quảng cáo và bảng thi được vẽ lại để trang trí. Cửa hàng và căn tin là địa điểm tham quan.
- Chạy `python tools/build_portable.py` nếu cần xuất lại file `DThU-3D.html` có thể mở độc lập. Trình duyệt cần hỗ trợ WebGL 2 và import map. Một số máy có chính sách chặn mở file HTML cục bộ. Khi đó hãy mở bản web.

## Hành trình năm con dấu

Chọn **Địa điểm → Cổng A**, rồi bấm **Khám phá**. Tìm bàn gỗ có biểu tượng phong bì, chạm **Đóng dấu** hoặc nhấn **F**. Thử chạm vào chú mèo mướp ngồi bên cạnh. Mở **Sổ hành trình** bằng phím **J** để xem dấu đã nhận, chọn điểm tiếp theo hoặc tải bưu thiếp JPG.

- Năm trạm nằm ở Cổng A, sân H1 – A4, Nhà Khát Vọng, sảnh H2 và sân Futsal. Bạn có thể ghé theo bất kỳ thứ tự nào.
- Chọn **Đi theo lộ trình** để nhân vật tự đi. Dùng nút tạm dừng trên thanh chỉ đường để ngắm cảnh, bấm tiếp tục khi sẵn sàng. Chọn **Đến ngay** để chuyển thẳng đến trạm.
- Bấm **B** hoặc chạm bản đồ tròn để mở rộng. Chọn phong bì vàng để đi đến trạm còn thiếu. Dấu tích xanh đánh dấu nơi đã ghé. Nhấn **/** để tìm theo tên tòa nhà, có thể gõ không dấu.
- Sổ được lưu trong trình duyệt trên thiết bị đang chơi. Dữ liệu tách riêng theo địa chỉ web. Nếu xóa dữ liệu trang, bạn sẽ mất tiến độ. Bưu thiếp đã tải về vẫn còn trong máy.

## Sân trong H1 – A4

Mở [ảnh đối chiếu ở lần dựng sân trong trước](san-trong/index.html) và kéo vạch trắng để xem đường từ khán đài, lối đi cạnh H1 và dãy mái đỏ A4. Trong game, vào **Địa điểm → Sân H1 – A4** để nhìn vào sân từ trên cao. Bấm **Khám phá** để bắt đầu trước sảnh A4. Để đi từ Cổng A, tìm A4 trong danh sách rồi chọn chỉ đường.

- [Đường phía khán đài](http://localhost:3000/?view=stand) nối nhà xe 1 với sân Nhà Khát Vọng.
- [Lối từ H1](http://localhost:3000/?view=arcade) đi qua cửa bên H1 và sau dãy A1.
- [Góc sa bàn](http://localhost:3000/?view=miniature) nhìn từ phía cổng qua tháp kính A1.

Hình dáng, số tầng và đường đi của dãy mái đỏ được ước lượng từ sa bàn và ảnh trên cao. Tên A4 giữ theo bản đồ trong game.

## Các góc nhìn theo ảnh và sa bàn

Bấm **Địa điểm** rồi chọn góc nhìn. Ở góc Nhà Khát Vọng, Sảnh H2 hoặc Sân Futsal, bấm **Khám phá** để đi bộ ngay trước lối vào. Dùng **H** để ẩn hoặc hiện giao diện. Trên điện thoại, xoay ngang để xem trọn mặt tiền.

- [Sân trường](http://localhost:3000/?view=campus) nhìn từ phía A1 qua H1 và sân bóng về Nhà Khát Vọng. Đường chính giữa A1 và A2 luôn để trống.
- [Nhà Khát Vọng](http://localhost:3000/?view=kv) có logo ở tháp trái và biển đỏ **ĐẠI HỌC ĐỒNG THÁP** trên mái. Cả hai đều hiển thị sẵn khi mở game.
- [Sân Futsal](http://localhost:3000/?view=futsal) hướng ra đường vào từ Cổng C. Đi giữa hai hàng cau, qua bậc thềm dưới biển xanh để vào sân.
- [Sảnh H2](http://localhost:3000/?view=h2) nằm giữa hai dãy mái đỏ. Đi qua sân lát gạch và sảnh có máy bán nước để đến cầu thang, thang máy.
- [Sa bàn](http://localhost:3000/?view=model) nhìn từ đường Phạm Hữu Lầu. [Góc cầu](http://localhost:3000/?view=river) mở lúc 17 giờ 06 và [Flycam H1](http://localhost:3000/?view=photo) mở lúc 10 giờ 42.

Mở [bộ ảnh phiên bản cũ](anh/index.html) để xem nhanh các công trình. Bố cục, chiều cao, vật liệu và cảnh quan được ước lượng từ sơ đồ trong dự án, ảnh thực tế và ảnh mô hình. Cầu và các nhà ở xa là cảnh nền.

## Điều khiển

- **Khám phá** để đi bộ. Dùng WASD, các phím mũi tên hoặc cần ảo trên điện thoại.
- **Địa điểm** để chọn tổng quan, Cổng A, Cổng B, Nhà Khát Vọng, sân bóng và bản đồ nhìn từ trên xuống.
- Chạm đồng hồ để đổi giữa ngày, hoàng hôn và đêm. Thanh kéo cho phép chọn giờ lẻ.
- Nhấn **Shift** để chạy, **E** để lên hoặc xuống xe, **V** để đổi góc nhìn. Xem các thao tác khác trong **Thêm → Điều khiển**.
- Bấm logo trường để mở cài đặt đồ họa và bố cục. Bấm **N** để hiện tên các tòa nhà hoặc **H** để ẩn giao diện.

## Đường đi và cảnh quan

- Các lối mới nối dãy C với cụm sân tập, dãy B với đường chính, Cổng D với A7. Các nhánh đường dùng chung mép ở nơi giao nhau. Hãy đi bộ từ Cổng A để xem hàng phượng và biển hướng dẫn tới Nhà Khát Vọng.
- Hàng rào, bản đồ nhỏ và vùng va chạm cùng dùng một đường bao. Cổng A, B, C, D và lối Nha khoa vẫn ở vị trí cũ. Phần đất chừa ven rào thay đổi theo công trình và lối đi. Đường bao được ước lượng từ bố cục trong game.
- Cây có thân phân nhánh và tán lá chuyển động nhẹ. Ghế, đèn, bồn hoa, sân tập, biển chỉ dẫn và các điểm giữ xe đã được cập nhật. Game giảm chi tiết lá, song rào và các vật nhỏ khi nhìn từ xa.
- Khi sửa tuyến đường trong `js/main.js`, chạy `python tools/build_paving.py` với Shapely 2 để tạo lại `js/paving-data.js`. Dữ liệu đã tạo sẵn trong gói. Chơi game không cần cài Shapely.

## Cập nhật đồ họa và hiệu năng

- Hồ Con Rùa chuyển sang mô hình nhẹ khi nhìn từ xa. Lưới tra cứu theo vị trí giới hạn số bậc thềm, sàn và mặt đất cần kiểm tra quanh nhân vật. Khi khung hình kéo dài, game chia chuyển động thành nhiều bước ngắn để kiểm tra va chạm.
- Én bay trên sân trường, cánh hoa và đom đóm xuất hiện gần các tán cây. Tùy chọn giảm chuyển động của hệ điều hành sẽ tắt cánh hoa, đom đóm và tự xoay camera khi đi theo lộ trình.

- Cảnh mở ở Nhà Khát Vọng lúc 9 giờ 12. Bầu trời, sương xa, ánh nắng, bóng đổ và đèn khuôn viên thay đổi theo giờ.
- Bổ sung quầng bóng dưới gốc cây, phản xạ nhẹ trên mặt nước và vật liệu kim loại, cùng ánh đèn ấm ở chốt bảo vệ.
- Mô hình và ảnh tải song song. Vườn Địa Cầu tải sau khung hình đầu tiên. Phông Be Vietnam Pro và Three.js 0.170.0 dùng tệp cục bộ.
- Bản đồ nhỏ vẽ từ dữ liệu đường và công trình. Các khối tĩnh cùng vật liệu được gộp ở một số tòa. Song sắt được chia theo đoạn để có thể bỏ qua các đoạn ngoài khung nhìn. Bóng, hiệu ứng và đèn chiếu được cập nhật theo từng mức đồ họa. Chế độ **Tự động** điều chỉnh độ phân giải và mức chi tiết theo tốc độ dựng hình.

Đây là thư mục web đã đóng gói. Kho mã nguồn tạo bản build và các tệp Blender gốc không nằm trong ZIP đầu vào. Giấy phép của phông chữ và thư viện nằm trong `fonts/` và `vendor/three/`.
