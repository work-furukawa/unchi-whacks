// 画面の切り替え、入力、エンジンのイベントの表示。
(() => {
  const { config, art, audio } = UT;
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');

  let backend = null;
  try {
    backend = window.localStorage;
  } catch {
    // 保存が禁止されている環境。記録はページを閉じるまで
  }
  const storage = UT.createStorage(backend);
  const { settings, best } = storage.data;

  let phase = 'title'; // title | countdown | playing | paused | result
  let difficulty = 'easy';
  let game = null;
  let holeEls = [];
  let countdown = { elapsed: 0, shown: -1 };
  let lastFrame = 0;
  let alarm = { on: false, second: 0 };

  document.body.insertAdjacentHTML('afterbegin', art.defs);

  // ---- 表示 ----
  const kindToSkin = (kind) => (kind === 'special' ? settings.special : 'normal');

  function renderLevels() {
    $('levels').innerHTML = Object.entries(config.difficulties)
      .map(([name, d]) => `<button class="level" data-level="${name}"><strong>${name}</strong><span>穴 ${d.holes}</span><span>ベスト <b>${best[name]}</b></span></button>`)
      .join('');
  }

  function renderMute() {
    const wave = settings.muted ? 'M16 9l5 6M21 9l-5 6' : 'M16 9q2 3 0 6M19 6q4 6 0 12';
    for (const button of document.querySelectorAll('[data-mute]')) {
      const label = settings.muted ? '音 オフ' : '音 オン';
      button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10v4h4l5 4V6L7 10Z"/><path d="${wave}"/></svg><span>${label}</span>`;
      button.setAttribute('aria-pressed', String(settings.muted));
      button.setAttribute('aria-label', '消音');
    }
  }

  const optionGroups = {
    background: { labels: config.backgrounds, picture: (value) => art.hole(value, art.poop('normal', settings.costume)) },
    costume: { labels: config.costumes, picture: (value) => art.icon('normal', value) },
    special: { labels: config.specials, picture: (value) => art.icon(value, settings.costume) },
  };

  function renderOptions() {
    for (const [key, { labels }] of Object.entries(optionGroups)) {
      $(`${key}-options`).innerHTML = Object.entries(labels)
        .map(([value, label]) => `<label data-background="${key === 'background' ? value : ''}"><input type="radio" name="${key}" value="${value}" ${settings[key] === value ? 'checked' : ''}><span class="picture"></span><span>${label}</span></label>`)
        .join('');
    }
    renderOptionPictures();
  }

  // 見本にも選択中の衣装を着せる
  function renderOptionPictures() {
    for (const [key, { picture }] of Object.entries(optionGroups)) {
      for (const input of $(`${key}-options`).querySelectorAll('input')) input.nextElementSibling.innerHTML = picture(input.value);
    }
  }

  function showScreen(name) {
    document.body.dataset.screen = name;
    $('title-screen').hidden = name !== 'title';
    $('game-screen').hidden = name !== 'game';
  }

  function renderHud() {
    const seconds = Math.ceil(game.state.timeLeft / 1000);
    $('score').textContent = game.state.score;
    $('time').textContent = seconds;
    $('time-bar').style.transform = `scaleX(${game.state.timeLeft / config.playTimeMs})`;
    $('game-screen').classList.toggle('hurry', game.state.timeLeft <= config.alarmMs);
    updateAlarm(seconds);
  }

  // 点滅と警告音は、どちらも残り秒数の変わり目に合わせる
  function updateAlarm(seconds) {
    const { timeLeft, over } = game.state;
    const on = phase === 'playing' && !over && timeLeft <= config.alarmMs;
    if (on !== alarm.on) {
      alarm.on = on;
      // 秒の途中で再開しても、点滅が音とずれないようにする
      $('game-screen').style.setProperty('--alarm-offset', `${(timeLeft % 1000) - 1000}ms`);
      $('game-screen').classList.toggle('alarm', on);
      if (on) audio.setBgmTempo(config.alarmTempo);
    }
    if (on && seconds !== alarm.second) {
      alarm.second = seconds;
      audio.play('alarm');
    }
  }

  // 穴の数ごとの並び。縦長の画面では段を増やす
  const ROWS = {
    portrait: { 5: [2, 1, 2], 6: [2, 2, 2], 7: [2, 3, 2], 8: [3, 2, 3] },
    landscape: { 5: [3, 2], 6: [3, 3], 7: [4, 3], 8: [4, 4] },
  };

  function layoutHoles() {
    if (!holeEls.length || !stage.clientWidth) return;
    const { clientWidth: w, clientHeight: h } = stage;
    const rows = ROWS[w > h * 1.1 ? 'landscape' : 'portrait'][holeEls.length];
    const cellW = w / Math.max(...rows);
    const cellH = h / rows.length;
    const size = Math.min(cellW * 0.96, (cellH * 0.96) / 1.05, 240);
    const gapX = Math.min(cellW, size * 1.35);
    const gapY = Math.min(cellH, size * 1.35);
    let i = 0;
    rows.forEach((count, row) => {
      for (let col = 0; col < count; col++, i++) {
        const el = holeEls[i];
        el.style.width = `${size}px`;
        el.style.left = `${w / 2 + (col - (count - 1) / 2) * gapX}px`;
        el.style.top = `${h / 2 + (row - (rows.length - 1) / 2) * gapY}px`;
      }
    });
  }

  function buildStage() {
    stage.innerHTML = '';
    holeEls = game.state.holes.map((_, i) => {
      const el = document.createElement('div');
      el.className = 'hole';
      el.dataset.hole = i;
      el.innerHTML = art.hole(settings.background);
      stage.append(el);
      return el;
    });
    layoutHoles();
  }

  function addEffect(parent, className, html) {
    const el = document.createElement('div');
    el.className = className;
    el.innerHTML = html;
    parent.append(el);
    setTimeout(() => el.remove(), 700);
    return el;
  }

  function show(event) {
    const el = holeEls[event.hole];
    if (event.type === 'spawn') {
      el.classList.remove('hit');
      el.querySelector('.poop').innerHTML = art.poop(kindToSkin(event.kind), settings.costume);
      el.getBoundingClientRect(); // 隠れた位置を確定させてから上げる
      el.classList.add('up');
      audio.play('spawn');
    } else if (event.type === 'hide') {
      el.classList.remove('up');
      audio.play('hide');
    } else if (event.type === 'hit') {
      el.classList.remove('up');
      el.classList.add('hit');
      addEffect(el, `points ${event.kind}`, `+${event.points}`);
      audio.play(event.kind === 'special' ? 'specialHit' : 'hit');
      renderHud();
    }
  }

  // ---- 進行 ----
  function beginCountdown() {
    phase = 'countdown';
    countdown = { elapsed: 0, shown: -1 };
    lastFrame = performance.now();
    requestAnimationFrame(frame);
  }

  function startGame(name) {
    difficulty = name;
    game = UT.createGame({ difficulty });
    alarm.second = 0;
    audio.stopBgm();
    audio.unlock();
    showScreen('game');
    $('best').textContent = best[difficulty];
    buildStage();
    renderHud();
    beginCountdown();
  }

  function setCountdownText(text) {
    $('countdown').innerHTML = text ? `<b class="${text === 'Start!' ? 'go' : ''}">${text}</b>` : '';
  }

  function tickCountdown(dt) {
    countdown.elapsed += dt;
    const index = Math.floor(countdown.elapsed / config.countdownStepMs);
    if (index === countdown.shown) return;
    countdown.shown = index;
    const labels = ['3', '2', '1', 'Start!'];
    setCountdownText(labels[index]);
    if (index < 3) audio.play('count');
    else if (index === 3) audio.play('start');
    else {
      phase = 'playing';
      const order = Object.keys(config.difficulties).indexOf(difficulty);
      audio.startBgm(126 + order * 12);
    }
  }

  function frame(now) {
    if (phase !== 'countdown' && phase !== 'playing') return;
    const dt = Math.max(0, now - lastFrame);
    lastFrame = now;
    if (phase === 'countdown') {
      tickCountdown(Math.min(dt, 100));
    } else {
      const events = game.tick(dt);
      events.forEach(show);
      renderHud();
      if (game.state.over) return finish();
    }
    requestAnimationFrame(frame);
  }

  function finish() {
    phase = 'result';
    audio.stopBgm();
    audio.play('finish');
    holeEls.forEach((el) => el.classList.remove('up'));
    const { score, counts } = game.state;
    const isRecord = storage.recordScore(difficulty, score);
    $('result-heading').textContent = isRecord ? '自己ベスト更新！' : 'おしまい！';
    $('result-score').textContent = score;
    $('result-best').textContent = `${difficulty} のベスト ${best[difficulty]}点`;
    $('tally-normal-icon').innerHTML = art.icon('normal', settings.costume);
    $('tally-special-icon').innerHTML = art.icon(settings.special, settings.costume);
    $('tally-normal').textContent = counts.normal;
    $('tally-special').textContent = counts.special;
    $('result-dialog').classList.toggle('record', isRecord);
    // 連打の勢いで結果画面のボタンを押さないよう、少し待つ
    setTimeout(() => $('result-dialog').showModal(), 700);
  }

  function pause() {
    if (phase !== 'countdown' && phase !== 'playing') return;
    phase = 'paused';
    renderHud();
    setCountdownText('');
    audio.stopBgm();
    audio.suspend();
    $('pause-dialog').showModal();
  }

  function resumeGame() {
    $('pause-dialog').close();
    audio.unlock();
    beginCountdown();
  }

  function toTitle() {
    for (const id of ['pause-dialog', 'result-dialog']) if ($(id).open) $(id).close();
    phase = 'title';
    audio.stopBgm();
    renderLevels();
    showScreen('title');
  }

  // ---- 入力 ----
  $('levels').addEventListener('click', (e) => {
    const button = e.target.closest('[data-level]');
    if (button) startGame(button.dataset.level);
  });

  stage.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (phase !== 'playing') return;
    const box = stage.getBoundingClientRect();
    const hammer = addEffect(stage, 'hammer', art.hammer);
    hammer.style.left = `${e.clientX - box.left}px`;
    hammer.style.top = `${e.clientY - box.top}px`;
    const el = e.target.closest('.hole');
    const event = el && game.hit(Number(el.dataset.hole));
    if (event) show(event);
  });
  stage.addEventListener('contextmenu', (e) => e.preventDefault());

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-mute]')) return;
    storage.setSetting('muted', !settings.muted);
    audio.setMuted(settings.muted);
    renderMute();
  });

  $('open-settings').addEventListener('click', () => {
    renderOptions();
    $('settings-dialog').showModal();
  });
  $('settings-dialog').addEventListener('change', (e) => {
    storage.setSetting(e.target.name, e.target.value);
    document.body.dataset.background = settings.background;
    if (e.target.name === 'costume') renderOptionPictures();
  });

  $('pause').addEventListener('click', pause);
  $('resume').addEventListener('click', resumeGame);
  $('quit').addEventListener('click', toTitle);
  $('retry').addEventListener('click', () => {
    $('result-dialog').close();
    startGame(difficulty);
  });
  $('to-title').addEventListener('click', toTitle);
  // Esc で閉じたときも、ボタンと同じ結果にする
  $('pause-dialog').addEventListener('cancel', (e) => { e.preventDefault(); resumeGame(); });
  $('result-dialog').addEventListener('cancel', (e) => { e.preventDefault(); toTitle(); });

  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  new ResizeObserver(layoutHoles).observe(stage);

  document.body.dataset.background = settings.background;
  audio.setMuted(settings.muted);
  renderLevels();
  renderMute();
})();
