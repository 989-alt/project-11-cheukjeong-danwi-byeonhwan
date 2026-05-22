// 측정 단위 변환 트레이너 · Day 11
// 단일 module, 외부 의존 0. ES2020+.

// ──────────────────────────── Units & conversion ────────────────────────────

// base 단위 환산 (모두 base 단위로 변환 후 비교).
//   length: base = mm
//   mass:   base = g
//   volume: base = mL
//   time:   base = s
const UNITS = {
  length: [
    { code: "mm", label: "mm", toBase: 1 },
    { code: "cm", label: "cm", toBase: 10 },
    { code: "m",  label: "m",  toBase: 1000 },
    { code: "km", label: "km", toBase: 1000000 },
  ],
  mass: [
    { code: "g",  label: "g",  toBase: 1 },
    { code: "kg", label: "kg", toBase: 1000 },
    { code: "t",  label: "t",  toBase: 1000000 },
  ],
  volume: [
    { code: "mL", label: "mL", toBase: 1 },
    { code: "L",  label: "L",  toBase: 1000 },
  ],
  time: [
    { code: "s",   label: "초", toBase: 1 },
    { code: "min", label: "분", toBase: 60 },
    { code: "h",   label: "시", toBase: 3600 },
  ],
};

const CAT_LABEL = { length: "길이", mass: "무게", volume: "들이", time: "시간" };

const DIFF_HINT = {
  easy:   "쉬움: 인접 단위, 정수 결과.",
  normal: "보통: 두 단계 변환, 정수 결과.",
  hard:   "도전: 작은→큰 단위 포함, 소수 1자리.",
};

// ─────── Question generation ───────

const rand = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rand(arr.length)];

function genQuestion(category, difficulty) {
  const units = UNITS[category];

  // pick from-unit + to-unit based on difficulty
  let fromIdx, toIdx;
  if (difficulty === "easy") {
    // adjacent, prefer larger->smaller (cleaner numbers).
    fromIdx = rand(units.length);
    const dir = Math.random() < 0.7 ? -1 : 1; // 70% bigger->smaller
    toIdx = fromIdx + dir;
    if (toIdx < 0 || toIdx >= units.length) toIdx = fromIdx + (-dir);
  } else if (difficulty === "normal") {
    // skip one if possible
    fromIdx = rand(units.length);
    const candidates = [];
    for (let i = 0; i < units.length; i++) {
      if (i === fromIdx) continue;
      if (Math.abs(i - fromIdx) <= 2) candidates.push(i);
    }
    toIdx = pick(candidates);
  } else {
    // hard: any pair, allow small->big.
    fromIdx = rand(units.length);
    do {
      toIdx = rand(units.length);
    } while (toIdx === fromIdx);
  }

  const fromUnit = units[fromIdx];
  const toUnit   = units[toIdx];

  // pick a number that keeps the answer reasonable
  const valueIn = pickValue(category, difficulty, fromUnit, toUnit);

  const baseValue = valueIn * fromUnit.toBase;
  const answer    = baseValue / toUnit.toBase;
  const decimals  = answerDecimals(answer, difficulty);

  return {
    category,
    difficulty,
    fromUnit,
    toUnit,
    valueIn,
    answer,           // numeric truth
    answerStr: formatNumber(answer, decimals),
    decimals,
  };
}

function pickValue(category, difficulty, fromUnit, toUnit) {
  // bigger -> smaller: small input avoids huge answers
  // smaller -> bigger: bigger input keeps answer >= 0.1
  const ratio = fromUnit.toBase / toUnit.toBase; // multiplier on input to get answer
  // we want |answer| roughly between 0.1 and 10000

  if (difficulty === "easy") {
    if (ratio >= 1) {
      // bigger -> smaller (answer is bigger). use small ints.
      return pick([1, 2, 3, 5, 7, 10]);
    } else {
      // smaller -> bigger. need bigger input.
      const need = Math.ceil(1 / ratio);
      return need * pick([1, 2, 3, 5]);
    }
  }

  if (difficulty === "normal") {
    if (ratio >= 1) {
      return pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 50]);
    } else {
      const need = Math.ceil(1 / ratio);
      return need * pick([1, 2, 3, 4, 5]);
    }
  }

  // hard
  if (ratio >= 1) {
    // sometimes throw decimal input
    if (Math.random() < 0.3) {
      return pick([1.5, 2.5, 3.5, 0.7, 1.2]);
    }
    return pick([2, 3, 5, 7, 11, 13, 18, 24, 36, 75, 125]);
  } else {
    const need = Math.ceil(1 / ratio);
    // produce a non-integer answer some of the time
    if (Math.random() < 0.5) {
      return need * pick([1, 3, 7]) + pick([0, 100, 250, 500]);
    }
    return need * pick([1, 2, 5, 10]);
  }
}

function answerDecimals(answer, difficulty) {
  if (Number.isInteger(answer)) return 0;
  if (difficulty === "hard") return 2;
  return 1;
}

function formatNumber(n, decimals) {
  if (!Number.isFinite(n)) return String(n);
  if (decimals === 0) return String(Math.round(n));
  return Number(n.toFixed(decimals)).toString();
}

// 동치 비교 (소수 오차 허용)
function answerCorrect(userInput, q) {
  const cleaned = String(userInput).trim().replace(/,/g, "");
  if (cleaned === "") return false;
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return false;
  const tol = Math.max(Math.abs(q.answer) * 1e-3, 1e-6);
  return Math.abs(num - q.answer) <= tol;
}

// ──────────────────────────── DOM helpers ────────────────────────────

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function showView(viewId) {
  $$(".view").forEach((v) => {
    const match = v.dataset.viewId === viewId;
    v.hidden = !match;
  });
  document.getElementById("app").dataset.view = viewId;
}

function selectInRadioGroup(buttons, target) {
  buttons.forEach((b) => {
    const isSel = b === target;
    b.setAttribute("aria-checked", String(isSel));
    b.classList.toggle("is-selected", isSel);
  });
}

// ──────────────────────────── State ────────────────────────────

const state = {
  setup: { category: "length", difficulty: "normal", count: 10 },
  questions: [],
  idx: 0,
  results: [], // { q, userInput, correct, ms }
  startMs: 0,
  questionStartMs: 0,
  tickerId: null,
};

// ──────────────────────────── Setup view ────────────────────────────

function initSetup() {
  const catBtns = $$(".radio-card[data-category]");
  catBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.setup.category = btn.dataset.category;
      selectInRadioGroup(catBtns, btn);
    });
  });

  const diffBtns = $$(".pill[data-difficulty]");
  diffBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.setup.difficulty = btn.dataset.difficulty;
      selectInRadioGroup(diffBtns, btn);
      $("#diff-hint").textContent = DIFF_HINT[state.setup.difficulty];
    });
  });

  const countBtns = $$(".seg[data-count]");
  countBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.setup.count = Number(btn.dataset.count);
      selectInRadioGroup(countBtns, btn);
    });
  });

  $("#btn-start").addEventListener("click", startRound);

  // Enter starts when on setup view
  document.addEventListener("keydown", (e) => {
    if (document.getElementById("app").dataset.view !== "setup") return;
    if (e.key === "Enter" && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      startRound();
    }
  });
}

// ──────────────────────────── Drill view ────────────────────────────

function startRound(carryOverWrong = null) {
  const { category, difficulty, count } = state.setup;
  if (carryOverWrong && carryOverWrong.length > 0) {
    state.questions = carryOverWrong;
  } else {
    state.questions = [];
    const seen = new Set();
    let safety = 0;
    while (state.questions.length < count && safety < count * 20) {
      const q = genQuestion(category, difficulty);
      const key = `${q.valueIn}|${q.fromUnit.code}|${q.toUnit.code}`;
      if (!seen.has(key)) {
        seen.add(key);
        state.questions.push(q);
      }
      safety++;
    }
  }
  state.idx = 0;
  state.results = [];
  state.startMs = performance.now();
  startTicker();
  showView("drill");
  renderQuestion();
}

function renderQuestion() {
  const q = state.questions[state.idx];
  state.questionStartMs = performance.now();

  $("#progress-text").textContent = `${state.idx + 1}/${state.questions.length}`;
  $("#cat-chip").textContent = CAT_LABEL[q.category];
  $("#eq-left").textContent  = `${formatNumber(q.valueIn, q.valueIn % 1 === 0 ? 0 : 2)} ${q.fromUnit.label}`;
  $("#eq-right").textContent = q.toUnit.label;
  const input = $("#answer");
  input.value = "";
  input.disabled = false;
  setTimeout(() => input.focus(), 0);
  const fb = $("#feedback");
  fb.dataset.state = "idle";
  fb.querySelector(".feedback__text").textContent = "";
  $("#slider-wrap").hidden = true;
}

function startTicker() {
  if (state.tickerId) clearInterval(state.tickerId);
  state.tickerId = setInterval(() => {
    const ms = performance.now() - state.startMs;
    $("#time-text").textContent = formatTime(ms);
  }, 250);
}

function stopTicker() {
  if (state.tickerId) {
    clearInterval(state.tickerId);
    state.tickerId = null;
  }
}

function formatTime(ms) {
  const sec = Math.floor(ms / 1000);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function submitAnswer() {
  const input = $("#answer");
  if (input.disabled) return;
  const userInput = input.value;
  const q = state.questions[state.idx];
  const correct = answerCorrect(userInput, q);
  const ms = performance.now() - state.questionStartMs;

  state.results.push({ q, userInput, correct, ms });
  updateScoreboard();

  const fb = $("#feedback");
  if (correct) {
    fb.dataset.state = "ok";
    fb.querySelector(".feedback__text").textContent = "맞았어요";
  } else {
    fb.dataset.state = "ng";
    fb.querySelector(".feedback__text").textContent = `틀렸어요 · 정답 ${q.answerStr} ${q.toUnit.label}`;
    if (state.setup.difficulty === "hard" || category_needs_slider(q)) {
      renderSlider(q, userInput);
    }
  }
  input.disabled = true;

  setTimeout(advance, correct ? 700 : 1500);
}

function category_needs_slider(q) {
  // show slider for hard always, and for normal when crossing 2 levels
  return Math.abs(UNITS[q.category].indexOf(q.fromUnit) - UNITS[q.category].indexOf(q.toUnit)) >= 2;
}

function skipQuestion() {
  const q = state.questions[state.idx];
  state.results.push({ q, userInput: "", correct: false, ms: performance.now() - state.questionStartMs, skipped: true });
  updateScoreboard();
  const fb = $("#feedback");
  fb.dataset.state = "skip";
  fb.querySelector(".feedback__text").textContent = `정답 ${q.answerStr} ${q.toUnit.label}`;
  $("#answer").disabled = true;
  setTimeout(advance, 1000);
}

function advance() {
  state.idx += 1;
  if (state.idx >= state.questions.length) {
    finishRound();
    return;
  }
  renderQuestion();
}

function updateScoreboard() {
  const ok = state.results.filter((r) => r.correct).length;
  const ng = state.results.length - ok;
  $("#score-ok").textContent = String(ok);
  $("#score-ng").textContent = String(ng);
}

function finishRound() {
  stopTicker();
  const ok = state.results.filter((r) => r.correct).length;
  const total = state.results.length;
  $("#result-score").textContent = `${ok} / ${total}`;

  const validMs = state.results.filter((r) => !r.skipped).map((r) => r.ms);
  if (validMs.length > 0) {
    const avg = validMs.reduce((a, b) => a + b, 0) / validMs.length;
    $("#result-avg").textContent = `${(avg / 1000).toFixed(1)}초`;
  } else {
    $("#result-avg").textContent = "—";
  }

  // most-missed pair
  const wrong = state.results.filter((r) => !r.correct);
  if (wrong.length === 0) {
    $("#result-weak").textContent = "없음 (전부 정답)";
  } else {
    const counts = {};
    wrong.forEach(({ q }) => {
      const key = `${q.fromUnit.label} → ${q.toUnit.label}`;
      counts[key] = (counts[key] || 0) + 1;
    });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    $("#result-weak").textContent = `${top[0]} (${top[1]}회)`;
  }

  // replay-wrong button
  const replayBtn = $("#btn-replay-wrong");
  if (wrong.length > 0) {
    replayBtn.hidden = false;
    replayBtn.textContent = `오답 ${wrong.length}개 다시 풀기`;
  } else {
    replayBtn.hidden = true;
  }

  showView("result");
}

// ──────────────────────────── Slider visualization ────────────────────────────

function renderSlider(q, userInput) {
  const wrap = $("#slider-wrap");
  const svg  = $("#conv-slider");
  wrap.hidden = false;

  const units = UNITS[q.category];
  const W = 600, H = 140;
  const PAD_X = 40;
  const trackY = 80;

  // log10 scale based on toBase
  const baseValues = units.map((u) => Math.log10(u.toBase || 1));
  const minLog = Math.min(...baseValues, 0);
  const maxLog = Math.max(...baseValues, Math.log10(q.valueIn * q.fromUnit.toBase || 1));
  const span = Math.max(maxLog - minLog, 1);

  const xFor = (logVal) => {
    const t = (logVal - minLog) / span;
    return PAD_X + t * (W - PAD_X * 2);
  };

  let svgContent = "";

  // track
  svgContent += `<line x1="${PAD_X}" y1="${trackY}" x2="${W - PAD_X}" y2="${trackY}" stroke="#34343a" stroke-width="2" />`;

  // tick marks for each unit
  units.forEach((u) => {
    const x = xFor(Math.log10(u.toBase || 1));
    svgContent += `<line x1="${x}" y1="${trackY - 6}" x2="${x}" y2="${trackY + 6}" stroke="#62666d" stroke-width="2" />`;
    svgContent += `<text x="${x}" y="${trackY + 24}" text-anchor="middle" font-size="13" fill="#8a8f98" font-family="system-ui">${u.label}</text>`;
  });

  // correct marker (primary green)
  const correctLog = Math.log10(q.valueIn * q.fromUnit.toBase || 1);
  const cx = xFor(correctLog);
  svgContent += `<circle cx="${cx}" cy="${trackY}" r="7" fill="#27a644" />`;
  svgContent += `<text x="${cx}" y="${trackY - 16}" text-anchor="middle" font-size="13" fill="#27a644" font-family="system-ui">정답 ${q.answerStr} ${q.toUnit.label}</text>`;

  // user marker (if numeric)
  const userNum = Number(String(userInput).trim());
  if (Number.isFinite(userNum) && userNum > 0) {
    const userBase = userNum * q.toUnit.toBase;
    if (userBase > 0) {
      const ux = xFor(Math.log10(userBase));
      // clamp display
      const cux = Math.max(PAD_X, Math.min(W - PAD_X, ux));
      svgContent += `<circle cx="${cux}" cy="${trackY}" r="7" fill="#ef4444" />`;
      svgContent += `<text x="${cux}" y="${trackY + 50}" text-anchor="middle" font-size="13" fill="#ef4444" font-family="system-ui">내 답 ${userNum} ${q.toUnit.label}</text>`;
    }
  }

  svg.innerHTML = svgContent;
}

// ──────────────────────────── Drill events ────────────────────────────

function initDrill() {
  $("#answer").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submitAnswer();
    }
  });
  $("#btn-skip").addEventListener("click", skipQuestion);

  document.addEventListener("keydown", (e) => {
    if (document.getElementById("app").dataset.view !== "drill") return;
    if (e.key === "Escape") {
      e.preventDefault();
      stopTicker();
      showView("setup");
    }
  });
}

// ──────────────────────────── Result view ────────────────────────────

function initResult() {
  $("#btn-replay-wrong").addEventListener("click", () => {
    const wrong = state.results.filter((r) => !r.correct).map((r) => r.q);
    startRound(wrong);
  });
  $("#btn-same-again").addEventListener("click", () => startRound());
  $("#btn-new-settings").addEventListener("click", () => showView("setup"));
}

// ──────────────────────────── Print sheet ────────────────────────────

const printSettings = { category: "length", difficulty: "normal", count: 10, withAnswers: false };

function initPrint() {
  $("#btn-print").addEventListener("click", openPrintModal);

  $$(".pill[data-print-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      printSettings.category = btn.dataset.printCategory;
      selectInRadioGroup($$(".pill[data-print-category]"), btn);
    });
  });
  $$(".pill[data-print-difficulty]").forEach((btn) => {
    btn.addEventListener("click", () => {
      printSettings.difficulty = btn.dataset.printDifficulty;
      selectInRadioGroup($$(".pill[data-print-difficulty]"), btn);
    });
  });
  $$(".seg[data-print-count]").forEach((btn) => {
    btn.addEventListener("click", () => {
      printSettings.count = Number(btn.dataset.printCount);
      selectInRadioGroup($$(".seg[data-print-count]"), btn);
    });
  });
  $("#chk-answers").addEventListener("change", (e) => {
    printSettings.withAnswers = e.target.checked;
  });

  $$('[data-action="close-print"]').forEach((el) => el.addEventListener("click", closePrintModal));
  $("#btn-do-print").addEventListener("click", doPrint);

  document.addEventListener("keydown", (e) => {
    if ($("#print-modal").hidden) return;
    if (e.key === "Escape") closePrintModal();
  });
}

function openPrintModal() {
  $("#print-modal").hidden = false;
  $("#btn-do-print").focus();
}

function closePrintModal() {
  $("#print-modal").hidden = true;
}

function doPrint() {
  const { category, difficulty, count, withAnswers } = printSettings;
  const questions = [];
  const seen = new Set();
  let safety = 0;
  while (questions.length < count && safety < count * 20) {
    const q = genQuestion(category, difficulty);
    const key = `${q.valueIn}|${q.fromUnit.code}|${q.toUnit.code}`;
    if (!seen.has(key)) {
      seen.add(key);
      questions.push(q);
    }
    safety++;
  }

  $("#print-total").textContent = String(count);
  const list = $("#print-list");
  list.innerHTML = "";
  questions.forEach((q, i) => {
    const li = document.createElement("li");
    const v = formatNumber(q.valueIn, q.valueIn % 1 === 0 ? 0 : 2);
    li.textContent = `${v} ${q.fromUnit.label} = _______ ${q.toUnit.label}`;
    list.appendChild(li);
  });

  const ansSection = $("#print-answers");
  const ansList    = $("#print-answer-list");
  ansList.innerHTML = "";
  if (withAnswers) {
    ansSection.hidden = false;
    questions.forEach((q, i) => {
      const li = document.createElement("li");
      const v = formatNumber(q.valueIn, q.valueIn % 1 === 0 ? 0 : 2);
      li.textContent = `${v} ${q.fromUnit.label} = ${q.answerStr} ${q.toUnit.label}`;
      ansList.appendChild(li);
    });
  } else {
    ansSection.hidden = true;
  }

  $("#print-sheet").hidden = false;
  closePrintModal();

  // give browser a tick to render the print sheet, then print, then hide
  setTimeout(() => {
    window.print();
    setTimeout(() => {
      $("#print-sheet").hidden = true;
    }, 100);
  }, 50);
}

// ──────────────────────────── Boot ────────────────────────────

initSetup();
initDrill();
initResult();
initPrint();
showView("setup");

// expose for tests
if (typeof window !== "undefined") {
  window.__app = {
    state,
    genQuestion,
    answerCorrect,
    UNITS,
    formatNumber,
    startRound,
    submitAnswer,
    skipQuestion,
  };
}
