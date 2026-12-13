# Âm Viện — Nghi lễ trừ tà

Game kinh dị 3D ngắn cho một người. Bạn vào vai pháp sư tại khoa nội bỏ hoang lúc 3 giờ 17 phút. Giải thoát hai vong linh bằng hai lá bùa. Game có tiếng động bất ngờ và đèn chớp. Có thể tắt đèn chớp trong Cài đặt.

## Chơi

**Bản có hai vong linh mới:** chạy `npm ci` rồi `npm run dev` hoặc `npm run build`. Bản web nằm trong `dist/`; bản chơi ngoại tuyến một tệp là **`exports/Am-Vien.html`**. Tệp `Am-Vien.html` ở thư mục gốc là bản cũ để đối chiếu, không phải bản dựng mới.

Mở tệp vừa dựng bằng Chrome hoặc Edge có WebGL 2. Nên bật tăng tốc đồ họa. Nếu trình duyệt hạn chế mở tệp cục bộ, chạy `python -m http.server 3000` từ thư mục chứa tệp rồi mở `http://localhost:3000/Am-Vien.html`.

- WASD di chuyển, Shift chạy, rê chuột để nhìn quanh. Nếu trình duyệt chưa bắt chuột, nhấp vào cảnh hoặc kéo chuột để xoay.
- Đến gần xe thuốc có ánh vàng rồi nhấn E. Mỗi phòng có một món.
- Khi có giấy dó, chu sa và chỉ đỏ, nhấn C để chế bùa. Mỗi lá dùng một lần.
- Khi tâm ngắm đỏ, nhấn chuột trái hoặc phím cách để trừ tà trong phạm vi 8 m.
- Esc hoặc P tạm dừng. Trừ tà thành công hồi một điểm sinh lực, tối đa ba điểm.
- Trên màn hình cảm ứng, xoay ngang, kéo cần tròn bên trái, vuốt để nhìn, chạm E, C hoặc Bùa.
- Tiến độ chỉ tồn tại trong lượt chơi hiện tại.

## Mã nguồn

Dùng Node.js 22 trở lên. Cài bằng `npm ci`, chạy `npm run dev`. Chạy `npm run test:spirits` để so sánh dữ liệu bệnh viện, đạo cụ, tay và kiểm tra các tư thế trên hai mẫu mới mà không cần trình duyệt. Phép thử này dùng bộ đọc GLB và các khớp thật của Three.js, không kiểm tra GPU hay tốc độ hiển thị. Chạy `npm test` trong lúc máy chủ phát triển ở cổng 5173 đang bật, với Chromium tại /usr/bin/chromium. Bài kiểm tra mô phỏng lộ trình qua sáu phòng, hai lần trừ tà, chơi lại và mất hết sinh lực.

- `art/Hospital.blend` và `public/hospital.glb` là bản nền gốc. Giữ nguyên để tái sử dụng bệnh viện, bàn tay, hình nhân trên giường và các ảnh bề mặt. Khi chạy Vite hoặc build, `art/hospital.mjs` ghép dữ liệu Blender từ `art/spirits/` thành **một GLB duy nhất**, thay đúng 24 bộ phận của hai vong. Game không tải thêm gói nhân vật lúc chơi. Không dùng máy chủ tĩnh trỏ thẳng vào `public/`; hãy phục vụ `dist/`.
- Muốn dựng lại nhân vật: cài Blender 4.3 và mở thư mục dự án, chạy `npm run spirits`. Lệnh xuất hai nhóm nhân vật có thể chỉnh sửa trong **`exports/Am-Vien-Hai-Vong-Linh.blend`** và `exports/spirits.glb`, rồi cập nhật `art/spirits/`. Tệp Blender chứa tư thế gốc và ảnh đóng gói. Sao lưu chỉnh sửa thủ công trước khi chạy lại. Không cần dựng lại toàn bộ bệnh viện.
- Sau khi sửa nhân vật, chạy lại `npm run spirits`, khởi động lại Vite nếu đang mở, chạy `npm run test:spirits` và `npm run build`. Nếu chỉ sửa trong Blender, xuất GLB ghi đè `exports/spirits.glb` với tên bộ phận, trục cục bộ và bộ ảnh gốc được giữ nguyên, rồi chạy `node art/repack-spirits.mjs` thay cho `npm run spirits`. Bản vá nén dùng mã SHA-256 để phát hiện tệp nền hoặc dữ liệu nhân vật bị thay đổi ngoài quy trình.
- game.js lắp phòng từ các nhóm GLB, tạo hiệu ứng, giấy bùa và vật phẩm bằng Three.js. lite.js tối giản chiếu sáng khi dùng SwiftShader hoặc llvmpipe. main.js điều khiển giao diện và tổng hợp âm thanh bằng Web Audio.
- Hình nền menu là minh họa tạo riêng bằng AI. Cảnh chơi dựng 3D thời gian thực. Phông Be Vietnam Pro và EB Garamond theo SIL Open Font License. Three.js theo MIT. Xem thư mục licenses.

### Cập nhật tạo hình nhân vật

- `art/characters.py` giữ mô hình tay pháp sư và các hàm tạo hình chung. `art/specter.py` dựng Vong áo trắng, gồm khuôn mặt, màng nước mắt, tóc ướt, áo liệm và hai cánh tay. Biểu cảm hàm được lưu ở Shape Keys → Clench trên SpecterHead. Giá trị 0 là há rộng và 1 là khép bớt. Kết cấu mặt visage.png và grin.png là ảnh tạo riêng bằng AI, được ánh xạ lên lưới mặt 3D. Các bề mặt da bàn tay, áo và hạt gỗ được tạo bằng art/surfaces.py. Tệp ảnh cần thiết đã có trong public.
- characters.js điều khiển các khớp, nếp áo, chuyển động tóc và màu mắt. Kẻ Bám Trần sử dụng chuyển động riêng trong crawler.js. Bùa và bóng ngón tay trên giấy được dựng ở thời gian chạy.
- Bản Blender mới chỉ chứa hai vong linh. Tay cầm bùa vẫn dùng dữ liệu gốc, không thay đổi tỉ lệ hay hoạt ảnh.


### Kẻ Bám Trần

- art/crawler.py tạo hình bệnh nhân quấn băng, lồng ngực, dây truyền dịch, ba cặp chi và hình nhân phủ vải trên giường. Mặt dùng kết cấu grin.png. Trong crawler.js, mỗi chi được điều khiển bằng động học nghịch hai đoạn, với bàn tay là điểm tựa. Tệp Blender lưu tư thế gốc, hoạt ảnh chạy trong Three.js.
- scares.js xử lý các ảo ảnh theo góc nhìn, khoảng cách và tiến độ. Một số cảnh loại trừ lẫn nhau. Hướng người chơi quay lại sau lần nhặt vật phẩm đầu tiên quyết định cảnh ở cửa. Âm thanh định hướng dùng Web Audio. Chỉ vong linh đang săn đuổi mới gây sát thương và trở thành mục tiêu có thể trừ tà.
- Trong Cài đặt, tắt Đèn chớp để tắt chớp sáng, rung máy và thay đổi góc nhìn đột ngột. Các cảnh hù cùng âm thanh bất ngờ vẫn còn. Âm lượng có thể điều chỉnh riêng.
- `art/preview.py` sử dụng bản nền cũ; để xem hai nhân vật mới, mở `exports/Am-Vien-Hai-Vong-Linh.blend` sau bước dựng.
