# Âm Viện · Cẩm nang thiết kế

Cẩm nang này lưu những quyết định định hình **Âm Viện**, để có thể quay lại phát triển sau khi chuyển sang dự án khác. Mốc tham chiếu là **V3 · Lối thoát**, trên nhánh `codex/escape-routes` của `kiemlol/Duaxe1`. [README](README.md) hướng dẫn chơi và dựng bản web; tài liệu này giải thích vì sao game được thiết kế như vậy.

## 1. Game phải cho cảm giác gì?

Âm Viện là game kinh dị sinh tồn góc nhìn thứ nhất, một người chơi, lấy bối cảnh bệnh viện bỏ hoang ở Việt Nam. Người chơi vào viện để tìm hiểu chuyện của những người bị bỏ quên, rồi tìm cách trấn và thu vong. Cảm giác chủ đạo là **nghe thấy nguy hiểm trước khi nhìn thấy nó, và vẫn còn một quyết định có thể cứu mình**.

- **Đáng sợ nhưng công bằng.** Nếu mất máu, người chơi nên lần ra được nguyên nhân: chạy gây tiếng động, bị nhìn thấy lúc trốn, chọn nhầm cửa, hoặc không kịp né cú lao đã có dấu hiệu báo trước.
- **Không gian kể chuyện.** Số giường, xe thuốc, trạm trực và vết nước trên tường phải có cảm giác từng thuộc về một bệnh viện có người sống và làm việc. Vẻ cũ kỹ đến từ vật liệu, ánh sáng và dấu vết sử dụng; không cần rải cảnh hù ở mọi phòng.
- **Hai vong có hành vi riêng.** Vong áo trắng có dáng gần người, mắt đục, tóc ẩm và áo bệnh nhân; nó có thể khuất khỏi tầm nhìn để gây bất an. Kẻ Bám Trần có sáu chi, băng gạc, tiếng cào và nhịp lấy đà trước khi lao. Giữ hai dáng và nhịp săn khác nhau; không dùng cùng một mẫu rồi đổi màu.

## 2. Hồ sơ 06: Tiếng gõ đáp

Ba mươi năm sau trận lũ, một y tá mang đến hai vòng tay cùng số 06, nhưng sổ bệnh viện chỉ ghi một người. Lúc 03:17, hai tiếng gõ vang lên, rồi có một tiếng đáp. Nhịp gõ, vòng tay và hồ sơ là các chi tiết nối hai tầng thành cùng một câu chuyện. Hãy để người chơi tự ráp dấu vết; đừng giải thích hết bí mật ngay ở đoạn mở đầu.

Vòng chơi đang có: **ban ngày thăm dò và nhặt vật tư → đọc manh mối, chế bùa trong Sổ trấn linh → chủ động vào đêm ở đồng hồ → né đuổi, trấn và thu vong → bình minh mở bước tiếp theo**. Mỗi tầng cần ba manh mối và một bùa; nút hộ mệnh đỡ được một đòn. Thu vong đầu tiên mở thang máy lên tầng 2; thu vong thứ hai kết thúc hồ sơ. Thử lại đêm giữ đồ và manh mối của lượt hiện tại; tải lại trang bắt đầu lượt mới.

## 3. Luật bố cục, vật cản và ẩn nấp

- **Ban ngày an toàn thật:** không có vong, ảo ảnh hay sát thương do vong. Người chơi có thể học đường và tập nấp ban ngày.
- **Đường chạy phải nối lại với nhau.** V3 giữ hành lang chính và thêm hai cánh A Hộ lý, B Hậu cần. Cả 12 phòng có cửa thứ hai, các lối đầu và cuối nối vòng qua quầy trực và thang máy. Khi bố trí một cuộc đuổi trong phòng, kiểm tra cả cửa thoát lẫn điểm lối phụ nối lại. Đừng biến cửa phụ thành ngõ cụt mới.
- **Nhìn thấy vách là hiểu luật.** Tường, rèm chắn, vách và đồ lớn có va chạm thật. Vong phải đi vòng, kể cả đang lao, và không gây sát thương xuyên vật cản. Rèm chặn tầm nhìn và tung bùa, nhưng tiếng chạy gần vẫn có thể lọt qua. Người chơi cần có cơ hội thấy hoặc nghe vong đổi hướng.
- **Nấp có điều kiện.** Tủ cho nhìn qua khe; giường cho nằm giả chết và nhìn quanh, nhưng cố di chuyển sẽ làm chăn sột soạt. Nếu chui vào khi vong đang nhìn, nó có thể tới kiểm tra. Tách tín hiệu “Vong đang tìm” khỏi “Đã lộ chỗ trốn” để người chơi biết nên chờ hay rời chỗ nấp. Chỉ những vị trí hiện nút tương tác mới dùng được.
- **Dấu hiệu trước khi gây hại.** Dùng tiếng động có hướng, chuyển động hoặc tín hiệu HUD để báo một thay đổi quan trọng. Không dựa vào một mình tiếng động hoặc đèn chớp để giải thích luật chơi.

## 4. Mỹ thuật, giao diện và máy yếu

Giữ nhận diện bệnh viện Việt Nam: biển phòng tiếng Việt, gạch men cũ, kính đọng nước, kim loại sẫm, rèm bệnh và hồ sơ giấy. Dùng màu biển và vật mốc để người chơi phân biệt cánh nối: A thiên xanh, B thiên nâu đỏ. Không hi sinh khả năng đọc đường chỉ để làm cảnh tối hơn. Giữ các mẫu vong Blender chi tiết, có hình dáng và chuyển động đọc được trong đèn pin; chỉ thay khi nhiệm vụ chạm trực tiếp vào chúng.

Cảm ứng ngang là một đầu vào cần kiểm thử: tay trái di chuyển và chạy, tay phải nhìn, nút tương tác đổi theo ngữ cảnh. Nút nấp, thoát và bùa phải đọc được khi đang chạy. Giữ tùy chọn giảm đèn chớp và thay đổi góc nhìn đột ngột. Ưu tiên tận dụng vật liệu và đạo cụ đã có, gộp hình học tĩnh, chỉ hiển thị tầng đang chơi, tránh thêm đèn đổ bóng động cho từng chi tiết.

## 5. Nên phát triển tiếp theo thứ tự nào?

**Ưu tiên: làm một cuộc đuổi đáng nhớ trên bố cục hiện tại.** Ban ngày cho người chơi nhận ra hai lối và thử một chỗ nấp. Ban đêm giữ mục tiêu cụ thể ở cuối đường: chẳng hạn mang một mảnh hồ sơ về trạm trực. Cùng một cảnh phải chạy được theo hai cách: đổi tuyến và đi nhẹ để cắt đuôi; hoặc chạy nhanh nhưng bị nghe thấy, sau đó vẫn còn cửa thoát. Kiểm tra cảnh này trước khi mở thêm tầng, vong hoặc hệ thống vật tư.

**Ý tưởng chưa triển khai:** chọn cấp điện cho từng khu, xác định di vật đúng người từ hồ sơ, nghi thức kéo dài trong lúc bị săn. Chỉ đưa vào khi tạo ra lựa chọn rõ ràng; không thêm bước nhặt đồ chỉ để kéo dài lượt chơi.

## 6. Tiếp quản và rà soát trước khi phát hành

- Mở đúng nhánh `codex/escape-routes`, đọc cẩm nang và [README](README.md). Các thử nghiệm lớn đi nhánh riêng; giữ `main` và bản thử cũ. Chỉ cập nhật Sites khi thực sự có bản chơi mới cần đưa lên.
- **Sơ đồ mã:** [escape-map.js](escape-map.js) (kiến trúc và vị trí nấp), [escape-navigation.js](escape-navigation.js) (đường đi và va chạm), [stealth.mjs](stealth.mjs) (nhìn, nghe, lần dấu, phát hiện), [game.js](game.js) (tích hợp chơi), [case06.mjs](case06.mjs) và [case06-story.js](case06-story.js) (tiến trình và cốt truyện). V3 mở rộng kiến trúc bằng hình học trong game; `art/Hospital.blend` là tài sản nền, không phải bản xuất đầy đủ mặt bằng V3.
- **Bài thử tối thiểu khi sửa gameplay:** chạy `npm test` và `npm run build`; chạy `npm run test:spirits` khi chạm tài sản hoặc chuyển động vong. Thử hai đường vòng mỗi tầng, vong lao sát rèm mà không xuyên, nấp bị thấy và không bị thấy, thoát tủ/giường bằng cảm ứng, chơi qua cả hai lần thu vong. Đừng dùng kết quả mô phỏng để kết luận FPS hoặc trải nghiệm Safari/iPhone.
- **Cập nhật cẩm nang** khi có quyết định thiết kế mới đã chốt. Tách rõ tính năng đang có, ý tưởng thử và giới hạn đã biết.
