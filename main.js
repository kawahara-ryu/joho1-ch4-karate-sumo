/**
 * 二分カラテ師範とバブル相撲部屋 〜しらみつぶし線形探索の乱〜
 * ゲームロジック (main.js)
 */

// === 状態管理 ===
let currentQuestions = [];
let currentQuestionIndex = 0;
let currentStage = 'beginner';
let hp = 3;
let maxHp = 3;
let score = 0;
let timeLeft = 30;
let timerInterval = null;
let isAnswered = false;
let wrongQuestions = []; // { question, userAnswer, isCorrect }

// 復習モーダル用トレース状態
let activeReviewTraceQuestion = null;
let activeReviewTraceStep = 0;

// === Web Audio API サウンドシステム ===
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let isBgmOn = true;
let currentBgmAudio = null;

function playTone(freq, type, dur, vol = 0.15) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (e) {
    console.warn(e);
  }
}

function playClick() { playTone(800, 'square', 0.05, 0.08); }
function playChop() {
  playTone(120, 'sawtooth', 0.15, 0.35);
  setTimeout(() => playTone(600, 'square', 0.08, 0.2), 60);
}
function playDosukoi() {
  playTone(80, 'sine', 0.3, 0.4);
  setTimeout(() => playTone(140, 'triangle', 0.25, 0.35), 80);
}
function playCorrect() {
  playTone(523.25, 'sine', 0.1, 0.2); // C5
  setTimeout(() => playTone(659.25, 'sine', 0.1, 0.2), 100); // E5
  setTimeout(() => playTone(783.99, 'sine', 0.2, 0.25), 200); // G5
  setTimeout(() => playTone(1046.50, 'sine', 0.35, 0.3), 300); // C6
}
function playWrong() {
  playTone(200, 'sawtooth', 0.25, 0.3);
  setTimeout(() => playTone(150, 'sawtooth', 0.35, 0.35), 180);
}
function playFanfare() {
  [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((f, i) => {
    setTimeout(() => playTone(f, 'triangle', 0.3, 0.25), i * 140);
  });
}

// === BGM制御 ===
function playBgm(type) {
  if (!isBgmOn) return;
  if (currentBgmAudio) {
    currentBgmAudio.pause();
    currentBgmAudio.currentTime = 0;
  }
  const file = type === 'title' ? './bgm_title.mp3' : './bgm_main.mp3';
  currentBgmAudio = new Audio(file);
  currentBgmAudio.loop = true;
  currentBgmAudio.volume = 0.25;
  currentBgmAudio.play().catch(err => console.log('BGM Autoplay blocked:', err));
}

function toggleBgm() {
  isBgmOn = !isBgmOn;
  const btn = document.getElementById('btn-bgm');
  if (isBgmOn) {
    btn.innerText = '🎵 BGM: ON';
    btn.style.color = 'var(--neon-gold)';
    const activeScreen = document.querySelector('.screen.active').id;
    playBgm(activeScreen === 'screen-title' ? 'title' : 'main');
  } else {
    btn.innerText = '🔇 BGM: OFF';
    btn.style.color = 'var(--text-dim)';
    if (currentBgmAudio) currentBgmAudio.pause();
  }
}

// === スクリーン切り替え ===
function switchScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// === ステージ開始 ===
function startStage(stageKey) {
  playClick();
  currentStage = stageKey;

  if (stageKey === 'all') {
    currentQuestions = [...questionsData];
  } else {
    currentQuestions = questionsData.filter(q => q.stage === stageKey);
  }

  currentQuestionIndex = 0;
  score = 0;
  hp = 3;
  wrongQuestions = [];

  playBgm('main');
  switchScreen('screen-game');
  renderQuestion(currentQuestionIndex);
}

// === 問題描画 ===
function renderQuestion(idx) {
  const q = currentQuestions[idx];
  if (!q) {
    showResult();
    return;
  }

  isAnswered = false;
  timeLeft = 30;
  updateHUD();

  document.getElementById('q-stage-tag').innerText = `📍 ${q.stageName}`;
  document.getElementById('q-title').innerText = `ROUND ${idx + 1}: ${q.title}`;
  document.getElementById('q-text').innerText = q.question;

  // コードモニター表示
  const codeMonitor = document.getElementById('code-monitor-box');
  const codeEl = document.getElementById('code-display');
  if (q.code) {
    codeMonitor.style.display = 'block';
    codeEl.innerHTML = highlightDNCL(q.code);
  } else {
    codeMonitor.style.display = 'none';
  }

  // トレース表
  const traceBox = document.getElementById('trace-panel-box');
  if (q.traceSteps && q.traceSteps.length > 0) {
    traceBox.style.display = 'block';
    renderTraceTable(q.traceSteps);
  } else {
    traceBox.style.display = 'none';
  }

  // 選択肢 or 並び替え
  const choicesArea = document.getElementById('choices-area');
  const sortArea = document.getElementById('sort-area');

  if (q.type === 'sort') {
    choicesArea.style.display = 'none';
    sortArea.style.display = 'flex';
    renderSortQuestion(q);
  } else {
    choicesArea.style.display = 'grid';
    sortArea.style.display = 'none';
    renderChoiceQuestion(q);
  }

  startTimer();
}

// === DNCL シンタックスハイライト（合字無効化＆演算子対応） ===
function highlightDNCL(code) {
  let processed = escapeHtml(code);
  // HTMLエスケープ後の &lt;= や &gt;= をまとめて演算子として判定
  const regex = /(&quot;.*?&quot;)|(表示する|を|から|まで|ずつ増やしながら繰り返す：|ずつ減らしながら繰り返す：|の間繰り返す：|繰り返しを抜ける|もし|ならば：|そうでなければ：|かつ|または)|(\d+)|(&lt;=|&gt;=|==|!=|&lt;&gt;|&lt;|&gt;|[=+\-*/%!]+)/g;

  processed = processed.replace(regex, (match, p1, p2, p3, p4) => {
    if (p1) return `<span class="string">${p1.replace(/&quot;/g, '"')}</span>`;
    if (p2) return `<span class="keyword">${p2}</span>`;
    if (p3) return `<span class="number">${p3}</span>`;
    if (p4) return `<span class="operator">${p4}</span>`;
    return match;
  });

  processed = processed.replace(/【？】/g, '<span class="blank">【？】</span>');
  processed = processed.replace(/【空欄ア】/g, '<span class="blank">【ア】</span>');
  processed = processed.replace(/【空欄イ】/g, '<span class="blank">【イ】</span>');

  const lines = processed.split('\n');
  return lines.map(l => `<span class="code-line">${l || ' '}</span>`).join('');
}

// === 4択問題描画 ===
function renderChoiceQuestion(q) {
  const area = document.getElementById('choices-area');
  area.innerHTML = '';
  const labels = ['A', 'B', 'C', 'D'];

  const shuffledChoices = q.choices.map((text, origIdx) => ({
    text,
    isCorrect: origIdx === q.answer
  }));
  shuffleArray(shuffledChoices);

  shuffledChoices.forEach((c, i) => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.innerHTML = `<span class="choice-label">${labels[i]}</span><span>${escapeHtml(c.text)}</span>`;
    btn.onclick = () => handleChoiceAnswer(c.isCorrect, btn, c.text, q);
    area.appendChild(btn);
  });
}

// === 4択回答処理 ===
function handleChoiceAnswer(isCorrect, clickedBtn, selectedText, q) {
  if (isAnswered) return;
  isAnswered = true;
  stopTimer();

  const allBtns = document.querySelectorAll('.choice-btn');
  allBtns.forEach(b => b.classList.add('disabled'));

  if (isCorrect) {
    playChop();
    playCorrect();
    clickedBtn.classList.add('correct');
    score += Math.max(10, timeLeft * 10);
    showFeedback(true, q);
  } else {
    playWrong();
    clickedBtn.classList.add('wrong');
    allBtns.forEach(b => {
      if (b.innerText.includes(q.choices[q.answer])) b.classList.add('correct');
    });
    hp--;
    wrongQuestions.push({
      question: q,
      userAnswer: selectedText,
      correctAnswer: q.choices[q.answer]
    });
    showFeedback(false, q);
  }
  updateHUD();
}

// === 並び替え問題描画 ===
let currentSortOrder = [];
function renderSortQuestion(q) {
  const list = document.getElementById('sort-list');
  list.innerHTML = '';
  currentSortOrder = q.sortLines.map((_, idx) => idx);
  shuffleArray(currentSortOrder);

  currentSortOrder.forEach(lineIdx => {
    const item = document.createElement('div');
    item.className = 'sort-item';
    item.draggable = true;
    item.dataset.idx = lineIdx;
    item.innerHTML = `<span class="sort-grip">⠿</span><span>${escapeHtml(q.sortLines[lineIdx])}</span>`;
    setupDragEvents(item, list);
    list.appendChild(item);
  });
}

function setupDragEvents(item, container) {
  item.addEventListener('dragstart', () => item.classList.add('dragging'));
  item.addEventListener('dragend', () => item.classList.remove('dragging'));

  container.addEventListener('dragover', e => {
    e.preventDefault();
    const afterElement = getDragAfterElement(container, e.clientY);
    const dragging = document.querySelector('.dragging');
    if (!dragging) return;
    if (afterElement == null) {
      container.appendChild(dragging);
    } else {
      container.insertBefore(dragging, afterElement);
    }
  });
}

function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('.sort-item:not(.dragging)')];
  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function submitSortAnswer() {
  if (isAnswered) return;
  isAnswered = true;
  stopTimer();

  const q = currentQuestions[currentQuestionIndex];
  const items = [...document.querySelectorAll('#sort-list .sort-item')];
  const userOrder = items.map(it => parseInt(it.dataset.idx, 10));

  const isCorrect = userOrder.every((val, idx) => val === q.correctOrder[idx]);

  if (isCorrect) {
    playDosukoi();
    playCorrect();
    score += Math.max(20, timeLeft * 15);
    showFeedback(true, q);
  } else {
    playWrong();
    hp--;
    wrongQuestions.push({
      question: q,
      userAnswer: userOrder.map(i => q.sortLines[i]).join('\n'),
      correctAnswer: q.correctOrder.map(i => q.sortLines[i]).join('\n')
    });
    showFeedback(false, q);
  }
  updateHUD();
}

// === トレース表描画 ===
function renderTraceTable(steps) {
  const thead = document.getElementById('trace-thead');
  const tbody = document.getElementById('trace-tbody');
  thead.innerHTML = '';
  tbody.innerHTML = '';

  if (!steps || steps.length === 0) return;

  const allKeys = new Set(['Step']);
  steps.forEach(s => {
    if (s.vars) Object.keys(s.vars).forEach(k => allKeys.add(k));
  });
  if (steps.some(s => s.desc)) allKeys.add('解説演武');

  const headers = Array.from(allKeys);
  const trHead = document.createElement('tr');
  headers.forEach(h => {
    const th = document.createElement('th');
    th.innerText = h;
    trHead.appendChild(th);
  });
  thead.appendChild(trHead);

  steps.forEach((s, idx) => {
    const tr = document.createElement('tr');
    tr.id = `trace-row-${idx}`;
    headers.forEach(h => {
      const td = document.createElement('td');
      if (h === 'Step') td.innerText = idx + 1;
      else if (h === '解説演武') td.innerText = s.desc || '-';
      else td.innerText = s.vars && s.vars[h] !== undefined ? s.vars[h] : '-';
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

// === フィードバックモーダル表示 ===
function showFeedback(isCorrect, q) {
  const overlay = document.getElementById('feedback-overlay');
  const card = document.getElementById('feedback-card');
  const icon = document.getElementById('feedback-icon');
  const title = document.getElementById('feedback-title');
  const body = document.getElementById('feedback-body');

  card.className = `feedback-card ${isCorrect ? 'correct' : 'wrong'}`;
  icon.innerText = isCorrect ? '🥋' : '💥';
  title.innerText = isCorrect ? '見事ニャ！技あり一本！' : '痛恨の反則負け（不正解）ニャ！';

  body.innerHTML = `
    <div style="margin-bottom: 8px;"><strong>💡 解説:</strong> ${escapeHtml(q.explanation)}</div>
  `;

  overlay.classList.add('active');
}

function closeFeedbackAndNext() {
  document.getElementById('feedback-overlay').classList.remove('active');

  if (hp <= 0) {
    showResult(true);
    return;
  }

  currentQuestionIndex++;
  if (currentQuestionIndex >= currentQuestions.length) {
    showResult(false);
  } else {
    renderQuestion(currentQuestionIndex);
  }
}

// === タイマー制御 ===
function startTimer() {
  stopTimer();
  const display = document.getElementById('timer-display');
  display.innerText = timeLeft;
  display.classList.remove('urgent');

  timerInterval = setInterval(() => {
    timeLeft--;
    display.innerText = timeLeft;
    if (timeLeft <= 5) display.classList.add('urgent');

    if (timeLeft <= 0) {
      stopTimer();
      handleTimeUp();
    }
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function handleTimeUp() {
  if (isAnswered) return;
  isAnswered = true;
  playWrong();
  hp--;
  updateHUD();

  const q = currentQuestions[currentQuestionIndex];
  wrongQuestions.push({
    question: q,
    userAnswer: '⏳ 時間切れ（判定負け）',
    correctAnswer: q.type === 'sort' ? q.sortLines.join('\n') : q.choices[q.answer]
  });
  showFeedback(false, q);
}

// === HUD更新 ===
function updateHUD() {
  const hpFill = document.getElementById('hp-bar');
  const hpPercent = Math.max(0, (hp / maxHp) * 100);
  hpFill.style.width = `${hpPercent}%`;

  document.getElementById('hud-score').innerText = score;
  document.getElementById('hud-set').innerText = `${currentQuestionIndex + 1} / ${currentQuestions.length}`;
}

// === 助言モーダル ===
function openHintModal() {
  playClick();
  const q = currentQuestions[currentQuestionIndex];
  if (!q) return;

  const overlay = document.getElementById('feedback-overlay');
  const card = document.getElementById('feedback-card');
  const icon = document.getElementById('feedback-icon');
  const title = document.getElementById('feedback-title');
  const body = document.getElementById('feedback-body');

  card.className = 'feedback-card';
  icon.innerText = '💡';
  title.innerText = '師範＆刑事の助言';
  body.innerHTML = `<div>${escapeHtml(q.hint)}</div>`;

  overlay.classList.add('active');
}

// === リザルト画面表示 ===
function showResult(isGameOver = false) {
  stopTimer();
  playBgm('title');
  switchScreen('screen-result');

  const accuracy = currentQuestions.length > 0
    ? Math.round(((currentQuestions.length - wrongQuestions.length) / currentQuestions.length) * 100)
    : 0;

  document.getElementById('result-score').innerText = score;
  document.getElementById('result-accuracy').innerText = `${accuracy}%`;
  document.getElementById('result-rooms').innerText = `${currentQuestions.length - wrongQuestions.length} / ${currentQuestions.length}`;

  const titleEl = document.getElementById('result-rank-title');
  const subEl = document.getElementById('result-rank-sub');

  if (isGameOver) {
    titleEl.innerText = '💀 気合切れ…道場敗退！';
    subEl.innerText = '気合（LIFE）が尽きてしまったニャ。復習してリベンジするニャ！';
  } else if (accuracy === 100) {
    playFanfare();
    titleEl.innerText = '👑 天下無双！アルゴリズム免許皆伝！';
    subEl.innerText = '完璧な二分チョップとバブル相撲で全問完全制覇！黄金マグロ獲得ニャ！';
  } else if (accuracy >= 70) {
    titleEl.innerText = '🥋 師範代クラス！堂々の勝ち越し！';
    subEl.innerText = '素晴らしい切れ味！あと一歩で完全制覇ニャ！';
  } else {
    titleEl.innerText = '🐱 入門修業中！さらなる鍛錬を！';
    subEl.innerText = '間違えた問題をトレース演武で復習し、再特訓するニャ！';
  }

  // 不正解復習セクション描画
  const reviewSec = document.getElementById('review-section');
  const list = document.getElementById('review-cards-list');
  list.innerHTML = '';

  if (wrongQuestions.length > 0) {
    reviewSec.style.display = 'flex';

    wrongQuestions.forEach((w, idx) => {
      const q = w.question;
      const card = document.createElement('div');
      card.className = 'review-card';

      let codeHtml = '';
      if (q.code) {
        codeHtml = `<div class="review-code-box">${highlightDNCL(q.code)}</div>`;
      } else if (q.sortLines) {
        codeHtml = `<div class="review-code-box">${highlightDNCL(q.sortLines.join('\n'))}</div>`;
      }

      card.innerHTML = `
        <div class="review-card-header">
          <div class="review-card-title">📌 ROUND ${idx + 1}: ${escapeHtml(q.title)}</div>
          <div class="review-card-badge">❌ 判定負け</div>
        </div>
        <div class="review-q-text">${escapeHtml(q.question)}</div>
        ${codeHtml}
        <div class="review-ans-grid">
          <div class="ans-box ans-user">
            <div class="ans-label">あなたの回答</div>
            <div>${escapeHtml(w.userAnswer || '未回答')}</div>
          </div>
          <div class="ans-box ans-correct">
            <div class="ans-label">正解</div>
            <div>${escapeHtml(w.correctAnswer)}</div>
          </div>
        </div>
        <div class="review-explanation">
          💡 <strong>師範の解説:</strong> ${escapeHtml(q.explanation)}
        </div>
        ${q.traceSteps && q.traceSteps.length > 0
          ? `<button class="btn-review-trace" onclick="openReviewTraceModalByQuestionId(${q.id})">🔍 トレース表で演武を復習する</button>`
          : ''}
      `;
      list.appendChild(card);
    });
  } else {
    reviewSec.style.display = 'none';
  }
}

// === 復習用トレースモーダル ===
function openReviewTraceModalByQuestionId(qid) {
  const q = questionsData.find(item => item.id === qid);
  if (!q) return;
  openReviewTraceModal(q);
}

function openReviewTraceModal(q) {
  playClick();
  activeReviewTraceQuestion = q;
  activeReviewTraceStep = 0;

  const overlay = document.getElementById('review-trace-overlay');
  document.getElementById('review-trace-title').innerText = `🔍 ROUND: ${q.title}（トレース演武）`;

  const codeEl = document.getElementById('review-trace-code');
  if (q.code) codeEl.innerHTML = highlightDNCL(q.code);
  else if (q.sortLines) codeEl.innerHTML = highlightDNCL(q.sortLines.join('\n'));

  setupReviewTraceTable(q.traceSteps);
  renderReviewTraceStep();

  overlay.classList.add('active');
}

function closeReviewTraceModal() {
  playClick();
  document.getElementById('review-trace-overlay').classList.remove('active');
}

function setupReviewTraceTable(steps) {
  const thead = document.getElementById('review-trace-thead');
  const tbody = document.getElementById('review-trace-tbody');
  thead.innerHTML = '';
  tbody.innerHTML = '';

  if (!steps || steps.length === 0) return;

  const allKeys = new Set(['Step']);
  steps.forEach(s => {
    if (s.vars) Object.keys(s.vars).forEach(k => allKeys.add(k));
  });
  if (steps.some(s => s.desc)) allKeys.add('解説演武');

  const headers = Array.from(allKeys);
  const trHead = document.createElement('tr');
  headers.forEach(h => {
    const th = document.createElement('th');
    th.innerText = h;
    trHead.appendChild(th);
  });
  thead.appendChild(trHead);

  steps.forEach((s, idx) => {
    const tr = document.createElement('tr');
    tr.id = `review-trace-row-${idx}`;
    headers.forEach(h => {
      const td = document.createElement('td');
      if (h === 'Step') td.innerText = idx + 1;
      else if (h === '解説演武') td.innerText = s.desc || '-';
      else td.innerText = s.vars && s.vars[h] !== undefined ? s.vars[h] : '-';
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

function renderReviewTraceStep() {
  const q = activeReviewTraceQuestion;
  if (!q || !q.traceSteps) return;

  const step = q.traceSteps[activeReviewTraceStep];
  const total = q.traceSteps.length;

  document.getElementById('review-trace-step-text').innerText = `Step: ${activeReviewTraceStep + 1} / ${total}`;
  document.getElementById('btn-trace-prev').disabled = activeReviewTraceStep === 0;
  document.getElementById('btn-trace-next').disabled = activeReviewTraceStep === total - 1;

  // コード行ハイライト
  const codeLines = document.querySelectorAll('#review-trace-code .code-line');
  codeLines.forEach(l => l.classList.remove('active-trace'));
  if (step && step.line !== undefined && codeLines[step.line]) {
    codeLines[step.line].classList.add('active-trace');
  }

  // トレース表ハイライト
  for (let i = 0; i < total; i++) {
    const row = document.getElementById(`review-trace-row-${i}`);
    if (row) {
      if (i === activeReviewTraceStep) row.classList.add('active-step');
      else row.classList.remove('active-step');
    }
  }
}

function stepReviewTrace(dir) {
  playClick();
  const q = activeReviewTraceQuestion;
  if (!q || !q.traceSteps) return;

  activeReviewTraceStep += dir;
  if (activeReviewTraceStep < 0) activeReviewTraceStep = 0;
  if (activeReviewTraceStep >= q.traceSteps.length) activeReviewTraceStep = q.traceSteps.length - 1;

  renderReviewTraceStep();
}

// === 間違えた問題だけ再特訓 ===
function retryWrongQuestionsOnly() {
  playClick();
  if (wrongQuestions.length === 0) return;

  currentQuestions = wrongQuestions.map(w => w.question);
  currentQuestionIndex = 0;
  score = 0;
  hp = 3;
  wrongQuestions = [];

  playBgm('main');
  switchScreen('screen-game');
  renderQuestion(0);
}

// === ナビゲーション ===
function returnToTitle() {
  playClick();
  stopTimer();
  playBgm('title');
  switchScreen('screen-title');
}

function replayCurrentStage() {
  startStage(currentStage);
}

// === あいことばコピー ===
function copyPassword() {
  playClick();
  const text = document.getElementById('password-display').innerText.trim();
  navigator.clipboard.writeText(text).then(() => {
    alert(`🎓 あいことば「${text}」をクリップボードにコピーしました！\nGoogle Classroomに貼り付けて提出してください。`);
  }).catch(() => {
    prompt('以下のあいことばをコピーしてください：', text);
  });
}

// === ユーティリティ ===
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// 初期化
window.addEventListener('DOMContentLoaded', () => {
  playBgm('title');
});
