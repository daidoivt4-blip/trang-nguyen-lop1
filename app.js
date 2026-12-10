/* ==========================================================================
   ỨNG DỤNG ÔN THI TRẠNG NGUYÊN TIẾNG VIỆT LỚP 1 - VÒNG CẤP TRƯỜNG
   Hỗ trợ cảm ứng iPad / Điện thoại, Đọc giọng Tiếng Việt, Chấm điểm Bảng Vàng
   ========================================================================== */

(function () {
  "use strict";

  const LETTERS = ["A", "B", "C", "D", "E", "F"];
  const STORAGE_KEYS = {
    name: "tntv1_student_name",
    style: "tntv1_interaction_style",
    autoRead: "tntv1_auto_read",
    sound: "tntv1_sound",
    qStatus: "tntv1_question_status",
    history: "tntv1_exam_history"
  };

  // ---------------- STATE ----------------
  const state = {
    studentName: localStorage.getItem(STORAGE_KEYS.name) || "",
    style: localStorage.getItem(STORAGE_KEYS.style) || "mcq", // "mcq" | "interactive"
    autoRead: localStorage.getItem(STORAGE_KEYS.autoRead) !== "false",
    soundOn: localStorage.getItem(STORAGE_KEYS.sound) !== "false",
    qStatus: loadJson(STORAGE_KEYS.qStatus, {}),
    history: loadJson(STORAGE_KEYS.history, []),
    browserFilter: "all",

    // Active quiz session
    sessionTitle: "",
    isPractice: false,
    questions: [],
    currentIndex: 0,
    responses: {}, // { [qId]: responseObj }
    checkedMap: {}, // { [qId]: boolean } (for practice instant feedback)
    flaggedMap: {}, // { [qId]: boolean }
    activeMatchLeft: null, // temp selected left index in match
    activeGroupItem: null, // temp selected item index in group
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

  // ---------------- WEB AUDIO SOUND FX (100% OFFLINE) ----------------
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
          ? [{ f: 580, t: 0, d: 0.045 }]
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
        gain.gain.setValueAtTime(0.14, now + n.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.02);
      });
    } catch (_) {}
  }

  // ---------------- AUDIO GIỌNG CÔ GIÁO TIẾNG VIỆT CHUẨN (vi-VN) ----------------
  let viAudioPlayer = null;

  function stopSpeaking() {
    try {
      if (viAudioPlayer) {
        viAudioPlayer.pause();
        viAudioPlayer.currentTime = 0;
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      const btn = $("btn-speak-question");
      if (btn) btn.textContent = "🔊 Đọc câu hỏi";
    } catch (_) {}
  }

  function buildSpeechText(q) {
    if (q.speechText) return q.speechText;
    let parts = [q.prompt];
    if (q.type === "fill") {
      parts.push(`${q.beforeBlank || ""} ... ${q.afterBlank || ""}`);
    } else if (q.type === "dual-fill") {
      parts.push(`${q.part1} ... ${q.part2} ...`);
    }
    if (state.style === "mcq") {
      const opts = getMcqOptions(q);
      if (opts && opts.length) {
        parts.push(opts.map((o, idx) => `Đáp án ${LETTERS[idx]}: ${o}`).join(". "));
      }
    }
    return parts.join(". ");
  }

  function fallbackStrictVietnameseTTS(q, isManual) {
    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices() || [];
    // CHỈ cho phép đọc nếu máy có cài đúng giọng Tiếng Việt (vi-VN), tuyệt đối KHÔNG dùng giọng tiếng Anh đọc nhầm!
    const viVoice = voices.find((v) => /^vi(-|_|$)/i.test(v.lang) || /vietnam/i.test(v.name));
    if (!viVoice) {
      if (isManual) {
        alert("Đang tải âm thanh giọng đọc Tiếng Việt, vui lòng bấm lại sau giây lát.");
      }
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(buildSpeechText(q));
    utter.voice = viVoice;
    utter.lang = "vi-VN";
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  }

  function speakQuestion(q, isManual) {
    stopSpeaking();
    const audioUrl = q.audioSrc || `audio/${q.id}.mp3`;
    const btn = $("btn-speak-question");

    try {
      if (!viAudioPlayer) {
        viAudioPlayer = new Audio();
      }
      viAudioPlayer.src = audioUrl;
      viAudioPlayer.playbackRate = 1.0;
      if (btn) btn.textContent = "🔊 Đang đọc...";

      viAudioPlayer.onended = () => {
        if (btn) btn.textContent = "🔊 Đọc câu hỏi";
      };
      viAudioPlayer.onerror = () => {
        if (btn) btn.textContent = "🔊 Đọc câu hỏi";
        fallbackStrictVietnameseTTS(q, isManual);
      };

      const playPromise = viAudioPlayer.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          if (btn) btn.textContent = "🔊 Đọc câu hỏi";
          if (isManual) fallbackStrictVietnameseTTS(q, true);
        });
      }
    } catch (_) {
      fallbackStrictVietnameseTTS(q, isManual);
    }
  }

  // ---------------- HELPERS ----------------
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

  function getMcqOptions(q) {
    if (q.type === "single") return q.options;
    if (q.type === "fill") return q.mcqOptions || q.options;
    if (q.mcq && q.mcq.options) return q.mcq.options;
    return null;
  }

  function getMcqAnswerIndex(q) {
    if (q.type === "single" || q.type === "image-single" || q.type === "fill") {
      return q.answer;
    }
    return q.mcq ? q.mcq.answer : 0;
  }

  // ---------------- ANSWER CHECKING & FORMATTING ----------------
  function isQuestionAnswered(q, resp, style) {
    if (!resp) return false;
    if (style === "mcq" || q.type === "single" || q.type === "image-single" || q.type === "fill") {
      return typeof resp.choice === "number";
    }
    if (q.type === "multi") {
      return Array.isArray(resp.multiSet) && resp.multiSet.length > 0;
    }
    if (q.type === "dual-fill") {
      return typeof resp.choice1 === "number" && typeof resp.choice2 === "number";
    }
    if (q.type === "match") {
      return resp.pairs && Object.keys(resp.pairs).length === q.leftItems.length;
    }
    if (q.type === "group") {
      return resp.placements && Object.keys(resp.placements).length === q.items.length;
    }
    if (q.type === "order") {
      return Array.isArray(resp.orderIndices) && resp.orderIndices.length === q.tiles.length;
    }
    return false;
  }

  function evaluateQuestion(q, resp, style) {
    if (!isQuestionAnswered(q, resp, style)) return false;

    if (style === "mcq" || q.type === "single" || q.type === "image-single" || q.type === "fill") {
      return resp.choice === getMcqAnswerIndex(q);
    }

    if (q.type === "multi") {
      const picked = [...resp.multiSet].sort((a, b) => a - b);
      const target = [...q.answers].sort((a, b) => a - b);
      return picked.length === target.length && picked.every((v, i) => v === target[i]);
    }

    if (q.type === "dual-fill") {
      return resp.choice1 === q.answer1 && resp.choice2 === q.answer2;
    }

    if (q.type === "match") {
      return q.matchAnswer.every((rightIdx, leftIdx) => resp.pairs[leftIdx] === rightIdx);
    }

    if (q.type === "group") {
      for (let i = 0; i < q.items.length; i++) {
        const gIdx = resp.placements[i];
        if (typeof gIdx !== "number") return false;
        if (!q.groups[gIdx].members.includes(q.items[i])) return false;
      }
      return true;
    }

    if (q.type === "order") {
      const built = resp.orderIndices.map((ti) => q.tiles[ti]);
      return built.length === q.answerOrder.length && built.every((val, i) => val === q.answerOrder[i]);
    }

    return false;
  }

  function formatCorrectSummary(q, style) {
    if (q.type === "image-single") {
      const item = q.imageOptions[q.answer];
      return `Đáp án ${LETTERS[q.answer]} (${item.alt})`;
    }
    if (style === "mcq") {
      const opts = getMcqOptions(q);
      const ans = getMcqAnswerIndex(q);
      return opts ? `${LETTERS[ans]}. ${opts[ans]}` : "";
    }
    if (q.type === "single" || q.type === "fill") {
      const opts = q.options;
      return `${LETTERS[q.answer]}. ${opts[q.answer]}`;
    }
    if (q.type === "multi") {
      return q.answers.map((i) => `${LETTERS[i]}. ${q.options[i]}`).join(" và ");
    }
    if (q.type === "dual-fill") {
      return `Ô 1: "${q.options1[q.answer1]}" → Ô 2: "${q.options2[q.answer2]}"`;
    }
    if (q.type === "match") {
      return q.mcq ? q.mcq.options[q.mcq.answer] : "";
    }
    if (q.type === "group") {
      return q.groups.map((g) => `${g.title}: ${g.members.join(", ")}`).join(" | ");
    }
    if (q.type === "order") {
      if (q.orderKind === "spell" && q.wordBreakAt) {
        return (
          q.answerOrder.slice(0, q.wordBreakAt).join("") +
          " " +
          q.answerOrder.slice(q.wordBreakAt).join("")
        );
      }
      return q.answerOrder.join(q.orderKind === "letters-alpha" ? " → " : " ");
    }
    return "";
  }

  function formatUserSummary(q, resp, style) {
    if (!isQuestionAnswered(q, resp, style)) return "Chưa trả lời";
    if (q.type === "image-single") {
      const item = q.imageOptions[resp.choice];
      return item ? `Đáp án ${LETTERS[resp.choice]} (${item.alt})` : "Chưa trả lời";
    }
    if (style === "mcq") {
      const opts = getMcqOptions(q);
      return opts && opts[resp.choice] !== undefined ? `${LETTERS[resp.choice]}. ${opts[resp.choice]}` : "Chưa trả lời";
    }
    if (q.type === "single" || q.type === "fill") {
      const opts = q.options;
      return `${LETTERS[resp.choice]}. ${opts[resp.choice]}`;
    }
    if (q.type === "multi") {
      return resp.multiSet.map((i) => `${LETTERS[i]}. ${q.options[i]}`).join(", ");
    }
    if (q.type === "dual-fill") {
      return `Ô 1: "${q.options1[resp.choice1]}" → Ô 2: "${q.options2[resp.choice2]}"`;
    }
    if (q.type === "match") {
      return q.leftItems
        .map((L, li) => {
          const R = q.rightItems[resp.pairs[li]];
          const lName = L.label || L.text;
          const rName = R ? R.label || R.text : "?";
          return `${lName} ↔ ${rName}`;
        })
        .join(" | ");
    }
    if (q.type === "group") {
      return q.groups
        .map((g, gi) => {
          const picked = q.items.filter((_, idx) => resp.placements[idx] === gi);
          return `${g.title}: ${picked.join(", ") || "(trống)"}`;
        })
        .join(" | ");
    }
    if (q.type === "order") {
      const built = resp.orderIndices.map((ti) => q.tiles[ti]);
      if (q.orderKind === "spell" && q.wordBreakAt) {
        return built.slice(0, q.wordBreakAt).join("") + " " + built.slice(q.wordBreakAt).join("");
      }
      return built.join(q.orderKind === "letters-alpha" ? " → " : " ");
    }
    return "Đã trả lời";
  }

  // ---------------- HOME SCREEN RENDERING ----------------
  function renderHomeScreen() {
    stopSpeaking();
    clearInterval(state.timerId);
    $("home-screen").classList.remove("hidden");
    $("quiz-screen").classList.add("hidden");
    $("result-screen").classList.add("hidden");

    $("student-name-input").value = state.studentName;
    updateUtilityButtons();
    updateStyleButtons();
    renderTopicCards();
    renderQuestionBrowser();
    renderWrongCardInfo();
    renderHistory();
  }

  function updateUtilityButtons() {
    const readBtn = $("toggle-auto-read");
    readBtn.textContent = `🔊 Tự đọc câu hỏi: ${state.autoRead ? "Bật" : "Tắt"}`;
    readBtn.classList.toggle("active", state.autoRead);

    const soundBtn = $("toggle-sound");
    soundBtn.textContent = `🔔 Âm thanh: ${state.soundOn ? "Bật" : "Tắt"}`;
    soundBtn.classList.toggle("active", state.soundOn);
  }

  function updateStyleButtons() {
    $("style-mcq-btn").classList.toggle("selected", state.style === "mcq");
    $("style-interactive-btn").classList.toggle("selected", state.style === "interactive");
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
      $("wrong-card-desc").textContent = `Bé đang có ${wrongList.length} câu làm chưa đúng ở các lần trước. Bấm vào đây để luyện lại cho thật nhớ nhé!`;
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
          <button class="q-list-item ${cls}" type="button" data-jump-qid="${q.id}" data-idx="${idxInFiltered}">
            <div class="q-list-num">${icon}</div>
            <div class="q-list-body">
              <div class="q-list-label">${escapeHtml(q.label)} • Trang ${q.page}</div>
              <div class="q-list-prompt">${escapeHtml(q.prompt)}</div>
            </div>
          </button>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-jump-qid]").forEach((btn) => {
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
      box.innerHTML = `<div style="color:#6b533b; font-weight:700; font-size:0.92rem; padding:8px 4px;">Chưa có lượt nộp bài nào. Bé hãy bấm <b>"Thi Thử Chuẩn Vòng Cấp Trường"</b> để ghi danh lên Bảng Vàng nhé!</div>`;
      return;
    }
    box.innerHTML = state.history
      .slice(0, 8)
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

  // ---------------- STARTING A QUIZ SESSION ----------------
  function generateOfficial30Questions() {
    const chosen = [];
    for (let slot = 1; slot <= 30; slot++) {
      const pool = window.QUESTIONS.filter((q) => q.slot === slot);
      if (pool.length > 0) {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        chosen.push(pick);
      }
    }
    return chosen;
  }

  function startSession({ title, questions, isPractice, startIndex = 0 }) {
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
    state.activeGroupItem = null;
    state.startTimeMs = Date.now();
    state.remainingSec = window.EXAM_META.durationMinutes * 60;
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

  // ---------------- QUESTION RENDERING ----------------
  function renderCurrentQuestion() {
    const q = state.questions[state.currentIndex];
    if (!q) return;

    state.activeMatchLeft = null;
    state.activeGroupItem = null;

    const total = state.questions.length;
    const idx1 = state.currentIndex + 1;

    $("quiz-progress-pill").textContent = `Câu ${idx1} / ${total}`;
    const answeredCount = state.questions.filter((item) =>
      isQuestionAnswered(item, state.responses[item.id], state.style)
    ).length;
    $("btn-open-drawer").textContent = `📋 Câu (${answeredCount}/${total})`;
    $("quiz-progress-fill").style.width = `${Math.round((idx1 / total) * 100)}%`;

    $("q-number-badge").textContent = state.isPractice ? `${q.label} (${idx1}/${total})` : `Câu hỏi ${idx1}`;
    $("q-source-badge").textContent = `${window.EXAM_META.pointsPerQuestion} điểm`;

    const flagBtn = $("btn-flag-question");
    const isFlagged = !!state.flaggedMap[q.id];
    flagBtn.classList.toggle("flagged", isFlagged);
    flagBtn.textContent = isFlagged ? "⭐ Đã đánh dấu" : "⭐ Xem lại";

    $("q-prompt-text").textContent = q.prompt;

    // Hint box
    const hintBox = $("q-hint-box");
    let hintText = "";
    if (state.style === "interactive") {
      if (q.type === "multi") hintText = q.hint || "Bé hãy chạm chọn 2 đáp án đúng nhé!";
      else if (q.type === "match") hintText = "👆 Chạm 1 ô bên trái rồi chạm 1 ô bên phải để nối thành cặp đúng!";
      else if (q.type === "group") hintText = "👆 Chạm chọn từ ở khung trên rồi chạm vào khung Nhóm bên dưới để xếp vào nhóm!";
      else if (q.type === "order") hintText = "👆 Chạm lần lượt từng thẻ bên dưới theo đúng thứ tự (chạm thẻ ở khung trên nếu muốn bỏ ra)!";
    }
    if (hintText) {
      hintBox.textContent = hintText;
      hintBox.classList.remove("hidden");
    } else {
      hintBox.classList.add("hidden");
    }

    // Main illustration image (avoid stale flash while switching questions)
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

    // Bottom navigation buttons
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

    if (state.autoRead) {
      speakQuestion(q, false);
    } else {
      stopSpeaking();
    }
  }

  function renderAnswerArea(q) {
    const area = $("q-answer-area");
    const resp = state.responses[q.id] || {};
    const isChecked = state.isPractice && !!state.checkedMap[q.id];

    // 1. Image Options (Câu 4) - identical in both modes
    if (q.type === "image-single") {
      area.innerHTML = `
        <div class="image-options-grid">
          ${q.imageOptions
            .map((opt, idx) => {
              let cls = resp.choice === idx ? "selected" : "";
              if (isChecked) {
                if (idx === q.answer) cls += " correct";
                else if (resp.choice === idx) cls += " wrong";
              }
              return `
                <button class="image-option-btn ${cls}" type="button" data-single-idx="${idx}">
                  <img src="${escapeHtml(opt.img)}" alt="${escapeHtml(opt.alt)}" />
                  <span class="option-letter">${LETTERS[idx]}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      `;
      bindSingleChoiceEvents(area, q);
      return;
    }

    // 2. Fill-in-the-blank single slot (Câu 8-12, 24-27, 29-30)
    if (q.type === "fill") {
      const opts = state.style === "mcq" ? q.mcqOptions || q.options : q.options;
      const chosenWord = typeof resp.choice === "number" ? opts[resp.choice] : "___";
      const slotCls = `blank-slot ${q.noSpaceAroundBlank ? "tight" : ""} ${
        typeof resp.choice === "number" ? "" : "empty"
      }`;
      const wordBankHtml = q.wordBankHint
        ? `<div style="font-size:1.1rem; color:#92400e; margin-bottom:6px;">${escapeHtml(q.wordBankHint)}</div>`
        : "";
      area.innerHTML = `
        <div class="fill-sentence-box">
          ${wordBankHtml}
          <span>${escapeHtml(q.beforeBlank || "")}</span><span class="${slotCls}">${escapeHtml(chosenWord)}</span><span>${escapeHtml(q.afterBlank || "")}</span>
        </div>
        ${renderStandardOptionsHtml(opts, resp.choice, isChecked, q.answer)}
      `;
      bindSingleChoiceEvents(area, q);
      return;
    }

    // 3. Standard single MCQ OR converted MCQ mode for multi/dual-fill/match/group/order
    if (q.type === "single" || state.style === "mcq") {
      const opts = getMcqOptions(q);
      const ansIdx = getMcqAnswerIndex(q);
      const refHtml = q.type !== "single" ? renderMcqReferenceHtml(q) : "";
      const longText = opts.some((t) => String(t).length > 22);
      area.innerHTML = `
        ${refHtml}
        ${renderStandardOptionsHtml(opts, resp.choice, isChecked, ansIdx, longText)}
      `;
      bindSingleChoiceEvents(area, q);
      return;
    }

    // ---------------- INTERACTIVE EXAM MODE TYPES ----------------

    // 4. Multi-choice checkboxes (Câu 3)
    if (q.type === "multi") {
      const set = Array.isArray(resp.multiSet) ? resp.multiSet : [];
      area.innerHTML = `
        <div class="options-grid">
          ${q.options
            .map((opt, idx) => {
              const picked = set.includes(idx);
              let cls = picked ? "selected" : "";
              if (isChecked) {
                if (q.answers.includes(idx)) cls += " correct";
                else if (picked) cls += " wrong";
              }
              return `
                <button class="option-btn ${cls}" type="button" data-multi-idx="${idx}">
                  <span class="option-letter">${picked ? "✓" : LETTERS[idx]}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      `;
      area.querySelectorAll("[data-multi-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playTone("tap");
          const idx = Number(btn.getAttribute("data-multi-idx"));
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

    // 5. Dual-fill (Câu 28a, 28b)
    if (q.type === "dual-fill") {
      const w1 = typeof resp.choice1 === "number" ? q.options1[resp.choice1] : "Chọn ô 1";
      const w2 = typeof resp.choice2 === "number" ? q.options2[resp.choice2] : "Chọn ô 2";
      area.innerHTML = `
        <div class="fill-sentence-box">
          <span>${escapeHtml(q.part1)}</span>
          <span class="blank-slot ${typeof resp.choice1 === "number" ? "" : "empty"}">${escapeHtml(w1)}</span>
          <span>${escapeHtml(q.part2)}</span>
          <span class="blank-slot ${typeof resp.choice2 === "number" ? "" : "empty"}">${escapeHtml(w2)}</span>
          <span>${escapeHtml(q.part3)}</span>
        </div>

        <div class="dual-fill-group">
          <div class="dual-fill-title">1️⃣ Chạm chọn từ viết sai chính tả trong hình:</div>
          <div class="options-grid">
            ${q.options1
              .map((opt, idx) => {
                let cls = resp.choice1 === idx ? "selected" : "";
                if (isChecked) {
                  if (idx === q.answer1) cls += " correct";
                  else if (resp.choice1 === idx) cls += " wrong";
                }
                return `
                  <button class="option-btn ${cls}" type="button" data-dual1="${idx}">
                    <span class="option-letter">${LETTERS[idx]}</span>
                    <span>${escapeHtml(opt)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="dual-fill-group">
          <div class="dual-fill-title">2️⃣ Chạm chọn từ sửa lại cho đúng:</div>
          <div class="options-grid">
            ${q.options2
              .map((opt, idx) => {
                let cls = resp.choice2 === idx ? "selected" : "";
                if (isChecked) {
                  if (idx === q.answer2) cls += " correct";
                  else if (resp.choice2 === idx) cls += " wrong";
                }
                return `
                  <button class="option-btn ${cls}" type="button" data-dual2="${idx}">
                    <span class="option-letter">${LETTERS[idx]}</span>
                    <span>${escapeHtml(opt)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      `;

      area.querySelectorAll("[data-dual1]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playTone("tap");
          const cur = state.responses[q.id] || {};
          state.responses[q.id] = { ...cur, choice1: Number(btn.getAttribute("data-dual1")) };
          delete state.checkedMap[q.id];
          renderAnswerArea(q);
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
      });
      area.querySelectorAll("[data-dual2]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playTone("tap");
          const cur = state.responses[q.id] || {};
          state.responses[q.id] = { ...cur, choice2: Number(btn.getAttribute("data-dual2")) };
          delete state.checkedMap[q.id];
          renderAnswerArea(q);
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
      });
      return;
    }

    // 6. Matching pairs (Câu 13-16)
    if (q.type === "match") {
      const pairs = resp.pairs || {};
      const rightToLeft = {};
      Object.keys(pairs).forEach((lKey) => {
        rightToLeft[pairs[lKey]] = Number(lKey);
      });

      area.innerHTML = `
        <div class="match-board">
          <div class="match-col">
            ${q.leftItems
              .map((item, li) => {
                const pairedRight = pairs[li];
                const hasPair = typeof pairedRight === "number";
                const isPicking = state.activeMatchLeft === li;
                const cls = isPicking ? "active-pick" : hasPair ? `pair-${li % 3}` : "";
                return `
                  <button class="match-card ${cls}" type="button" data-match-left="${li}">
                    ${item.img ? `<img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.label || "")}" />` : ""}
                    ${item.text ? `<span>${escapeHtml(item.text)}</span>` : ""}
                    ${hasPair ? `<span class="pair-badge">${li + 1}</span>` : ""}
                  </button>
                `;
              })
              .join("")}
          </div>
          <div class="match-col">
            ${q.rightItems
              .map((item, ri) => {
                const pairedLeft = rightToLeft[ri];
                const hasPair = typeof pairedLeft === "number";
                const cls = hasPair ? `pair-${pairedLeft % 3}` : "";
                return `
                  <button class="match-card ${cls}" type="button" data-match-right="${ri}">
                    ${item.img ? `<img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.label || "")}" />` : ""}
                    ${item.text ? `<span>${escapeHtml(item.text)}</span>` : ""}
                    ${hasPair ? `<span class="pair-badge">${pairedLeft + 1}</span>` : ""}
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
        ${
          Object.keys(pairs).length > 0
            ? `<div style="text-align:center;"><button id="btn-reset-match" class="helper-reset-btn" type="button">🔄 Ghép lại từ đầu</button></div>`
            : ""
        }
      `;

      area.querySelectorAll("[data-match-left]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playTone("tap");
          const li = Number(btn.getAttribute("data-match-left"));
          state.activeMatchLeft = state.activeMatchLeft === li ? null : li;
          renderAnswerArea(q);
        });
      });

      area.querySelectorAll("[data-match-right]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playTone("tap");
          const ri = Number(btn.getAttribute("data-match-right"));
          const curPairs = { ...(state.responses[q.id]?.pairs || {}) };

          // If user hasn't tapped a left card yet, auto-pick the first unpaired left card!
          let targetLeft = state.activeMatchLeft;
          if (targetLeft === null) {
            for (let i = 0; i < q.leftItems.length; i++) {
              if (curPairs[i] === undefined) {
                targetLeft = i;
                break;
              }
            }
          }
          if (targetLeft === null) return;

          // Remove any existing link pointing to ri
          Object.keys(curPairs).forEach((lk) => {
            if (curPairs[lk] === ri) delete curPairs[lk];
          });
          curPairs[targetLeft] = ri;
          state.activeMatchLeft = null;
          state.responses[q.id] = { pairs: curPairs };
          delete state.checkedMap[q.id];
          renderAnswerArea(q);
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
      });

      const resetBtn = $("btn-reset-match");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.responses[q.id] = { pairs: {} };
          state.activeMatchLeft = null;
          delete state.checkedMap[q.id];
          renderAnswerArea(q);
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
      }
      return;
    }

    // 7. Grouping into 2 buckets (Câu 17-20)
    if (q.type === "group") {
      const placements = resp.placements || {};
      const unplacedIndices = q.items
        .map((_, idx) => idx)
        .filter((idx) => placements[idx] === undefined);

      // Auto-select first unplaced item so child can even tap bucket directly with 1 tap!
      if (state.activeGroupItem === null && unplacedIndices.length > 0) {
        state.activeGroupItem = unplacedIndices[0];
      }

      area.innerHTML = `
        <div class="group-pool">
          <div class="group-pool-title">
            ${
              unplacedIndices.length > 0
                ? "Từ đang chọn màu đỏ — Bé hãy chạm vào khung Nhóm thích hợp bên dưới:"
                : "✅ Bé đã xếp hết các từ vào nhóm! (Chạm vào từ trong nhóm nếu muốn đổi lại)"
            }
          </div>
          <div class="group-chips-wrap">
            ${unplacedIndices
              .map(
                (idx) => `
                <button class="group-chip ${state.activeGroupItem === idx ? "selected-chip" : ""}" type="button" data-pool-chip="${idx}">
                  ${escapeHtml(q.items[idx])}
                </button>
              `
              )
              .join("")}
          </div>
        </div>

        <div class="group-buckets">
          ${q.groups
            .map((grp, gi) => {
              const memberIndices = q.items
                .map((_, idx) => idx)
                .filter((idx) => placements[idx] === gi);
              return `
                <div class="group-bucket ${state.activeGroupItem !== null ? "ready-target" : ""}" data-bucket-idx="${gi}">
                  <div class="bucket-header">${escapeHtml(grp.title)}</div>
                  <div class="group-chips-wrap" style="justify-content:flex-start;">
                    ${memberIndices
                      .map(
                        (idx) => `
                        <button class="group-chip" type="button" data-placed-chip="${idx}" title="Chạm để đưa ra ngoài">
                          ${escapeHtml(q.items[idx])} ✖
                        </button>
                      `
                      )
                      .join("")}
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      `;

      area.querySelectorAll("[data-pool-chip]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          playTone("tap");
          state.activeGroupItem = Number(btn.getAttribute("data-pool-chip"));
          renderAnswerArea(q);
        });
      });

      area.querySelectorAll("[data-placed-chip]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          playTone("tap");
          const idx = Number(btn.getAttribute("data-placed-chip"));
          const cur = { ...(state.responses[q.id]?.placements || {}) };
          delete cur[idx];
          state.activeGroupItem = idx;
          state.responses[q.id] = { placements: cur };
          delete state.checkedMap[q.id];
          renderAnswerArea(q);
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
      });

      area.querySelectorAll("[data-bucket-idx]").forEach((bucket) => {
        bucket.addEventListener("click", () => {
          if (state.activeGroupItem === null) return;
          playTone("tap");
          const gi = Number(bucket.getAttribute("data-bucket-idx"));
          const cur = { ...(state.responses[q.id]?.placements || {}) };
          cur[state.activeGroupItem] = gi;
          state.activeGroupItem = null;
          state.responses[q.id] = { placements: cur };
          delete state.checkedMap[q.id];
          renderAnswerArea(q);
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
      });
      return;
    }

    // 8. Ordering tiles (Câu 21-23)
    if (q.type === "order") {
      const orderIndices = Array.isArray(resp.orderIndices) ? resp.orderIndices : [];
      const placedHtml = [];
      orderIndices.forEach((tileIdx, pos) => {
        if (q.wordBreakAt && pos === q.wordBreakAt) {
          placedHtml.push(`<span class="order-word-spacer" title="Khoảng cách từ"></span>`);
        }
        placedHtml.push(`
          <button class="order-tile placed" type="button" data-remove-pos="${pos}">
            ${escapeHtml(q.tiles[tileIdx])}
          </button>
        `);
      });

      area.innerHTML = `
        <div class="order-answer-zone">
          ${
            placedHtml.length > 0
              ? placedHtml.join("")
              : `<span style="color:#64748b; font-weight:700;">Chạm lần lượt vào các ô chữ bên dưới để xếp vào đây...</span>`
          }
        </div>
        <div class="mcq-chip-pool">
          ${q.tiles
            .map((t, ti) => {
              const used = orderIndices.includes(ti);
              return `
                <button class="order-tile ${used ? "used" : ""}" type="button" data-pick-tile="${ti}">
                  ${escapeHtml(t)}
                </button>
              `;
            })
            .join("")}
        </div>
        ${
          orderIndices.length > 0
            ? `<div style="text-align:center;"><button id="btn-reset-order" class="helper-reset-btn" type="button">🔄 Xếp lại từ đầu</button></div>`
            : ""
        }
      `;

      area.querySelectorAll("[data-pick-tile]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playTone("tap");
          const ti = Number(btn.getAttribute("data-pick-tile"));
          const cur = [...(state.responses[q.id]?.orderIndices || [])];
          if (!cur.includes(ti)) cur.push(ti);
          state.responses[q.id] = { orderIndices: cur };
          delete state.checkedMap[q.id];
          renderAnswerArea(q);
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
      });

      area.querySelectorAll("[data-remove-pos]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playTone("tap");
          const pos = Number(btn.getAttribute("data-remove-pos"));
          const cur = [...(state.responses[q.id]?.orderIndices || [])];
          cur.splice(pos, 1);
          state.responses[q.id] = { orderIndices: cur };
          delete state.checkedMap[q.id];
          renderAnswerArea(q);
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
      });

      const resetBtn = $("btn-reset-order");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.responses[q.id] = { orderIndices: [] };
          delete state.checkedMap[q.id];
          renderAnswerArea(q);
          renderPracticeControls(q);
          updateDrawerCountOnly();
        });
      }
    }
  }

  function renderStandardOptionsHtml(opts, selectedIdx, isChecked, correctIdx, singleColMobile) {
    return `
      <div class="options-grid ${singleColMobile ? "single-col-mobile" : ""}">
        ${opts
          .map((opt, idx) => {
            let cls = selectedIdx === idx ? "selected" : "";
            if (isChecked) {
              if (idx === correctIdx) cls += " correct";
              else if (selectedIdx === idx) cls += " wrong";
            }
            return `
              <button class="option-btn ${cls}" type="button" data-single-idx="${idx}">
                <span class="option-letter">${LETTERS[idx]}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderMcqReferenceHtml(q) {
    if (q.type === "match") {
      const hasLeftImg = q.leftItems.some((x) => x.img);
      const hasRightImg = q.rightItems.some((x) => x.img);
      if (!hasLeftImg && !hasRightImg) {
        return `
          <div class="mcq-reference-box">
            <div class="mcq-chip-pool">
              ${q.leftItems.map((x) => `<span class="mcq-word-chip">${escapeHtml(x.text)}</span>`).join("")}
              <span style="align-self:center; font-weight:900; color:#a61b1b;">↔</span>
              ${q.rightItems.map((x) => `<span class="mcq-word-chip">${escapeHtml(x.text)}</span>`).join("")}
            </div>
          </div>
        `;
      }
      const cards = [];
      q.leftItems.forEach((it) => {
        if (it.img) {
          cards.push(`
            <div class="mcq-ref-card">
              <img src="${escapeHtml(it.img)}" alt="${escapeHtml(it.label || "")}" />
              <span class="mcq-ref-label">${escapeHtml(it.label || "")}</span>
            </div>
          `);
        }
      });
      q.rightItems.forEach((it) => {
        if (it.img) {
          cards.push(`
            <div class="mcq-ref-card">
              <img src="${escapeHtml(it.img)}" alt="${escapeHtml(it.label || "")}" />
              <span class="mcq-ref-label">${escapeHtml(it.label || "")}</span>
            </div>
          `);
        }
      });
      return `<div class="mcq-reference-box"><div class="mcq-ref-grid">${cards.join("")}</div></div>`;
    }

    if (q.type === "group") {
      return `
        <div class="mcq-reference-box">
          <div class="mcq-chip-pool">
            ${q.items.map((w) => `<span class="mcq-word-chip">${escapeHtml(w)}</span>`).join("")}
          </div>
        </div>
      `;
    }

    if (q.type === "order") {
      return `
        <div class="mcq-reference-box">
          <div class="mcq-chip-pool">
            ${q.tiles.map((t) => `<span class="mcq-word-chip" style="font-size:1.22rem; color:#a61b1b;">${escapeHtml(t)}</span>`).join("")}
          </div>
        </div>
      `;
    }

    return "";
  }

  function bindSingleChoiceEvents(area, q) {
    area.querySelectorAll("[data-single-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-single-idx"));
        state.responses[q.id] = { choice: idx };

        if (state.isPractice) {
          state.checkedMap[q.id] = true;
          const ok = evaluateQuestion(q, state.responses[q.id], state.style);
          recordQuestionStatus(q.id, ok);
          playTone(ok ? "correct" : "wrong");
        } else {
          playTone("tap");
        }

        renderAnswerArea(q);
        renderPracticeControls(q);
        updateDrawerCountOnly();
      });
    });
  }

  function recordQuestionStatus(qId, isCorrect) {
    state.qStatus[qId] = isCorrect ? "correct" : "wrong";
    saveJson(STORAGE_KEYS.qStatus, state.qStatus);
  }

  function renderPracticeControls(q) {
    const checkRow = $("practice-check-row");
    const fbBox = $("instant-feedback-box");

    if (!state.isPractice) {
      checkRow.classList.add("hidden");
      fbBox.classList.add("hidden");
      return;
    }

    const isSingleTapType =
      state.style === "mcq" || q.type === "single" || q.type === "image-single" || q.type === "fill";
    const resp = state.responses[q.id];
    const isChecked = !!state.checkedMap[q.id];

    if (!isSingleTapType && isQuestionAnswered(q, resp, state.style) && !isChecked) {
      checkRow.classList.remove("hidden");
    } else {
      checkRow.classList.add("hidden");
    }

    if (isChecked) {
      const ok = evaluateQuestion(q, resp, state.style);
      fbBox.className = `feedback-box ${ok ? "ok" : "err"}`;
      fbBox.innerHTML = `
        <div class="feedback-title">${
          ok ? "🎉 Giỏi lắm! Bé chọn chính xác rồi!" : "💡 Chưa đúng rồi, bé xem đáp án để nhớ nhé!"
        }</div>
        ${
          !ok
            ? `<div style="font-weight:800; margin-bottom:4px;">👉 Đáp án đúng: ${escapeHtml(
                formatCorrectSummary(q, state.style)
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
      isQuestionAnswered(item, state.responses[item.id], state.style)
    ).length;
    $("btn-open-drawer").textContent = `📋 Câu (${answeredCount}/${total})`;
  }

  // ---------------- DRAWER MODAL ----------------
  function openDrawerModal() {
    const grid = $("drawer-grid");
    grid.innerHTML = state.questions
      .map((q, idx) => {
        const ans = isQuestionAnswered(q, state.responses[q.id], state.style);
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

  // ---------------- SUBMIT & BẢNG VÀNG RESULTS ----------------
  function requestSubmitQuiz() {
    const total = state.questions.length;
    const answered = state.questions.filter((q) =>
      isQuestionAnswered(q, state.responses[q.id], state.style)
    ).length;
    const unanswered = total - answered;

    if (unanswered > 0) {
      const ok = confirm(
        `Bé còn ${unanswered} câu chưa chọn đáp án.\nBé có chắc chắn muốn nộp bài ngay không?`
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
      const ok = evaluateQuestion(q, resp, state.style);
      if (ok) correctCount++;
      else wrongQuestions.push(q);
      recordQuestionStatus(q.id, ok);
      return { q, resp, ok };
    });

    const score = correctCount * pts;
    const rankTitle = getRankTitle(score, maxScore);
    const passed = score >= Math.round(maxScore * (200 / 300));

    // Save history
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
      ? "🎖️ Đạt chuẩn qua vòng (≥ 200/300)"
      : "💪 Ôn thêm để đạt ≥ 200 điểm nhé!";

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
      .map((d, i) => {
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
          formatUserSummary(q, d.resp, state.style)
        )}</span>
            </div>
            ${
              !d.ok
                ? `<div style="font-size:0.93rem; font-weight:800; color:#047857; margin-bottom:4px;">
                    👉 Đáp án đúng: ${escapeHtml(formatCorrectSummary(q, state.style))}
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

  // ---------------- CONFETTI CELEBRATION ----------------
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
      if (frame < 150) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.classList.add("hidden");
      }
    }
    requestAnimationFrame(tick);
  }

  // ---------------- IPAD / PHONE ONLINE 24/7 GUIDE MODAL ----------------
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

  // ---------------- EVENT BINDINGS ----------------
  function initEvents() {
    $("student-name-input").addEventListener("input", (e) => {
      state.studentName = e.target.value;
      localStorage.setItem(STORAGE_KEYS.name, state.studentName);
    });

    $("toggle-auto-read").addEventListener("click", () => {
      state.autoRead = !state.autoRead;
      localStorage.setItem(STORAGE_KEYS.autoRead, String(state.autoRead));
      updateUtilityButtons();
    });

    $("toggle-sound").addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      localStorage.setItem(STORAGE_KEYS.sound, String(state.soundOn));
      updateUtilityButtons();
      if (state.soundOn) playTone("tap");
    });

    $("btn-open-ipad-guide").addEventListener("click", openIpadGuideModal);
    $("btn-close-ipad-modal").addEventListener("click", () => $("ipad-modal").classList.add("hidden"));

    $("style-mcq-btn").addEventListener("click", () => {
      state.style = "mcq";
      localStorage.setItem(STORAGE_KEYS.style, "mcq");
      playTone("tap");
      updateStyleButtons();
    });

    $("style-interactive-btn").addEventListener("click", () => {
      state.style = "interactive";
      localStorage.setItem(STORAGE_KEYS.style, "interactive");
      playTone("tap");
      updateStyleButtons();
    });

    $("btn-start-exam").addEventListener("click", () => {
      startSession({
        title: "Thi Thử Vòng Cấp Trường (30 Câu)",
        questions: generateOfficial30Questions(),
        isPractice: false
      });
    });

    $("btn-start-all").addEventListener("click", () => {
      startSession({
        title: `Ôn Luyện Trọn Bộ ${window.QUESTIONS.length} Câu Hỏi`,
        questions: [...window.QUESTIONS],
        isPractice: true
      });
    });

    $("btn-start-wrong").addEventListener("click", () => {
      const wrongList = getWrongQuestions();
      if (!wrongList.length) {
        alert("Hiện tại bé chưa có câu nào làm sai! Bé hãy vào Thi thử 30 câu hoặc Ôn luyện 54 câu trước nhé.");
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

    // Quiz screen buttons
    $("btn-exit-quiz").addEventListener("click", () => {
      if (!state.isPractice) {
        if (!confirm("Bé đang trong phòng thi tính giờ. Thoát ra trang chủ sẽ hủy bài đang làm?")) return;
      }
      renderHomeScreen();
    });

    $("btn-top-submit").addEventListener("click", requestSubmitQuiz);

    $("btn-speak-question").addEventListener("click", () => {
      const q = state.questions[state.currentIndex];
      if (q) speakQuestion(q, true);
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
      if (!q) return;
      state.checkedMap[q.id] = true;
      const ok = evaluateQuestion(q, state.responses[q.id], state.style);
      recordQuestionStatus(q.id, ok);
      playTone(ok ? "correct" : "wrong");
      renderAnswerArea(q);
      renderPracticeControls(q);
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

    // Result screen buttons
    $("btn-retry-wrong-now").addEventListener("click", () => {
      if (state.lastResult && state.lastResult.wrongQuestions.length) {
        startSession({
          title: `Làm Lại ${state.lastResult.wrongQuestions.length} Câu Vừa Sai`,
          questions: [...state.lastResult.wrongQuestions],
          isPractice: true
        });
      }
    });

    $("btn-new-exam").addEventListener("click", () => {
      startSession({
        title: "Thi Thử Vòng Cấp Trường (30 Câu)",
        questions: generateOfficial30Questions(),
        isPractice: false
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

  // Initialize voices & UI
  if ("speechSynthesis" in window && window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = function () {};
  }

  initEvents();
  renderHomeScreen();
})();
