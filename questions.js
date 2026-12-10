// Ngân hàng 54 câu hỏi Trạng Nguyên Tiếng Việt Lớp 1 - Vòng Cấp Trường (Ngày 2)
// Trích xuất đầy đủ từ file PDF "TNTV 1 đề cấp trường.pdf"
// Hỗ trợ 2 chế độ làm bài trên iPad / Điện thoại:
//   1. "mcq" (100% Trắc nghiệm chạm chọn A, B, C, D - siêu dễ bấm cho bé Lớp 1)
//   2. "interactive" (Mô phỏng chuẩn thao tác phòng thi Trạng Nguyên bằng chạm tay: ghép cặp, xếp nhóm, xếp chữ, điền từ)

window.EXAM_META = {
  title: "Trạng Nguyên Tiếng Việt – Lớp 1",
  subtitle: "Vòng Cấp Trường (Ngày 2)",
  durationMinutes: 30,
  standardQuestionCount: 30,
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
  // ================= CÂU 1 =================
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

  // ================= CÂU 2 =================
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

  // ================= CÂU 3 =================
  {
    id: "q03a",
    slot: 3,
    page: 5,
    label: "Câu 3",
    category: "am-van",
    type: "multi",
    image: "images/c03_animals.png",
    prompt: "Bạn gà và bạn thỏ che đi các chữ cái nào?",
    hint: "Bé hãy chạm chọn 2 chữ cái nhé!",
    options: ['chữ "â"', 'chữ "t"', 'chữ "a"', 'chữ "đ"', 'chữ "d"'],
    answers: [2, 3],
    mcq: {
      options: [
        'chữ "â" và chữ "t"',
        'chữ "a" và chữ "d"',
        'chữ "a" và chữ "đ"',
        'chữ "ă" và chữ "đ"'
      ],
      answer: 2
    },
    explanation: 'Bạn thỏ trắng che chữ "a", còn bạn gà trống trên gốc cây che chữ "đ" (có nét gạch ngang ở trên). Bạn chó nằm dưới mới che chữ "d".'
  },

  // ================= CÂU 4 =================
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

  // ================= CÂU 5 =================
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

  // ================= CÂU 6 =================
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

  // ================= CÂU 7 =================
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

  // ================= CÂU 8 =================
  {
    id: "q08a",
    slot: 8,
    page: 11,
    label: "Câu 8",
    category: "chinh-ta",
    type: "fill",
    image: "images/c08_bo.png",
    prompt: "Điền chữ thích hợp vào chỗ trống sau:",
    beforeBlank: "quả ",
    afterBlank: "ơ",
    noSpaceAroundBlank: true,
    options: ["b", "d", "đ", "m"],
    answer: 0,
    speechText: "Điền chữ thích hợp vào chỗ trống sau: quả ... chấm chấm ... ơ.",
    explanation: 'Hình vẽ quả bơ → điền chữ "b" ta được từ "quả bơ".'
  },

  // ================= CÂU 9 =================
  {
    id: "q09a",
    slot: 9,
    page: 12,
    label: "Câu 9 (Đề 1)",
    category: "chinh-ta",
    type: "fill",
    image: "images/c09a_ke_go.png",
    prompt: 'Điền "g" hoặc "gh" thích hợp vào chỗ trống.',
    beforeBlank: "Bố đặt bể cá trên kệ ",
    afterBlank: "ỗ.",
    noSpaceAroundBlank: true,
    options: ["g", "gh"],
    answer: 0,
    speechText: "Điền gờ đơn hoặc gờ ghép thích hợp vào chỗ trống: Bố đặt bể cá trên kệ ... gỗ.",
    explanation: 'Trước âm "ô" ta viết "g" (kệ gỗ). Chỉ trước các âm "e, ê, i" mới viết "gh".'
  },
  {
    id: "q09b",
    slot: 9,
    page: 13,
    label: "Câu 9 (Đề 2)",
    category: "chinh-ta",
    type: "fill",
    image: "images/c09b_ban_ghe.png",
    prompt: 'Điền "g" hoặc "gh" thích hợp vào chỗ trống.',
    beforeBlank: "Bố lên phố mua bộ bàn ",
    afterBlank: "ế.",
    noSpaceAroundBlank: true,
    options: ["g", "gh"],
    answer: 1,
    speechText: "Điền gờ đơn hoặc gờ ghép thích hợp vào chỗ trống: Bố lên phố mua bộ bàn ... ghế.",
    explanation: 'Đứng trước âm "ê" ta phải viết "gh" → "bộ bàn ghế".'
  },

  // ================= CÂU 10 =================
  {
    id: "q10a",
    slot: 10,
    page: 14,
    label: "Câu 10 (Đề 1)",
    category: "tu-vung",
    type: "fill",
    image: "images/c10a_me.png",
    prompt: "Chọn từ trong ngoặc điền vào chỗ trống sau:",
    wordBankHint: "(cam, nho, me)",
    beforeBlank: "Tớ là quả ",
    afterBlank: ".",
    options: ["cam", "nho", "me"],
    answer: 2,
    speechText: "Chọn từ trong ngoặc: cam, nho, me, điền vào chỗ trống sau: Tớ là quả ...",
    explanation: 'Hình vẽ chùm quả me chín nâu → "Tớ là quả me."'
  },
  {
    id: "q10b",
    slot: 10,
    page: 14,
    label: "Câu 10 (Đề 2)",
    category: "tu-vung",
    type: "fill",
    image: "images/c10b_na.png",
    prompt: "Chọn từ trong ngoặc điền vào chỗ trống sau:",
    wordBankHint: "(na, nho, cam)",
    beforeBlank: "Tớ là quả ",
    afterBlank: ".",
    options: ["na", "nho", "cam"],
    answer: 0,
    speechText: "Chọn từ trong ngoặc: na, nho, cam, điền vào chỗ trống sau: Tớ là quả ...",
    explanation: 'Hình vẽ quả na vỏ xanh có nhiều mắt → "Tớ là quả na."'
  },

  // ================= CÂU 11 =================
  {
    id: "q11a",
    slot: 11,
    page: 15,
    label: "Câu 11",
    category: "chinh-ta",
    type: "fill",
    image: "images/c11_quet_la.png",
    prompt: 'Điền "l" hoặc "n" thích hợp vào chỗ trống.',
    beforeBlank: "Chị Thư và Hà quét ",
    afterBlank: "á trên sân.",
    noSpaceAroundBlank: true,
    options: ["l", "n"],
    answer: 0,
    speechText: "Điền lờ hoặc nờ thích hợp vào chỗ trống: Chị Thư và Hà quét ... lá trên sân.",
    explanation: 'Quét lá rụng trên sân → điền chữ "l" (quét lá).'
  },

  // ================= CÂU 12 =================
  {
    id: "q12a",
    slot: 12,
    page: 16,
    label: "Câu 12 (Đề 1)",
    category: "sap-xep",
    type: "fill",
    image: "images/c12a_ochu1.png",
    prompt: "Điền số thích hợp vào chỗ trống.",
    beforeBlank: "Ô chữ trên có tất cả ",
    afterBlank: " từ chỉ con vật.",
    options: ["2", "3", "4", "5"],
    answer: 1,
    speechText: "Điền số thích hợp vào chỗ trống: Ô chữ trên có tất cả bao nhiêu từ chỉ con vật?",
    explanation: 'Có 3 từ chỉ con vật ở các hàng ngang: NHỆN (hàng 1), VẸT (hàng 2) và CUA (hàng 3). (Các từ "tủ", "lá", "mưa" không phải con vật).'
  },
  {
    id: "q12b",
    slot: 12,
    page: 16,
    label: "Câu 12 (Đề 2)",
    category: "sap-xep",
    type: "fill",
    image: "images/c12b_ochu2.png",
    prompt: "Điền số thích hợp vào chỗ trống.",
    beforeBlank: "Ô chữ trên có tất cả ",
    afterBlank: " từ chỉ con vật.",
    options: ["2", "3", "4", "5"],
    answer: 2,
    speechText: "Điền số thích hợp vào chỗ trống: Ô chữ trên có tất cả bao nhiêu từ chỉ con vật?",
    explanation: 'Có 4 từ chỉ con vật ở các hàng ngang: SƯ TỬ (hàng 1), CÁ (hàng 2), GÀ (hàng 3) và DẾ (hàng 4). (Các từ "đen", "bát", "đèn", "đu đủ" không phải con vật).'
  },

  // ================= CÂU 13 =================
  {
    id: "q13a",
    slot: 13,
    page: 17,
    label: "Câu 13 (Đề 1)",
    category: "ghep-cap",
    type: "match",
    prompt: "Hãy ghép hình ảnh với tên con vật thích hợp.",
    leftItems: [
      { img: "images/c13a_ga.png", label: "Hình 1" },
      { img: "images/c13a_khi.png", label: "Hình 2" },
      { img: "images/c13a_co.png", label: "Hình 3" }
    ],
    rightItems: [
      { text: "khỉ" },
      { text: "cò" },
      { text: "gà" }
    ],
    matchAnswer: [2, 0, 1],
    mcq: {
      options: [
        "Hình 1: gà — Hình 2: khỉ — Hình 3: cò",
        "Hình 1: khỉ — Hình 2: gà — Hình 3: cò",
        "Hình 1: gà — Hình 2: cò — Hình 3: khỉ",
        "Hình 1: cò — Hình 2: khỉ — Hình 3: gà"
      ],
      answer: 0
    },
    explanation: "Ghép đúng: Hình 1 là con gà, Hình 2 là con khỉ, Hình 3 là con cò."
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
      { img: "images/c13b_ghe.png", label: "Hình 1" },
      { img: "images/c13b_xe.png", label: "Hình 2" },
      { img: "images/c13b_tu.png", label: "Hình 3" }
    ],
    rightItems: [
      { text: "xe" },
      { text: "ghế" },
      { text: "tủ" }
    ],
    matchAnswer: [1, 0, 2],
    mcq: {
      options: [
        "Hình 1: xe — Hình 2: ghế — Hình 3: tủ",
        "Hình 1: ghế — Hình 2: xe — Hình 3: tủ",
        "Hình 1: ghế — Hình 2: tủ — Hình 3: xe",
        "Hình 1: tủ — Hình 2: xe — Hình 3: ghế"
      ],
      answer: 1
    },
    explanation: "Ghép đúng: Hình 1 là cái ghế, Hình 2 là chiếc xe, Hình 3 là cái tủ."
  },

  // ================= CÂU 14 =================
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
    mcq: {
      options: [
        "thật na — nết thà — cần cù",
        "thật thà — nết cù — cần na",
        "thật thà — nết na — cần cù",
        "thật cù — nết na — cần thà"
      ],
      answer: 2
    },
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
    mcq: {
      options: [
        "bí chua — cà ngô — đu đủ",
        "bí ngô — cà chua — đu đủ",
        "bí đủ — cà chua — đu ngô",
        "bí ngô — cà đủ — đu chua"
      ],
      answer: 1
    },
    explanation: 'Ba từ chỉ các loại quả quen thuộc là: "bí ngô", "cà chua", "đu đủ".'
  },

  // ================= CÂU 15 =================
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
      { img: "images/c15a_mia.png", label: "Hình A" },
      { img: "images/c15a_lua.png", label: "Hình B" },
      { img: "images/c15a_dua.png", label: "Hình C" }
    ],
    matchAnswer: [2, 0, 1],
    mcq: {
      options: [
        '"ưa" – Hình C (dừa) | "ia" – Hình A (mía) | "ua" – Hình B (lúa)',
        '"ưa" – Hình A (mía) | "ia" – Hình B (lúa) | "ua" – Hình C (dừa)',
        '"ưa" – Hình B (lúa) | "ia" – Hình A (mía) | "ua" – Hình C (dừa)',
        '"ưa" – Hình C (dừa) | "ia" – Hình B (lúa) | "ua" – Hình A (mía)'
      ],
      answer: 0
    },
    explanation: 'Cây dừa (Hình C) có âm "ưa"; cây mía (Hình A) có âm "ia"; cây lúa (Hình B) có âm "ua".'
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
      { img: "images/c15b_den.png", label: "Hình A" },
      { img: "images/c15b_dan.png", label: "Hình B" },
      { img: "images/c15b_khan.png", label: "Hình C" }
    ],
    matchAnswer: [0, 2, 1],
    mcq: {
      options: [
        '"en" – Hình A (đèn) | "ăn" – Hình B (đàn) | "an" – Hình C (khăn)',
        '"en" – Hình A (đèn) | "ăn" – Hình C (khăn) | "an" – Hình B (đàn)',
        '"en" – Hình C (khăn) | "ăn" – Hình A (đèn) | "an" – Hình B (đàn)',
        '"en" – Hình B (đàn) | "ăn" – Hình C (khăn) | "an" – Hình A (đèn)'
      ],
      answer: 1
    },
    explanation: 'Đèn pin (Hình A) có vần "en"; khăn mặt (Hình C) có vần "ăn"; cây đàn (Hình B) có vần "an".'
  },

  // ================= CÂU 16 =================
  {
    id: "q16a",
    slot: 16,
    page: 22,
    label: "Câu 16 (Đề 1)",
    category: "ghep-cap",
    type: "match",
    prompt: "Hãy ghép hình ảnh với câu mô tả tương ứng.",
    leftItems: [
      { img: "images/c16a_le.png", label: "Hình 1" },
      { img: "images/c16a_khe.png", label: "Hình 2" },
      { img: "images/c16a_na.png", label: "Hình 3" }
    ],
    rightItems: [
      { text: "Chị cho bé quả khế." },
      { text: "Chị cho bé quả lê." },
      { text: "Chị cho bé quả na." }
    ],
    matchAnswer: [1, 0, 2],
    mcq: {
      options: [
        "Hình 1: quả khế | Hình 2: quả lê | Hình 3: quả na",
        "Hình 1: quả lê | Hình 2: quả na | Hình 3: quả khế",
        "Hình 1: quả lê | Hình 2: quả khế | Hình 3: quả na",
        "Hình 1: quả na | Hình 2: quả khế | Hình 3: quả lê"
      ],
      answer: 2
    },
    explanation: "Hình 1 là quả lê xanh; Hình 2 là quả khế vàng; Hình 3 là quả na."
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
      { img: "images/c16b_ga.png", label: "Hình 1" },
      { img: "images/c16b_cho.png", label: "Hình 2" },
      { img: "images/c16b_tho.png", label: "Hình 3" }
    ],
    rightItems: [
      { text: "Chú thỏ ở trên sân." },
      { text: "Đàn gà đi trên sân." },
      { text: "Chú chó sủa trên sân." }
    ],
    matchAnswer: [1, 2, 0],
    mcq: {
      options: [
        "Hình 1: Đàn gà đi trên sân. | Hình 2: Chú chó sủa trên sân. | Hình 3: Chú thỏ ở trên sân.",
        "Hình 1: Chú thỏ ở trên sân. | Hình 2: Đàn gà đi trên sân. | Hình 3: Chú chó sủa trên sân.",
        "Hình 1: Đàn gà đi trên sân. | Hình 2: Chú thỏ ở trên sân. | Hình 3: Chú chó sủa trên sân.",
        "Hình 1: Chú chó sủa trên sân. | Hình 2: Đàn gà đi trên sân. | Hình 3: Chú thỏ ở trên sân."
      ],
      answer: 0
    },
    explanation: "Hình 1 có đàn gà trên sân; Hình 2 có chú chó sủa trên sân; Hình 3 có chú thỏ trắng trên sân."
  },

  // ================= CÂU 17 =================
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
    mcq: {
      options: [
        "Thanh sắc: bí, ghế, đá | Thanh huyền: cờ, quà, cà",
        "Thanh sắc: bí, quà, đá | Thanh huyền: cờ, ghế, cà",
        "Thanh sắc: cờ, ghế, đá | Thanh huyền: bí, quà, cà",
        "Thanh sắc: bí, ghế, cà | Thanh huyền: cờ, quà, đá"
      ],
      answer: 0
    },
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
    mcq: {
      options: [
        "Thanh hỏi: xã, rổ, cỏ | Thanh ngã: vở, đỗ, mũ",
        "Thanh hỏi: vở, rổ, cỏ | Thanh ngã: xã, đỗ, mũ",
        "Thanh hỏi: vở, đỗ, cỏ | Thanh ngã: xã, rổ, mũ",
        "Thanh hỏi: vở, rổ, mũ | Thanh ngã: xã, đỗ, cỏ"
      ],
      answer: 1
    },
    explanation: 'Các tiếng "vở, rổ, cỏ" mang dấu hỏi (?); các tiếng "xã, đỗ, mũ" mang dấu ngã (~).'
  },

  // ================= CÂU 18 =================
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
    mcq: {
      options: [
        'Vần "an": đan, màn, đạt, bản | Vần "at": cát, ngan, phạt, nhát',
        'Vần "an": cát, đạt, phạt, nhát | Vần "at": đan, màn, ngan, bản',
        'Vần "an": đan, màn, ngan, bản | Vần "at": cát, đạt, phạt, nhát',
        'Vần "an": đan, màn, ngan, nhát | Vần "at": cát, đạt, phạt, bản'
      ],
      answer: 2
    },
    explanation: 'Nhóm vần "an" gồm: đan, màn, ngan, bản. Nhóm vần "at" gồm: cát, đạt, phạt, nhát.'
  },

  // ================= CÂU 19 =================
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
    mcq: {
      options: [
        'Vần "ân": cần cù, nhân dân, quả mận, sân nhà | Vần "an": gà rán, giản dị, nhà sàn, bàn ghế',
        'Vần "ân": cần cù, giản dị, quả mận, sân nhà | Vần "an": gà rán, nhân dân, nhà sàn, bàn ghế',
        'Vần "ân": gà rán, giản dị, nhà sàn, bàn ghế | Vần "an": cần cù, nhân dân, quả mận, sân nhà',
        'Vần "ân": cần cù, nhân dân, nhà sàn, sân nhà | Vần "an": gà rán, giản dị, quả mận, bàn ghế'
      ],
      answer: 0
    },
    explanation: 'Vần "ân": cần cù (cần), nhân dân (nhân, dân), quả mận (mận), sân nhà (sân). Vần "an": gà rán (rán), giản dị (giản), nhà sàn (sàn), bàn ghế (bàn).'
  },

  // ================= CÂU 20 =================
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
    mcq: {
      options: [
        'Vần "et": chú vẹt, vết bẩn, mùa rét | Vần "êt": két sắt, quà Tết, nết na',
        'Vần "et": chú vẹt, két sắt, mùa rét | Vần "êt": vết bẩn, quà Tết, nết na',
        'Vần "et": vết bẩn, quà Tết, nết na | Vần "êt": chú vẹt, két sắt, mùa rét',
        'Vần "et": chú vẹt, két sắt, nết na | Vần "êt": vết bẩn, mùa rét, quà Tết'
      ],
      answer: 1
    },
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
    mcq: {
      options: [
        'Có "ia": chia quà, đưa thìa, đĩa nho | Có "ua": đi chùa, nô đùa, mua cá',
        'Có "ia": đưa thìa, đĩa nho, đi chùa | Có "ua": chia quà, nô đùa, mua cá',
        'Có "ia": đi chùa, nô đùa, mua cá | Có "ua": chia quà, đưa thìa, đĩa nho',
        'Có "ia": chia quà, nô đùa, đĩa nho | Có "ua": đưa thìa, đi chùa, mua cá'
      ],
      answer: 0
    },
    explanation: 'Tiếng có "ia": chia, thìa, đĩa (lưu ý tiếng "quà" là âm đầu "qu" ghép với âm "a", không phải "ua"). Tiếng có "ua": chùa, đùa, mua.'
  },

  // ================= CÂU 21 =================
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
    answerOrder: ["ă", "ê", "m", "ô"],
    mcq: {
      options: [
        "ă → ê → m → ô",
        "ă → ô → ê → m",
        "ê → ă → m → ô",
        "ă → ê → ô → m"
      ],
      answer: 0
    },
    explanation: "Thứ tự đúng trong bảng chữ cái Tiếng Việt là: a, ă, â, b, c, d, đ, e, ê, ..., m, ..., o, ô."
  },

  // ================= CÂU 22 =================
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
    mcq: {
      options: [
        "Mẹ cá rán rô phi.",
        "Mẹ rán cá rô phi.",
        "Cá rô rán Mẹ phi.",
        "Mẹ rán rô cá phi."
      ],
      answer: 1
    },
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
    mcq: {
      options: [
        "Trí trên bắn bi sân.",
        "Bi bắn Trí trên sân.",
        "Trí bắn bi trên sân.",
        "Trí bắn trên bi sân."
      ],
      answer: 2
    },
    explanation: 'Câu hoàn chỉnh đúng là: "Trí bắn bi trên sân."'
  },

  // ================= CÂU 23 =================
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
    mcq: {
      options: ["giỏ quà", "gỏi qua", "quà giỏ", "gió qua"],
      answer: 0
    },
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
    mcq: {
      options: ["quét nhà", "nhà quét", "quạt nhà", "quét nha"],
      answer: 0
    },
    explanation: 'Ghép các chữ cái "q - u - é - t" và "n - h - à" ta được từ chỉ hoạt động "quét nhà".'
  },

  // ================= CÂU 24 =================
  {
    id: "q24a",
    slot: 24,
    page: 34,
    label: "Câu 24",
    category: "tu-vung",
    type: "fill",
    image: "images/c24_no.png",
    prompt: "Chọn từ thích hợp điền vào chỗ trống.",
    beforeBlank: "Đây là cái ",
    afterBlank: ".",
    options: ["nơ", "mơ", "cờ", "lọ"],
    answer: 0,
    explanation: 'Hình ảnh chiếc nơ màu hồng → "Đây là cái nơ."'
  },

  // ================= CÂU 25 =================
  {
    id: "q25a",
    slot: 25,
    page: 35,
    label: "Câu 25 (Đề 1)",
    category: "tu-vung",
    type: "fill",
    image: "images/c25a_vet.png",
    prompt: "Chọn từ thích hợp điền vào chỗ trống.",
    beforeBlank: "Đây là con ",
    afterBlank: ".",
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
    type: "fill",
    image: "images/c25b_tre.png",
    prompt: "Chọn từ thích hợp điền vào chỗ trống.",
    beforeBlank: "Đây là cây ",
    afterBlank: ".",
    options: ["đa", "lúa", "tre", "dừa"],
    answer: 2,
    explanation: 'Hình ảnh khóm tre xanh nhiều đốt → "Đây là cây tre."'
  },

  // ================= CÂU 26 =================
  {
    id: "q26a",
    slot: 26,
    page: 36,
    label: "Câu 26 (Đề 1)",
    category: "am-van",
    type: "fill",
    image: "images/c26a_cua_rua.png",
    prompt: "Chọn đáp án thích hợp điền vào chỗ trống.",
    beforeBlank: "Tên hai con vật trên có chung âm ",
    afterBlank: ".",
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
    type: "fill",
    prompt: "Chọn vần thích hợp điền vào chỗ trống.",
    beforeBlank: 'Các từ ngữ "san sẻ", "bạn thân", "bàn ăn" có chung vần ',
    afterBlank: ".",
    options: ["an", "ăn", "ân", "at"],
    answer: 0,
    explanation: 'Các tiếng "san", "bạn", "bàn" đều có chung vần "an".'
  },

  // ================= CÂU 27 =================
  {
    id: "q27a",
    slot: 27,
    page: 37,
    label: "Câu 27 (Đề 1)",
    category: "am-van",
    type: "fill",
    image: "images/c27a_bua_dua.png",
    prompt: "Chọn đáp án thích hợp điền vào chỗ trống.",
    beforeBlank: "Tên hai đồ vật trên có chung âm ",
    afterBlank: ".",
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
    type: "fill",
    prompt: "Chọn vần thích hợp điền vào chỗ trống.",
    beforeBlank: 'Các từ ngữ "chăn màn", "khăn mặt", "che chắn" có chung vần ',
    afterBlank: ".",
    options: ["an", "ăn", "ân", "ăt"],
    answer: 1,
    explanation: 'Các tiếng "chăn", "khăn", "chắn" đều có chung vần "ăn".'
  },

  // ================= CÂU 28 =================
  {
    id: "q28a",
    slot: 28,
    page: 39,
    label: "Câu 28 (Đề 1)",
    category: "chinh-ta",
    type: "dual-fill",
    image: "images/c28a_ho_sen1.png",
    prompt: "Chọn từ ngữ thích hợp điền vào chỗ trống.",
    part1: "Trong hình trên có từ ngữ ",
    part2: " viết sai chính tả, sửa lại là ",
    part3: ".",
    options1: ["sàn nhà", "củ sắn", "bò xữa"],
    answer1: 2,
    options2: ["bò sữa", "bò sứa", "bò sửa", "bò xưa"],
    answer2: 0,
    mcq: {
      options: [
        'Từ sai: "củ sắn" → Sửa lại là: "củ xắn"',
        'Từ sai: "bò xữa" → Sửa lại là: "bò sữa"',
        'Từ sai: "sàn nhà" → Sửa lại là: "xàn nhà"',
        'Từ sai: "bò xữa" → Sửa lại là: "bò sửa"'
      ],
      answer: 1
    },
    explanation: 'Từ "bò xữa" viết sai âm "x", phải sửa lại thành "bò sữa" (viết với âm "s" và dấu ngã).'
  },
  {
    id: "q28b",
    slot: 28,
    page: 40,
    label: "Câu 28 (Đề 2)",
    category: "chinh-ta",
    type: "dual-fill",
    image: "images/c28b_ho_sen2.png",
    prompt: "Chọn từ ngữ thích hợp điền vào chỗ trống.",
    part1: "Trong hình trên có từ ngữ ",
    part2: " viết sai chính tả, sửa lại là ",
    part3: ".",
    options1: ["che chở", "chia sẻ", "lá trè"],
    answer1: 2,
    options2: ["lá chè", "lá chờ", "ná chè", "lá trờ"],
    answer2: 0,
    mcq: {
      options: [
        'Từ sai: "che chở" → Sửa lại là: "tre chở"',
        'Từ sai: "chia sẻ" → Sửa lại là: "tria sẻ"',
        'Từ sai: "lá trè" → Sửa lại là: "lá chè"',
        'Từ sai: "lá trè" → Sửa lại là: "ná chè"'
      ],
      answer: 2
    },
    explanation: 'Từ "lá trè" viết sai âm đầu "tr", sửa lại đúng chính tả là "lá chè" (âm "ch").'
  },

  // ================= CÂU 29 =================
  {
    id: "q29a",
    slot: 29,
    page: 41,
    label: "Câu 29",
    category: "tu-vung",
    type: "fill",
    image: "images/c29_bat_che.png",
    prompt: "Chọn từ thích hợp điền vào chỗ trống.",
    beforeBlank: "Chị Thư đưa ",
    afterBlank: " chè cho Thơ ăn.",
    options: ["bát", "quả", "bông", "con"],
    answer: 0,
    explanation: 'Trong tranh, chị Thư bưng bát chè đưa cho em Thơ → điền từ "bát".'
  },

  // ================= CÂU 30 =================
  {
    id: "q30a",
    slot: 30,
    page: 42,
    label: "Câu 30 (Đề 1)",
    category: "duoi-hinh",
    type: "fill",
    image: "images/c30a_ga_tre.png",
    prompt: "Đuổi hình bắt chữ: Đây là gì?",
    beforeBlank: "Đáp án: ",
    afterBlank: ".",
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
    type: "fill",
    image: "images/c30b_ca_qua.png",
    prompt: "Đuổi hình bắt chữ: Đây là gì?",
    beforeBlank: "Đáp án: ",
    afterBlank: ".",
    options: ["cá quả", "cá vàng", "quả táo", "cá cờ"],
    answer: 0,
    explanation: 'Ghép hình con "cá" với "quả" (táo) → ta được từ "cá quả" (tên một loài cá quen thuộc)!'
  }
];
