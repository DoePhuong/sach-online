/**
 * Dữ liệu mẫu cho bản demo Web Sách tĩnh.
 * Khi có file PDF thật, bạn chỉ cần:
 * 1) Thay thế file tại đường dẫn `LIBRARY_CONFIG.pdfSource` (mặc định: assets/library-sample.pdf)
 * 2) Cập nhật thông tin 3 quyển sách và số trang `pdfPage` bên dưới.
 */

window.LIBRARY_CONFIG = {
  pdfSource: "assets/library-sample.pdf",
  loanDays: 14,
  storageKey: "book_concept_demo_v1"
};

window.DEFAULT_BOOKS = [
  {
    id: "nha-gia-kim",
    title: "Nhà Giả Kim",
    subtitle: "Hành trình theo đuổi Vận mệnh cá nhân",
    author: "Paulo Coelho",
    genre: "Tiểu thuyết triết lý",
    year: 1988,
    pages: 227,
    pdfPage: 1,
    coverPalette: {
      bg: "#8C3B2B",
      accent: "#E8C589",
      text: "#FFF9F0"
    },
    summary:
      "Câu chuyện về cậu bé chăn cừu Santiago rời bỏ quê hương Tây Ban Nha để băng qua sa mạc Sahara tìm kho báu trong giấc mơ, qua đó khám phá giá trị của lắng nghe trái tim và những dấu hiệu trên hành trình trưởng thành.",
    editorialQuote:
      "Khi bạn thật sự khao khát điều gì, cả vũ trụ sẽ hợp lực giúp bạn đạt được nó.",
    reviews: [
      {
        id: "rev-ngk-1",
        author: "Minh Anh",
        role: "Biên tập viên",
        rating: 5,
        date: "12/11/2026",
        comment:
          "Văn phong tối giản, giàu chất thơ nhưng chạm đúng những băn khoăn rất thật của người trẻ khi đứng trước lựa chọn an toàn hay dấn thân.",
        isSample: true
      },
      {
        id: "rev-ngk-2",
        author: "Hoàng Nam",
        role: "Độc giả",
        rating: 4,
        date: "28/11/2026",
        comment:
          "Đọc lại ở mỗi giai đoạn cuộc đời lại thấy một tầng nghĩa khác nhau. Nhịp truyện chậm rãi, rất hợp để đọc vào cuối tuần.",
        isSample: true
      }
    ]
  },
  {
    id: "tu-duy-nhanh-va-cham",
    title: "Tư Duy Nhanh và Chậm",
    subtitle: "Hai hệ thống chi phối mọi quyết định của chúng ta",
    author: "Daniel Kahneman",
    genre: "Tâm lý học hành vi",
    year: 2011,
    pages: 612,
    pdfPage: 2,
    coverPalette: {
      bg: "#23394B",
      accent: "#D9A441",
      text: "#F6F8FA"
    },
    summary:
      "Nhà kinh tế học đoạt giải Nobel Daniel Kahneman giải mã cơ chế vận hành của trí óc qua Hệ thống 1 (nhanh, trực giác, dễ thiên kiến) và Hệ thống 2 (chậm, phân tích, logic), giúp bạn nhận diện sai lầm trong tư duy thường nhật.",
    editorialQuote:
      "Chúng ta thường tự tin thái quá vào những gì mình biết và không nhận ra mức độ vô tri của bản thân.",
    reviews: [
      {
        id: "rev-tdn-1",
        author: "Quốc Bảo",
        role: "Product Manager",
        rating: 5,
        date: "19/11/2026",
        comment:
          "Một cuốn sách nền tảng nếu bạn làm sản phẩm, tài chính hoặc nghiên cứu hành vi. Nhiều ví dụ thực nghiệm đọc xong nhớ rất lâu.",
        isSample: true
      },
      {
        id: "rev-tdn-2",
        author: "Thu Hà",
        role: "Độc giả",
        rating: 4,
        date: "02/12/2026",
        comment:
          "Nội dung dày và nhiều khái niệm học thuật, cần đọc chậm từng chương để ngẫm, nhưng cực kỳ xứng đáng.",
        isSample: true
      }
    ]
  },
  {
    id: "dac-nhan-tam",
    title: "Đắc Nhân Tâm",
    subtitle: "Nghệ thuật ứng xử và thấu hiểu con người",
    author: "Dale Carnegie",
    genre: "Kỹ năng giao tiếp",
    year: 1936,
    pages: 320,
    pdfPage: 3,
    coverPalette: {
      bg: "#2C4A3B",
      accent: "#E6C79C",
      text: "#F8FAF7"
    },
    summary:
      "Tác phẩm kinh điển về giao tiếp và xây dựng niềm tin bền vững. Dale Carnegie đúc kết những nguyên tắc giản dị mà sâu sắc: lắng nghe chân thành, tránh chỉ trích vội vàng và biết đặt mình vào góc nhìn của người đối diện.",
    editorialQuote:
      "Bất kỳ kẻ ngốc nào cũng có thể chỉ trích, oán trách và than phiền — nhưng cần bản lĩnh và sự bao dung để thấu hiểu.",
    reviews: [
      {
        id: "rev-dnt-1",
        author: "Lan Phương",
        role: "Trưởng nhóm Nhân sự",
        rating: 5,
        date: "05/12/2026",
        comment:
          "Không phải mẹo vặt xã giao như nhiều người lầm tưởng; cốt lõi của sách là sự tôn trọng thật lòng với người đối diện.",
        isSample: true
      }
    ]
  }
];
