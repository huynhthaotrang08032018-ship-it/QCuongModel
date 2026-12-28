# Đại học Đồng Tháp 3D

Game tham quan khuôn viên DThU bằng Three.js và WebGL 2. Bản này mở tại góc nhìn từ sân trước H1. Mã JavaScript, thư viện, nhân vật, âm thanh, video hướng dẫn, phông chữ, vật liệu và các mô hình GLB đều nằm trong dự án. Có thể chạy trực tiếp bằng máy chủ Python, không cần cài npm hay Blender để chơi.

## Chạy trên máy

Giải nén toàn bộ gói. Mở thư mục chứa `index.html` cùng `start.py`. Cài Python 3.8 trở lên và dùng trình duyệt có WebGL 2.

- **Windows** – Bấm đúp `Chay-game.cmd` hoặc chạy `py start.py`.
- **macOS và Linux** – Mở Terminal từ thư mục này và chạy `python3 start.py`.

Giữ cửa sổ máy chủ mở khi chơi. Nếu trình duyệt chưa bật, mở địa chỉ máy chủ in ra. Nếu cổng 3000 đang bận, chạy `python start.py --port 8080`. Nhấn Ctrl+C để dừng. Mở trực tiếp HTML bằng giao thức file có thể khiến trình duyệt chặn mô hình và module.

Ở mục **Địa điểm**, chọn góc xem. Trong chế độ **Khám phá**, dùng WASD để đi, kéo chuột để xoay và nhấn V để đổi góc nhìn. Có thể chọn nhanh khi khởi chạy.

| Lệnh | Khu vực |
| --- | --- |
| `python start.py --view h1nguoc` | H1 nhìn từ phía sảnh |
| `python start.py --view flyh1` | H1 nhìn từ khán đài |
| `python start.py --view nxin` | Bên trong nhà xe |
| `python start.py --view nxgrove` | Hàng cây cạnh trạm nhà xe 1 |
| `python start.py --view ra4san` | Từ sảnh A4 |
| `python start.py --view diacau` | Cụm chữ và quả địa cầu |
| `python start.py --view voiphun` | Đài phun nước và đường ra Cổng A |
| `python start.py --view raconga` | Ngã rẽ Cổng A |
| `python start.py --view hosen` | Hồ sen |
| `python start.py --view gateb` | Cổng B |

## Nhà xe 1 và Vườn Địa Cầu

Xem [ghi chú đối chiếu với bản nhà xe](GHI-CHU-GOP.md) để biết vị trí đã sửa, mã góc nhìn và cách kiểm tra lối đi. Chọn **Địa điểm → Quả địa cầu → Khám phá** để đi bộ từ vườn. Có thể tìm **Nhà để xe 1** trên bản đồ để đi ngược về nhà xe.

Để tạo một tệp chơi ngoại tuyến trên máy tính, chạy `python tools/build_portable.py` ở thư mục gốc. Mở `DThU-3D.html` bằng Chrome hoặc Edge có WebGL 2. Tệp này chứa sẵn mô hình, ảnh, âm thanh và phông chữ. Khi chỉnh sửa game, dùng `start.py` và chỉ đóng gói lại sau khi sửa xong.

## Đưa mã nguồn lên GitHub

Thư mục gốc của kho cần chứa trực tiếp `index.html`, `start.py`, `js/`, `models/`, `source/` và ba tệp ẩn `.gitignore`, `.gitattributes`, `.nojekyll`. Dùng Git trên máy hoặc GitHub Desktop để chuyển cả các tệp Blender lớn. Gói ZIP không chứa lịch sử Git, tài khoản hay cấu hình remote.

### Kho đã có commit

Dùng một bản clone sạch của kho đích. Tạo nhánh mới trong bản clone trước khi chép mã để giữ nguyên nhánh chính.

```sh
git switch -c cap-nhat-dthu-h1
```

Chép **nội dung** thư mục DThU-H1 đã giải nén vào gốc bản clone. Chép cả tệp ẩn, giữ nguyên thư mục .git của bản clone. Nếu kho có quy tắc Git riêng, gộp chúng với hai tệp cấu hình đi kèm. Xem kỹ danh sách tệp trước khi commit.

```sh
git status --short
git add -A
git diff --cached --stat
git commit -m "Cập nhật khuôn viên DThU, H1 và nguồn Blender"
git push -u origin cap-nhat-dthu-h1
```

Sau đó mở pull request từ nhánh vừa đẩy. Kiểm tra riêng những tệp cũ chỉ có trên kho vì thao tác chép đè vẫn giữ chúng.

### Kho trống chưa có commit

Mở Terminal trong thư mục đã giải nén, thay URL mẫu bằng địa chỉ kho của bạn.

```sh
git init -b main
git add -A
git diff --cached --stat
git commit -m "Thêm mã game Đại học Đồng Tháp 3D"
git remote add origin https://github.com/TAI-KHOAN/TEN-KHO.git
git push -u origin main
```

Nếu kho đã có README hoặc commit trên GitHub, dùng quy trình cho kho đã có commit. Trước khi đặt kho ở chế độ công khai, kiểm tra quyền chia sẻ các mô hình, âm thanh và hình ảnh. Giữ các tệp giấy phép đi kèm. Nếu đổi tên kho khi đóng gói ứng dụng Capacitor, rà lại liên kết điều khoản trong `js/legal.js`.

## Cấu trúc và chỉnh sửa

| Đường dẫn | Nội dung |
| --- | --- |
| `index.html`, `css/`, `js/` | Giao diện, logic, camera, cảnh, chuyển động và va chạm. Điểm khởi tạo 3D ở `js/main.js`. |
| `models/`, `textures/`, `san-trong/` | Mô hình dùng trong game, bề mặt và dữ liệu cảnh. Xem thêm `textures/VAT-LIEU.md`. |
| `anh/`, `audio/`, `media/`, `fonts/`, `vendor/` | Tài nguyên giao diện, âm thanh, video hướng dẫn, phông chữ và thư viện. |
| `source/` | Năm dự án Blender hiện có, hai tệp dữ liệu cảnh nén và dữ liệu mặt đường. |
| `tools/` | Script dựng mô hình, tạo vật liệu và xuất tọa độ. |
| `tests/tools/` | Bộ kiểm tra cảnh và tuyến di chuyển hiện tại. |
| `tests/legacy/` | Script kiểm tra các vòng trước. Một số cần ảnh hoặc đường dẫn của môi trường cũ. |

`HUONG-DAN.txt` được giữ nguyên từ gói chơi riêng. Với bản mã nguồn này, các tệp Blender nằm sẵn trong `source/`. Ảnh và video tham chiếu riêng, log và thư mục chụp thử các vòng cũ được để ngoài gói. Nếu tải theo hai phần, giải nén `DThU-H1.zip` và `Dthu3d-extras.zip` vào cùng một thư mục cha để ghép thành một thư mục DThU-H1.

### Blender và dữ liệu cảnh

Dùng Blender 4.3.2. Mở `source/Nha-xe-1.blend`, chọn Material Preview, nhấn phím 0 trên bàn phím số để xem camera đã lưu. Các script sau ghi đè đầu ra tương ứng. Tạo commit lưu thay đổi thủ công trước khi chạy lại.

| Script chạy bằng Blender | Đầu ra chính |
| --- | --- |
| `tools/build_a4.py` | `A4.blend`, `a4.glb` |
| `tools/build_exit.py` | `Loi-ra-A4.blend`, `loi-ra.glb` |
| `tools/assemble_exit.py` | `Tuyen-A4.blend` từ `scene-a4.json.gz` |
| `tools/build_h3.py` | `KhatVong.blend`, `h3-detail.glb` từ `models/h3.glb` |
| `tools/build_parking.py` | `Nha-xe-1.blend` từ `scene-nha-xe.json.gz` và texture nhà xe |

Ví dụ chạy từ gốc khi lệnh blender có trong PATH.

```sh
blender --background --factory-startup --python-exit-code 1 --python tools/build_parking.py
```

Các cảnh tổng hợp dùng dữ liệu tại thời điểm xuất. Sửa tệp .blend không tự cập nhật JavaScript hoặc các tệp GLB. Một số tài sản chỉ có phiên bản GLB hoặc được tạo bằng mã. Muốn tạo lại texture nhà xe, dùng Python có NumPy, SciPy và Pillow để chạy `python tools/parking_materials.py`.

### Kiểm tra

Công cụ `tools/build_paving.py` được bổ sung để xuất lại năm lớp tọa độ hiện có từ `source/paving.json`. Nó không tự tính lại hình học từ sơ đồ hay ảnh. Chạy `python tools/build_paving.py --check` để đối chiếu. Bỏ `--check` khi cần ghi lại `js/paving-data.js`.

Bộ thử tự động cần Linux x86-64, môi trường đồ họa có WebGL 2 và MiniBrowser tại `/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser`. Từ gốc dự án, dùng lệnh sau để lưu ảnh và `metrics.json` vào `out/`.

```sh
python3 tests/tools/runner.py . out h1nguoc,sanhh1,flyh1,nxin oblique skip
```

Trên máy khác có thể kiểm tra thủ công bằng các lệnh khởi chạy ở đầu tài liệu.
