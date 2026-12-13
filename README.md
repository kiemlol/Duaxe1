# Âm Viện — Nghi lễ trừ tà

Game kinh dị 3D ngắn cho một người. Bạn vào vai pháp sư tại khoa nội bỏ hoang lúc 3 giờ 17 phút. Giải thoát hai vong linh bằng hai lá bùa. Game có tiếng động bất ngờ và đèn chớp. Có thể tắt đèn chớp trong Cài đặt.

## Chơi

Mở Am-Vien.html bằng Chrome hoặc Edge có WebGL 2. Nên bật tăng tốc đồ họa. Nếu trình duyệt hạn chế mở tệp cục bộ, chạy `python -m http.server 3000` từ thư mục chứa tệp rồi mở `http://localhost:3000/Am-Vien.html`.

- WASD di chuyển, Shift chạy, rê chuột để nhìn quanh. Nếu trình duyệt chưa bắt chuột, nhấp vào cảnh hoặc kéo chuột để xoay.
- Đến gần xe thuốc có ánh vàng rồi nhấn E. Mỗi phòng có một món.
- Khi có giấy dó, chu sa và chỉ đỏ, nhấn C để chế bùa. Mỗi lá dùng một lần.
- Khi tâm ngắm đỏ, nhấn chuột trái hoặc phím cách để trừ tà trong phạm vi 8 m.
- Esc hoặc P tạm dừng. Trừ tà thành công hồi một điểm sinh lực, tối đa ba điểm.
- Trên màn hình cảm ứng, xoay ngang, kéo cần tròn bên trái, vuốt để nhìn, chạm E, C hoặc Bùa.
- Tiến độ chỉ tồn tại trong lượt chơi hiện tại.

## Mã nguồn

Dùng Node.js 22 trở lên. Cài bằng `npm ci`, chạy `npm run dev`. Lệnh `npm run build` tạo thư mục dist cho máy chủ tĩnh và bản HTML độc lập. Chạy `npm test` trong lúc máy chủ phát triển ở cổng 5173 đang bật, với Chromium tại /usr/bin/chromium. Bài kiểm tra mô phỏng lộ trình qua sáu phòng, hai lần trừ tà, chơi lại và mất hết sinh lực.

- art/Hospital.blend chứa kiến trúc và các nhóm mô hình bố trí bên cạnh để chỉnh sửa. Ảnh bề mặt được đóng gói trong tệp. Mô hình tay đại diện pháp sư ở góc nhìn thứ nhất. Vong áo trắng và Kẻ Bám Trần có hai bộ mô hình riêng.
- Dựng lại từ thư mục dự án bằng `python art/textures.py` với NumPy và Pillow, rồi `blender -b -P art/models.py` với Blender 4.3. Hai lệnh ghi lại tệp ảnh, Blender và GLB. Sao lưu trước nếu đã chỉnh sửa thủ công.
- game.js lắp phòng từ các nhóm GLB, tạo hiệu ứng, giấy bùa và vật phẩm bằng Three.js. lite.js tối giản chiếu sáng khi dùng SwiftShader hoặc llvmpipe. main.js điều khiển giao diện và tổng hợp âm thanh bằng Web Audio.
- Hình nền menu là minh họa tạo riêng bằng AI. Cảnh chơi dựng 3D thời gian thực. Phông Be Vietnam Pro và EB Garamond theo SIL Open Font License. Three.js theo MIT. Xem thư mục licenses.

### Cập nhật tạo hình nhân vật

- art/characters.py tạo bàn tay, thân, tay và đầu vong linh. Biểu cảm hàm được lưu ở Shape Keys → Clench trên SpecterHead. Giá trị 0 là há rộng và 1 là khép bớt. Kết cấu mặt visage.png và grin.png là ảnh tạo riêng bằng AI, được ánh xạ lên lưới mặt 3D. Các bề mặt da bàn tay, áo và hạt gỗ được tạo bằng art/surfaces.py. Tệp ảnh cần thiết đã có trong public.
- characters.js điều khiển các khớp, nếp áo, chuyển động tóc và màu mắt. Kẻ Bám Trần sử dụng chuyển động riêng trong crawler.js. Bùa và bóng ngón tay trên giấy được dựng ở thời gian chạy.
- Tệp Am-Vien-Nhan-Vat.blend chứa riêng mẫu nhân vật. Bàn tay đã phóng đại ba lần để đặt cạnh vong linh và lá bùa minh họa là một vật thể có thể ẩn. Trong game và Hospital.blend, tỷ lệ bàn tay vẫn là 1:1. Chuyển động và ánh sáng thời gian thực chạy trong game.


### Kẻ Bám Trần

- art/crawler.py tạo hình bệnh nhân quấn băng, lồng ngực, dây truyền dịch, ba cặp chi và hình nhân phủ vải trên giường. Mặt dùng kết cấu grin.png. Trong crawler.js, mỗi chi được điều khiển bằng động học nghịch hai đoạn, với bàn tay là điểm tựa. Tệp Blender lưu tư thế gốc, hoạt ảnh chạy trong Three.js.
- scares.js xử lý các ảo ảnh theo góc nhìn, khoảng cách và tiến độ. Một số cảnh loại trừ lẫn nhau. Hướng người chơi quay lại sau lần nhặt vật phẩm đầu tiên quyết định cảnh ở cửa. Âm thanh định hướng dùng Web Audio. Chỉ vong linh đang săn đuổi mới gây sát thương và trở thành mục tiêu có thể trừ tà.
- Trong Cài đặt, tắt Đèn chớp để tắt chớp sáng, rung máy và thay đổi góc nhìn đột ngột. Các cảnh hù cùng âm thanh bất ngờ vẫn còn. Âm lượng có thể điều chỉnh riêng.
- Chạy `blender -b art/Hospital.blend -P art/preview.py` để tạo bản xem riêng của nhân vật trong thư mục ../shared. Chạy `npm test` khi máy chủ phát triển đang mở để kiểm tra các tình huống xuất hiện, biến mất, rượt đuổi và kết thúc.
