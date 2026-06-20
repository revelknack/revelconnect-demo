/* =========================================================
   RevelConnect — 通話デモ ロジック（疑似通話のステートマシン）
   実際の電話発信は行いません。UIの挙動のみ再現します。
   ========================================================= */
(() => {
  "use strict";

  // ---- DOM ----
  const statusArea     = document.querySelector(".status-area");
  const statusText     = document.getElementById("statusText");
  const statusTimer    = document.getElementById("statusTimer");
  const callBtn        = document.getElementById("callBtn");
  const hangupBtn      = document.getElementById("hangupBtn");
  const inCallControls = document.getElementById("inCallControls");
  const muteBtn        = document.getElementById("muteBtn");

  // ---- 状態 ----
  /** @type {"idle"|"calling"|"connected"|"ended"} */
  let state = "idle";
  let connectTimer = null;   // 「発信中 → 通話中」への遷移タイマー
  let tickTimer = null;      // 通話時間カウント
  let resetTimer = null;     // 終了後アイドルに戻すタイマー
  let elapsed = 0;           // 通話秒数
  let muted = false;
  let audioCtx = null;       // 呼出音用

  // ---- 表示文言 ----
  const MESSAGES = {
    idle:      "通話の準備ができています",
    calling:   "オペレーターを呼び出しています…",
    connected: "通話中",
    ended:     "通話を終了しました",
  };

  // ---- 画面状態の反映 ----
  function setState(next) {
    state = next;
    statusArea.dataset.state = next;
    statusText.textContent = MESSAGES[next];

    const inCall = next === "calling" || next === "connected";
    callBtn.hidden = inCall || next === "ended";
    hangupBtn.hidden = !inCall;
    inCallControls.hidden = next !== "connected";
  }

  function fmt(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  // ---- 呼出音（Web Audioで簡易生成。ファイル不要） ----
  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    return audioCtx;
  }
  function beep(freq, duration, when, vol = 0.06) {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(vol, when + 0.02);
    gain.gain.linearRampToValueAtTime(0, when + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(when);
    osc.stop(when + duration + 0.02);
  }
  // 日本の呼出音風（1秒鳴って2秒休む、をデモ用に短縮）
  function ringOnce() {
    const ctx = getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    beep(420, 0.9, t);
    beep(380, 0.9, t); // 軽い重ね
  }
  function connectTone() {
    const ctx = getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    beep(660, 0.12, t, 0.08);
    beep(880, 0.14, t + 0.13, 0.08);
  }
  function hangupTone() {
    const ctx = getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    beep(440, 0.18, t, 0.06);
    beep(330, 0.22, t + 0.18, 0.06);
  }

  // ---- 発信 ----
  function startCall() {
    // ユーザー操作起点でAudioContextを起こす（自動再生制限対策）
    const ctx = getCtx();
    if (ctx && ctx.state === "suspended") ctx.resume();

    clearTimeout(resetTimer);
    setState("calling");

    // 呼出音を数回鳴らす
    ringOnce();
    let rings = 1;
    const ringLoop = setInterval(() => {
      if (state !== "calling" || rings >= 3) { clearInterval(ringLoop); return; }
      ringOnce();
      rings++;
    }, 2000);

    // 2.6〜3.4秒後に「通話中」へ
    const wait = 2600 + Math.floor(Math.random() * 800);
    connectTimer = setTimeout(() => {
      clearInterval(ringLoop);
      connectCall();
    }, wait);
  }

  // ---- 通話開始 ----
  function connectCall() {
    setState("connected");
    connectTone();
    elapsed = 0;
    statusTimer.textContent = fmt(elapsed);
    tickTimer = setInterval(() => {
      elapsed++;
      statusTimer.textContent = fmt(elapsed);
    }, 1000);
  }

  // ---- 切断 ----
  function endCall() {
    clearTimeout(connectTimer);
    clearInterval(tickTimer);
    hangupTone();
    setState("ended");

    // ミュート状態リセット
    setMuted(false);

    // 通話時間を少し残してから初期表示へ
    const summary = elapsed > 0 ? `通話を終了しました（通話時間 ${fmt(elapsed)}）` : MESSAGES.ended;
    statusText.textContent = summary;

    resetTimer = setTimeout(() => {
      elapsed = 0;
      statusTimer.textContent = "00:00";
      setState("idle");
    }, 2600);
  }

  // ---- ミュート ----
  function setMuted(value) {
    muted = value;
    muteBtn.setAttribute("aria-pressed", String(muted));
    muteBtn.querySelector(".round-label").textContent = muted ? "解除" : "ミュート";
  }

  // ---- イベント ----
  callBtn.addEventListener("click", startCall);
  hangupBtn.addEventListener("click", endCall);
  muteBtn.addEventListener("click", () => setMuted(!muted));
  document.getElementById("keypadBtn").addEventListener("click", () => {
    // デモ：簡易フィードバック音のみ
    const ctx = getCtx();
    if (ctx && ctx.state === "suspended") ctx.resume();
    beep(700, 0.08, getCtx() ? getCtx().currentTime : 0, 0.05);
  });

  // ---- モーダル（利用環境・注意事項） ----
  const modal = document.getElementById("reqModal");
  const openReq = document.getElementById("openReq");
  const reqAnchor = document.querySelector('a[href="#requirements"].nav-link');

  function openModal(e) {
    if (e) e.preventDefault();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("closeReq").focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }
  if (openReq) openReq.addEventListener("click", openModal);
  if (reqAnchor) reqAnchor.addEventListener("click", openModal);
  document.getElementById("closeReq").addEventListener("click", closeModal);
  document.getElementById("closeReq2").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  // 初期化
  setState("idle");
})();
