// Ngân hàng 54 câu hỏi Trạng Nguyên Tiếng Việt Lớp 1 - Vòng Cấp Trường (Ngày 2)
// Khớp 100% nội dung và hình thức trả lời gốc trong file PDF "TNTV 1 đề cấp trường.pdf" (42 trang):
//   - "single": Trắc nghiệm 1 đáp án nút tròn (4 đáp án A, B, C, D) - Trang 2..4, 8..10
//   - "multi": Trắc nghiệm chọn nhiều đáp án ô vuông (5 đáp án A, B, C, D, E) - Trang 5
//   - "image-single": Trắc nghiệm 4 đáp án hình ảnh nút tròn (A, B, C, D) - Trang 6..7
//   - "input-blank": Ô chữ nhật trống điền chữ/từ/số trực tiếp trong câu - Trang 11..16
//   - "match": Ghép cặp tương ứng 2 cột thẻ xanh ngọc - Trang 17..23
//   - "group": Xếp các tiếng/từ/câu từ khung nét đứt vào 2 khung nhóm - Trang 24..29
//   - "order": Sắp xếp các thẻ chữ/tiếng trong khung xanh ngọc - Trang 30..33
//   - "dropdown-blank": Ô chọn có mũi tên chỉ xuống [ Chọn đáp án | v ] (4 lựa chọn) - Trang 34..38, 41..42
//   - "dual-dropdown": 2 ô chọn có mũi tên chỉ xuống [ Chọn đáp án | v ] trong cùng 1 câu - Trang 39..40

window.EXAM_META = {
  title: "Trạng Nguyên Tiếng Việt – Lớp 1",
  subtitle: "Vòng Cấp Trường (Ngày 2)",
  durationMinutes: 30,
  standardQuestionCount: 30,
  exam50QuestionCount: 50,
  exam50DurationMinutes: 50,
  pointsPerQuestion: 10,
  passScore: 200
};

window.TOPIC_CATEGORIES = [
  { id: "all", name: "Tất cả câu hỏi", icon: "📚", desc: "Trọn bộ 54 câu trong PDF" },
  { id: "am-van", name: "Âm & Vần", icon: "🔤", desc: "Nhận biết âm, vần Tiếng Việt" },
  { id: "tu-vung", name: "Từ vựng & Câu", icon: "🌱", desc: "Con vật, cây cối, đồ vật, câu" },
  { id: "chinh-ta", name: "Chính tả", icon: "✍️", desc: "g/gh, l/n, ch/tr, s/x" },
  { id: "ghep-cap", name: "Ghép cặp", icon: "🧩", desc: "Nối hình ảnh, tiếng, câu" },
  { id: "xep-nhom", name: "Xếp vào nhóm", icon: "🗂️", desc: "Phân loại thanh điệu, vần" },
  { id: "sap-xep", name: "Sắp xếp & Ô chữ", icon: "🔢", desc: "Xếp chữ cái, xếp câu, đếm từ" },
  { id: "duoi-hinh", name: "Đuổi hình bắt chữ", icon: "🕵️", desc: "Đoán từ qua tranh vui" }
];

window.QUESTIONS = [
  // ================= CÂU 1 (Trang 2, 3, 4) =================
  {
    id: "q01a",
    slot: 1,
    page: 2,
    label: "Câu 1 (Đề 1)",
    category: "am-van",
    type: "single",
    prompt: 'Tiếng nào có âm "a"?',
    options: ["bò", "cò", "cá", "hổ"],
    answer: 2,
    explanation: 'Tiếng "cá" gồm âm "c" đứng trước, âm "a" đứng sau và thanh sắc.'
  },
  {
    id: "q01b",
    slot: 1,
    page: 3,
    label: "Câu 1 (Đề 2)",
    category: "tu-vung",
    type: "single",
    prompt: "Từ nào là tên một con vật?",
    options: ["rổ", "rá", "rùa", "rửa"],
    answer: 2,
    explanation: '"Rùa" là tên một con vật (con rùa).'
  },
  {
    id: "q01c",
    slot: 1,
    page: 4,
    label: "Câu 1 (Đề 3)",
    category: "am-van",
    type: "single",
    prompt: 'Tiếng nào có âm "e"?',
    options: ["mẹ", "chị", "bà", "bố"],
    answer: 0,
    explanation: 'Tiếng "mẹ" gồm âm "m", âm "e" và thanh nặng.'
  },

  // ================= CÂU 2 (Trang 2, 3, 4) =================
  {
    id: "q02a",
    slot: 2,
    page: 2,
    label: "Câu 2 (Đề 1)",
    category: "tu-vung",
    type: "single",
    prompt: "Từ nào là tên một loại củ?",
    options: ["nghệ", "nghe", "nghé", "nghề"],
    answer: 0,
    explanation: '"Nghệ" (củ nghệ) là tên một loại củ có màu vàng cam quen thuộc.'
  },
  {
    id: "q02b",
    slot: 2,
    page: 3,
    label: "Câu 2 (Đề 2)",
    category: "tu-vung",
    type: "single",
    prompt: "Từ nào là tên một loại quả?",
    options: ["mí", "me", "mũ", "mẹ"],
    answer: 1,
    explanation: '"Me" (quả me) là tên một loại quả có vị chua.'
  },

  // ================= CÂU 3 (Trang 5 - ĐÚNG 5 ĐÁP ÁN A, B, C, D, E Ô VUÔNG) =================
  {
    id: "q03a",
    slot: 3,
    page: 5,
    label: "Câu 3",
    category: "am-van",
    type: "multi",
    image: "images/c03_animals.png",
    prompt: "Bạn gà và bạn thỏ che đi các chữ cái nào?",
    options: ['chữ "â"', 'chữ "t"', 'chữ "a"', 'chữ "đ"', 'chữ "d"'],
    answers: [2, 3],
    explanation: 'Bạn thỏ trắng che chữ "a" (đáp án C), còn bạn gà trống trên gốc cây che chữ "đ" (đáp án D, có nét gạch ngang ở trên). Bạn chó nằm dưới mới che chữ "d".'
  },

  // ================= CÂU 4 (Trang 6, 7 - 4 HÌNH ẢNH NÚT TRÒN) =================
  {
    id: "q04a",
    slot: 4,
    page: 6,
    label: "Câu 4 (Đề 1)",
    category: "am-van",
    type: "image-single",
    prompt: 'Tên đồ vật nào có vần "ên"?',
    imageOptions: [
      { img: "images/c04a_A.png", alt: "Cái khăn" },
      { img: "images/c04a_B.png", alt: "Cung tên / Mũi tên" },
      { img: "images/c04a_C.png", alt: "Cái đèn bàn" },
      { img: "images/c04a_D.png", alt: "Cái quần" }
    ],
    answer: 1,
    explanation: 'Đáp án B là cái tên (cung tên / mũi tên) — tiếng "tên" có vần "ên" (A là khăn, C là đèn, D là quần).'
  },
  {
    id: "q04b",
    slot: 4,
    page: 7,
    label: "Câu 4 (Đề 2)",
    category: "am-van",
    type: "image-single",
    prompt: 'Tên đồ vật nào có "ua"?',
    imageOptions: [
      { img: "images/c04b_A.png", alt: "Cái thìa" },
      { img: "images/c04b_B.png", alt: "Cái đĩa" },
      { img: "images/c04b_C.png", alt: "Cái dĩa (nĩa)" },
      { img: "images/c04b_D.png", alt: "Đôi đũa" }
    ],
    answer: 3,
    explanation: 'Đáp án D là đôi đũa — tiếng "đũa" có âm "ua" (còn thìa, đĩa, dĩa đều có âm "ia").'
  },

  // ================= CÂU 5 (Trang 8) =================
  {
    id: "q05a",
    slot: 5,
    page: 8,
    label: "Câu 5 (Đề 1)",
    category: "am-van",
    type: "single",
    prompt: 'Câu nào chứa tiếng có vần "at"?',
    options: [
      "Mẹ đan khăn cho bé.",
      "Bố cất mũ ở tủ.",
      "Bé bật đèn cho bà.",
      "Bà quạt mát cho bé."
    ],
    answer: 3,
    explanation: 'Câu "Bà quạt mát cho bé." có tiếng "quạt" và tiếng "mát" chứa vần "at".'
  },
  {
    id: "q05b",
    slot: 5,
    page: 8,
    label: "Câu 5 (Đề 2)",
    category: "am-van",
    type: "single",
    prompt: 'Câu nào chứa tiếng có vần "an"?',
    options: [
      "Bà đi chợ mua lê.",
      "Mẹ mua khăn cho bé.",
      "Bà bổ lê cho bé.",
      "Bé đàn cho bố nghe."
    ],
    answer: 3,
    explanation: 'Câu "Bé đàn cho bố nghe." có tiếng "đàn" chứa vần "an".'
  },
  {
    id: "q05c",
    slot: 5,
    page: 8,
    label: "Câu 5 (Đề 3)",
    category: "am-van",
    type: "single",
    prompt: 'Câu nào chứa tiếng có vần "ăn"?',
    options: [
      "Bố mua đàn cho bé.",
      "Bé cất khăn cho mẹ.",
      "Bà quét nhà, quét sân.",
      "Mẹ rửa bát trên sân."
    ],
    answer: 1,
    explanation: 'Câu "Bé cất khăn cho mẹ." có tiếng "khăn" chứa vần "ăn".'
  },

  // ================= CÂU 6 (Trang 9, 10) =================
  {
    id: "q06a",
    slot: 6,
    page: 9,
    label: "Câu 6 (Đề 1)",
    category: "tu-vung",
    type: "single",
    prompt: '"Chú bò" có thể ghép với đáp án nào để tạo thành câu đúng?',
    options: [
      "mổ hạt ngô trên sân",
      "mò cá, mò cua",
      "ăn cỏ ở bờ đê",
      "bò trên lá sen"
    ],
    answer: 2,
    explanation: 'Ghép lại ta được câu đúng: "Chú bò ăn cỏ ở bờ đê."'
  },
  {
    id: "q06b",
    slot: 6,
    page: 10,
    label: "Câu 6 (Đề 2)",
    category: "tu-vung",
    type: "single",
    prompt: '"Chú gà" có thể ghép với đáp án nào để tạo thành câu đúng?',
    options: [
      "mò cá, mò cua",
      "bò trên lá sen",
      "sủa rất to",
      "mổ hạt ngô trên sân"
    ],
    answer: 3,
    explanation: 'Ghép lại ta được câu đúng: "Chú gà mổ hạt ngô trên sân."'
  },

  // ================= CÂU 7 (Trang 9, 10) =================
  {
    id: "q07a",
    slot: 7,
    page: 9,
    label: "Câu 7 (Đề 1)",
    category: "tu-vung",
    type: "single",
    image: "images/c07a_nga_co.png",
    prompt: "Câu nào mô tả đúng hình ảnh sau?",
    options: [
      "Bạn Nga vẽ nhà sàn.",
      "Bạn Nga vẽ quả đu đủ.",
      "Bạn Nga vẽ lá cờ đỏ.",
      "Bạn Nga vẽ nhà đỏ."
    ],
    answer: 2,
    explanation: "Trong tranh, bạn Nga đang ngồi dưới gốc cây vẽ lá cờ đỏ sao vàng."
  },
  {
    id: "q07b",
    slot: 7,
    page: 10,
    label: "Câu 7 (Đề 2)",
    category: "tu-vung",
    type: "single",
    image: "images/c07b_an_bo.png",
    prompt: "Câu nào mô tả đúng hình ảnh sau?",
    options: [
      "Bạn An vẽ chú ngựa vằn.",
      "Bạn An vẽ chú ngựa đen.",
      "Bạn An vẽ chú bò sữa.",
      "Bạn An vẽ chú dê đen."
    ],
    answer: 2,
    explanation: "Trong tranh, bạn An đang cầm cọ vẽ một chú bò sữa trắng đốm đen."
  },

  // ================= CÂU 8..12 (Trang 11..16 - Ô TRỐNG ĐIỀN TRỰC TIẾP TRONG CÂU) =================
  {
    id: "q08a",
    slot: 8,
    page: 11,
    label: "Câu 8",
    category: "chinh-ta",
    type: "input-blank",
    image: "images/c08_bo.png",
    prompt: "Điền chữ thích hợp vào chỗ trống sau:",
    beforeBlank: "quả ",
    afterBlank: "ơ",
    noSpaceAroundBlank: true,
    correctText: "b",
    maxLen: 4,
    explanation: 'Hình vẽ quả bơ → điền chữ "b" vào ô trống ta được từ "quả bơ".'
  },
  {
    id: "q09a",
    slot: 9,
    page: 12,
    label: "Câu 9 (Đề 1)",
    category: "chinh-ta",
    type: "input-blank",
    image: "images/c09a_ke_go.png",
    prompt: 'Điền "g" hoặc "gh" thích hợp vào chỗ trống.',
    beforeBlank: "Bố đặt bể cá trên kệ ",
    afterBlank: "ỗ.",
    noSpaceAroundBlank: true,
    correctText: "g",
    maxLen: 4,
    explanation: 'Trước âm "ô" ta viết "g" (kệ gỗ). Chỉ trước các âm "e, ê, i" mới viết "gh".'
  },
  {
    id: "q09b",
    slot: 9,
    page: 13,
    label: "Câu 9 (Đề 2)",
    category: "chinh-ta",
    type: "input-blank",
    image: "images/c09b_ban_ghe.png",
    prompt: 'Điền "g" hoặc "gh" thích hợp vào chỗ trống.',
    beforeBlank: "Bố lên phố mua bộ bàn ",
    afterBlank: "ế.",
    noSpaceAroundBlank: true,
    correctText: "gh",
    maxLen: 4,
    explanation: 'Đứng trước âm "ê" ta phải viết "gh" → "bộ bàn ghế".'
  },
  {
    id: "q10a",
    slot: 10,
    page: 14,
    label: "Câu 10 (Đề 1)",
    category: "tu-vung",
    type: "input-blank",
    image: "images/c10a_me.png",
    prompt: "Chọn từ trong ngoặc điền vào chỗ trống sau:",
    wordBank: ["cam", "nho", "me"],
    beforeBlank: "Tớ là quả ",
    afterBlank: ".",
    correctText: "me",
    maxLen: 8,
    explanation: 'Hình vẽ chùm quả me chín nâu → điền từ "me" ("Tớ là quả me.").'
  },
  {
    id: "q10b",
    slot: 10,
    page: 14,
    label: "Câu 10 (Đề 2)",
    category: "tu-vung",
    type: "input-blank",
    image: "images/c10b_na.png",
    prompt: "Chọn từ trong ngoặc điền vào chỗ trống sau:",
    wordBank: ["na", "nho", "cam"],
    beforeBlank: "Tớ là quả ",
    afterBlank: ".",
    correctText: "na",
    maxLen: 8,
    explanation: 'Hình vẽ quả na vỏ xanh có nhiều mắt → điền từ "na" ("Tớ là quả na.").'
  },
  {
    id: "q11a",
    slot: 11,
    page: 15,
    label: "Câu 11",
    category: "chinh-ta",
    type: "input-blank",
    image: "images/c11_quet_la.png",
    prompt: 'Điền "l" hoặc "n" thích hợp vào chỗ trống.',
    beforeBlank: "Chị Thư và Hà quét ",
    afterBlank: "á trên sân.",
    noSpaceAroundBlank: true,
    correctText: "l",
    maxLen: 4,
    explanation: 'Quét lá rụng trên sân → điền chữ "l" (quét lá).'
  },
  {
    id: "q12a",
    slot: 12,
    page: 16,
    label: "Câu 12 (Đề 1)",
    category: "sap-xep",
    type: "input-blank",
    inputNumeric: true,
    image: "images/c12a_ochu1.png",
    prompt: "Điền số thích hợp vào chỗ trống.",
    beforeBlank: "Ô chữ trên có tất cả ",
    afterBlank: " từ chỉ con vật.",
    correctText: "3",
    maxLen: 3,
    explanation: 'Có 3 từ chỉ con vật ở các hàng ngang: NHỆN (hàng 1), VẸT (hàng 2) và CUA (hàng 3). (Các từ "tủ", "lá", "mưa" không phải con vật).'
  },
  {
    id: "q12b",
    slot: 12,
    page: 16,
    label: "Câu 12 (Đề 2)",
    category: "sap-xep",
    type: "input-blank",
    inputNumeric: true,
    image: "images/c12b_ochu2.png",
    prompt: "Điền số thích hợp vào chỗ trống.",
    beforeBlank: "Ô chữ trên có tất cả ",
    afterBlank: " từ chỉ con vật.",
    correctText: "4",
    maxLen: 3,
    explanation: 'Có 4 từ chỉ con vật ở các hàng ngang: SƯ TỬ (hàng 1), CÁ (hàng 2), GÀ (hàng 3) và DẾ (hàng 4). (Các từ "đen", "bát", "đèn", "đu đủ" không phải con vật).'
  },

  // ================= CÂU 13..16 (Trang 17..23 - GHÉP CẶP 2 CỘT) =================
  {
    id: "q13a",
    slot: 13,
    page: 17,
    label: "Câu 13 (Đề 1)",
    category: "ghep-cap",
    type: "match",
    prompt: "Hãy ghép hình ảnh với tên con vật thích hợp.",
    leftItems: [
      { img: "images/c13a_ga.png", label: "Hình con gà" },
      { img: "images/c13a_khi.png", label: "Hình con khỉ" },
      { img: "images/c13a_co.png", label: "Hình con cò" }
    ],
    rightItems: [
      { text: "khỉ" },
      { text: "cò" },
      { text: "gà" }
    ],
    matchAnswer: [2, 0, 1],
    explanation: "Ghép đúng: Hình 1 nối với gà, Hình 2 nối với khỉ, Hình 3 nối với cò."
  },
  {
    id: "q13b",
    slot: 13,
    page: 18,
    label: "Câu 13 (Đề 2)",
    category: "ghep-cap",
    type: "match",
    prompt: "Hãy ghép hình ảnh với tên đồ vật thích hợp.",
    leftItems: [
      { img: "images/c13b_ghe.png", label: "Hình cái ghế" },
      { img: "images/c13b_xe.png", label: "Hình chiếc xe" },
      { img: "images/c13b_tu.png", label: "Hình cái tủ" }
    ],
    rightItems: [
      { text: "xe" },
      { text: "ghế" },
      { text: "tủ" }
    ],
    matchAnswer: [1, 0, 2],
    explanation: "Ghép đúng: Hình 1 nối với ghế, Hình 2 nối với xe, Hình 3 nối với tủ."
  },
  {
    id: "q14a",
    slot: 14,
    page: 19,
    label: "Câu 14 (Đề 1)",
    category: "ghep-cap",
    type: "match",
    prompt: "Hãy ghép hai tiếng với nhau để tạo thành từ chỉ đức tính.",
    leftItems: [
      { text: "thật" },
      { text: "nết" },
      { text: "cần" }
    ],
    rightItems: [
      { text: "na" },
      { text: "thà" },
      { text: "cù" }
    ],
    matchAnswer: [1, 0, 2],
    explanation: 'Ba từ chỉ đức tính tốt đẹp là: "thật thà", "nết na", "cần cù".'
  },
  {
    id: "q14b",
    slot: 14,
    page: 19,
    label: "Câu 14 (Đề 2)",
    category: "ghep-cap",
    type: "match",
    prompt: "Hãy ghép hai tiếng với nhau để tạo thành từ chỉ quả.",
    leftItems: [
      { text: "bí" },
      { text: "cà" },
      { text: "đu" }
    ],
    rightItems: [
      { text: "chua" },
      { text: "ngô" },
      { text: "đủ" }
    ],
    matchAnswer: [1, 0, 2],
    explanation: 'Ba từ chỉ các loại quả quen thuộc là: "bí ngô", "cà chua", "đu đủ".'
  },
  {
    id: "q15a",
    slot: 15,
    page: 20,
    label: "Câu 15 (Đề 1)",
    category: "ghep-cap",
    type: "match",
    prompt: "Hãy ghép âm với tên loài cây trong hình chứa âm tương ứng.",
    leftItems: [
      { img: "images/c15a_card_ua_hook.png", label: 'Âm "ưa"' },
      { img: "images/c15a_card_ia.png", label: 'Âm "ia"' },
      { img: "images/c15a_card_ua.png", label: 'Âm "ua"' }
    ],
    rightItems: [
      { img: "images/c15a_mia.png", label: "Cây mía" },
      { img: "images/c15a_lua.png", label: "Cây lúa" },
      { img: "images/c15a_dua.png", label: "Cây dừa" }
    ],
    matchAnswer: [2, 0, 1],
    explanation: 'Âm "ưa" ghép với cây dừa; âm "ia" ghép với cây mía; âm "ua" ghép với cây lúa.'
  },
  {
    id: "q15b",
    slot: 15,
    page: 21,
    label: "Câu 15 (Đề 2)",
    category: "ghep-cap",
    type: "match",
    prompt: "Hãy ghép vần với tên đồ vật trong hình chứa vần tương ứng.",
    leftItems: [
      { img: "images/c15b_card_en.png", label: 'Vần "en"' },
      { img: "images/c15b_card_an_breve.png", label: 'Vần "ăn"' },
      { img: "images/c15b_card_an.png", label: 'Vần "an"' }
    ],
    rightItems: [
      { img: "images/c15b_den.png", label: "Đèn pin" },
      { img: "images/c15b_dan.png", label: "Đàn ghi-ta" },
      { img: "images/c15b_khan.png", label: "Khăn mặt" }
    ],
    matchAnswer: [0, 2, 1],
    explanation: 'Vần "en" ghép với đèn pin; vần "ăn" ghép với khăn mặt; vần "an" ghép với cây đàn.'
  },
  {
    id: "q16a",
    slot: 16,
    page: 22,
    label: "Câu 16 (Đề 1)",
    category: "ghep-cap",
    type: "match",
    prompt: "Hãy ghép hình ảnh với câu mô tả tương ứng.",
    leftItems: [
      { img: "images/c16a_le.png", label: "Tranh 1 (quả lê)" },
      { img: "images/c16a_khe.png", label: "Tranh 2 (quả khế)" },
      { img: "images/c16a_na.png", label: "Tranh 3 (quả na)" }
    ],
    rightItems: [
      { text: "Chị cho bé quả khế." },
      { text: "Chị cho bé quả lê." },
      { text: "Chị cho bé quả na." }
    ],
    matchAnswer: [1, 0, 2],
    explanation: "Tranh 1 là quả lê xanh; Tranh 2 là quả khế vàng; Tranh 3 là quả na."
  },
  {
    id: "q16b",
    slot: 16,
    page: 23,
    label: "Câu 16 (Đề 2)",
    category: "ghep-cap",
    type: "match",
    prompt: "Hãy ghép hình ảnh với câu mô tả tương ứng.",
    leftItems: [
      { img: "images/c16b_ga.png", label: "Tranh 1 (đàn gà)" },
      { img: "images/c16b_cho.png", label: "Tranh 2 (chú chó)" },
      { img: "images/c16b_tho.png", label: "Tranh 3 (chú thỏ)" }
    ],
    rightItems: [
      { text: "Chú thỏ ở trên sân." },
      { text: "Đàn gà đi trên sân." },
      { text: "Chú chó sủa trên sân." }
    ],
    matchAnswer: [1, 2, 0],
    explanation: "Tranh 1: Đàn gà đi trên sân. Tranh 2: Chú chó sủa trên sân. Tranh 3: Chú thỏ ở trên sân."
  },

  // ================= CÂU 17..20 (Trang 24..29 - XẾP VÀO 2 NHÓM) =================
  {
    id: "q17a",
    slot: 17,
    page: 24,
    label: "Câu 17 (Đề 1)",
    category: "xep-nhom",
    type: "group",
    prompt: "Em hãy xếp các tiếng vào nhóm thích hợp.",
    items: ["cờ", "bí", "quà", "ghế", "đá", "cà"],
    groups: [
      { title: "Tiếng có thanh sắc ( ´ )", members: ["bí", "ghế", "đá"] },
      { title: "Tiếng có thanh huyền ( ` )", members: ["cờ", "quà", "cà"] }
    ],
    explanation: 'Các tiếng "bí, ghế, đá" mang dấu sắc (´); các tiếng "cờ, quà, cà" mang dấu huyền (`).'
  },
  {
    id: "q17b",
    slot: 17,
    page: 25,
    label: "Câu 17 (Đề 2)",
    category: "xep-nhom",
    type: "group",
    prompt: "Em hãy xếp các tiếng vào nhóm thích hợp.",
    items: ["xã", "đỗ", "vở", "mũ", "rổ", "cỏ"],
    groups: [
      { title: "Tiếng có thanh hỏi ( ? )", members: ["vở", "rổ", "cỏ"] },
      { title: "Tiếng có thanh ngã ( ~ )", members: ["xã", "đỗ", "mũ"] }
    ],
    explanation: 'Các tiếng "vở, rổ, cỏ" mang dấu hỏi (?); các tiếng "xã, đỗ, mũ" mang dấu ngã (~).'
  },
  {
    id: "q18a",
    slot: 18,
    page: 26,
    label: "Câu 18",
    category: "xep-nhom",
    type: "group",
    prompt: "Em hãy xếp các tiếng vào nhóm thích hợp.",
    items: ["cát", "đạt", "đan", "màn", "phạt", "ngan", "bản", "nhát"],
    groups: [
      { title: 'Tiếng có vần "an"', members: ["đan", "màn", "ngan", "bản"] },
      { title: 'Tiếng có vần "at"', members: ["cát", "đạt", "phạt", "nhát"] }
    ],
    explanation: 'Nhóm vần "an" gồm: đan, màn, ngan, bản. Nhóm vần "at" gồm: cát, đạt, phạt, nhát.'
  },
  {
    id: "q19a",
    slot: 19,
    page: 27,
    label: "Câu 19",
    category: "xep-nhom",
    type: "group",
    prompt: "Em hãy xếp các từ ngữ vào nhóm thích hợp.",
    items: ["gà rán", "giản dị", "nhà sàn", "cần cù", "nhân dân", "quả mận", "sân nhà", "bàn ghế"],
    groups: [
      { title: 'Từ ngữ chứa tiếng có vần "ân"', members: ["cần cù", "nhân dân", "quả mận", "sân nhà"] },
      { title: 'Từ ngữ chứa tiếng có vần "an"', members: ["gà rán", "giản dị", "nhà sàn", "bàn ghế"] }
    ],
    explanation: 'Vần "ân": cần cù, nhân dân, quả mận, sân nhà. Vần "an": gà rán, giản dị, nhà sàn, bàn ghế.'
  },
  {
    id: "q20a",
    slot: 20,
    page: 28,
    label: "Câu 20 (Đề 1)",
    category: "xep-nhom",
    type: "group",
    prompt: "Em hãy xếp các câu vào nhóm thích hợp.",
    items: [
      "Nhà Nga có chú vẹt.",
      "Mẹ giặt vết bẩn ở quần.",
      "Bố Nga mua két sắt.",
      "Mùa rét, Nga bị ho.",
      "Bố đưa Nga quà Tết.",
      "Cô khen Nga nết na."
    ],
    groups: [
      {
        title: 'Câu chứa tiếng có vần "et"',
        members: ["Nhà Nga có chú vẹt.", "Bố Nga mua két sắt.", "Mùa rét, Nga bị ho."]
      },
      {
        title: 'Câu chứa tiếng có vần "êt"',
        members: ["Mẹ giặt vết bẩn ở quần.", "Bố đưa Nga quà Tết.", "Cô khen Nga nết na."]
      }
    ],
    explanation: 'Tiếng có vần "et": vẹt, két, rét. Tiếng có vần "êt": vết, Tết, nết.'
  },
  {
    id: "q20b",
    slot: 20,
    page: 29,
    label: "Câu 20 (Đề 2)",
    category: "xep-nhom",
    type: "group",
    prompt: "Em hãy xếp các câu vào nhóm thích hợp.",
    items: [
      "Bố chia quà cho bé.",
      "Hà đưa thìa cho chị.",
      "Trên bàn có đĩa nho.",
      "Bà và mẹ đi chùa.",
      "Bé nô đùa trên sân.",
      "Mẹ đi chợ mua cá."
    ],
    groups: [
      {
        title: 'Câu chứa tiếng có "ia"',
        members: ["Bố chia quà cho bé.", "Hà đưa thìa cho chị.", "Trên bàn có đĩa nho."]
      },
      {
        title: 'Câu chứa tiếng có "ua"',
        members: ["Bà và mẹ đi chùa.", "Bé nô đùa trên sân.", "Mẹ đi chợ mua cá."]
      }
    ],
    explanation: 'Tiếng có "ia": chia, thìa, đĩa (lưu ý tiếng "quà" là âm đầu "qu" ghép với âm "a", không phải "ua"). Tiếng có "ua": chùa, đùa, mua.'
  },

  // ================= CÂU 21..23 (Trang 30..33 - SẮP XẾP THẺ TRONG KHUNG XANH NGỌC) =================
  {
    id: "q21a",
    slot: 21,
    page: 30,
    label: "Câu 21",
    category: "sap-xep",
    type: "order",
    orderKind: "letters-alpha",
    prompt: "Sắp xếp các chữ sau theo đúng thứ tự xuất hiện trong bảng chữ cái.",
    tiles: ["ê", "m", "ô", "ă"],
    tileImages: [
      "images/c21_e_hat.png",
      "images/c21_m.png",
      "images/c21_o_hat.png",
      "images/c21_a_breve.png"
    ],
    answerOrder: ["ă", "ê", "m", "ô"],
    explanation: "Thứ tự đúng trong bảng chữ cái Tiếng Việt là: a, ă, â, b, c, d, đ, e, ê, ..., m, ..., o, ô."
  },
  {
    id: "q22a",
    slot: 22,
    page: 30,
    label: "Câu 22 (Đề 1)",
    category: "sap-xep",
    type: "order",
    orderKind: "words",
    prompt: "Sắp xếp các tiếng sau thành câu hoàn chỉnh.",
    tiles: ["phi.", "rô", "Mẹ", "cá", "rán"],
    answerOrder: ["Mẹ", "rán", "cá", "rô", "phi."],
    explanation: 'Câu hoàn chỉnh đúng là: "Mẹ rán cá rô phi."'
  },
  {
    id: "q22b",
    slot: 22,
    page: 31,
    label: "Câu 22 (Đề 2)",
    category: "sap-xep",
    type: "order",
    orderKind: "words",
    prompt: "Sắp xếp các tiếng sau thành câu hoàn chỉnh.",
    tiles: ["Trí", "bắn", "trên", "bi", "sân."],
    answerOrder: ["Trí", "bắn", "bi", "trên", "sân."],
    explanation: 'Câu hoàn chỉnh đúng là: "Trí bắn bi trên sân."'
  },
  {
    id: "q23a",
    slot: 23,
    page: 32,
    label: "Câu 23 (Đề 1)",
    category: "sap-xep",
    type: "order",
    orderKind: "spell",
    wordBreakAt: 3,
    image: "images/c23a_gio_qua.png",
    prompt: "Sắp xếp các chữ thành từ ngữ chỉ đồ vật sau:",
    tiles: ["q", "g", "u", "à", "ỏ", "i"],
    answerOrder: ["g", "i", "ỏ", "q", "u", "à"],
    explanation: 'Ghép các chữ cái "g - i - ỏ" và "q - u - à" ta được từ "giỏ quà".'
  },
  {
    id: "q23b",
    slot: 23,
    page: 33,
    label: "Câu 23 (Đề 2)",
    category: "sap-xep",
    type: "order",
    orderKind: "spell",
    wordBreakAt: 4,
    image: "images/c23b_quet_nha.png",
    prompt: "Sắp xếp các chữ thành từ ngữ chỉ hoạt động sau:",
    tiles: ["u", "h", "q", "n", "à", "é", "t"],
    answerOrder: ["q", "u", "é", "t", "n", "h", "à"],
    explanation: 'Ghép các chữ cái "q - u - é - t" và "n - h - à" ta được từ chỉ hoạt động "quét nhà".'
  },

  // ================= CÂU 24..30 (Trang 34..42 - Ô CHỌN MŨI TÊN CHỈ XUỐNG [ Chọn đáp án | v ]) =================
  {
    id: "q24a",
    slot: 24,
    page: 34,
    label: "Câu 24",
    category: "tu-vung",
    type: "dropdown-blank",
    image: "images/c24_no.png",
    prompt: "Chọn từ thích hợp điền vào chỗ trống.",
    beforeBlank: "Đây là cái ",
    afterBlank: " .",
    options: ["nơ", "mơ", "cờ", "lọ"],
    answer: 0,
    explanation: 'Hình ảnh chiếc nơ màu hồng → "Đây là cái nơ."'
  },
  {
    id: "q25a",
    slot: 25,
    page: 35,
    label: "Câu 25 (Đề 1)",
    category: "tu-vung",
    type: "dropdown-blank",
    image: "images/c25a_vet.png",
    prompt: "Chọn từ thích hợp điền vào chỗ trống.",
    beforeBlank: "Đây là con ",
    afterBlank: " .",
    options: ["vịt", "vẹt", "cò", "sẻ"],
    answer: 1,
    explanation: 'Hình ảnh chú vẹt lông xanh mỏ quặp → "Đây là con vẹt."'
  },
  {
    id: "q25b",
    slot: 25,
    page: 35,
    label: "Câu 25 (Đề 2)",
    category: "tu-vung",
    type: "dropdown-blank",
    image: "images/c25b_tre.png",
    prompt: "Chọn từ thích hợp điền vào chỗ trống.",
    beforeBlank: "Đây là cây ",
    afterBlank: " .",
    options: ["đa", "lúa", "tre", "dừa"],
    answer: 2,
    explanation: 'Hình ảnh khóm tre xanh nhiều đốt → "Đây là cây tre."'
  },
  {
    id: "q26a",
    slot: 26,
    page: 36,
    label: "Câu 26 (Đề 1)",
    category: "am-van",
    type: "dropdown-blank",
    image: "images/c26a_cua_rua.png",
    prompt: "Chọn đáp án thích hợp điền vào chỗ trống.",
    beforeBlank: "Tên hai con vật trên có chung âm ",
    afterBlank: " .",
    options: ["ia", "ua", "ưa", "ô"],
    answer: 1,
    explanation: 'Con "cua" và con "rùa" đều có chung âm "ua".'
  },
  {
    id: "q26b",
    slot: 26,
    page: 38,
    label: "Câu 26 (Đề 2)",
    category: "am-van",
    type: "dropdown-blank",
    prompt: "Chọn vần thích hợp điền vào chỗ trống.",
    beforeBlank: 'Các từ ngữ "san sẻ", "bạn thân", "bàn ăn" có chung vần ',
    afterBlank: " .",
    options: ["an", "ăn", "ân", "at"],
    answer: 0,
    explanation: 'Các tiếng "san", "bạn", "bàn" đều có chung vần "an".'
  },
  {
    id: "q27a",
    slot: 27,
    page: 37,
    label: "Câu 27 (Đề 1)",
    category: "am-van",
    type: "dropdown-blank",
    image: "images/c27a_bua_dua.png",
    prompt: "Chọn đáp án thích hợp điền vào chỗ trống.",
    beforeBlank: "Tên hai đồ vật trên có chung âm ",
    afterBlank: " .",
    options: ["ia", "ưa", "ua", "ơ"],
    answer: 2,
    explanation: 'Cái "búa" và đôi "đũa" đều có chung âm "ua".'
  },
  {
    id: "q27b",
    slot: 27,
    page: 38,
    label: "Câu 27 (Đề 2)",
    category: "am-van",
    type: "dropdown-blank",
    prompt: "Chọn vần thích hợp điền vào chỗ trống.",
    beforeBlank: 'Các từ ngữ "chăn màn", "khăn mặt", "che chắn" có chung vần ',
    afterBlank: " .",
    options: ["an", "ăn", "ân", "ăt"],
    answer: 1,
    explanation: 'Các tiếng "chăn", "khăn", "chắn" đều có chung vần "ăn".'
  },
  {
    id: "q28a",
    slot: 28,
    page: 39,
    label: "Câu 28 (Đề 1)",
    category: "chinh-ta",
    type: "dual-dropdown",
    image: "images/c28a_ho_sen1.png",
    prompt: "Chọn từ ngữ thích hợp điền vào chỗ trống.",
    part1: "Trong hình trên có từ ngữ ",
    part2: " viết sai chính tả, sửa lại là ",
    part3: " .",
    options1: ["sàn nhà", "củ sắn", "bò xữa", "hoa sen"],
    answer1: 2,
    options2: ["bò sữa", "bò sứa", "bò sửa", "bò xưa"],
    answer2: 0,
    explanation: 'Từ "bò xữa" viết sai âm "x", phải sửa lại thành "bò sữa" (viết với âm "s" và dấu ngã).'
  },
  {
    id: "q28b",
    slot: 28,
    page: 40,
    label: "Câu 28 (Đề 2)",
    category: "chinh-ta",
    type: "dual-dropdown",
    image: "images/c28b_ho_sen2.png",
    prompt: "Chọn từ ngữ thích hợp điền vào chỗ trống.",
    part1: "Trong hình trên có từ ngữ ",
    part2: " viết sai chính tả, sửa lại là ",
    part3: " .",
    options1: ["che chở", "chia sẻ", "lá trè", "hoa sen"],
    answer1: 2,
    options2: ["lá chè", "lá chờ", "ná chè", "lá trờ"],
    answer2: 0,
    explanation: 'Từ "lá trè" viết sai âm đầu "tr", sửa lại đúng chính tả là "lá chè" (âm "ch").'
  },
  {
    id: "q29a",
    slot: 29,
    page: 41,
    label: "Câu 29",
    category: "tu-vung",
    type: "dropdown-blank",
    image: "images/c29_bat_che.png",
    prompt: "Chọn từ thích hợp điền vào chỗ trống.",
    beforeBlank: "Chị Thư đưa ",
    afterBlank: " chè cho Thơ ăn.",
    options: ["bát", "quả", "bông", "con"],
    answer: 0,
    explanation: 'Trong tranh, chị Thư bưng bát chè đưa cho em Thơ → chọn từ "bát".'
  },
  {
    id: "q30a",
    slot: 30,
    page: 42,
    label: "Câu 30 (Đề 1)",
    category: "duoi-hinh",
    type: "dropdown-blank",
    image: "images/c30a_ga_tre.png",
    prompt: "Đuổi hình bắt chữ: Đây là gì?",
    beforeBlank: "Đáp án: ",
    afterBlank: " .",
    options: ["gà tre", "gà trống", "cây tre", "gà ri"],
    answer: 0,
    explanation: 'Ghép hình con "gà" với bụi "tre" → ta được từ "gà tre"!'
  },
  {
    id: "q30b",
    slot: 30,
    page: 42,
    label: "Câu 30 (Đề 2)",
    category: "duoi-hinh",
    type: "dropdown-blank",
    image: "images/c30b_ca_qua.png",
    prompt: "Đuổi hình bắt chữ: Đây là gì?",
    beforeBlank: "Đáp án: ",
    afterBlank: " .",
    options: ["cá quả", "cá vàng", "quả táo", "cá cờ"],
    answer: 0,
    explanation: 'Ghép hình con "cá" với "quả" (táo) → ta được từ "cá quả" (tên một loài cá quen thuộc)!'
  }
];
