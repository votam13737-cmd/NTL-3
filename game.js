const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const GROUND_Y = 328, LEVEL_END = 3500;
const GIRL_NAME = 'Thùy Linh';
const BOY_NAME = 'Minh Tâm';

const storyLines = [
  "Giáng sinh năm nay đến hơi vội, giữa lúc bài tập và deadline vẫn còn chất đống...",
  "Nhưng đừng lo, ở phía cuối con đường tuyết trắng kia có một người đang đợi bạn.",
  "Hãy vượt qua hết những áp lực này, mở các hộp quà bí mật trên đường và cùng nhau đón một đêm Giáng sinh thật bình an nhé!"
];

const endingDialogues = [
  { speaker: BOY_NAME, color: '#fca5a5', text: 'Cuối cùng Linh cũng tới nơi rồi, mình đợi Linh mãi á ^^, Linh có mệt không nekk ^^' },
  { speaker: GIRL_NAME, color: '#fde047', text: 'Cũng hơi mệt xíu, mà may là chạy tới đây gặp được ông rồi nè!' },
  { speaker: BOY_NAME, color: '#fca5a5', text: 'Huhuhuhu :(((, thế thì Linh nhớ sau khi đi lễ xong là nghỉ ngơi liền cho đỡ mệt nhoaa Linh ơi ^^ !' },      
  { speaker: GIRL_NAME, color: '#fde047', text: 'Tui có bao giờ tui ngủ nhiều đâu ông, tui còn phải học với chỉ em học nữa á ^^ !' },   
  { speaker: BOY_NAME, color: '#fca5a5', text: 'Nhưng mà Linh cũng phải ngủ cho khỏe nhaa, chứ hok ngủ là Linh mệt lắm á Linh ơii ^^' },            
  { speaker: GIRL_NAME, color: '#fde047', text: 'Gòi oke ông nha, giờ tụi mình cùng đón Giáng Sinh nekk ^^' },        
];

let cameraX = 0, gameState = 'start', stars = 0, frame = 0, dialogIdx = 0;
let cutscene = { step: 0, boyX: LEVEL_END + 115, boyLeft: true, timer: 0, barH: 0, fade: 0 };
const keys = { left: false, right: false, up: false };

const blindBoxPool = [
  '+1 vé HCMUE Hóa cùng Tâm nàaa Linh ơi ^^', 'Linh sẽ không bao giờ phải khóc nữa nekk Linh ơi ^^',
  'Linh sẽ luôn vui vẻ cùng với gia đình, mẹ và Rùa nhaa ^^', 'Chúa sẽ luôn luôn yêu thương và che chở cho Linh nàaa Linh ơi ^^',
  'Linh sẽ được điểm thật cao nekkk Linh ơi ^^', 'No matter what happens, just stay by my side'
];
let openedGifts = [], toast = { text: '', timer: 0 }, fireworks = [];

let audioCtx = null, isMuted = false, bgmTimer = null, noteIdx = 0;
const jingleNotes = [
  [330, 0.2], [330, 0.2], [330, 0.4], [330, 0.2], [330, 0.2], [330, 0.4],
  [330, 0.2], [392, 0.2], [262, 0.3], [294, 0.1], [330, 0.6], [0, 0.2],
  [349, 0.2], [349, 0.2], [349, 0.3], [349, 0.1], [349, 0.2], [330, 0.2], [330, 0.2], [330, 0.2],
  [330, 0.2], [294, 0.2], [294, 0.2], [330, 0.2], [294, 0.4], [392, 0.4], [0, 0.2]
];     

const silentNightNotes = [
  [392, 0.45], [440, 0.15], [392, 0.3], [330, 0.9],
  [392, 0.45], [440, 0.15], [392, 0.3], [330, 0.9],
  [587, 0.6], [587, 0.3], [494, 0.9],
  [523, 0.6], [523, 0.3], [392, 0.9],
  [440, 0.6], [440, 0.3], [523, 0.45], [494, 0.15], [440, 0.3],
  [392, 0.45], [440, 0.15], [392, 0.3], [330, 0.9], [0, 0.3]
];
   


function playTone(freq, dur, type = 'square', vol = 0.08) {
  if (isMuted || !freq) return;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); osc.stop(audioCtx.currentTime + dur);
}

function sfxJump() {
  if (isMuted) return;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(180, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(460, audioCtx.currentTime + 0.16);
  gain.gain.setValueAtTime(0.09, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.16);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); osc.stop(audioCtx.currentTime + 0.16);
}

const sfxStar = () => { playTone(660, 0.1, 'square', 0.1); setTimeout(() => playTone(880, 0.22, 'square', 0.1), 90); };
const sfxStomp = () => playTone(150, 0.12, 'sawtooth', 0.12);
const sfxLose = () => [330, 294, 262, 196].forEach((f, i) => setTimeout(() => playTone(f, 0.18, 'sawtooth', 0.1), i * 140));
const sfxWin = () => [262, 330, 392, 523, 392, 523].forEach((f, i) => setTimeout(() => playTone(f, 0.22, 'triangle', 0.14), i * 160));

let currentSong = 'jingle';

function getEndAudio() {
  return document.getElementById('bgmEnd');
}

function startBgm(song = 'jingle') {
  currentSong = song;
  stopBgm();
  if (isMuted) return;

  if (song === 'silent') {
    const endAudio = getEndAudio();
    if (endAudio) {
      endAudio.volume = 0.8;
      endAudio.play().catch(err => {
        toast = { text: 'Lỗi phát nhạc cuối: ' + err.message, timer: 240 };
      });
    }
    return;
  }

  noteIdx = 0;
  const next = () => {
    if (currentSong !== 'jingle' || (gameState !== 'play' && gameState !== 'cutscene' && gameState !== 'cinema')) return;
    const [f, d] = jingleNotes[noteIdx++ % jingleNotes.length];
    playTone(f, d * 0.85, 'triangle', 0.065);
    bgmTimer = setTimeout(next, d * 1050);
  };
  next();
}

function stopBgm() {
  if (bgmTimer) clearTimeout(bgmTimer);
  const endAudio = getEndAudio();
  if (endAudio) endAudio.pause();
}

function toggleMute() {
  isMuted = !isMuted;
  ['muteBtn', 'muteBtnMobile'].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.innerText = isMuted ? '🔇' : '🔊';
  });
  if (!isMuted && gameState !== 'start' && gameState !== 'lose') {
    startBgm(currentSong);
  } else {
    stopBgm();
  }
}

function enterFullAndStart() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const endAudio = getEndAudio();
  if (endAudio) {
    endAudio.muted = true;
    endAudio.play().then(() => {
      endAudio.pause();
      endAudio.currentTime = 0;
      endAudio.muted = false;
    }).catch(() => {});
  }

  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().then(() => {
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    }).catch(() => {});
  }

  initGame();
}



const girlMap = [
  "....KKKKKK......","...KKKKKKKK.....","..KKKKKKKKKK....","..KKKWWWWKKKK...",
  "..KKWKWKWKKKK...","..KKWWWWWWKKK...","..KKBBBBBBKKK...",".KKBBBBBBBBKK...",
  ".KKKDDDDDDKKWY..",".KKKDDDDDDKYYY..",".KKKDDDDDDKKWY..",".KKKDDDDDDKKK...",
  "..KKDDDDDDKK....","...KK.KK.KK.....","...KK.KK.KK.....","..KKK.KK.KKK...."
];
const boyMap = [
  "....KKKKKK......","...KKKKKKKK.....","..KKKKKKKKKK....","..KKWWWWWWKK....",
  "..KKWKWKWKKK....","..KKWWWWWWKK....","...KKBBBBKK.....","..RRRRRRRRRR....",
  ".RRRRRRRRRRRRG..",".RRRRRRRRRRRGGG.",".RRRRRRRRRRRRG..","..RRRRRRRRRR....",
  "..DDDD..DDDD....","..DDDD..DDDD....",".KKKKK..KKKKK..."
];
const pal = { K: '#111827', W: '#fef3c7', B: '#2563eb', D: '#1e293b', Y: '#fde047', R: '#dc2626', G: '#facc15' };

function drawSprite(map, x, y, scale, flip) {
  ctx.save();
  if (flip) { ctx.translate(x + 16 * scale, y); ctx.scale(-1, 1); x = y = 0; }
  map.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (row[c] !== '.') { ctx.fillStyle = pal[row[c]]; ctx.fillRect(x + c * scale, y + r * scale, scale, scale); }
    }
  });
  ctx.restore();
}

function drawNameTag(text, cx, y, color = '#f8fafc') {
  ctx.save();
  ctx.font = 'bold 12px Quicksand, sans-serif';
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath(); ctx.roundRect(cx - w / 2, y - 14, w, 19, 6); ctx.fill();
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(text, cx, y);
  ctx.restore();
}

const player = { x: 80, y: GROUND_Y - 64, w: 48, h: 64, vx: 0, vy: 0, grounded: false, left: false };
let blocks = [], pipes = [], enemies = [], popStars = [];
const snow = Array.from({ length: 70 }, () => ({ x: Math.random() * 960, y: Math.random() * GROUND_Y, s: Math.random() > 0.5 ? 4 : 3, vy: Math.random() * 1.1 + 0.5 }));

function initGame() {
  Object.assign(player, { x: 80, y: GROUND_Y - 64, vx: 0, vy: 0, left: false });
  cutscene = { step: 0, boyX: LEVEL_END + 115, boyLeft: true, timer: 0, barH: 0, fade: 0 };
  cameraX = stars = dialogIdx = 0;
  popStars = []; openedGifts = []; fireworks = [];
  toast = { text: '', timer: 0 };

  blocks = [
    { x: 320, y: 210, t: 'q' }, { x: 520, y: 210, t: 'b' }, { x: 560, y: 210, t: 'q' },
    { x: 600, y: 210, t: 'b' }, { x: 1020, y: 200, t: 'q' }, { x: 1420, y: 210, t: 'b' },
    { x: 1460, y: 210, t: 'q' }, { x: 1500, y: 120, t: 'q' }, { x: 2050, y: 210, t: 'q' },
    { x: 2480, y: 200, t: 'b' }, { x: 2520, y: 200, t: 'q' }, { x: 2920, y: 210, t: 'q' }
  ].map(b => ({ ...b, w: 40, h: 40, hit: false }));

  pipes = [{ x: 760, h: 64 }, { x: 1220, h: 88 }, { x: 1820, h: 72 }, { x: 2300, h: 96 }, { x: 2740, h: 64 }];

  enemies = [
    { x: 460, min: 340, max: 720, vx: -1.6, lb: 'BÀI TẬP' },
    { x: 950, min: 830, max: 1180, vx: -1.8, lb: 'KT 15P' },
    { x: 1550, min: 1300, max: 1780, vx: -2.0, lb: 'DEADLINE' },
    { x: 2100, min: 1900, max: 2260, vx: -2.1, lb: 'ĐỀ CƯƠNG' },
    { x: 2580, min: 2380, max: 2700, vx: -2.2, lb: 'THI HK1' },
    { x: 3080, min: 2820, max: 3250, vx: -2.0, lb: 'ÁP LỰC' }
  ].map(e => ({ ...e, y: GROUND_Y - 40, w: 46, h: 40, alive: true }));

  gameState = 'play';
  ['startOverlay', 'loseOverlay', 'winOverlay'].forEach(id => document.getElementById(id).classList.add('hidden'));
  startBgm();
  loop();
}   

function drawChurch(wx) {
  const x = wx - cameraX;
  if (x < -300 || x > 1200) return;
  ctx.fillStyle = '#fef3c7'; ctx.fillRect(x, GROUND_Y - 135, 190, 135);
  ctx.fillStyle = '#fde68a'; ctx.fillRect(x + 62, GROUND_Y - 210, 66, 75);
  ctx.fillStyle = '#991b1b';
  ctx.beginPath(); ctx.moveTo(x - 14, GROUND_Y - 135); ctx.lineTo(x + 95, GROUND_Y - 185); ctx.lineTo(x + 204, GROUND_Y - 135); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 54, GROUND_Y - 210); ctx.lineTo(x + 95, GROUND_Y - 260); ctx.lineTo(x + 136, GROUND_Y - 210); ctx.fill();
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(x - 12, GROUND_Y - 138, 214, 6);

  ctx.save();
  ctx.fillStyle = '#fde047'; ctx.shadowColor = '#facc15'; ctx.shadowBlur = 16;
  ctx.fillRect(x + 91, GROUND_Y - 294, 8, 34); ctx.fillRect(x + 81, GROUND_Y - 284, 28, 7);
  ctx.restore();

  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.arc(x + 95, GROUND_Y - 165, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + 22, GROUND_Y - 105, 22, 42); ctx.fillRect(x + 146, GROUND_Y - 105, 22, 42);
  ctx.fillStyle = '#78350f'; ctx.fillRect(x + 71, GROUND_Y - 68, 48, 68);
  ctx.fillStyle = '#fde047'; ctx.fillRect(x + 88, GROUND_Y - 52, 14, 20);
  ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x + 63, GROUND_Y - 6, 64, 6);
}

function drawDecor(wx) {
  const x = wx - cameraX * 0.5;
  if (x < -200 || x > 1150) return;
  ctx.fillStyle = '#9a3412'; ctx.fillRect(x, GROUND_Y - 76, 108, 76);
  ctx.fillStyle = '#451a03';
  ctx.beginPath(); ctx.moveTo(x - 12, GROUND_Y - 76); ctx.lineTo(x + 54, GROUND_Y - 120); ctx.lineTo(x + 120, GROUND_Y - 76); ctx.fill();
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(x - 10, GROUND_Y - 80, 128, 6);
  ctx.fillStyle = '#fde047'; ctx.fillRect(x + 16, GROUND_Y - 54, 24, 24); ctx.fillRect(x + 68, GROUND_Y - 54, 24, 24);

  const tx = x + 180;
  ctx.fillStyle = '#78350f'; ctx.fillRect(tx - 8, GROUND_Y - 20, 16, 20);
  ctx.fillStyle = '#15803d';
  ctx.beginPath(); ctx.moveTo(tx, GROUND_Y - 120); ctx.lineTo(tx - 42, GROUND_Y - 20); ctx.lineTo(tx + 42, GROUND_Y - 20); ctx.fill();
  ctx.fillStyle = '#fde047'; ctx.fillRect(tx - 5, GROUND_Y - 128, 10, 10);

  const fx = x + 330, f = Math.floor(frame / 8) % 2 * 4, h1 = Math.floor(frame / 12) % 2 * 4;
  ctx.fillStyle = '#78350f'; ctx.fillRect(fx - 14, GROUND_Y - 8, 28, 8);
  ctx.fillStyle = '#f97316'; ctx.fillRect(fx - 10, GROUND_Y - 26 - f, 20, 18 + f);
  ctx.fillStyle = '#fde047'; ctx.fillRect(fx - 5, GROUND_Y - 20, 10, 12);
  ctx.fillStyle = '#dc2626'; ctx.fillRect(fx - 38, GROUND_Y - 28 - h1, 16, 20);
  ctx.fillStyle = '#fed7aa'; ctx.fillRect(fx - 36, GROUND_Y - 40 - h1, 12, 12);
  ctx.fillStyle = '#2563eb'; ctx.fillRect(fx + 24, GROUND_Y - 32 + h1, 16, 20);
  ctx.fillStyle = '#fed7aa'; ctx.fillRect(fx + 26, GROUND_Y - 44 + h1, 12, 12);
}

function drawCinemaEnding() {
  const grad = ctx.createLinearGradient(0, 44, 0, 356);
  grad.addColorStop(0, '#27170c');
  grad.addColorStop(1, '#452715');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 960, 400);   

  const windows = "130,250,710,830".split(",").map(Number);

  windows.forEach(wx => {
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath(); ctx.arc(wx, 125, 28, Math.PI, 0); ctx.fill();
    ctx.fillRect(wx - 28, 125, 56, 75);
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
    ctx.strokeRect(wx - 28, 125, 56, 75);
    ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
    ctx.fillRect(wx - 24, 128, 48, 68);
  });

  ctx.fillStyle = '#78350f';
  ctx.fillRect(390, 235, 180, 100);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(380, 228, 200, 12);

  ctx.save();
  ctx.fillStyle = '#fde047';
  ctx.shadowColor = '#facc15';
  ctx.shadowBlur = 22;
  ctx.fillRect(475, 105, 10, 56);
  drawArchText('TÔN VINH ĐỨC CHÚA TRỜI', 480, 225, 152, -Math.PI * 0.78, -Math.PI * 0.22);

  ctx.fillRect(458, 120, 44, 10);
  ctx.restore();

  const drawTreeIn = (tx) => {
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.moveTo(tx, 165); ctx.lineTo(tx - 38, 265); ctx.lineTo(tx + 38, 265); ctx.fill();
    ctx.fillStyle = '#fde047'; ctx.fillRect(tx - 4, 158, 8, 8);
    ctx.fillStyle = Math.floor(frame / 15) % 2 ? '#ef4444' : '#38bdf8';
    ctx.fillRect(tx - 14, 215, 6, 6); ctx.fillRect(tx + 10, 235, 6, 6);
  };
  drawTreeIn(265);
  drawTreeIn(695);

  ctx.fillStyle = '#5c2d16';
  ctx.fillRect(0, 335, 960, 65);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(350, 335, 260, 65);

  const gx = 426, bx = 486, py = 260;
  drawSprite(girlMap, gx, py, 4.6, false);
  drawSprite(boyMap, bx, py + 4, 4.6, true);

  drawNameTag(GIRL_NAME, gx + 34, py - 12, '#fde047');
  drawNameTag(BOY_NAME, bx + 36, py - 8, '#fca5a5');

  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(gx + 52, py + 42, 24, 8);

  const heartY = py - 38 + Math.sin(frame * 0.08) * 5;
  ctx.fillStyle = '#f43f5e';
  ctx.font = 'bold 26px Quicksand, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('♥', 480, heartY);

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, 960, 44);
  ctx.fillRect(0, 356, 960, 44);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 13px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SILENT NIGHT — MERRY CHRISTMAS', 480, 28);

  if (dialogIdx < endingDialogues.length) {
    const line = endingDialogues[dialogIdx];
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.fillRect(110, 266, 740, 82);
    ctx.strokeStyle = line.color;
    ctx.lineWidth = 3;
    ctx.strokeRect(110, 266, 740, 82);

    ctx.fillStyle = line.color;
    ctx.font = 'bold 14px Quicksand, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(line.speaker + ':', 132, 292);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 15px Quicksand, sans-serif';
    ctx.fillText(line.text, 132, 318);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px Quicksand, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Chạm màn hình / Bấm Space để tiếp tục ▼', 834, 338);
  }else {
    drawSharedGift(480, 312);

    if (frame % 16 === 0) {
      const fx = 240 + Math.random() * 480, fy = 75 + Math.random() * 80;
      const cols = ['#fde047', '#f43f5e', '#38bdf8', '#4ade80'];
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        fireworks.push({ x: fx, y: fy, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2, c: cols[i % 4], life: 40 });
      }
    }
    fireworks = fireworks.filter(p => { p.x += p.vx; p.y += p.vy; p.life--; return p.life > 0; });
    fireworks.forEach(p => { ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 4, 4); });
  }

}

function update() {
  if (gameState === 'cinema') {
    if (dialogIdx >= endingDialogues.length) {
      cutscene.timer++;
      if (cutscene.timer === 35) {
        const lootEl = document.getElementById('lootList');
        if (lootEl) {
          lootEl.innerHTML = openedGifts.length
            ? '🎁 Blind Box đã mở: ' + openedGifts.join(' • ')
            : '🎁 Tip: Cụng các hộp [?] trên đường để sưu tầm quà nhé!';
        }
        document.getElementById('winOverlay').classList.remove('hidden');
      }
    }
    return;
  }

  if (gameState === 'cutscene') {
    cutscene.barH = Math.min(44, cutscene.barH + 1.5);
    const churchDoorX = LEVEL_END + 245;
    if (cutscene.step === 0) {
      if (player.y < GROUND_Y - player.h) { player.vy += 0.62; player.y = Math.min(GROUND_Y - player.h, player.y + player.vy); }
      player.left = false; cutscene.boyLeft = true;
      if (cutscene.boyX > player.x + 42) cutscene.boyX -= 2.2;
      else {
        cutscene.step = 1;
        cutscene.timer = 55;
        startBgm('silent');
      }
      if (player.y < GROUND_Y - player.h) { player.vy += 0.62; player.y = Math.min(GROUND_Y - player.h, player.y + player.vy); }
      player.left = false; cutscene.boyLeft = true;
      if (cutscene.boyX > player.x + 42) cutscene.boyX -= 2.2;
      else { cutscene.step = 1; cutscene.timer = 55; sfxWin(); }
    } else if (cutscene.step === 1) {
      cutscene.timer--;
      if (cutscene.timer <= 0) { cutscene.step = 2; cutscene.boyLeft = false; }
    } else if (cutscene.step === 2) {
      player.x += 2.2; cutscene.boyX += 2.2;
      cameraX = Math.min(LEVEL_END - 220, player.x - 280);
      if (player.x >= churchDoorX - 20) cutscene.fade = Math.min(1, cutscene.fade + 0.04);
      if (player.x >= churchDoorX + 10) { gameState = 'cinema'; cutscene.timer = 0; }
    }
    return;
  }

  player.vx = keys.left ? -4.6 : keys.right ? 4.6 : 0;
  if (keys.left) player.left = true;
  if (keys.right) player.left = false;
  if (keys.up && player.grounded) { player.vy = -13.2; player.grounded = false; sfxJump(); }

  player.x = Math.max(10, player.x + player.vx);
  pipes.forEach(p => {
    const py = GROUND_Y - p.h;
    if (player.x + player.w > p.x && player.x < p.x + 60 && player.y + player.h > py) {
      player.x = player.vx > 0 ? p.x - player.w : p.x + 60;
    }
  });

  player.vy += 0.62; player.y += player.vy; player.grounded = false;
  if (player.y + player.h >= GROUND_Y) { player.y = GROUND_Y - player.h; player.vy = 0; player.grounded = true; }

  pipes.forEach(p => {
    const py = GROUND_Y - p.h;
    if (player.x + player.w > p.x + 4 && player.x < p.x + 56 && player.y + player.h >= py && player.y + player.h - player.vy <= py + 8) {
      player.y = py - player.h; player.vy = 0; player.grounded = true;
    }
  });

  blocks.forEach(b => {
    if (player.x + player.w > b.x + 4 && player.x < b.x + b.w - 4 && player.y + player.h > b.y && player.y < b.y + b.h) {
      if (player.vy > 0 && player.y + player.h - player.vy <= b.y + 10) {
        player.y = b.y - player.h; player.vy = 0; player.grounded = true;
      } else if (player.vy < 0 && player.y - player.vy >= b.y + b.h - 10) {
        player.y = b.y + b.h; player.vy = 0;
        if (b.t === 'q' && !b.hit) {
          b.hit = true; popStars.push({ x: b.x + 4, y: b.y - 32, vy: -3 }); stars++; sfxStar();
          const gift = blindBoxPool[Math.floor(Math.random() * blindBoxPool.length)];
          openedGifts.push(gift);
          toast = { text: `Mở Blind Box: ${gift}!`, timer: 140 };
        }
      }
    }
  });

  popStars = popStars.filter(s => { s.y += s.vy; s.vy += 0.2; return s.vy <= 2; });

  enemies.forEach(en => {
    if (!en.alive) return;
    en.x += en.vx;
    if (en.x <= en.min || en.x + en.w >= en.max) en.vx *= -1;
    if (player.x + 8 < en.x + en.w - 4 && player.x + player.w - 8 > en.x + 4 && player.y + 8 < en.y + en.h && player.y + player.h > en.y + 4) {   
              if (player.vy > 0 && player.y + player.h - player.vy <= en.y + 16) {
        en.alive = false; player.vy = -9; stars++; sfxStomp();
      } else {
        gameState = 'lose'; stopBgm(); sfxLose();
        document.getElementById('loseTitle').innerText = `ĐỤNG "${en.lb}" RỒI!`;
        document.getElementById('loseOverlay').classList.remove('hidden');
      }
    }
  });

  if (player.x > cameraX + 340) cameraX = player.x - 340;
  if (player.x >= LEVEL_END) { gameState = 'cutscene'; cutscene.step = 0; cutscene.boyX = LEVEL_END + 115;   if (player.x >= LEVEL_END - 550 && currentSong !== 'silent') {
    startBgm('silent');
    toast = { text: `Tiếng đàn của ${BOY_NAME} vang lên phía trước... ♪`, timer: 130 };
  }
}
}

function draw() {
  if (gameState === 'cinema') { drawCinemaEnding(); return; }

  ctx.fillStyle = '#101d3a'; ctx.fillRect(0, 0, 960, GROUND_Y);
  ctx.fillStyle = '#fef08a'; ctx.fillRect(820, 44, 36, 36);

  for (let i = 0; i < 4; i++) drawDecor(i * 620 + 100);
  drawChurch(LEVEL_END + 180);

  ctx.fillStyle = '#f8fafc';
  snow.forEach(s => { s.y = (s.y + s.vy) % GROUND_Y; ctx.fillRect(s.x, s.y, s.s, s.s); });

  for (let gx = Math.floor(cameraX / 40) * 40; gx < cameraX + 1000; gx += 40) {
    const sx = gx - cameraX;
    ctx.fillStyle = '#f1f5f9'; ctx.fillRect(sx, GROUND_Y, 40, 14);
    ctx.fillStyle = '#9a3412'; ctx.fillRect(sx, GROUND_Y + 14, 40, 58);
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 2; ctx.strokeRect(sx, GROUND_Y + 14, 40, 58);
  }

  blocks.forEach(b => {
    const sx = b.x - cameraX;
    if (sx < -50 || sx > 1010) return;
    ctx.fillStyle = b.t === 'q' ? (b.hit ? '#64748b' : '#f59e0b') : '#b45309';
    ctx.fillRect(sx, b.y, b.w, b.h);
    ctx.strokeStyle = b.t === 'q' ? '#fffbeb' : '#78350f';
    ctx.lineWidth = 3; ctx.strokeRect(sx + 2, b.y + 2, b.w - 4, b.h - 4);
    if (b.t === 'q' && !b.hit) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 20px "Press Start 2P", monospace'; ctx.textAlign = 'left';
      ctx.fillText('?', sx + 11, b.y + 30);
    }
  });

  pipes.forEach(p => {
    const sx = p.x - cameraX, py = GROUND_Y - p.h;
    if (sx < -80 || sx > 1040) return;
    ctx.fillStyle = '#16a34a'; ctx.fillRect(sx + 4, py + 20, 52, p.h - 20);
    ctx.fillStyle = '#22c55e'; ctx.fillRect(sx, py, 60, 20);
    ctx.strokeStyle = '#14532d'; ctx.lineWidth = 3;
    ctx.strokeRect(sx + 4, py + 20, 52, p.h - 20); ctx.strokeRect(sx, py, 60, 20);
  });

  popStars.forEach(st => {
    const sx = st.x - cameraX;
    ctx.fillStyle = '#fde047'; ctx.fillRect(sx + 8, st.y, 16, 16); ctx.fillRect(sx + 4, st.y + 4, 24, 8);
  });

  enemies.forEach(en => {
    if (!en.alive) return;
    const sx = en.x - cameraX;
    if (sx < -80 || sx > 1040) return;
    ctx.fillStyle = '#ef4444'; ctx.fillRect(sx, en.y + 10, en.w, en.h - 10);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(sx + 4, en.y, en.w - 8, 14);
    ctx.fillStyle = '#111827'; ctx.fillRect(sx + 10, en.y + 16, 6, 6); ctx.fillRect(sx + en.w - 16, en.y + 16, 6, 6);
    ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 11px Quicksand, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(en.lb, sx + en.w / 2, en.y - 6);
  });

  const isWalkingEnd = gameState === 'cutscene' && cutscene.step === 2;
  const boyBob = (gameState === 'cutscene' && (cutscene.step === 0 || cutscene.step === 2)) ? Math.sin(frame * 0.35) * 3 : (Math.floor(frame / 14) % 2 * 3);
  const girlBob = ((player.vx !== 0 && player.grounded) || isWalkingEnd) ? Math.sin(frame * 0.35) * 3 : 0;

  const bx = cutscene.boyX - cameraX, gx = player.x - cameraX;
  drawSprite(boyMap, bx, GROUND_Y - 60 + boyBob, 4, cutscene.boyLeft);
  drawSprite(girlMap, gx, player.y + girlBob, 4, player.left);

  drawNameTag(GIRL_NAME, gx + 24, player.y - 10 + girlBob, '#fde047');
  drawNameTag(BOY_NAME, bx + 32, GROUND_Y - 68 + boyBob, '#fca5a5');

  if (gameState === 'cutscene' && cutscene.step >= 1) {
    ctx.fillStyle = '#fed7aa'; ctx.fillRect(gx + 42, player.y + 36 + girlBob, 14, 7);
    ctx.fillStyle = '#f43f5e'; ctx.font = 'bold 20px Quicksand, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('♥', (gx + bx + 64) / 2, player.y - 34 + Math.sin(frame * 0.12) * 4);
  } else {
    ctx.fillStyle = '#f43f5e'; ctx.font = 'bold 18px Quicksand, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('♥', bx + 32, GROUND_Y - 92 + Math.sin(frame * 0.1) * 4);
  }

  if (gameState === 'cutscene') {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 960, cutscene.barH); ctx.fillRect(0, 400 - cutscene.barH, 960, cutscene.barH);
    if (cutscene.fade > 0) { ctx.fillStyle = `rgba(7, 11, 25, ${cutscene.fade})`; ctx.fillRect(0, 0, 960, 400); }
  } else {
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 14px "Press Start 2P", monospace'; ctx.textAlign = 'left';
    ctx.fillText(`SAO: ${stars}`, 22, 34);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`TIẾN ĐỘ: ${Math.min(100, Math.floor((player.x / LEVEL_END) * 100))}%`, 730, 34);
  }

  if (toast.timer > 0) {
    toast.timer--;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'; ctx.fillRect(210, 52, 540, 36);
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.strokeRect(210, 52, 540, 36);
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 14px Quicksand, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(toast.text, 480, 75);
  }
}

function loop() {
  if (gameState === 'start' || gameState === 'lose') return;
  frame++;
  ctx.clearRect(0, 0, 960, 400);
  update(); draw();
  requestAnimationFrame(loop);
}

function advanceDialogue() {
  if (gameState === 'cinema' && dialogIdx < endingDialogues.length) {
    dialogIdx++;
    playTone(520, 0.08, 'triangle', 0.08);
  }
}

canvas.addEventListener('click', advanceDialogue);
canvas.addEventListener('touchstart', e => {
  if (gameState === 'cinema') { e.preventDefault(); advanceDialogue(); }
}, { passive: false });

const mapKey = (code, val) => {
  if (code === 'ArrowLeft' || code === 'KeyA') keys.left = val;
  if (code === 'ArrowRight' || code === 'KeyD') keys.right = val;
  if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') keys.up = val;
};
window.addEventListener('keydown', e => {
  if (['Space', 'ArrowUp'].includes(e.code)) e.preventDefault();
  if (e.code === 'Space' || e.code === 'Enter') advanceDialogue();
  mapKey(e.code, true);
});
window.addEventListener('keyup', e => mapKey(e.code, false));

[['btnLeft', 'left'], ['btnRight', 'right'], ['btnJump', 'up']].forEach(([id, k]) => {
  const el = document.getElementById(id);
  el.addEventListener('touchstart', e => { e.preventDefault(); keys[k] = true; }, { passive: false });
  el.addEventListener('touchend', e => { e.preventDefault(); keys[k] = false; }, { passive: false });
  el.addEventListener('mousedown', () => keys[k] = true);
  el.addEventListener('mouseup', () => keys[k] = false);
});

let storyIdx = 0, charIdx = 0, storyTimer = null;
function typeStory() {
  const el = document.getElementById('storyText');
  if (!el) return;
  if (storyIdx < storyLines.length) {
    const line = storyLines[storyIdx];
    if (charIdx < line.length) {
      el.innerHTML += line.charAt(charIdx++);
      storyTimer = setTimeout(typeStory, 32);
    } else {
      el.innerHTML += '\n\n';
      storyIdx++; charIdx = 0;
      storyTimer = setTimeout(typeStory, 450);
    }
  } else {
    document.getElementById('startBtn')?.classList.remove('hidden');
    document.getElementById('skipBtn')?.classList.add('hidden');
  }
}

function skipStory() {
  if (storyTimer) clearTimeout(storyTimer);
  const el = document.getElementById('storyText');
  if (el) el.innerHTML = storyLines.join('\n\n');
  document.getElementById('startBtn')?.classList.remove('hidden');
  document.getElementById('skipBtn')?.classList.add('hidden');
}

window.addEventListener('load', typeStory);   

function drawArchText(text, cx, cy, radius, startAngle, endAngle) {
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.font = 'bold 20px Quicksand, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = text.split('');
  const step = (endAngle - startAngle) / Math.max(1, chars.length - 1);

  chars.forEach((ch, i) => {
    const angle = startAngle + i * step;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);

    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 3;
    ctx.strokeText(ch, 0, 0);

    ctx.fillStyle = '#dc2626';
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  ctx.restore();
}


function drawSharedGift(cx, cy) {
  const bob = Math.sin(frame * 0.1) * 3;
  const gx = cx - 22, gy = cy - 26 + bob;

  ctx.save();
  ctx.shadowColor = '#fde047';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(gx, gy, 44, 34);

  ctx.fillStyle = '#fde047';
  ctx.fillRect(gx + 18, gy, 8, 34);
  ctx.fillRect(gx, gy + 13, 44, 8);

  ctx.beginPath();
  ctx.arc(gx + 16, gy - 3, 6, 0, Math.PI * 2);
  ctx.arc(gx + 28, gy - 3, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

async function enterFullAndStart() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const endAudio = document.getElementById('bgmEnd');
  if (endAudio) {
    endAudio.play().then(() => {
      endAudio.pause();
      endAudio.currentTime = 0;
    }).catch(() => {});
  }

  try {
    if (document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
    if (screen.orientation && screen.orientation.lock) {
      await screen.orientation.lock('landscape');
    }
  } catch (e) {}

  initGame();
}

