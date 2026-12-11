/* ==========================================================================
   ỨNG DỤNG ÔN THI TRẠNG NGUYÊN TIẾNG VIỆT LỚP 1 - VÒNG CẤP TRƯỜNG
   Giao diện câu hỏi & câu trả lời Y HỆT đề thi gốc trong file PDF (42 trang)
   Hỗ trợ: Thi 30 câu, Thi 50 câu (nộp bài mới chấm), Ôn luyện 54 câu, Ôn câu sai
   ========================================================================== */

(function () {
  "use strict";

  const LETTERS = ["A", "B", "C", "D", "E", "F"];
  const PAIR_COLORS = ["#2563eb", "#d97706", "#059669"];
  const STORAGE_KEYS = {
    name: "tntv1_student_name",
    sound: "tntv1_sound",
    qStatus: "tntv1_question_status",
    history: "tntv1_exam_history"
  };

  const state = {
    studentName: localStorage.getItem(STORAGE_KEYS.name) || "",
    soundOn: localStorage.getItem(STORAGE_KEYS.sound) !== "false",
    qStatus: loadJson(STORAGE_KEYS.qStatus, {}),
    history: loadJson(STORAGE_KEYS.history, []),
    browserFilter: "all",

    // Active quiz session
    sessionTitle: "",
    isPractice: false, // false = Thi 30 câu / Thi 50 câu (KHÔNG hiện đáp án khi làm)
    questions: [],
    currentIndex: 0,
    responses: {}, // { [qId]: responseObj }
    checkedMap: {}, // { [qId]: boolean } (practice mode only)
    flaggedMap: {}, // { [qId]: boolean }

    // Interaction helpers
    activeMatchLeft: null,
    activeMatchRight: null,
    activeGroupItem: null,
    activeOrderPos: null,
    openDropdownKey: null,

    timerId: null,
    startTimeMs: 0,
    remainingSec: 1800,
    elapsedSec: 0,
    lastResult: null,
    reviewFilter: "all"
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  // ---------------- SOUND FX ----------------
  let audioCtx = null;
  function playTone(type) {
    if (!state.soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const now = audioCtx.currentTime;
      const notes =
        type === "correct"
          ? [
              { f: 523.25, t: 0, d: 0.11 },
              { f: 659.25, t: 0.1, d: 0.12 },
              { f: 783.99, t: 0.21, d: 0.22 }
            ]
          : type === "wrong"
          ? [
              { f: 310, t: 0, d: 0.14 },
              { f: 250, t: 0.14, d: 0.22 }
            ]
          : type === "tap"
          ? [{ f: 580, t: 0, d: 0.04 }]
          : [
              { f: 523.25, t: 0, d: 0.12 },
              { f: 659.25, t: 0.12, d: 0.12 },
              { f: 783.99, t: 0.24, d: 0.12 },
              { f: 1046.5, t: 0.36, d: 0.35 }
            ];

      notes.forEach((n) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type === "wrong" ? "triangle" : "sine";
        osc.frequency.setValueAtTime(n.f, now + n.t);
        gain.gain.setValueAtTime(0.13, now + n.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.02);
      });
    } catch (_) {}
  }

  // ---------------- GIỌNG CÔ GIÁO MIỀN BẮC (CHỈ ĐỌC KHI BẤM NÚT LOA) ----------------
  let viAudioPlayer = null;
  let isSpeakingNow = false;

  function setSpeakBtnState(playing) {
    isSpeakingNow = playing;
    const btn = $("btn-speak-question");
    if (!btn) return;
    btn.textContent = playing ? "🔊 Đang đọc (Bấm để dừng)" : "🔊 Nghe đọc";
    btn.classList.toggle("speaking", playing);
  }

  function stopSpeaking() {
    try {
      if (viAudioPlayer) {
        viAudioPlayer.pause();
        viAudioPlayer.currentTime = 0;
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setSpeakBtnState(false);
    } catch (_) {}
  }

  function toggleSpeakQuestion(q) {
    if (isSpeakingNow) {
      stopSpeaking();
      return;
    }
    stopSpeaking();
    const audioUrl = q.audioSrc || `audio/${q.id}.mp3?v=6`;
    try {
      if (!viAudioPlayer) viAudioPlayer = new Audio();
      viAudioPlayer.src = audioUrl;
      setSpeakBtnState(true);
      viAudioPlayer.onended = () => setSpeakBtnState(false);
      viAudioPlayer.onerror = () => setSpeakBtnState(false);
      const p = viAudioPlayer.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => setSpeakBtnState(false));
      }
    } catch (_) {
      setSpeakBtnState(false);
    }
  }

  // ---------------- KIỂM TRA ĐÃ LÀM & CHẤM ĐÁP ÁN CHO CẢ 8 DẠNG CÂU HỎI PDF ----------------
  function isQuestionAnswered(q, resp) {
    if (!resp) return false;
    switch (q.type) {
      case "single":
      case "image-single":
      case "dropdown-blank":
        return typeof resp.choice === "number";
      case "multi":
        return Array.isArray(resp.multiSet) && resp.multiSet.length > 0;
      case "input-blank":
        return typeof resp.text === "string" && resp.text.trim().length > 0;
      case "dual-dropdown":
        return typeof resp.choice1 === "number" && typeof resp.choice2 === "number";
      case "match":
        return resp.pairs && Object.keys(resp.pairs).length === q.leftItems.length;
      case "group":
        return resp.placements && Object.keys(resp.placements).length === q.items.length;
      case "order":
        return !!resp.touched && Array.isArray(resp.orderIndices) && resp.orderIndices.length === q.tiles.length;
      default:
        return false;
    }
  }

  function evaluateQuestion(q, resp) {
    if (!resp) return false;
    switch (q.type) {
      case "single":
      case "image-single":
      case "dropdown-blank":
        return resp.choice === q.answer;
      case "multi": {
        if (!Array.isArray(resp.multiSet) || !resp.multiSet.length) return false;
        const picked = [...resp.multiSet].sort((a, b) => a - b);
        const target = [...q.answers].sort((a, b) => a - b);
        return picked.length === target.length && picked.every((v, i) => v === target[i]);
      }
      case "input-blank": {
        const val = String(resp.text ?? "").trim().toLowerCase();
        return val.length > 0 && val === String(q.correctText).trim().toLowerCase();
      }
      case "dual-dropdown":
        return resp.choice1 === q.answer1 && resp.choice2 === q.answer2;
      case "match":
        if (!resp.pairs || Object.keys(resp.pairs).length !== q.leftItems.length) return false;
        return q.matchAnswer.every((rightIdx, leftIdx) => resp.pairs[leftIdx] === rightIdx);
      case "group":
        if (!resp.placements || Object.keys(resp.placements).length !== q.items.length) return false;
        for (let i = 0; i < q.items.length; i++) {
          const gIdx = resp.placements[i];
          if (typeof gIdx !== "number") return false;
          if (!q.groups[gIdx].members.includes(q.items[i])) return false;
        }
        return true;
      case "order": {
        const indices = Array.isArray(resp.orderIndices)
          ? resp.orderIndices
          : q.tiles.map((_, idx) => idx);
        if (!resp.touched) return false;
        const built = indices.map((ti) => q.tiles[ti]);
        return built.length === q.answerOrder.length && built.every((val, i) => val === q.answerOrder[i]);
      }
      default:
        return false;
    }
  }

  function formatCorrectSummary(q) {
    switch (q.type) {
      case "single":
        return `${LETTERS[q.answer]}. ${q.options[q.answer]}`;
      case "image-single":
        return `${LETTERS[q.answer]} (${q.imageOptions[q.answer].alt})`;
      case "multi":
        return q.answers.map((i) => `${LETTERS[i]}. ${q.options[i]}`).join(" và ");
      case "input-blank":
        return `"${q.correctText}"`;
      case "dropdown-blank":
        return `"${q.options[q.answer]}"`;
      case "dual-dropdown":
        return `Ô 1: "${q.options1[q.answer1]}" → Ô 2: "${q.options2[q.answer2]}"`;
      case "match":
        return q.leftItems
          .map((L, li) => {
            const R = q.rightItems[q.matchAnswer[li]];
            return `${L.label || L.text} ↔ ${R.label || R.text}`;
          })
          .join(" | ");
      case "group":
        return q.groups.map((g) => `${g.title}: ${g.members.join(", ")}`).join(" | ");
      case "order":
        if (q.orderKind === "spell" && q.wordBreakAt) {
          return (
            q.answerOrder.slice(0, q.wordBreakAt).join("") +
            " " +
            q.answerOrder.slice(q.wordBreakAt).join("")
          );
        }
        return q.answerOrder.join(q.orderKind === "letters-alpha" ? " → " : " ");
      default:
        return "";
    }
  }

  function formatUserSummary(q, resp) {
    if (!isQuestionAnswered(q, resp)) return "Chưa trả lời";
    switch (q.type) {
      case "single":
        return `${LETTERS[resp.choice]}. ${q.options[resp.choice]}`;
      case "image-single":
        return `${LETTERS[resp.choice]} (${q.imageOptions[resp.choice].alt})`;
      case "multi":
        return resp.multiSet.map((i) => `${LETTERS[i]}. ${q.options[i]}`).join(", ");
      case "input-blank":
        return `"${resp.text.trim()}"`;
      case "dropdown-blank":
        return `"${q.options[resp.choice]}"`;
      case "dual-dropdown":
        return `Ô 1: "${q.options1[resp.choice1]}" → Ô 2: "${q.options2[resp.choice2]}"`;
      case "match":
        return q.leftItems
          .map((L, li) => {
            const R = q.rightItems[resp.pairs[li]];
            return `${L.label || L.text} ↔ ${R ? R.label || R.text : "?"}`;
          })
          .join(" | ");
      case "group":
        return q.groups
          .map((g, gi) => {
            const picked = q.items.filter((_, idx) => resp.placements[idx] === gi);
            return `${g.title}: ${picked.join(", ") || "(trống)"}`;
          })
          .join(" | ");
      case "order": {
        const built = resp.orderIndices.map((ti) => q.tiles[ti]);
        if (q.orderKind === "spell" && q.wordBreakAt) {
          return built.slice(0, q.wordBreakAt).join("") + " " + built.slice(q.wordBreakAt).join("");
        }
        return built.join(q.orderKind === "letters-alpha" ? " → " : " ");
      }
      default:
        return "Đã trả lời";
    }
  }

  // ---------------- TRANG CHỦ ----------------
  function renderHomeScreen() {
    stopSpeaking();
    clearInterval(state.timerId);
    $("home-screen").classList.remove("hidden");
    $("quiz-screen").classList.add("hidden");
    $("result-screen").classList.add("hidden");

    $("student-name-input").value = state.studentName;
    updateUtilityButtons();
    renderTopicCards();
    renderQuestionBrowser();
    renderWrongCardInfo();
    renderHistory();
  }

  function updateUtilityButtons() {
    const soundBtn = $("toggle-sound");
    soundBtn.textContent = `🔔 Hiệu ứng âm thanh: ${state.soundOn ? "Bật" : "Tắt"}`;
    soundBtn.classList.toggle("active", state.soundOn);
  }

  function getWrongQuestions() {
    return window.QUESTIONS.filter((q) => state.qStatus[q.id] === "wrong");
  }

  function renderWrongCardInfo() {
    const wrongList = getWrongQuestions();
    const solvedOkCount = window.QUESTIONS.filter((q) => state.qStatus[q.id] === "correct").length;
    $("solved-summary-badge").textContent = `Đã làm đúng: ${solvedOkCount} / ${window.QUESTIONS.length} câu`;

    if (wrongList.length > 0) {
      $("wrong-count-tag").textContent = `🔥 Có ${wrongList.length} câu cần ôn lại`;
      $("wrong-card-desc").textContent = `Bé đang có ${wrongList.length} câu làm chưa đúng ở các lần trước. Bấm vào đây để luyện lại nhé!`;
    } else {
      $("wrong-count-tag").textContent = "🌟 Chưa có câu sai nào";
      $("wrong-card-desc").textContent = "Khi bé làm sai câu nào, hệ thống sẽ tự lưu vào đây để bé ôn lại thật dễ dàng.";
    }
  }

  function renderTopicCards() {
    const container = $("topic-grid");
    const cats = window.TOPIC_CATEGORIES.filter((c) => c.id !== "all");
    container.innerHTML = cats
      .map((cat) => {
        const count = window.QUESTIONS.filter((q) => q.category === cat.id).length;
        return `
          <button class="topic-card" type="button" data-topic-start="${cat.id}">
            <div class="topic-top">
              <span>${cat.icon}</span>
              <span class="topic-count">${count} câu</span>
            </div>
            <div class="topic-name">${escapeHtml(cat.name)}</div>
            <div style="font-size:0.78rem; color:#6b533b; font-weight:600;">${escapeHtml(cat.desc)}</div>
          </button>
        `;
      })
      .join("");

    container.querySelectorAll("[data-topic-start]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const catId = btn.getAttribute("data-topic-start");
        const cat = window.TOPIC_CATEGORIES.find((c) => c.id === catId);
        const list = window.QUESTIONS.filter((q) => q.category === catId);
        startSession({
          title: `Ôn chuyên đề: ${cat.name}`,
          questions: list,
          isPractice: true,
          startIndex: 0
        });
      });
    });
  }

  function renderQuestionBrowser() {
    const filterBar = $("browser-filter-bar");
    filterBar.innerHTML = window.TOPIC_CATEGORIES.map(
      (cat) => `
        <button class="filter-chip ${state.browserFilter === cat.id ? "active" : ""}" type="button" data-filter-cat="${cat.id}">
          ${cat.icon} ${escapeHtml(cat.name)}
        </button>
      `
    ).join("");

    filterBar.querySelectorAll("[data-filter-cat]").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.browserFilter = chip.getAttribute("data-filter-cat");
        renderQuestionBrowser();
      });
    });

    const filtered =
      state.browserFilter === "all"
        ? window.QUESTIONS
        : window.QUESTIONS.filter((q) => q.category === state.browserFilter);

    const listEl = $("question-browser-list");
    listEl.innerHTML = filtered
      .map((q, idxInFiltered) => {
        const st = state.qStatus[q.id];
        const cls = st === "correct" ? "solved-ok" : st === "wrong" ? "solved-wrong" : "";
        const icon = st === "correct" ? "✅" : st === "wrong" ? "❌" : `C.${q.slot}`;
        return `
          <button class="q-list-item ${cls}" type="button" data-idx="${idxInFiltered}">
            <div class="q-list-num">${icon}</div>
            <div class="q-list-body">
              <div class="q-list-label">${escapeHtml(q.label)} • Trang ${q.page}</div>
              <div class="q-list-prompt">${escapeHtml(q.prompt)}</div>
            </div>
          </button>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx")) || 0;
        const catObj = window.TOPIC_CATEGORIES.find((c) => c.id === state.browserFilter);
        startSession({
          title:
            state.browserFilter === "all"
              ? `Ôn luyện trọn bộ ${window.QUESTIONS.length} câu hỏi`
              : `Ôn chuyên đề: ${catObj ? catObj.name : ""}`,
          questions: filtered,
          isPractice: true,
          startIndex: idx
        });
      });
    });
  }

  function renderHistory() {
    const box = $("history-container");
    if (!state.history.length) {
      box.innerHTML = `<div style="color:#6b533b; font-weight:700; font-size:0.92rem; padding:8px 4px;">Chưa có lượt nộp bài nào. Bé hãy vào <b>"Thi Chuẩn Cấp Trường (30 Câu)"</b> hoặc <b>"Thi Tổng Hợp (50 Câu)"</b> để ghi danh lên Bảng Vàng nhé!</div>`;
      return;
    }
    box.innerHTML = state.history
      .slice(0, 10)
      .map(
        (h) => `
        <div class="history-row">
          <div>
            <span style="color:#a61b1b; font-weight:900;">${escapeHtml(h.rankTitle)}</span>
            — <span>${escapeHtml(h.modeTitle)}</span>
            <span style="color:#6b533b; font-size:0.82rem;">(${escapeHtml(h.date)})</span>
          </div>
          <div>
            <span style="color:#b45309; font-weight:900;">${h.score}/${h.maxScore} điểm</span>
            • Đúng ${h.correctCount}/${h.totalCount} câu • ⏱️ ${formatTime(h.durationSec)}
          </div>
        </div>
      `
      )
      .join("");
  }

  // ---------------- SINH ĐỀ 30 CÂU & ĐỀ 50 CÂU ----------------
  function shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function generateOfficial30Questions() {
    const chosen = [];
    for (let slot = 1; slot <= 30; slot++) {
      const pool = window.QUESTIONS.filter((q) => q.slot === slot);
      if (pool.length > 0) {
        chosen.push(pool[Math.floor(Math.random() * pool.length)]);
      }
    }
    return chosen;
  }

  function generateExam50Questions() {
    // Bước 1: Đảm bảo có đủ 1 câu ở mỗi vị trí từ Câu 1 -> Câu 30 (30 câu gốc)
    const base30 = generateOfficial30Questions();
    const pickedIds = new Set(base30.map((q) => q.id));
    // Bước 2: Lấy ngẫu nhiên thêm 20 câu không trùng từ phần còn lại của bộ đề PDF
    const remaining = shuffleArray(window.QUESTIONS.filter((q) => !pickedIds.has(q.id)));
    const extra20 = remaining.slice(0, Math.max(0, 50 - base30.length));
    // Sắp xếp mượt theo thứ tự slot 1 -> 30 giống bố cục đề thi thật
    const all50 = [...base30, ...extra20].sort((a, b) => a.slot - b.slot || a.page - b.page);
    return all50;
  }

  function startSession({ title, questions, isPractice, durationMinutes = 30, startIndex = 0 }) {
    if (!questions || !questions.length) return;
    playTone("tap");
    state.sessionTitle = title;
    state.isPractice = isPractice;
    state.questions = questions;
    state.currentIndex = Math.min(Math.max(0, startIndex), questions.length - 1);
    state.responses = {};
    state.checkedMap = {};
    state.flaggedMap = {};
    state.activeMatchLeft = null;
    state.activeMatchRight = null;
    state.activeGroupItem = null;
    state.activeOrderPos = null;
    state.openDropdownKey = null;
    state.startTimeMs = Date.now();
    state.remainingSec = durationMinutes * 60;
    state.elapsedSec = 0;

    $("home-screen").classList.add("hidden");
    $("result-screen").classList.add("hidden");
    $("quiz-screen").classList.remove("hidden");

    startTimer();
    renderCurrentQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startTimer() {
    clearInterval(state.timerId);
    updateTimerDisplay();
    state.timerId = setInterval(() => {
      if (state.isPractice) {
        state.elapsedSec++;
        updateTimerDisplay();
      } else {
        state.remainingSec--;
        updateTimerDisplay();
        if (state.remainingSec <= 0) {
          clearInterval(state.timerId);
          finishQuiz(true);
        }
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    const pill = $("quiz-timer-pill");
    if (state.isPractice) {
      pill.textContent = `⏱️ ${formatTime(state.elapsedSec)}`;
      pill.classList.remove("warning");
    } else {
      pill.textContent = `⏱️ ${formatTime(state.remainingSec)}`;
      pill.classList.toggle("warning", state.remainingSec <= 180);
    }
  }

  // ---------------- HIỂN THỊ CÂU HỎI Y HỆT BỘ ĐỀ PDF ----------------
  function renderCurrentQuestion() {
    const q = state.questions[state.currentIndex];
    if (!q) return;

    state.activeMatchLeft = null;
    state.activeMatchRight = null;
    state.activeGroupItem = null;
    state.activeOrderPos = null;
    state.openDropdownKey = null;

    const total = state.questions.length;
    const idx1 = state.currentIndex + 1;

    $("quiz-progress-pill").textContent = `Câu ${idx1} / ${total}`;
    updateDrawerCountOnly();
    $("quiz-progress-fill").style.width = `${Math.round((idx1 / total) * 100)}%`;

    // Tiêu đề "Câu hỏi X" chuẩn đề thi PDF
    $("q-number-title").textContent = `Câu hỏi ${idx1}`;

    const flagBtn = $("btn-flag-question");
    const isFlagged = !!state.flaggedMap[q.id];
    flagBtn.classList.toggle("flagged", isFlagged);
    flagBtn.textContent = isFlagged ? "⭐ Đã đánh dấu" : "⭐ Xem lại";

    $("q-prompt-text").textContent = q.prompt;

    const imgWrap = $("q-image-wrap");
    const mainImg = $("q-main-image");
    if (q.image) {
      if (mainImg.getAttribute("src") !== q.image) {
        mainImg.style.opacity = "0";
        mainImg.onload = () => {
          mainImg.style.opacity = "1";
        };
        mainImg.src = q.image;
      } else {
        mainImg.style.opacity = "1";
      }
      imgWrap.classList.remove("hidden");
    } else {
      imgWrap.classList.add("hidden");
      mainImg.removeAttribute("src");
    }

    renderAnswerArea(q);
    renderPracticeControls(q);

    $("btn-prev-q").disabled = state.currentIndex === 0;
    const nextBtn = $("btn-next-q");
    if (state.currentIndex === total - 1) {
      nextBtn.textContent = "🏁 Nộp bài";
      nextBtn.classList.remove("primary-next");
      nextBtn.classList.add("finish-btn");
    } else {
      nextBtn.textContent = "Câu tiếp ➡️";
      nextBtn.classList.add("primary-next");
      nextBtn.classList.remove("finish-btn");
    }

    // Chỉ dừng âm thanh cũ, tuyệt đối KHÔNG tự đọc khi chuyển câu
    stopSpeaking();
  }

  function renderAnswerArea(q) {
    const area = $("q-answer-area");
    const resp = state.responses[q.id] || {};
    const isChecked = state.isPractice && !!state.checkedMap[q.id];

    // 1. TRẮC NGHIỆM NÚT TRÒN 4 ĐÁP ÁN (Câu 1, 2, 5, 6, 7 - Trang 2..4, 8..10)
    if (q.type === "single") {
      const longOpts = q.options.some((s) => s.length > 18);
      area.innerHTML = `
        <div class="pdf-choices-grid ${longOpts ? "long-options" : ""}">
          ${q.options
            .map((opt, idx) => {
              let cls = resp.choice === idx ? "selected" : "";
              if (isChecked) {
                if (idx === q.answer) cls += " correct-mark";
                else if (resp.choice === idx) cls += " wrong-mark";
              }
              return `
                <button class="pdf-choice-row ${cls}" type="button" data-radio-idx="${idx}">
                  <span class="pdf-radio-circle"></span>
                  <span class="pdf-choice-text">${LETTERS[idx]}. ${escapeHtml(opt)}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      `;
      area.querySelectorAll("[data-radio-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.responses[q.id] = { choice: Number(btn.getAttribute("data-radio-idx")) };
          onDirectSingleAnswer(q);
        });
      });
      return;
    }

    // 2. TRẮC NGHIỆM Ô VUÔNG NHIỀU ĐÁP ÁN - ĐÚNG 5 ĐÁP ÁN A, B, C, D, E (Câu 3 - Trang 5)
    if (q.type === "multi") {
      const set = Array.isArray(resp.multiSet) ? resp.multiSet : [];
      area.innerHTML = `
        <div class="pdf-choices-grid">
          ${q.options
            .map((opt, idx) => {
              const picked = set.includes(idx);
              let cls = picked ? "selected" : "";
              if (isChecked) {
                if (q.answers.includes(idx)) cls += " correct-mark";
                else if (picked) cls += " wrong-mark";
              }
              return `
                <button class="pdf-choice-row ${cls}" type="button" data-check-idx="${idx}">
                  <span class="pdf-checkbox-box">${picked ? "✓" : ""}</span>
                  <span class="pdf-choice-text">${LETTERS[idx]}. ${escapeHtml(opt)}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      `;
      area.querySelectorAll("[data-check-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playTone("tap");
          const idx = Number(btn.getAttribute("data-check-idx"));
          const cur = state.responses[q.id]?.multiSet ? [...state.responses[q.id].multiSet] : [];
          const pos = cur.indexOf(idx);
          if (pos >= 0) cur.splice(pos, 1);
          else cur.push(idx);
          state.responses[q.id] = { multiSet: cur };
          delete state.checkedMap[q.id];
          renderAnswerArea(q);
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
      });
      return;
    }

    // 3. TRẮC NGHIỆM 4 HÌNH ẢNH NÚT TRÒN (Câu 4 - Trang 6, 7)
    if (q.type === "image-single") {
      area.innerHTML = `
        <div class="pdf-image-choices-grid">
          ${q.imageOptions
            .map((opt, idx) => {
              const cls = resp.choice === idx ? "selected" : "";
              return `
                <button class="pdf-image-choice-item ${cls}" type="button" data-img-radio="${idx}">
                  <span class="pdf-image-choice-label">
                    <span class="pdf-radio-circle"></span>
                    <span>${LETTERS[idx]}.</span>
                  </span>
                  <img class="pdf-image-choice-pic" src="${escapeHtml(opt.img)}" alt="${escapeHtml(opt.alt)}" />
                </button>
              `;
            })
            .join("")}
        </div>
      `;
      area.querySelectorAll("[data-img-radio]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.responses[q.id] = { choice: Number(btn.getAttribute("data-img-radio")) };
          onDirectSingleAnswer(q);
        });
      });
      return;
    }

    // 4. Ô CHỮ NHẬT TRỐNG ĐIỀN TRỰC TIẾP TRONG CÂU (Câu 8..12 - Trang 11..16)
    if (q.type === "input-blank") {
      const curVal = resp.text ?? "";
      const wordBankHtml = q.wordBank
        ? `<div class="pdf-wordbank-line">(${q.wordBank
            .map(
              (w) =>
                `<span class="pdf-wordbank-token" data-wb-word="${escapeHtml(w)}">${escapeHtml(w)}</span>`
            )
            .join(", ")})</div>`
        : "";

      area.innerHTML = `
        ${wordBankHtml}
        <div class="pdf-inline-sentence">
          <span>${escapeHtml(q.beforeBlank || "")}</span>
          <input
            id="pdf-blank-input"
            class="pdf-text-input ${q.noSpaceAroundBlank ? "tight" : ""}"
            type="text"
            inputmode="${q.inputNumeric ? "numeric" : "text"}"
            maxlength="${q.maxLen || 12}"
            value="${escapeHtml(curVal)}"
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            spellcheck="false"
          />
          <span>${escapeHtml(q.afterBlank || "")}</span>
        </div>
      `;

      const inp = $("pdf-blank-input");
      if (inp) {
        inp.addEventListener("input", () => {
          state.responses[q.id] = { text: inp.value };
          delete state.checkedMap[q.id];
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter" && state.isPractice && inp.value.trim().length > 0) {
            triggerPracticeCheck(q);
          }
        });
      }

      area.querySelectorAll("[data-wb-word]").forEach((tok) => {
        tok.addEventListener("click", () => {
          playTone("tap");
          const w = tok.getAttribute("data-wb-word");
          state.responses[q.id] = { text: w };
          delete state.checkedMap[q.id];
          if (inp) inp.value = w;
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
      });
      return;
    }

    // 5. Ô CHỌN MŨI TÊN CHỈ XUỐNG [ Chọn đáp án | v ] (Câu 24..27, 29..30 - Trang 34..38, 41..42)
    if (q.type === "dropdown-blank") {
      area.innerHTML = `
        <div class="pdf-inline-sentence">
          <span>${escapeHtml(q.beforeBlank || "")}</span>
          ${renderDropdownHtml("dd1", q.options, resp.choice)}
          <span>${escapeHtml(q.afterBlank || "")}</span>
        </div>
      `;
      bindDropdownEvents(area, "dd1", (pickedIdx) => {
        state.responses[q.id] = { choice: pickedIdx };
        state.openDropdownKey = null;
        onDirectSingleAnswer(q);
      });
      return;
    }

    // 6. HAI Ô CHỌN MŨI TÊN CHỈ XUỐNG TRONG CÙNG 1 CÂU (Câu 28 - Trang 39, 40)
    if (q.type === "dual-dropdown") {
      area.innerHTML = `
        <div class="pdf-inline-sentence">
          <span>${escapeHtml(q.part1)}</span>
          ${renderDropdownHtml("dd1", q.options1, resp.choice1)}
          <span>${escapeHtml(q.part2)}</span>
          ${renderDropdownHtml("dd2", q.options2, resp.choice2)}
          <span>${escapeHtml(q.part3)}</span>
        </div>
      `;
      bindDropdownEvents(area, "dd1", (pickedIdx) => {
        const cur = state.responses[q.id] || {};
        state.responses[q.id] = { ...cur, choice1: pickedIdx };
        state.openDropdownKey = null;
        playTone("tap");
        delete state.checkedMap[q.id];
        renderAnswerArea(q);
        renderPracticeControls(q);
        updateDrawerCountOnly();
      });
      bindDropdownEvents(area, "dd2", (pickedIdx) => {
        const cur = state.responses[q.id] || {};
        state.responses[q.id] = { ...cur, choice2: pickedIdx };
        state.openDropdownKey = null;
        playTone("tap");
        delete state.checkedMap[q.id];
        renderAnswerArea(q);
        renderPracticeControls(q);
        updateDrawerCountOnly();
      });
      return;
    }

    // 7. GHÉP CẶP 2 CỘT THẺ XANH NGỌC + ĐƯỜNG NỐI (Câu 13..16 - Trang 17..23)
    if (q.type === "match") {
      const pairs = resp.pairs || {};
      const rightToLeft = {};
      Object.keys(pairs).forEach((lk) => {
        rightToLeft[pairs[lk]] = Number(lk);
      });
      const textOnly = !q.leftItems.some((x) => x.img) && !q.rightItems.some((x) => x.img);

      area.innerHTML = `
        <div class="pdf-match-wrap" id="match-board-wrap">
          <div class="pdf-match-col" id="match-col-left">
            ${q.leftItems
              .map((item, li) => {
                const hasPair = typeof pairs[li] === "number";
                const picking = state.activeMatchLeft === li;
                const cls = `${textOnly ? "text-only-bar" : ""} ${picking ? "picking" : ""} ${
                  hasPair ? `paired-${li % 3}` : ""
                }`;
                return `
                  <button class="pdf-match-bar ${cls}" type="button" draggable="true" data-m-left="${li}">
                    ${item.img ? `<img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.label || "")}" />` : ""}
                    ${item.text ? `<span>${escapeHtml(item.text)}</span>` : ""}
                    ${hasPair ? `<span class="match-dot-badge left-dot dot-${li % 3}">${li + 1}</span>` : ""}
                  </button>
                `;
              })
              .join("")}
          </div>

          <svg class="pdf-match-svg" id="match-connector-svg"></svg>

          <div class="pdf-match-col" id="match-col-right">
            ${q.rightItems
              .map((item, ri) => {
                const li = rightToLeft[ri];
                const hasPair = typeof li === "number";
                const picking = state.activeMatchRight === ri;
                const cls = `${textOnly ? "text-only-bar" : ""} ${picking ? "picking" : ""} ${
                  hasPair ? `paired-${li % 3}` : ""
                }`;
                return `
                  <button class="pdf-match-bar ${cls}" type="button" data-m-right="${ri}">
                    ${item.img ? `<img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.label || "")}" />` : ""}
                    ${item.text ? `<span>${escapeHtml(item.text)}</span>` : ""}
                    ${hasPair ? `<span class="match-dot-badge right-dot dot-${li % 3}">${li + 1}</span>` : ""}
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
        <div class="pdf-subtle-tip">Chạm 1 ô bên trái và 1 ô bên phải (hoặc kéo thả) để ghép cặp tương ứng.</div>
      `;

      const linkPair = (li, ri) => {
        const curPairs = { ...(state.responses[q.id]?.pairs || {}) };
        Object.keys(curPairs).forEach((k) => {
          if (curPairs[k] === ri) delete curPairs[k];
        });
        curPairs[li] = ri;
        state.activeMatchLeft = null;
        state.activeMatchRight = null;
        state.responses[q.id] = { pairs: curPairs };
        delete state.checkedMap[q.id];
        playTone("tap");
        renderAnswerArea(q);
        renderPracticeControls(q);
        updateDrawerCountOnly();
      };

      area.querySelectorAll("[data-m-left]").forEach((btn) => {
        const li = Number(btn.getAttribute("data-m-left"));
        btn.addEventListener("click", () => {
          if (state.activeMatchRight !== null) {
            linkPair(li, state.activeMatchRight);
          } else {
            playTone("tap");
            state.activeMatchLeft = state.activeMatchLeft === li ? null : li;
            renderAnswerArea(q);
          }
        });
        btn.addEventListener("dragstart", (e) => {
          e.dataTransfer.setData("text/plain", String(li));
        });
      });

      area.querySelectorAll("[data-m-right]").forEach((btn) => {
        const ri = Number(btn.getAttribute("data-m-right"));
        btn.addEventListener("click", () => {
          if (state.activeMatchLeft !== null) {
            linkPair(state.activeMatchLeft, ri);
          } else {
            playTone("tap");
            state.activeMatchRight = state.activeMatchRight === ri ? null : ri;
            renderAnswerArea(q);
          }
        });
        btn.addEventListener("dragover", (e) => e.preventDefault());
        btn.addEventListener("drop", (e) => {
          e.preventDefault();
          const li = Number(e.dataTransfer.getData("text/plain"));
          if (!Number.isNaN(li)) linkPair(li, ri);
        });
      });

      requestAnimationFrame(() => drawMatchLines(pairs));
      return;
    }

    // 8. XẾP CÁC TIẾNG/TỪ/CÂU VÀO 2 KHUNG NHÓM (Câu 17..20 - Trang 24..29)
    if (q.type === "group") {
      const placements = resp.placements || {};
      const unplaced = q.items.map((_, idx) => idx).filter((idx) => placements[idx] === undefined);

      if (state.activeGroupItem === null && unplaced.length > 0) {
        state.activeGroupItem = unplaced[0];
      }

      area.innerHTML = `
        <div class="pdf-group-pool" id="pdf-pool-zone">
          ${unplaced
            .map(
              (idx) => `
              <button
                class="pdf-word-tile ${state.activeGroupItem === idx ? "selected-word" : ""}"
                type="button"
                draggable="true"
                data-pool-word="${idx}"
              >${escapeHtml(q.items[idx])}</button>
            `
            )
            .join("")}
        </div>

        <div class="pdf-group-boxes">
          ${q.groups
            .map((grp, gi) => {
              const placed = q.items.map((_, idx) => idx).filter((idx) => placements[idx] === gi);
              return `
                <div class="pdf-group-box ${state.activeGroupItem !== null ? "target-ready" : ""}" data-group-box="${gi}">
                  <span class="pdf-group-pill">${escapeHtml(grp.title)}</span>
                  ${placed
                    .map(
                      (idx) => `
                      <button class="pdf-word-tile" type="button" draggable="true" data-placed-word="${idx}">
                        ${escapeHtml(q.items[idx])}
                      </button>
                    `
                    )
                    .join("")}
                </div>
              `;
            })
            .join("")}
        </div>
        <div class="pdf-subtle-tip">Chạm từ ở khung nét đứt rồi chạm vào khung nhóm bên dưới (hoặc kéo thả). Chạm lại từ trong nhóm nếu muốn đưa ra.</div>
      `;

      const assignToGroup = (wordIdx, groupIdx) => {
        const cur = { ...(state.responses[q.id]?.placements || {}) };
        if (groupIdx === null) delete cur[wordIdx];
        else cur[wordIdx] = groupIdx;
        state.activeGroupItem = null;
        state.responses[q.id] = { placements: cur };
        delete state.checkedMap[q.id];
        playTone("tap");
        renderAnswerArea(q);
        renderPracticeControls(q);
        updateDrawerCountOnly();
      };

      area.querySelectorAll("[data-pool-word]").forEach((btn) => {
        const idx = Number(btn.getAttribute("data-pool-word"));
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          playTone("tap");
          state.activeGroupItem = idx;
          renderAnswerArea(q);
        });
        btn.addEventListener("dragstart", (e) => e.dataTransfer.setData("text/plain", String(idx)));
      });

      area.querySelectorAll("[data-placed-word]").forEach((btn) => {
        const idx = Number(btn.getAttribute("data-placed-word"));
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          assignToGroup(idx, null);
        });
        btn.addEventListener("dragstart", (e) => e.dataTransfer.setData("text/plain", String(idx)));
      });

      area.querySelectorAll("[data-group-box]").forEach((box) => {
        const gi = Number(box.getAttribute("data-group-box"));
        box.addEventListener("click", () => {
          if (state.activeGroupItem !== null) assignToGroup(state.activeGroupItem, gi);
        });
        box.addEventListener("dragover", (e) => e.preventDefault());
        box.addEventListener("drop", (e) => {
          e.preventDefault();
          const idx = Number(e.dataTransfer.getData("text/plain"));
          if (!Number.isNaN(idx)) assignToGroup(idx, gi);
        });
      });

      const poolZone = $("pdf-pool-zone");
      if (poolZone) {
        poolZone.addEventListener("dragover", (e) => e.preventDefault());
        poolZone.addEventListener("drop", (e) => {
          e.preventDefault();
          const idx = Number(e.dataTransfer.getData("text/plain"));
          if (!Number.isNaN(idx)) assignToGroup(idx, null);
        });
      }
      return;
    }

    // 9. SẮP XẾP CÁC THẺ TRỰC TIẾP TRONG KHUNG XANH NGỌC (Câu 21..23 - Trang 30..33)
    if (q.type === "order") {
      const orderIndices = Array.isArray(resp.orderIndices)
        ? resp.orderIndices
        : q.tiles.map((_, idx) => idx);

      area.innerHTML = `
        <div class="pdf-order-tray">
          ${orderIndices
            .map((tileIdx, pos) => {
              const hasImg = q.tileImages && q.tileImages[tileIdx];
              const isSelected = state.activeOrderPos === pos;
              return `
                <button
                  class="pdf-order-card ${hasImg ? "image-bunny-card" : ""} ${
                isSelected ? "active-swap" : ""
              }"
                  type="button"
                  draggable="true"
                  data-order-pos="${pos}"
                >
                  ${
                    hasImg
                      ? `<img src="${escapeHtml(q.tileImages[tileIdx])}" alt="${escapeHtml(q.tiles[tileIdx])}" />`
                      : escapeHtml(q.tiles[tileIdx])
                  }
                </button>
              `;
            })
            .join("")}
        </div>
        <div class="pdf-subtle-tip">Chạm 2 thẻ để đổi chỗ cho nhau (hoặc kéo thả thẻ) theo đúng thứ tự từ trái sang phải.</div>
      `;

      area.querySelectorAll("[data-order-pos]").forEach((btn) => {
        const pos = Number(btn.getAttribute("data-order-pos"));
        btn.addEventListener("click", () => {
          playTone("tap");
          if (state.activeOrderPos === null) {
            state.activeOrderPos = pos;
            renderAnswerArea(q);
          } else if (state.activeOrderPos === pos) {
            state.activeOrderPos = null;
            renderAnswerArea(q);
          } else {
            const nextOrder = [...orderIndices];
            const from = state.activeOrderPos;
            [nextOrder[from], nextOrder[pos]] = [nextOrder[pos], nextOrder[from]];
            state.activeOrderPos = null;
            state.responses[q.id] = { orderIndices: nextOrder, touched: true };
            delete state.checkedMap[q.id];
            renderAnswerArea(q);
            renderPracticeControls(q);
            updateDrawerCountOnly();
          }
        });

        btn.addEventListener("dragstart", (e) => {
          e.dataTransfer.setData("text/plain", String(pos));
        });
        btn.addEventListener("dragover", (e) => e.preventDefault());
        btn.addEventListener("drop", (e) => {
          e.preventDefault();
          const fromPos = Number(e.dataTransfer.getData("text/plain"));
          if (Number.isNaN(fromPos) || fromPos === pos) return;
          const nextOrder = [...orderIndices];
          const [moved] = nextOrder.splice(fromPos, 1);
          nextOrder.splice(pos, 0, moved);
          state.activeOrderPos = null;
          state.responses[q.id] = { orderIndices: nextOrder, touched: true };
          delete state.checkedMap[q.id];
          playTone("tap");
          renderAnswerArea(q);
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
      });
    }
  }

  // Render component [ Chọn đáp án | v ] giống hệt Trang 34..42 của PDF
  function renderDropdownHtml(ddKey, options, selectedIdx) {
    const isOpen = state.openDropdownKey === ddKey;
    const hasVal = typeof selectedIdx === "number" && options[selectedIdx] !== undefined;
    const displayLabel = hasVal ? options[selectedIdx] : "Chọn đáp án";

    return `
      <span class="tn-dropdown ${isOpen ? "open" : ""}" data-dd-root="${ddKey}">
        <button class="tn-dropdown-trigger ${hasVal ? "has-value" : ""}" type="button" data-dd-toggle="${ddKey}">
          <span class="tn-dropdown-label">${escapeHtml(displayLabel)}</span>
          <span class="tn-dropdown-arrow" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </span>
        </button>
        ${
          isOpen
            ? `<div class="tn-dropdown-menu">
                ${options
                  .map(
                    (opt, idx) => `
                    <button
                      class="tn-dropdown-option ${selectedIdx === idx ? "active" : ""}"
                      type="button"
                      data-dd-pick="${ddKey}"
                      data-dd-idx="${idx}"
                    >${escapeHtml(opt)}</button>
                  `
                  )
                  .join("")}
              </div>`
            : ""
        }
      </span>
    `;
  }

  function bindDropdownEvents(area, ddKey, onPick) {
    const toggle = area.querySelector(`[data-dd-toggle="${ddKey}"]`);
    if (toggle) {
      toggle.addEventListener("click", (e) => {
        e.stopPropagation();
        playTone("tap");
        const q = state.questions[state.currentIndex];
        state.openDropdownKey = state.openDropdownKey === ddKey ? null : ddKey;
        renderAnswerArea(q);
      });
    }
    area.querySelectorAll(`[data-dd-pick="${ddKey}"]`).forEach((optBtn) => {
      optBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        onPick(Number(optBtn.getAttribute("data-dd-idx")));
      });
    });
  }

  function drawMatchLines(pairs) {
    const svg = $("match-connector-svg");
    const leftCol = $("match-col-left");
    const rightCol = $("match-col-right");
    if (!svg || !leftCol || !rightCol) return;

    const svgRect = svg.getBoundingClientRect();
    const leftBars = leftCol.querySelectorAll("[data-m-left]");
    const rightBars = rightCol.querySelectorAll("[data-m-right]");
    const lines = [];

    Object.keys(pairs).forEach((lk) => {
      const li = Number(lk);
      const ri = pairs[lk];
      const lb = leftBars[li];
      const rb = rightBars[ri];
      if (!lb || !rb) return;
      const lr = lb.getBoundingClientRect();
      const rr = rb.getBoundingClientRect();
      const y1 = lr.top + lr.height / 2 - svgRect.top;
      const y2 = rr.top + rr.height / 2 - svgRect.top;
      const color = PAIR_COLORS[li % PAIR_COLORS.length];
      lines.push(
        `<line x1="0" y1="${y1}" x2="${svgRect.width}" y2="${y2}" stroke="${color}" stroke-width="3" stroke-linecap="round" />`
      );
    });
    svg.innerHTML = lines.join("");
  }

  function onDirectSingleAnswer(q) {
    if (state.isPractice) {
      state.checkedMap[q.id] = true;
      const ok = evaluateQuestion(q, state.responses[q.id]);
      recordQuestionStatus(q.id, ok);
      playTone(ok ? "correct" : "wrong");
    } else {
      playTone("tap");
    }
    renderAnswerArea(q);
    renderPracticeControls(q);
    updateDrawerCountOnly();
  }

  function triggerPracticeCheck(q) {
    state.checkedMap[q.id] = true;
    const ok = evaluateQuestion(q, state.responses[q.id]);
    recordQuestionStatus(q.id, ok);
    playTone(ok ? "correct" : "wrong");
    renderAnswerArea(q);
    renderPracticeControls(q);
  }

  function recordQuestionStatus(qId, isCorrect) {
    state.qStatus[qId] = isCorrect ? "correct" : "wrong";
    saveJson(STORAGE_KEYS.qStatus, state.qStatus);
  }

  function renderPracticeControls(q) {
    const checkRow = $("practice-check-row");
    const fbBox = $("instant-feedback-box");

    // Khi Thi 30 câu hoặc Thi 50 câu (isPractice = false): TUYỆT ĐỐI KHÔNG HIỆN ĐÁP ÁN TRƯỚC KHI NỘP BÀI
    if (!state.isPractice) {
      checkRow.classList.add("hidden");
      fbBox.classList.add("hidden");
      return;
    }

    const autoCheckTypes = ["single", "image-single", "dropdown-blank"];
    const resp = state.responses[q.id];
    const isChecked = !!state.checkedMap[q.id];

    if (!autoCheckTypes.includes(q.type) && isQuestionAnswered(q, resp) && !isChecked) {
      checkRow.classList.remove("hidden");
    } else {
      checkRow.classList.add("hidden");
    }

    if (isChecked) {
      const ok = evaluateQuestion(q, resp);
      fbBox.className = `feedback-box ${ok ? "ok" : "err"}`;
      fbBox.innerHTML = `
        <div class="feedback-title">${
          ok ? "🎉 Giỏi lắm! Bé trả lời chính xác rồi!" : "💡 Chưa đúng rồi, bé xem đáp án để nhớ nhé!"
        }</div>
        ${
          !ok
            ? `<div style="font-weight:800; margin-bottom:4px;">👉 Đáp án đúng: ${escapeHtml(
                formatCorrectSummary(q)
              )}</div>`
            : ""
        }
        <div class="feedback-exp">📖 ${escapeHtml(q.explanation)}</div>
      `;
      fbBox.classList.remove("hidden");
    } else {
      fbBox.classList.add("hidden");
    }
  }

  function updateDrawerCountOnly() {
    const total = state.questions.length;
    const answeredCount = state.questions.filter((item) =>
      isQuestionAnswered(item, state.responses[item.id])
    ).length;
    $("btn-open-drawer").textContent = `📋 Câu (${answeredCount}/${total})`;
  }

  // ---------------- BẢNG CHỌN NHANH CÂU HỎI ----------------
  function openDrawerModal() {
    const grid = $("drawer-grid");
    grid.innerHTML = state.questions
      .map((q, idx) => {
        const ans = isQuestionAnswered(q, state.responses[q.id]);
        const cur = idx === state.currentIndex;
        const flg = !!state.flaggedMap[q.id];
        return `
          <button class="drawer-cell ${ans ? "answered" : ""} ${cur ? "current" : ""} ${
          flg ? "flagged" : ""
        }" type="button" data-drawer-jump="${idx}">
            ${idx + 1}
          </button>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-drawer-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.currentIndex = Number(btn.getAttribute("data-drawer-jump"));
        $("drawer-modal").classList.add("hidden");
        renderCurrentQuestion();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    $("drawer-modal").classList.remove("hidden");
  }

  // ---------------- NỘP BÀI & CHẤM ĐIỂM BẢNG VÀNG ----------------
  function requestSubmitQuiz() {
    const total = state.questions.length;
    const answered = state.questions.filter((q) => isQuestionAnswered(q, state.responses[q.id])).length;
    const unanswered = total - answered;

    if (unanswered > 0) {
      const ok = confirm(
        `Bé còn ${unanswered} câu chưa hoàn thành.\nBé có chắc chắn muốn nộp bài ngay không?`
      );
      if (!ok) return;
    }
    finishQuiz(false);
  }

  function getRankTitle(score, maxScore) {
    const ratio = maxScore > 0 ? score / maxScore : 0;
    if (ratio >= 0.93) return "👑 TRẠNG NGUYÊN";
    if (ratio >= 0.83) return "🥇 BẢNG NHÃN";
    if (ratio >= 0.73) return "🥈 THÁM HOA";
    if (ratio >= 0.66) return "🎖️ TIẾN SĨ (Qua Vòng)";
    return "🌱 SĨ TỬ CHĂM CHỈ";
  }

  function finishQuiz(autoTimeout) {
    stopSpeaking();
    clearInterval(state.timerId);
    $("drawer-modal").classList.add("hidden");

    const durationSec = Math.max(1, Math.round((Date.now() - state.startTimeMs) / 1000));
    const pts = window.EXAM_META.pointsPerQuestion;
    const maxScore = state.questions.length * pts;
    let correctCount = 0;
    const wrongQuestions = [];

    const details = state.questions.map((q) => {
      const resp = state.responses[q.id];
      const ok = evaluateQuestion(q, resp);
      if (ok) correctCount++;
      else wrongQuestions.push(q);
      recordQuestionStatus(q.id, ok);
      return { q, resp, ok };
    });

    const score = correctCount * pts;
    const rankTitle = getRankTitle(score, maxScore);
    const passThreshold = Math.round(maxScore * (200 / 300));
    const passed = score >= passThreshold;

    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    state.history.unshift({
      date: dateStr,
      modeTitle: state.sessionTitle,
      score,
      maxScore,
      correctCount,
      totalCount: state.questions.length,
      durationSec,
      rankTitle
    });
    state.history = state.history.slice(0, 20);
    saveJson(STORAGE_KEYS.history, state.history);

    state.lastResult = {
      score,
      maxScore,
      passThreshold,
      correctCount,
      totalCount: state.questions.length,
      durationSec,
      rankTitle,
      passed,
      details,
      wrongQuestions,
      autoTimeout
    };
    state.reviewFilter = "all";

    playTone("finish");
    if (passed) launchConfetti();

    renderResultScreen();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderResultScreen() {
    const r = state.lastResult;
    if (!r) return;

    $("home-screen").classList.add("hidden");
    $("quiz-screen").classList.add("hidden");
    $("result-screen").classList.remove("hidden");

    const displayName = (state.studentName || "Sĩ tử nhí").trim();
    $("res-rank-title").textContent = r.rankTitle;
    $("res-student-line").textContent = `Chúc mừng bé ${displayName} đã hoàn thành: ${state.sessionTitle}${
      r.autoTimeout ? " (Hết giờ)" : ""
    }`;
    $("res-score-big").textContent = `${r.score} / ${r.maxScore} điểm`;
    $("res-correct-chip").textContent = `✅ Đúng: ${r.correctCount} / ${r.totalCount} câu`;
    $("res-time-chip").textContent = `⏱️ Thời gian: ${formatTime(r.durationSec)}`;
    $("res-status-chip").textContent = r.passed
      ? `🎖️ Đạt chuẩn qua vòng (≥ ${r.passThreshold}/${r.maxScore})`
      : `💪 Ôn thêm để đạt ≥ ${r.passThreshold} điểm nhé!`;

    const retryBtn = $("btn-retry-wrong-now");
    if (r.wrongQuestions.length > 0) {
      retryBtn.textContent = `🔁 Làm lại ${r.wrongQuestions.length} câu chưa đúng`;
      retryBtn.classList.remove("hidden");
    } else {
      retryBtn.classList.add("hidden");
    }

    renderReviewList();
  }

  function renderReviewList() {
    const r = state.lastResult;
    if (!r) return;

    document.querySelectorAll("[data-rev-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-rev-filter") === state.reviewFilter);
    });

    const filtered = r.details.filter((d) => {
      if (state.reviewFilter === "wrong") return !d.ok;
      if (state.reviewFilter === "correct") return d.ok;
      return true;
    });

    const box = $("review-list");
    if (!filtered.length) {
      box.innerHTML = `<div style="padding:14px; text-align:center; font-weight:800; color:#047857;">🎉 Tuyệt vời! Không có câu nào trong mục này!</div>`;
      return;
    }

    box.innerHTML = filtered
      .map((d, idx) => {
        const q = d.q;
        return `
          <div class="review-item ${d.ok ? "is-correct" : "is-wrong"}">
            <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
              <span style="font-weight:900; color:#a61b1b;">${escapeHtml(q.label)} (Trang ${q.page})</span>
              <span style="font-weight:900; color:${d.ok ? "#047857" : "#dc2626"};">
                ${d.ok ? "✅ Chính xác (+10đ)" : "❌ Chưa đúng (0đ)"}
              </span>
            </div>
            <div style="font-weight:800; font-size:1.08rem; margin-bottom:8px;">${escapeHtml(q.prompt)}</div>
            ${
              q.image
                ? `<div style="margin-bottom:8px;"><img src="${escapeHtml(
                    q.image
                  )}" alt="" style="max-height:130px; border-radius:10px; border:1px solid #e5e7eb;" /></div>`
                : ""
            }
            <div style="font-size:0.93rem; font-weight:700; margin-bottom:4px;">
              👶 Bài làm của bé: <span style="color:${d.ok ? "#047857" : "#dc2626"};">${escapeHtml(
          formatUserSummary(q, d.resp)
        )}</span>
            </div>
            ${
              !d.ok
                ? `<div style="font-size:0.93rem; font-weight:800; color:#047857; margin-bottom:4px;">
                    👉 Đáp án đúng: ${escapeHtml(formatCorrectSummary(q))}
                  </div>`
                : ""
            }
            <div style="font-size:0.9rem; color:#6b533b; font-weight:700; background:#fffbeb; padding:8px 11px; border-radius:10px; margin-top:6px;">
              📖 Giải thích: ${escapeHtml(q.explanation)}
            </div>
          </div>
        `;
      })
      .join("");
  }

  // ---------------- PHÁO GIẤY ----------------
  function launchConfetti() {
    const canvas = $("confetti-canvas");
    if (!canvas) return;
    canvas.classList.remove("hidden");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#b91c1c", "#f59e0b", "#10b981", "#3b82f6", "#ec4899", "#fbbf24"];
    const pieces = Array.from({ length: 85 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 200,
      w: 8 + Math.random() * 7,
      h: 10 + Math.random() * 8,
      vx: -2 + Math.random() * 4,
      vy: 3 + Math.random() * 4.5,
      rot: Math.random() * Math.PI,
      vr: -0.1 + Math.random() * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (frame < 150) requestAnimationFrame(tick);
      else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.classList.add("hidden");
      }
    }
    requestAnimationFrame(tick);
  }

  // ---------------- MODAL GỬI LINK ONLINE 24/7 ----------------
  function openIpadGuideModal() {
    const info = window.LAN_INFO || {};
    const onlineUrl =
      info.onlineUrl ||
      (/^https:\/\//i.test(window.location.href)
        ? window.location.href
        : "https://daidoivt4-blip.github.io/trang-nguyen-lop1/");
    const urlEl = $("online-url-display");
    const qrWrap = $("online-qr-svg-wrap");

    if (urlEl) urlEl.textContent = onlineUrl;
    if (qrWrap) qrWrap.innerHTML = info.onlineQrSvg || info.qrSvg || "";

    const copyBtn = $("btn-copy-online-url");
    if (copyBtn) {
      copyBtn.onclick = () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(onlineUrl).then(() => {
            copyBtn.textContent = "✅ Đã sao chép Link!";
            setTimeout(() => {
              copyBtn.textContent = "📋 Sao chép Link để gửi Zalo về nhà";
            }, 2200);
          });
        }
      };
    }

    $("ipad-modal").classList.remove("hidden");
  }

  // ---------------- GẮN SỰ KIỆN ----------------
  function initEvents() {
    document.addEventListener("click", () => {
      if (state.openDropdownKey !== null) {
        state.openDropdownKey = null;
        const q = state.questions[state.currentIndex];
        if (q && !$("quiz-screen").classList.contains("hidden")) {
          renderAnswerArea(q);
        }
      }
    });

    window.addEventListener("resize", () => {
      const q = state.questions[state.currentIndex];
      if (q && q.type === "match" && !$("quiz-screen").classList.contains("hidden")) {
        drawMatchLines(state.responses[q.id]?.pairs || {});
      }
    });

    $("student-name-input").addEventListener("input", (e) => {
      state.studentName = e.target.value;
      localStorage.setItem(STORAGE_KEYS.name, state.studentName);
    });

    $("toggle-sound").addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      localStorage.setItem(STORAGE_KEYS.sound, String(state.soundOn));
      updateUtilityButtons();
      if (state.soundOn) playTone("tap");
    });

    $("btn-open-ipad-guide").addEventListener("click", openIpadGuideModal);
    $("btn-close-ipad-modal").addEventListener("click", () => $("ipad-modal").classList.add("hidden"));

    // 1. THI 30 CÂU (KHÔNG HIỆN ĐÁP ÁN KHI LÀM)
    $("btn-start-exam30").addEventListener("click", () => {
      startSession({
        title: "Thi Chuẩn Cấp Trường (30 Câu)",
        questions: generateOfficial30Questions(),
        isPractice: false,
        durationMinutes: window.EXAM_META.durationMinutes
      });
    });

    // 2. THI TỔNG HỢP 50 CÂU (KHÔNG HIỆN ĐÁP ÁN KHI LÀM - NỘP BÀI MỚI CHẤM)
    $("btn-start-exam50").addEventListener("click", () => {
      startSession({
        title: "Thi Tổng Hợp Bộ Đề (50 Câu)",
        questions: generateExam50Questions(),
        isPractice: false,
        durationMinutes: window.EXAM_META.exam50DurationMinutes || 50
      });
    });

    // 3. ÔN LUYỆN TỪNG CÂU (54 CÂU - CÓ GIẢI THÍCH NGAY)
    $("btn-start-all").addEventListener("click", () => {
      startSession({
        title: `Ôn Luyện Trọn Bộ ${window.QUESTIONS.length} Câu Hỏi`,
        questions: [...window.QUESTIONS],
        isPractice: true
      });
    });

    // 4. ÔN LẠI CÂU SAI
    $("btn-start-wrong").addEventListener("click", () => {
      const wrongList = getWrongQuestions();
      if (!wrongList.length) {
        alert("Hiện tại bé chưa có câu nào làm sai! Bé hãy vào Thi 30 câu hoặc Thi 50 câu trước nhé.");
        return;
      }
      startSession({
        title: `Ôn Lại ${wrongList.length} Câu Cần Nhớ`,
        questions: wrongList,
        isPractice: true
      });
    });

    $("btn-clear-history").addEventListener("click", () => {
      if (!confirm("Xóa lịch sử thi và đặt lại trạng thái câu đã làm?")) return;
      state.history = [];
      state.qStatus = {};
      saveJson(STORAGE_KEYS.history, []);
      saveJson(STORAGE_KEYS.qStatus, {});
      renderHomeScreen();
    });

    $("btn-exit-quiz").addEventListener("click", () => {
      if (!state.isPractice) {
        if (!confirm("Bé đang trong phòng thi tính giờ. Thoát ra trang chủ sẽ hủy bài đang làm?")) return;
      }
      renderHomeScreen();
    });

    $("btn-top-submit").addEventListener("click", requestSubmitQuiz);

    $("btn-speak-question").addEventListener("click", () => {
      const q = state.questions[state.currentIndex];
      if (q) toggleSpeakQuestion(q);
    });

    $("btn-flag-question").addEventListener("click", () => {
      const q = state.questions[state.currentIndex];
      if (!q) return;
      state.flaggedMap[q.id] = !state.flaggedMap[q.id];
      renderCurrentQuestion();
    });

    $("q-main-image").addEventListener("click", () => {
      const src = $("q-main-image").getAttribute("src");
      if (!src) return;
      $("zoom-modal-img").src = src;
      $("zoom-modal").classList.remove("hidden");
    });
    $("btn-close-zoom").addEventListener("click", () => $("zoom-modal").classList.add("hidden"));
    $("zoom-modal").addEventListener("click", (e) => {
      if (e.target === $("zoom-modal")) $("zoom-modal").classList.add("hidden");
    });

    $("btn-check-now").addEventListener("click", () => {
      const q = state.questions[state.currentIndex];
      if (q) triggerPracticeCheck(q);
    });

    $("btn-prev-q").addEventListener("click", () => {
      if (state.currentIndex > 0) {
        playTone("tap");
        state.currentIndex--;
        renderCurrentQuestion();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    $("btn-next-q").addEventListener("click", () => {
      if (state.currentIndex < state.questions.length - 1) {
        playTone("tap");
        state.currentIndex++;
        renderCurrentQuestion();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        requestSubmitQuiz();
      }
    });

    $("btn-open-drawer").addEventListener("click", openDrawerModal);
    $("btn-close-drawer").addEventListener("click", () => $("drawer-modal").classList.add("hidden"));
    $("btn-drawer-continue").addEventListener("click", () => $("drawer-modal").classList.add("hidden"));
    $("btn-drawer-submit").addEventListener("click", requestSubmitQuiz);

    $("btn-retry-wrong-now").addEventListener("click", () => {
      if (state.lastResult && state.lastResult.wrongQuestions.length) {
        startSession({
          title: `Làm Lại ${state.lastResult.wrongQuestions.length} Câu Vừa Sai`,
          questions: [...state.lastResult.wrongQuestions],
          isPractice: true
        });
      }
    });

    $("btn-new-exam30").addEventListener("click", () => {
      startSession({
        title: "Thi Chuẩn Cấp Trường (30 Câu)",
        questions: generateOfficial30Questions(),
        isPractice: false,
        durationMinutes: window.EXAM_META.durationMinutes
      });
    });

    $("btn-new-exam50").addEventListener("click", () => {
      startSession({
        title: "Thi Tổng Hợp Bộ Đề (50 Câu)",
        questions: generateExam50Questions(),
        isPractice: false,
        durationMinutes: window.EXAM_META.exam50DurationMinutes || 50
      });
    });

    $("btn-result-home").addEventListener("click", renderHomeScreen);

    document.querySelectorAll("[data-rev-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.reviewFilter = btn.getAttribute("data-rev-filter");
        renderReviewList();
      });
    });
  }

  initEvents();
  renderHomeScreen();
})();
