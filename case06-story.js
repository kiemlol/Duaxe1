// Recovered in any order within a floor. Only reveal a name after its seal.
// The knocks travel along the pipe: two from below, one in reply from above.
export const chapter = {
  title: 'Hồ sơ 06: Tiếng gõ đáp',
  intro: 'Ba mươi năm sau trận lũ, cô y tá trực đêm ấy tìm đến bạn. Cô mang theo hai vòng tay cùng ghi số 06 và một cuốn sổ chỉ ghi một người ở giường ấy. “Thầy vào viện giúp tôi. Đêm nào cũng vậy, cứ 03:17 là ống nước nhà tôi lại vang lên ba tiếng gõ.”',
  objective: 'Tìm ba manh mối, chế Bùa trấn linh rồi về bên đồng hồ để vào đêm.',
  dawn: 'Trời sáng. Mực trên chiếc vòng thứ nhất hiện rõ tên Liên. Lật chiếc còn lại, bạn thấy hai chữ ai đó đã khắc bằng đầu kim: “Tầng trên”. Hãy lên tầng 2 tìm người đã gõ đáp.',
  epilogue: 'Bạn mang cuốn sổ về. Đêm ấy, đúng 03:17, cô y tá đọc hai dòng vừa hiện lên: “Tạ Thị Liên. Lê Văn Tâm.” Hai tiếng gõ dưới sàn. Một tiếng đáp trên trần. Cô ghé sát ống nước: “Tôi nghe rồi. Cả hai người.” 03:18. Im lặng.',
}

export const clues = [
  {
    id: 1, floor: 1, title: 'Phiếu cấp cứu ướt mực',
    body: '02:40. Nước lên tới bậc tam cấp. Bệnh nhân nữ, giường 06, vừa mổ họng. Dòng dặn dò được gạch dưới hai lần: “Chị ấy không gọi được. Để một chiếc thìa trong tầm tay.”',
  },
  {
    id: 2, floor: 1, title: 'Chiếc thìa cong',
    body: 'Trong khay có một chiếc thìa cong và mảnh giấy gấp tư: “Tôi gõ hai tiếng vào ống nước. Có người gõ lại một tiếng. Chắc họ sắp đến đón tôi.”',
  },
  {
    id: 3, floor: 1, title: 'Trang sổ trực lúc mất điện',
    body: '03:17. “Nghe hai tiếng, rồi một. Tôi tưởng ống nước rung nên theo xe cuối rời viện. Khi ngoái lại, tôi thấy một cánh tay áo trắng vẫy sau cửa kính.”',
  },
  {
    id: 4, floor: 2, title: 'Bản kê sơ tán',
    body: 'Trên bản giấy than, cột số tầng bị gấp khuất. Hai dòng đều ghi giường 06. Một dòng bị gạch vì “chép trùng”. Dòng còn lại đóng dấu ĐÃ CHUYỂN. Không có chữ ký người nhận.',
  },
  {
    id: 5, floor: 2, title: 'Túi phim X-quang',
    body: 'Giường 06, tầng 2. Bệnh nhân nam, mắt quấn băng sau phẫu thuật. Người hộ lý viết bên mép túi: “Anh thuộc đường đi bằng cách lần theo ống nước dọc tường.”',
  },
  {
    id: 6, floor: 2, title: 'Băng ghi âm phòng cách ly',
    body: 'Giọng đàn ông, lẫn trong tiếng mưa: “Chị dưới kia vẫn gõ. Tôi đáp một tiếng để chị biết còn có tôi. Cửa kẹt rồi. Tôi sẽ theo đường ống trên trần xuống đưa chị ra.”',
  },
]

export const spirits = [
  {
    id: 'white', name: 'Vong áo trắng', trueName: 'Tạ Thị Liên',
    body: 'Liên mất tiếng sau ca mổ. Chị gõ đến cong cả chiếc thìa. Suốt ba mươi năm, miệng chị vẫn há ra để gọi chuyến xe đã đi mất.',
    hint: 'Giữ khoảng cách khi bóng trắng tan đi. Đợi vong hiện rõ và tâm ngắm chuyển đỏ mới tung bùa.',
  },
  {
    id: 'crawler', name: 'Kẻ Bám Trần', trueName: 'Lê Văn Tâm',
    body: 'Tâm mắc kẹt trong khoang trần, hai tay ôm lấy đường ống. Anh vẫn tìm đường xuống. Bao lần bạn nghe tiếng cào phía trên đầu là bấy nhiêu lần anh đi tìm Liên.',
    hint: 'Nghe tiếng cào để đoán hướng. Khi nó thu mình, né sang bên rồi quay lại tung bùa lúc tâm ngắm đỏ.',
  },
]
