# Âm Viện · Chương I — Hồ sơ 06: Tiếng gõ đáp

Ba mươi năm sau trận lũ, một y tá tìm đến bạn với hai vòng tay mang cùng số giường. Cứ 03:17, ống nước nhà cô lại vang lên hai tiếng gõ, rồi một tiếng đáp. Vào bệnh viện bỏ hoang, lần theo các mảnh hồ sơ và trả từng cái tên về đúng trang sổ. Game kinh dị 3D một người chơi; có âm thanh bất ngờ và hiệu ứng chớp, có thể giảm trong Cài đặt.

## Chơi

Chạy `npm ci` rồi `npm run dev` hoặc `npm run build`. Bản web nằm trong `dist/`; bản chơi ngoại tuyến một tệp là **`exports/Am-Vien.html`**. Tệp `Am-Vien.html` ở thư mục gốc là bản cũ để đối chiếu, không phải bản dựng mới.

Mở tệp vừa dựng bằng trình duyệt có WebGL 2. Nên bật tăng tốc đồ họa. Nếu trình duyệt hạn chế mở tệp cục bộ, chạy `python -m http.server 3000` từ thư mục chứa tệp rồi mở `http://localhost:3000/Am-Vien.html`.

- **Máy tính**: WASD di chuyển, Shift chạy, chuột để nhìn quanh, E tương tác, C mở/đóng Sổ trấn linh, Space hoặc chuột trái tung bùa, Esc hoặc P tạm dừng. Nếu trình duyệt chưa bắt chuột, nhấp vào cảnh hoặc kéo chuột để xoay.
- **Cảm ứng**: nên xoay ngang, kéo cần tròn bên trái để đi (kéo vượt mép để chạy), vuốt bên phải để nhìn; chạm nút tương tác theo ngữ cảnh, Sổ hoặc Bùa. Nút II tạm dừng.
- **Ban ngày** không có vong, kể cả ảo ảnh. Đi theo mũi tên, đến gần xe thuốc sáng vàng và bấm E. Mỗi tầng có 6 xe. Phòng lẻ (01/03/05 và 201/203/205) có thêm manh mối. Phòng chẵn có vật tư dự phòng.
- **Sổ trấn linh**: đọc các trang Manh mối và Vong linh. Ở bảng Chế tạo, dùng 1 giấy dó + 1 chu sa + 1 chỉ đỏ cho Bùa trấn linh. Sau khi đã có bùa, có thể thắt Nút hộ mệnh bằng 1 chu sa + 1 chỉ đỏ để tự đỡ một đòn.
- **Vào đêm**: cần cả 3 manh mối của tầng hiện tại và 1 bùa. Về **đồng hồ đầu hành lang**, bấm E rồi chọn **Vào đêm · 03:17**. Đợi ảo ảnh tan, giữ vong thật trong tâm ngắm ở phạm vi 8 m khoảng 1 giây. Khi vòng chuyển đỏ, tung bùa. Trượt không mất bùa.
- **Bình minh**: thu vong thành công sẽ lưu tên trong sổ, hồi đầy sinh lực và kết thúc đêm. Sau lần thứ nhất, đến thang máy cuối hành lang, bấm E để lên tầng 2. Có thể đi lại giữa hai tầng vào ban ngày. Thu vong thứ hai để mở đoạn kết và đọc lại cả hai hồ sơ.
- **Thử lại**: nếu bị hạ hoặc chọn Về ban ngày trong Sổ, bạn giữ manh mối, vật tư, bùa và nút hộ mệnh mang vào đêm. Tiến độ chỉ tồn tại trong lượt chơi hiện tại. Chơi lại từ đầu hoặc tải lại trang sẽ bắt đầu hồ sơ mới.

## Bản thử Lối thoát

Bản thử tiếp tục câu chuyện **Hồ sơ 06**, giữ vật tư, chế bùa, hai vong và ban ngày an toàn. Mục tiêu của bản này là để người chơi có lựa chọn thực sự khi bị đuổi, thay vì chỉ chạy lui trên một hành lang.

- **Đi vòng**: khảo sát hành lang Hộ lý (A) và Hậu cần (B) khi còn sáng; các cửa sau nối khu phòng bệnh với hai cánh mới. Khi vong đứng giữa bạn và hành lang chính, tìm cửa còn lại để đổi tuyến. Rèm chắn, vách và đạo cụ lớn có va chạm: chạy vòng qua chúng, đừng cố chạy xuyên.
- **Cắt tầm nhìn rồi ẩn nấp**: bấm E hoặc nút tương tác ở nơi có gợi ý trốn trong tủ hay nằm giả chết trên giường. Chỗ ẩn không bảo đảm an toàn nếu vong thấy bạn chui vào. Lắng nghe và đọc gợi ý trước khi ra. Khi giả chết có thể nhìn quanh; cố di chuyển lâu sẽ làm chăn sột soạt.
- **Tung bùa**: cần nhìn thông tới vong; đừng cố trấn xuyên rèm hoặc vách. Lối đi mới và chỗ ẩn là cách để tránh truy đuổi, không thay thế nghi thức.

## Mã nguồn

Dùng Node.js 22 trở lên. Cài bằng `npm ci`, chạy `npm run dev`.

- `npm test`: kiểm tra điều kiện chuyển ngày/đêm, 720 thứ tự nhặt đồ, hồi phục sau thất bại, điều khiển cảm ứng, đi qua 12 phòng và hai nghi lễ. Dùng đối tượng và bộ đọc GLB của Three.js; mô phỏng DOM, ảnh, âm thanh và WebGL. Không kiểm tra tốc độ khung hình.
- `npm test -- --browser`: chạy thêm bài thử giao diện có WebGL khi máy chủ dev đang mở ở cổng 5173 và đã cài Chromium của Playwright (hoặc đặt biến `CHROMIUM_PATH`). Đặt `GAME_URL` nếu dùng cổng khác.
- `npm run test:spirits`: so sánh dữ liệu bệnh viện, đạo cụ, tay và kiểm tra tư thế trên hai mẫu mới bằng bộ đọc GLB và các khớp thật của Three.js.
- `case06.mjs` quản lý kho đồ, công thức, manh mối, chuyển tầng và nghi lễ. `case06-story.js` chứa nội dung chương; `journal.js` dựng bảng chế tạo và hồ sơ. `floor2.js` thêm lớp nội thất, vật cản và biển phòng tầng 2 trên khung bệnh viện chung; chỉ tầng đang ở được hiển thị và xét va chạm.
- `escape-map.js` dựng cánh nối 3D và vị trí ẩn nấp; `escape-navigation.js` tính đường dựa trên vật cản thực; `stealth.mjs` xử lý phát hiện, dấu vết và tìm kiếm.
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
- scares.js xử lý các ảo ảnh theo góc nhìn, khoảng cách và tiến độ. Một số cảnh loại trừ lẫn nhau. Ảo ảnh chỉ chạy vào ban đêm. Tầng 1 có bóng đi ngang hành lang, tầng 2 có bóng trườn trên trần. Âm thanh định hướng dùng Web Audio. Chỉ vong linh đang săn đuổi mới gây sát thương và trở thành mục tiêu có thể trừ tà.
- Trong Cài đặt, tắt Đèn chớp để tắt chớp sáng, rung máy và thay đổi góc nhìn đột ngột. Các cảnh hù cùng âm thanh bất ngờ vẫn còn. Âm lượng có thể điều chỉnh riêng.
- `art/preview.py` sử dụng bản nền cũ; để xem hai nhân vật mới, mở `exports/Am-Vien-Hai-Vong-Linh.blend` sau bước dựng.
