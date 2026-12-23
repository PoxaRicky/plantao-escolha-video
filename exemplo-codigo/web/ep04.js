// Plantão da Madrugada — EPISÓDIO 2 INTERFONE (88.2s, 1080x1920) - motor ep1 aprovado
// Arte flat vetorial, contorno escuro grosso, cenário mais claro, personagem ~28-30% da altura,
// legenda palavra por palavra completa (ep01_timeline.json), 9 beats com cortes duros.

const W = 1080, H = 1920;
const FPS = 30;
const INK = '#161622';
const FLOOR_Y = 1248; // 65% cenário superior, 35% chão liso inferior

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

let TIMELINE = null;

// ---------- Math & Easing ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
function easeOutBack(t) {
  const c1 = 1.70158, c3 = c1 + 1;
  const x = clamp(t, 0, 1);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}
function popScale(tLocal, dur = 0.26) {
  if (tLocal < 0) return 0;
  if (tLocal < dur) return easeOutBack(tLocal / dur);
  return 1;
}

// ---------- Drawing Primitives ----------
function rrect(g, x, y, w, h, r, fill, stroke = INK, lw = 6) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke && lw > 0) {
    g.lineWidth = lw;
    g.strokeStyle = stroke;
    g.lineJoin = 'round';
    g.stroke();
  }
}

function drawText(g, txt, x, y, size, color = '#ffffff', stroke = INK, lw = 12, align = 'center', font = 'MontserratBlack') {
  g.save();
  g.font = `900 ${size}px '${font}', sans-serif`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.miterLimit = 2;
  if (stroke && lw > 0) {
    g.lineWidth = lw;
    g.strokeStyle = stroke;
    g.strokeText(txt, x, y);
  }
  g.fillStyle = color;
  g.fillText(txt, x, y);
  g.restore();
}

function drawLimb(g, x1, y1, x2, y2, w1, w2, col, shadeCol, outline = 8) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx);
  g.save();
  g.translate(x1, y1);
  g.rotate(ang);
  g.beginPath();
  g.moveTo(0, -w1 / 2);
  g.lineTo(len, -w2 / 2);
  g.arc(len, 0, w2 / 2, -Math.PI / 2, Math.PI / 2);
  g.lineTo(0, w1 / 2);
  g.arc(0, 0, w1 / 2, Math.PI / 2, -Math.PI / 2);
  g.closePath();
  g.fillStyle = col;
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = shadeCol;
  g.fillRect(-w1, 3, len + w1 + w2, Math.max(w1, w2));
  g.restore();
  g.lineWidth = outline;
  g.strokeStyle = INK;
  g.lineJoin = 'round';
  g.stroke();
  g.restore();
}

// ---------- CHARACTER 1: RAFA (Big Head, Volumetric Body, Yellow Jacket, ~28-30% height) ----------
function drawRafa(g, cx, footY, heightPx, opts = {}) {
  const {
    walkPhase = 0,
    isWalking = false,
    isRunning = false,
    facing = 1,
    frontView = false,
    pose = 'walk', // 'walk' | 'rule' | 'alert' | 'talk' | 'shock' | 'intercom' | 'down'
    blink = false,
    mouthOpen = false,
    flashlightOn = true,
    flashlightAngle = 0, // radians, positive tilts down (e.g., toward wet footprints!)
  } = opts;

  const s = heightPx / 620;
  const moving = isWalking || isRunning;
  const strideAmp = isRunning ? 1.30 : 1.0;
  const phi = walkPhase * Math.PI * 2;
  // Forward walk biomechanics (facing = +1 right):
  // Swing phase (sin > 0) = foot lifted & moving FORWARD (-x -> +x), knee bends FORWARD (+x).
  // Stance phase (sin <= 0) = foot planted on ground pushing BACKWARD (+x -> -x).
  const rx = moving ? -Math.cos(phi) : 0;            // Front (right) leg fore-aft
  const rLift = moving ? Math.max(0, Math.sin(phi)) : 0;
  const lx = moving ? Math.cos(phi) : 0;             // Back (left) leg fore-aft (opposite)
  const lLift = moving ? Math.max(0, -Math.sin(phi)) : 0;
  const bob = moving ? Math.abs(Math.sin(phi)) * (isRunning ? -18 : -11) : 0;

  g.save();
  g.translate(cx, footY);
  g.scale(s * (frontView ? 1 : facing), s);

  // Ground oval shadow
  g.fillStyle = 'rgba(22, 22, 34, 0.26)';
  g.beginPath();
  g.ellipse(0, 6, 98, 22, 0, 0, Math.PI * 2);
  g.fill();

  const hipY = -205 + bob;
  const shY = -375 + bob;

  if (frontView) {
    // Front-facing Rafa (Beat 9 looking at camera)
    drawLimb(g, -30, hipY, -34, -108, 46, 40, '#27364d', '#1c283b', 8);
    drawLimb(g, -34, -108, -38, -22, 38, 34, '#27364d', '#1c283b', 8);
    drawLimb(g, 30, hipY, 34, -108, 46, 40, '#27364d', '#1c283b', 8);
    drawLimb(g, 34, -108, 38, -22, 38, 34, '#27364d', '#1c283b', 8);
    rrect(g, -74, -36, 68, 36, 16, '#1e2433', INK, 8);
    rrect(g, 6, -36, 68, 36, 16, '#1e2433', INK, 8);

    drawLimb(g, -64, shY + 18, -94, shY + 95, 38, 32, '#facc15', '#eab308', 8);
    drawLimb(g, -94, shY + 95, -72, shY + 158, 32, 28, '#facc15', '#eab308', 8);
    g.beginPath(); g.arc(-68, shY + 166, 20, 0, Math.PI * 2);
    g.fillStyle = '#f7caa4'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();

    drawLimb(g, 64, shY + 18, 92, shY + 96, 38, 32, '#facc15', '#eab308', 8);
    drawLimb(g, 92, shY + 96, 86, shY + 162, 32, 28, '#facc15', '#eab308', 8);
    rrect(g, 66, shY + 156, 48, 26, 8, '#263245', INK, 6);
    rrect(g, 108, shY + 152, 16, 34, 6, '#facc15', INK, 6);
    g.beginPath(); g.arc(82, shY + 168, 20, 0, Math.PI * 2);
    g.fillStyle = '#f7caa4'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();

    const torso = () => {
      g.beginPath();
      g.moveTo(-66, shY + 8);
      g.quadraticCurveTo(0, shY - 14, 66, shY + 8);
      g.lineTo(58, hipY + 14);
      g.quadraticCurveTo(0, hipY + 26, -58, hipY + 14);
      g.closePath();
    };
    g.save();
    torso(); g.fillStyle = '#facc15'; g.fill();
    g.save(); g.clip();
    g.fillStyle = '#eab308'; g.fillRect(-75, shY - 20, 36, 230);
    g.fillStyle = '#1e293b'; g.fillRect(-75, shY - 14, 150, 36);
    g.fillStyle = '#f1f5f9'; g.fillRect(-70, shY + 96, 140, 18); g.fillRect(-70, shY + 128, 140, 14);
    g.strokeStyle = '#1e293b'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(0, shY + 16); g.lineTo(0, hipY + 20); g.stroke();
    rrect(g, 18, shY + 42, 24, 28, 6, '#1e293b', INK, 4);
    g.fillStyle = '#fde047'; g.beginPath(); g.arc(30, shY + 56, 6, 0, Math.PI * 2); g.fill();
    g.restore();
    torso(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    g.restore();

    rrect(g, -60, hipY - 10, 120, 26, 8, '#1e2433', INK, 7);
    rrect(g, -15, hipY - 12, 30, 30, 6, '#cbd5e1', INK, 6);
    rrect(g, -20, shY - 30, 40, 36, 10, '#e8b38a', INK, 7);

    const hy = shY - 118;
    g.beginPath(); g.ellipse(-88, hy + 10, 16, 22, 0, 0, Math.PI * 2);
    g.fillStyle = '#e8b38a'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.ellipse(88, hy + 10, 16, 22, 0, 0, Math.PI * 2);
    g.fillStyle = '#f7caa4'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();

    g.save();
    g.beginPath(); g.ellipse(0, hy, 86, 92, 0, 0, Math.PI * 2);
    g.fillStyle = '#f7caa4'; g.fill();
    g.save(); g.clip();
    g.fillStyle = '#e8b38a';
    g.beginPath(); g.ellipse(-48, hy + 12, 56, 98, 0, 0, Math.PI * 2); g.fill();
    g.restore();
    g.beginPath(); g.ellipse(0, hy, 86, 92, 0, 0, Math.PI * 2);
    g.lineWidth = 8.5; g.strokeStyle = INK; g.stroke();
    g.restore();

    g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-48, hy - 30); g.quadraticCurveTo(-28, hy - 40, -12, hy - 30); g.stroke();
    g.beginPath(); g.moveTo(12, hy - 34); g.quadraticCurveTo(30, hy - 44, 48, hy - 30); g.stroke();

    for (const ex of [-28, 28]) {
      g.beginPath(); g.ellipse(ex, hy - 2, 16, 19, 0, 0, Math.PI * 2);
      g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(ex, hy - 1, 8, 0, Math.PI * 2);
      g.fillStyle = INK; g.fill();
      g.beginPath(); g.arc(ex + 3, hy - 5, 3, 0, Math.PI * 2);
      g.fillStyle = '#ffffff'; g.fill();
    }
    g.strokeStyle = '#b97f56'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-2, hy + 10); g.lineTo(4, hy + 22); g.lineTo(-4, hy + 24); g.stroke();
    if (mouthOpen) {
      g.beginPath(); g.ellipse(0, hy + 46, 20, 16, 0, 0, Math.PI * 2);
      g.fillStyle = '#991b1b'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#ffffff'; g.fillRect(-14, hy + 34, 28, 7);
    } else {
      g.strokeStyle = INK; g.lineWidth = 7;
      g.beginPath(); g.moveTo(-22, hy + 46); g.quadraticCurveTo(0, hy + 38, 24, hy + 48); g.stroke();
    }

    g.save();
    g.translate(0, hy - 52);
    g.beginPath(); g.arc(0, 10, 88, Math.PI, 0); g.closePath();
    g.fillStyle = '#24344d'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.ellipse(0, 14, 92, 18, 0, 0, Math.PI); g.quadraticCurveTo(0, 4, -92, 14);
    g.fillStyle = '#151f30'; g.fill(); g.lineWidth = 7.5; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.arc(0, -24, 16, 0, Math.PI * 2);
    g.fillStyle = '#facc15'; g.fill(); g.lineWidth = 5.5; g.strokeStyle = INK; g.stroke();
    g.restore();

    g.restore();
    return;
  }

  // --- 3/4 SIDE VIEW RAFA (Forward walk: knee bends FORWARD +x, arms oppose legs!) ---
  const bHipX = -16;
  const bFootX = moving ? (-10 + lx * 74 * strideAmp) : -20;
  const bFootY = moving ? (-18 - lLift * 30 * strideAmp) : -18;
  const bKneeX = moving ? ((bHipX + bFootX) * 0.5 + (24 + lLift * 36) * strideAmp) : -14;
  const bKneeY = moving ? (-112 + bob - lLift * 24 * strideAmp) : -108;
  drawLimb(g, bHipX, hipY, bKneeX, bKneeY, 46, 40, '#1e293b', '#131b29', 8);
  drawLimb(g, bKneeX, bKneeY, bFootX, bFootY, 38, 34, '#1e293b', '#131b29', 8);
  rrect(g, bFootX - 24, bFootY - 16, 76, 36, 16, '#1e2433', INK, 8);

  // Back arm (Left arm) swings in OPPOSITION to back leg -> WITH rx (forward when front leg is forward!)
  let bElbX = moving ? (-22 + rx * 34 * strideAmp) : -32;
  let bElbY = shY + 78;
  let bHndX = moving ? (-6 + rx * 64 * strideAmp) : -24;
  let bHndY = shY + (moving ? (146 - Math.abs(rx) * 18) : 148);
  if (pose === 'rule') { bElbX = 28; bElbY = shY + 42; bHndX = 78; bHndY = shY - 22; }
  else if (pose === 'talk' && !moving) { bElbX = -46; bElbY = shY + 70; bHndX = -12; bHndY = shY + 102; }
  else if (pose === 'shock') { bElbX = -56; bElbY = shY + 52; bHndX = -42; bHndY = shY - 8; }
  else if (pose === 'intercom') { bElbX = 36; bElbY = shY + 48; bHndX = 96; bHndY = shY + 8; }
  drawLimb(g, -28, shY + 14, bElbX, bElbY, 36, 30, '#eab308', '#ca8a04', 8);
  drawLimb(g, bElbX, bElbY, bHndX, bHndY, 30, 26, '#eab308', '#ca8a04', 8);
  g.beginPath(); g.arc(bHndX, bHndY + 4, 19, 0, Math.PI * 2);
  g.fillStyle = '#eab68d'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();

  // Front leg (Right leg) — knee always bends FORWARD (+x)!
  const fHipX = 16;
  const fFootX = moving ? (10 + rx * 76 * strideAmp) : 20;
  const fFootY = moving ? (-18 - rLift * 30 * strideAmp) : -18;
  const fKneeX = moving ? ((fHipX + fFootX) * 0.5 + (24 + rLift * 36) * strideAmp) : 24;
  const fKneeY = moving ? (-112 + bob - rLift * 24 * strideAmp) : -108;
  drawLimb(g, fHipX, hipY, fKneeX, fKneeY, 48, 42, '#2c3d55', '#1b2738', 8);
  drawLimb(g, fKneeX, fKneeY, fFootX, fFootY, 40, 36, '#2c3d55', '#1b2738', 8);
  rrect(g, fFootX - 24, fFootY - 16, 78, 36, 16, '#1e2433', INK, 8);

  // Torso
  const drawTorsoPath = () => {
    g.beginPath();
    g.moveTo(-60, shY + 8);
    g.quadraticCurveTo(0, shY - 12, 64, shY + 10);
    g.lineTo(56, hipY + 14);
    g.quadraticCurveTo(0, hipY + 26, -56, hipY + 12);
    g.closePath();
  };
  g.save();
  drawTorsoPath(); g.fillStyle = '#facc15'; g.fill();
  g.save(); g.clip();
  g.fillStyle = '#eab308'; g.fillRect(-70, shY - 20, 48, 220);
  g.fillStyle = '#1e293b'; g.fillRect(-70, shY - 14, 145, 36);
  g.fillStyle = '#f1f5f9'; g.fillRect(-68, shY + 94, 136, 18); g.fillRect(-68, shY + 126, 136, 14);
  g.strokeStyle = '#94a3b8'; g.lineWidth = 2.5; g.strokeRect(-68, shY + 94, 136, 18);
  g.strokeStyle = '#1e293b'; g.lineWidth = 5.5;
  g.beginPath(); g.moveTo(14, shY + 16); g.lineTo(14, hipY + 20); g.stroke();
  rrect(g, 26, shY + 42, 24, 28, 6, '#1e293b', INK, 4);
  g.fillStyle = '#fde047'; g.beginPath(); g.arc(38, shY + 56, 6, 0, Math.PI * 2); g.fill();
  g.restore();
  drawTorsoPath(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.restore();

  // Belt + walkie-talkie
  rrect(g, -58, hipY - 10, 116, 26, 8, '#1e2433', INK, 7);
  rrect(g, 4, hipY - 12, 28, 30, 5, '#cbd5e1', INK, 5.5);
  rrect(g, -66, hipY - 28, 26, 46, 6, '#24344d', INK, 5.5);
  g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-54, hipY - 28); g.lineTo(-58, hipY - 66); g.stroke();

  // Neck & Big Head
  rrect(g, -20, shY - 30, 40, 34, 10, '#e8b38a', INK, 7);
  const hx = 6, hy = shY - 114;
  g.beginPath(); g.ellipse(hx - 82, hy + 10, 15, 22, 0, 0, Math.PI * 2);
  g.fillStyle = '#e8b38a'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();

  g.save();
  g.beginPath(); g.ellipse(hx, hy, 82, 88, 0, 0, Math.PI * 2);
  g.fillStyle = '#f7caa4'; g.fill();
  g.save(); g.clip();
  g.fillStyle = '#e8b38a';
  g.beginPath(); g.ellipse(hx - 44, hy + 12, 54, 94, 0, 0, Math.PI * 2); g.fill();
  g.restore();
  g.beginPath(); g.ellipse(hx, hy, 82, 88, 0, 0, Math.PI * 2);
  g.lineWidth = 8.5; g.strokeStyle = INK; g.stroke();
  g.restore();

  const fx = hx + 22;
  g.strokeStyle = INK; g.lineWidth = 7.5; g.lineCap = 'round';
  const browLift = (pose === 'alert' || pose === 'shock') ? -12 : 0;
  g.beginPath(); g.moveTo(fx - 40, hy - 26 + browLift); g.lineTo(fx - 10, hy - 30 + browLift); g.stroke();
  g.beginPath(); g.moveTo(fx + 10, hy - 30 + browLift); g.lineTo(fx + 38, hy - 24 + browLift); g.stroke();

  if (blink) {
    g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(fx - 38, hy - 2); g.lineTo(fx - 10, hy - 2); g.stroke();
    g.beginPath(); g.moveTo(fx + 10, hy - 2); g.lineTo(fx + 38, hy - 2); g.stroke();
  } else {
    const eyeR = pose === 'shock' ? 17 : 14;
    const pupilR = pose === 'shock' ? 5.5 : 7;
    for (const ex of [fx - 22, fx + 22]) {
      g.beginPath(); g.ellipse(ex, hy - 2, eyeR, eyeR + 3, 0, 0, Math.PI * 2);
      g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 5.5; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(ex + 4, hy - 2 + (pose === 'down' ? 4 : 0), pupilR, 0, Math.PI * 2);
      g.fillStyle = INK; g.fill();
      g.beginPath(); g.arc(ex + 6, hy - 6, 2.8, 0, Math.PI * 2);
      g.fillStyle = '#ffffff'; g.fill();
    }
  }
  g.strokeStyle = '#b97f56'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(fx + 4, hy + 8); g.lineTo(fx + 13, hy + 20); g.lineTo(fx + 2, hy + 23); g.stroke();

  // Mouth (STRICT: ONLY open when mouthOpen === true!)
  if (mouthOpen) {
    g.beginPath(); g.ellipse(fx + 4, hy + 44, 19, 15, 0, 0, Math.PI * 2);
    g.fillStyle = '#991b1b'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#ffffff'; g.fillRect(fx - 10, hy + 32, 28, 7);
  } else if (pose === 'alert' || pose === 'shock' || pose === 'down' || pose === 'intercom') {
    g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(fx - 16, hy + 46); g.quadraticCurveTo(fx + 4, hy + 36, fx + 22, hy + 46); g.stroke();
  } else {
    g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(fx - 16, hy + 43); g.lineTo(fx + 20, hy + 43); g.stroke();
  }

  // Cap
  g.save();
  g.translate(hx, hy - 48);
  g.beginPath(); g.arc(0, 8, 84, Math.PI, 0); g.closePath();
  g.fillStyle = '#24344d'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.beginPath();
  g.moveTo(-78, 6); g.quadraticCurveTo(32, -8, 118, 12); g.lineTo(104, 30); g.quadraticCurveTo(16, 18, -78, 18); g.closePath();
  g.fillStyle = '#151f30'; g.fill(); g.lineWidth = 7.5; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(24, -22, 15, 0, Math.PI * 2);
  g.fillStyle = '#facc15'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.restore();

  // Front arm (Right arm holding flashlight) swings in OPPOSITION to front leg (-rx)!
  let fElbX = moving ? (16 - rx * 28 * strideAmp) : 18;
  let fElbY = shY + 80;
  let fHndX = moving ? (56 - rx * 42 * strideAmp) : 88;
  let fHndY = moving ? (shY + 122) : (pose === 'down' ? shY + 148 : shY + 96);
  if (pose === 'intercom') { fElbX = 32; fElbY = shY + 72; fHndX = 96; fHndY = shY + 52; }
  drawLimb(g, 24, shY + 16, fElbX, fElbY, 38, 32, '#facc15', '#eab308', 8);
  drawLimb(g, fElbX, fElbY, fHndX, fHndY, 32, 27, '#facc15', '#eab308', 8);

  if (pose !== 'intercom') {
    g.save();
    g.translate(fHndX, fHndY);
    g.rotate(flashlightAngle);
    if (flashlightOn) {
      const bGrad = g.createLinearGradient(38, 0, 420, 0);
      bGrad.addColorStop(0, 'rgba(254, 240, 138, 0.50)');
      bGrad.addColorStop(1, 'rgba(254, 240, 138, 0.0)');
      g.fillStyle = bGrad;
      g.beginPath();
      g.moveTo(38, -12); g.lineTo(430, -145); g.lineTo(430, 125); g.lineTo(38, 12); g.closePath();
      g.fill();
    }
    rrect(g, -10, -15, 56, 30, 8, '#24344d', INK, 6.5);
    rrect(g, 40, -20, 18, 40, 6, '#facc15', INK, 6);
    g.restore();
  }
  g.beginPath(); g.arc(fHndX + 8, fHndY + 2, 20, 0, Math.PI * 2);
  g.fillStyle = '#f7caa4'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();

  g.restore();
}

// ---------- CHARACTER 2: MENINA (Outside Behind Glass, Pajamas + Plush Bunny) ----------
// expr: 'worried' | 'creepySmile' (Beats 6-7 & 9: smiling WITHOUT blinking!)
function drawMenina(g, cx, footY, heightPx, opts = {}) {
  const {
    knockBump = 0,
    blink = false,
    mouthOpen = false,
    expr = 'worried',
    pose = 'knock', // knock|hug|ears|point|write|hand
    headShake = 0,
    tearPhase = -1,
  } = opts;

  const s = heightPx / 560;
  g.save();
  g.translate(cx, footY);
  g.scale(s, s);

  g.fillStyle = 'rgba(15, 23, 42, 0.28)';
  g.beginPath(); g.ellipse(0, 4, 78, 16, 0, 0, Math.PI * 2); g.fill();

  const hipY = -170, shY = -315;
  drawLimb(g, -24, hipY, -26, -24, 38, 34, '#93c5fd', '#60a5fa', 7.5);
  drawLimb(g, 24, hipY, 26, -24, 38, 34, '#93c5fd', '#60a5fa', 7.5);
  rrect(g, -54, -32, 50, 30, 14, '#f472b6', INK, 7);
  rrect(g, 4, -32, 50, 30, 14, '#f472b6', INK, 7);

  g.beginPath(); g.ellipse(0, shY - 96, 94, 98, 0, 0, Math.PI * 2);
  g.fillStyle = '#5c4033'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();

  g.beginPath();
  g.moveTo(-54, shY + 6); g.quadraticCurveTo(0, shY - 12, 54, shY + 6);
  g.lineTo(62, hipY + 18); g.quadraticCurveTo(0, hipY + 26, -62, hipY + 18); g.closePath();
  g.fillStyle = '#bfdbfe'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.moveTo(-22, shY + 4); g.lineTo(0, shY + 26); g.lineTo(22, shY + 4); g.closePath();
  g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  for (const by of [shY + 48, shY + 84, shY + 120]) {
    g.beginPath(); g.arc(0, by, 7, 0, Math.PI * 2);
    g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  }

  const drawBunny = (bx, by, bs = 1) => {
    g.save(); g.translate(bx, by); g.scale(bs, bs);
    g.beginPath(); g.ellipse(-10, -48, 10, 28, -0.15, 0, Math.PI * 2);
    g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.ellipse(10, -48, 10, 28, 0.15, 0, Math.PI * 2);
    g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.ellipse(0, 14, 24, 30, 0, 0, Math.PI * 2);
    g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.arc(0, -16, 22, 0, Math.PI * 2);
    g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK;
    g.beginPath(); g.arc(-7, -18, 3.5, 0, Math.PI * 2); g.arc(7, -18, 3.5, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  const drawPalm = (px, py, ps = 1) => {
    g.save(); g.translate(px, py); g.scale(ps, ps);
    for (const [fx, fy] of [[-14, -18], [-5, -24], [5, -24], [14, -18], [20, -4]]) {
      g.beginPath(); g.ellipse(fx, fy, 6, 12, 0, 0, Math.PI * 2);
      g.fillStyle = '#fce0cc'; g.fill(); g.lineWidth = 4.5; g.strokeStyle = INK; g.stroke();
    }
    g.beginPath(); g.arc(0, 0, 20, 0, Math.PI * 2);
    g.fillStyle = '#fce0cc'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.restore();
  };

  if (pose === 'ears') {
    // tapa os ouvidos, coelhinho preso no peito
    drawBunny(0, shY + 118, 0.92);
    drawLimb(g, -48, shY + 18, -96, shY - 30, 30, 26, '#bfdbfe', '#93c5fd', 7.5);
    drawLimb(g, -96, shY - 30, -82, shY - 96, 26, 22, '#bfdbfe', '#93c5fd', 7.5);
    drawPalm(-80, shY - 104, 0.95);
    drawLimb(g, 48, shY + 18, 96, shY - 30, 30, 26, '#bfdbfe', '#93c5fd', 7.5);
    drawLimb(g, 96, shY - 30, 82, shY - 96, 26, 22, '#bfdbfe', '#93c5fd', 7.5);
    drawPalm(80, shY - 104, 0.95);
  } else if (pose === 'hug') {
    drawLimb(g, 48, shY + 18, 40, shY + 104, 30, 26, '#bfdbfe', '#93c5fd', 7.5);
    drawLimb(g, -48, shY + 18, -40, shY + 104, 30, 26, '#bfdbfe', '#93c5fd', 7.5);
    drawBunny(0, shY + 112, 1.0);
    drawPalm(-34, shY + 128, 0.8);
    drawPalm(34, shY + 128, 0.8);
  } else if (pose === 'point') {
    // aponta pro interfone (esquerda) balancando a cabeca
    drawLimb(g, 48, shY + 18, 66, shY + 95, 30, 26, '#bfdbfe', '#93c5fd', 7.5);
    drawBunny(68, shY + 106, 1.0);
    drawLimb(g, -48, shY + 18, -118, shY + 6, 30, 26, '#bfdbfe', '#93c5fd', 7.5);
    drawLimb(g, -118, shY + 6, -168, shY - 6, 26, 22, '#bfdbfe', '#93c5fd', 7.5);
    g.save(); g.translate(-176, shY - 8);
    g.beginPath(); g.arc(0, 0, 17, 0, Math.PI * 2);
    g.fillStyle = '#fce0cc'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    rrect(g, -46, -7, 34, 14, 7, '#fce0cc', INK, 5);
    g.restore();
  } else if (pose === 'write' || pose === 'hand') {
    drawLimb(g, 48, shY + 18, 66, shY + 95, 30, 26, '#bfdbfe', '#93c5fd', 7.5);
    drawBunny(68, shY + 106, 1.0);
    drawLimb(g, -48, shY + 18, -100, shY - 40, 30, 26, '#bfdbfe', '#93c5fd', 7.5);
    drawLimb(g, -100, shY - 40, -128, shY - 108, 26, 22, '#bfdbfe', '#93c5fd', 7.5);
    drawPalm(-132, shY - 122, pose === 'hand' ? 1.45 : 1.05);
  } else {
    // knock (padrao ep1)
    drawLimb(g, 48, shY + 18, 66, shY + 95, 30, 26, '#bfdbfe', '#93c5fd', 7.5);
    drawBunny(68, shY + 106, 1.0);
    const kOff = knockBump * 14;
    drawLimb(g, -48, shY + 18, -94, shY + 42, 30, 26, '#bfdbfe', '#93c5fd', 7.5);
    drawLimb(g, -94, shY + 42, -118 - kOff, shY - 22 - kOff * 0.5, 26, 22, '#bfdbfe', '#93c5fd', 7.5);
    drawPalm(-124 - kOff, shY - 34 - kOff * 0.5, 1.0);
  }

  // Neck & Big Head (headShake balanca a cabeca)
  g.save(); g.translate(headShake * 15, 0);
  rrect(g, -16, shY - 26, 32, 30, 8, '#f0cbb0', INK, 6.5);
  const hy = shY - 102;
  g.beginPath(); g.ellipse(0, hy, 78, 82, 0, 0, Math.PI * 2);
  g.fillStyle = '#fce0cc'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();

  g.beginPath();
  g.arc(0, hy - 8, 80, Math.PI * 1.05, Math.PI * 1.95);
  g.lineTo(54, hy - 22); g.quadraticCurveTo(0, hy - 34, -56, hy - 22); g.closePath();
  g.fillStyle = '#5c4033'; g.fill(); g.lineWidth = 7.5; g.strokeStyle = INK; g.stroke();
  rrect(g, 22, hy - 54, 30, 12, 6, '#f472b6', INK, 4.5);

  // Eyebrows
  g.strokeStyle = INK; g.lineWidth = 6.5; g.lineCap = 'round';
  if (expr === 'creepySmile') {
    g.beginPath(); g.moveTo(-44, hy - 24); g.lineTo(-14, hy - 24); g.stroke();
    g.beginPath(); g.moveTo(14, hy - 24); g.lineTo(44, hy - 24); g.stroke();
  } else {
    g.beginPath(); g.moveTo(-42, hy - 14); g.lineTo(-14, hy - 24); g.stroke();
    g.beginPath(); g.moveTo(14, hy - 24); g.lineTo(42, hy - 14); g.stroke();
  }

  // Eyes (in creepySmile mode: WIDE OPEN, NEVER BLINKING!)
  if (blink && expr !== 'creepySmile') {
    g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-40, hy + 2); g.lineTo(-14, hy + 2); g.stroke();
    g.beginPath(); g.moveTo(14, hy + 2); g.lineTo(40, hy + 2); g.stroke();
  } else {
    const r = expr === 'creepySmile' ? 17 : 15;
    const pr = expr === 'creepySmile' ? 5.5 : 7;
    for (const ex of [-26, 26]) {
      g.beginPath(); g.ellipse(ex, hy + 2, r, r + 2, 0, 0, Math.PI * 2);
      g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 5.5; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(ex - 1, hy + 2, pr, 0, Math.PI * 2);
      g.fillStyle = INK; g.fill();
      g.beginPath(); g.arc(ex + 1, hy - 2, 2.5, 0, Math.PI * 2);
      g.fillStyle = '#ffffff'; g.fill();
    }
  }

  // Mouth (STRICT: only open when speaking!)
  if (mouthOpen) {
    g.beginPath(); g.ellipse(0, hy + 42, 16, 13, 0, 0, Math.PI * 2);
    g.fillStyle = '#991b1b'; g.fill(); g.lineWidth = 5.5; g.strokeStyle = INK; g.stroke();
  } else if (expr === 'creepySmile') {
    // Eerie wide static smile!
    g.strokeStyle = INK; g.lineWidth = 6.5;
    g.beginPath(); g.moveTo(-34, hy + 34); g.quadraticCurveTo(0, hy + 62, 34, hy + 34); g.stroke();
  } else {
    g.strokeStyle = INK; g.lineWidth = 6.5;
    g.beginPath(); g.moveTo(-16, hy + 42); g.quadraticCurveTo(0, hy + 32, 16, hy + 42); g.stroke();
  }
  if (tearPhase >= 0) {
    for (const ex of [-26, 26]) {
      const ty = hy + 22 + tearPhase * 52;
      g.beginPath();
      g.moveTo(ex, ty - 14);
      g.quadraticCurveTo(ex + 11, ty + 6, ex, ty + 14);
      g.quadraticCurveTo(ex - 11, ty + 6, ex, ty - 14);
      g.fillStyle = '#38bdf8'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    }
  }
  g.restore(); // headShake
  g.restore();
}

// ---------- BRIGHTER LIGHT-FLAT MALL CORRIDOR SCENERY ----------
function drawStorefront(g, x, w, name, signColor, signTextColor = '#ffffff') {
  const topY = 390, h = FLOOR_Y - topY;
  rrect(g, x, topY, w, h, 8, '#dce5f0', INK, 7);
  rrect(g, x + 14, topY + 14, w - 28, 108, 12, signColor, INK, 6);
  const signStroke = signTextColor === '#ffffff' ? INK : null;
  drawText(g, name, x + w / 2, topY + 70, 44, signTextColor, signStroke, signStroke ? 7 : 0);

  const sx = x + 18, sy = topY + 138, sw = w - 36, sh = h - 154;
  rrect(g, sx, sy, sw, sh, 6, '#b4c6db', INK, 6);
  g.save();
  g.beginPath(); g.rect(sx + 3, sy + 3, sw - 6, sh - 6); g.clip();
  for (let yy = sy + 28; yy < sy + sh; yy += 30) {
    g.fillStyle = (Math.floor(yy / 30) % 2 === 0) ? '#c9d7e8' : '#bacbe0';
    g.fillRect(sx, yy - 28, sw, 28);
    g.strokeStyle = '#7c92ad'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(sx, yy); g.lineTo(sx + sw, yy); g.stroke();
  }
  g.strokeStyle = '#64748b'; g.lineWidth = 4;
  g.beginPath();
  g.moveTo(sx + sw * 0.33, sy); g.lineTo(sx + sw * 0.33, sy + sh);
  g.moveTo(sx + sw * 0.66, sy); g.lineTo(sx + sw * 0.66, sy + sh);
  g.stroke();
  g.fillStyle = '#52637a'; g.fillRect(sx, sy + sh - 34, sw, 34);
  g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(sx, sy + sh - 34, sw, 34);
  rrect(g, sx + sw / 2 - 14, sy + sh - 28, 28, 22, 5, '#facc15', INK, 4);
  g.restore();
}

function drawPottedPlant(g, cx, baseY, scale = 1) {
  g.save();
  g.translate(cx, baseY);
  g.scale(scale, scale);
  g.fillStyle = 'rgba(22, 22, 34, 0.20)';
  g.beginPath(); g.ellipse(0, 6, 62, 14, 0, 0, Math.PI * 2); g.fill();
  const leaves = [
    [-38, -148, -0.55, 22, 62, '#22c55e'],
    [38, -148, 0.55, 22, 62, '#16a34a'],
    [-20, -178, -0.25, 24, 72, '#4ade80'],
    [22, -174, 0.28, 24, 68, '#22c55e'],
    [0, -195, 0, 26, 76, '#4ade80'],
  ];
  for (const [lx, ly, rot, rx, ry, col] of leaves) {
    g.save(); g.translate(lx, ly); g.rotate(rot);
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.restore();
  }
  g.beginPath(); g.moveTo(-48, -110); g.lineTo(48, -110); g.lineTo(36, 0); g.lineTo(-36, 0); g.closePath();
  g.fillStyle = '#ea580c'; g.fill(); g.lineWidth = 6.5; g.strokeStyle = INK; g.stroke();
  rrect(g, -56, -126, 112, 24, 8, '#f97316', INK, 6.5);
  g.restore();
}

function drawBench(g, x, baseY, w = 230) {
  g.save();
  g.translate(x, baseY);
  g.fillStyle = 'rgba(22, 22, 34, 0.18)';
  g.beginPath(); g.ellipse(w / 2, 6, w * 0.52, 14, 0, 0, Math.PI * 2); g.fill();
  rrect(g, 20, -68, 18, 68, 5, '#475569', INK, 5.5);
  rrect(g, w - 38, -68, 18, 68, 5, '#475569', INK, 5.5);
  rrect(g, 0, -92, w, 24, 8, '#d97706', INK, 6);
  rrect(g, 0, -124, w, 22, 8, '#f59e0b', INK, 6);
  g.restore();
}

// Wet footprints on the floor INSIDE the mall (Beat 6 & Beat 7!)
function drawWetFootprints(g, startX, baseY) {
  g.save();
  const prints = [
    { x: startX, y: baseY + 26, rot: -0.15, s: 0.92 },
    { x: startX - 75, y: baseY + 62, rot: 0.12, s: 0.98 },
    { x: startX - 155, y: baseY + 34, rot: -0.12, s: 1.04 },
    { x: startX - 235, y: baseY + 78, rot: 0.10, s: 1.10 },
    { x: startX - 315, y: baseY + 46, rot: -0.08, s: 1.15 },
  ];
  for (const p of prints) {
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.rot);
    g.scale(p.s, p.s);
    // Glossy puddle halo
    g.fillStyle = 'rgba(56, 189, 248, 0.34)';
    g.beginPath(); g.ellipse(0, 2, 36, 18, 0, 0, Math.PI * 2); g.fill();
    // Wet sole/foot shape
    g.fillStyle = '#0284c7';
    g.beginPath(); g.ellipse(-10, 0, 22, 12, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(16, 0, 12, 9, 0, 0, Math.PI * 2); g.fill();
    // Toes / droplets
    for (const [tx, ty] of [[-34, -8], [-37, -1], [-36, 6], [-31, 11]]) {
      g.beginPath(); g.arc(tx, ty, 3.8, 0, Math.PI * 2); g.fill();
    }
    // Crisp white wet specular glint
    g.fillStyle = 'rgba(255, 255, 255, 0.72)';
    g.beginPath(); g.ellipse(-12, -3, 9, 3, -0.2, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.restore();
}

function drawMallCorridor(g, opts = {}) {
  const {
    meninaVisible = false,
    meninaBlink = false,
    meninaMouth = false,
    meninaExpr = 'worried',
    knockBump = 0,
    clockTime = '02:47',
    wetFootprints = false,
    intercomActive = false,
    intercomRingPulse = 0,
    meninaPose = 'knock',
    headShake = 0,
    tearPhase = -1,
    glassText = null,
    glassTextProg = 0,
    handPrint = false,
  } = opts;

  // Brighter light-flat mall wall & ceiling
  g.fillStyle = '#e4edf8';
  g.fillRect(-300, 0, 2900, FLOOR_Y);
  g.fillStyle = '#d1dff0';
  g.fillRect(-300, 88, 2900, 150);
  g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-300, 238); g.lineTo(2600, 238); g.stroke();

  for (let lx = 60; lx < 2200; lx += 310) {
    rrect(g, lx, 152, 136, 26, 12, '#fef9c3', INK, 5.5);
    const lg = g.createLinearGradient(lx + 68, 178, lx + 68, 420);
    lg.addColorStop(0, 'rgba(254, 249, 195, 0.34)');
    lg.addColorStop(1, 'rgba(254, 249, 195, 0.0)');
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(lx + 10, 178); g.lineTo(lx + 126, 178); g.lineTo(lx + 210, 420); g.lineTo(lx - 74, 420);
    g.closePath(); g.fill();
  }

  g.fillStyle = '#eff5fc';
  g.fillRect(-300, 238, 2900, 152);
  g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.moveTo(-300, 390); g.lineTo(2600, 390); g.stroke();

  // Storefronts on both sides
  drawStorefront(g, -60, 330, 'MODA', '#f87171', '#ffffff');
  drawStorefront(g, 295, 330, 'ÓTICA', '#38bdf8', '#ffffff');
  drawStorefront(g, 650, 340, 'CAFÉ', '#fbbf24', '#161622');
  drawStorefront(g, 1015, 330, 'LIVROS', '#a78bfa', '#ffffff');

  // Glass entrance door (x = 1385..1855)
  const dx = 1385, dy = 390, dw = 470, dh = FLOOR_Y - dy;
  rrect(g, dx, dy, dw, dh, 10, '#334669', INK, 8);
  g.save();
  g.beginPath(); g.roundRect(dx + 6, dy + 6, dw - 12, dh - 12, 6); g.clip();
  const extGrad = g.createRadialGradient(dx + dw * 0.72, dy + 170, 20, dx + dw * 0.72, dy + 170, 340);
  extGrad.addColorStop(0, 'rgba(253, 224, 71, 0.36)');
  extGrad.addColorStop(1, 'rgba(51, 70, 105, 0)');
  g.fillStyle = extGrad;
  g.fillRect(dx, dy, dw, dh);
  g.fillStyle = '#243554';
  g.fillRect(dx, dy + dh - 220, dw, 220);
  g.fillStyle = '#2a3d61';
  g.beginPath(); g.arc(dx + 80, dy + dh - 210, 90, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(dx + 390, dy + dh - 190, 110, 0, Math.PI * 2); g.fill();

  if (meninaVisible) {
    drawMenina(g, dx + 352, FLOOR_Y - 14, 425, {
      knockBump,
      blink: meninaBlink,
      mouthOpen: meninaMouth,
      expr: meninaExpr,
      pose: meninaPose,
      headShake,
      tearPhase,
    });
  }

  g.fillStyle = 'rgba(186, 230, 253, 0.16)';
  g.fillRect(dx, dy, dw, dh);
  g.fillStyle = 'rgba(255, 255, 255, 0.24)';
  g.beginPath();
  g.moveTo(dx + 70, dy); g.lineTo(dx + 140, dy); g.lineTo(dx - 10, dy + dh); g.lineTo(dx - 80, dy + dh);
  g.closePath(); g.fill();
  g.beginPath();
  g.moveTo(dx + 250, dy); g.lineTo(dx + 295, dy); g.lineTo(dx + 145, dy + dh); g.lineTo(dx + 100, dy + dh);
  g.closePath(); g.fill();
  if (handPrint) {
    // marca de mao molhada POR DENTRO do vidro
    g.save(); g.translate(dx + 258, dy + 465); g.scale(1.45, 1.45);
    g.fillStyle = 'rgba(186,230,253,0.75)';
    g.beginPath(); g.ellipse(0, 18, 44, 52, 0, 0, Math.PI * 2); g.fill();
    for (const [fx, fy, fr] of [[-38, -34, 13], [-14, -52, 14], [12, -54, 14], [36, -40, 13], [52, 2, 12]]) {
      g.beginPath(); g.ellipse(fx, fy, fr, fr + 12, 0, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = 'rgba(56,189,248,0.8)';
    for (const [fx, fy] of [[-20, 96], [16, 122], [40, 84]]) {
      g.beginPath(); g.ellipse(fx, fy, 7, 16, 0, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  if (glassText && glassTextProg > 0) {
    // escrita com o dedo no vidro embacado, letra a letra
    const nChars = Math.max(1, Math.ceil(glassText.length * glassTextProg));
    const shown = glassText.slice(0, nChars);
    g.save();
    g.translate(dx + dw / 2 + 30, dy + 250); g.rotate(-0.04);
    rrect(g, -235, -88, 470, 176, 40, 'rgba(226,242,255,0.30)', null, 0);
    const words = shown.split(' ');
    if (words.length > 1 && glassTextProg > 0.45) {
      drawText(g, words[0], 0, -40, 92, '#e0f2fe', 'rgba(2,132,199,0.85)', 10);
      drawText(g, words.slice(1).join(' '), 0, 48, 92, '#e0f2fe', 'rgba(2,132,199,0.85)', 10);
    } else {
      drawText(g, shown, 0, 0, 92, '#e0f2fe', 'rgba(2,132,199,0.85)', 10);
    }
    g.restore();
  }
  g.restore();

  g.strokeStyle = INK; g.lineWidth = 8;
  g.strokeRect(dx, dy, dw, dh);
  g.beginPath(); g.moveTo(dx + dw / 2, dy); g.lineTo(dx + dw / 2, dy + dh); g.stroke();
  rrect(g, dx + dw / 2 - 42, dy + dh * 0.48, 20, 148, 10, '#e2e8f0', INK, 5.5);
  rrect(g, dx + dw / 2 + 22, dy + dh * 0.48, 20, 148, 10, '#e2e8f0', INK, 5.5);

  drawStorefront(g, 1880, 340, 'GAMES', '#34d399', '#161622');

  // Wall Intercom panel (x = dx - 44, y = dy + 310) — vibrates & emits waves in Beat 8!
  const ix = dx - 44 + (intercomRingPulse > 0 ? Math.sin(intercomRingPulse * 40) * 5 : 0);
  const iy = dy + 310;
  rrect(g, ix, iy, 42, 104, 10, '#334155', INK, 5.5);
  g.fillStyle = intercomActive ? '#22c55e' : '#ef4444';
  g.beginPath(); g.arc(ix + 21, iy + 30, 10, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#94a3b8';
  g.fillRect(ix + 8, iy + 54, 26, 34);
  if (intercomActive || intercomRingPulse > 0) {
    g.strokeStyle = intercomRingPulse > 0 ? '#ef4444' : '#38bdf8';
    g.lineWidth = 6; g.lineCap = 'round';
    for (let r = 1; r <= 3; r++) {
      g.beginPath(); g.arc(ix + 21, iy + 52, 26 + r * 22 + intercomRingPulse * 14, Math.PI * 0.65, Math.PI * 1.35); g.stroke();
    }
  }

  // Hanging Clocks
  for (const cx of [540, 1280]) {
    g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(cx - 64, 238); g.lineTo(cx - 64, 286); g.moveTo(cx + 64, 238); g.lineTo(cx + 64, 286); g.stroke();
    rrect(g, cx - 108, 282, 216, 88, 16, '#1e2433', INK, 6.5);
    drawText(g, clockTime, cx, 328, 52, '#fb7185', null, 0);
  }

  // Emergency lamp & Green SAÍDA sign
  rrect(g, 825, 290, 96, 36, 8, '#f8fafc', INK, 5.5);
  g.fillStyle = '#ef4444'; g.beginPath(); g.arc(845, 308, 10, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#facc15'; g.beginPath(); g.arc(901, 308, 10, 0, Math.PI * 2); g.fill();
  const emGrad = g.createRadialGradient(845, 308, 4, 845, 308, 95);
  emGrad.addColorStop(0, 'rgba(239, 68, 68, 0.34)'); emGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
  g.fillStyle = emGrad; g.beginPath(); g.arc(845, 308, 95, 0, Math.PI * 2); g.fill();

  rrect(g, dx + 135, 292, 200, 68, 12, '#22c55e', INK, 6);
  drawText(g, 'SAÍDA', dx + 235, 328, 38, '#ffffff', INK, 5);
  const sg = g.createRadialGradient(dx + 235, 326, 15, dx + 235, 326, 150);
  sg.addColorStop(0, 'rgba(34, 197, 94, 0.28)'); sg.addColorStop(1, 'rgba(34, 197, 94, 0)');
  g.fillStyle = sg; g.beginPath(); g.arc(dx + 235, 326, 150, 0, Math.PI * 2); g.fill();

  // Lower 35%: Brighter Smooth Flat Floor
  g.fillStyle = '#edf2f8';
  g.fillRect(-300, FLOOR_Y, 2900, H - FLOOR_Y + 200);

  g.save();
  g.fillStyle = 'rgba(148, 163, 184, 0.18)';
  g.fillRect(-300, FLOOR_Y, 2900, 125);
  g.fillStyle = 'rgba(248, 113, 113, 0.13)'; g.fillRect(0, FLOOR_Y + 6, 260, 70);
  g.fillStyle = 'rgba(56, 189, 248, 0.13)'; g.fillRect(320, FLOOR_Y + 6, 280, 70);
  g.fillStyle = 'rgba(251, 191, 36, 0.15)'; g.fillRect(670, FLOOR_Y + 6, 300, 75);
  g.fillStyle = 'rgba(167, 139, 250, 0.13)'; g.fillRect(1030, FLOOR_Y + 6, 290, 70);
  g.fillStyle = 'rgba(147, 197, 253, 0.24)'; g.fillRect(dx + 20, FLOOR_Y + 6, dw - 40, 115);
  g.fillStyle = 'rgba(255, 255, 255, 0.50)';
  g.beginPath();
  g.moveTo(dx + 80, FLOOR_Y + 4); g.lineTo(dx + 160, FLOOR_Y + 4);
  g.lineTo(dx + 60, FLOOR_Y + 130); g.lineTo(dx - 20, FLOOR_Y + 130);
  g.closePath(); g.fill();
  g.restore();

  g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.moveTo(-300, FLOOR_Y); g.lineTo(2600, FLOOR_Y); g.stroke();

  // Wet footprints INSIDE the mall!
  if (wetFootprints) {
    drawWetFootprints(g, dx + 175, FLOOR_Y + 28);
  }

  drawPottedPlant(g, 245, FLOOR_Y + 18, 0.96);
  drawBench(g, 590, FLOOR_Y + 18, 240);
  drawPottedPlant(g, 995, FLOOR_Y + 18, 0.96);
  drawBench(g, 1105, FLOOR_Y + 18, 220);
  drawPottedPlant(g, 1905, FLOOR_Y + 18, 0.96);
}

// ---------- BEAT 5 SCENE: SECURITY CAMERA ROOM (SALA DE CÂMERAS + CÂM 4 EMPTY MONITOR!) ----------
function drawCameraRoom(g, clockTime = '03:03', tLocal = 0) {
  // Bright light-flat control room wall
  g.fillStyle = '#dde7f2';
  g.fillRect(0, 0, W, FLOOR_Y);
  // Subtle vertical acoustic wall panels
  g.strokeStyle = '#c4d3e3'; g.lineWidth = 4;
  for (let x = 90; x < W; x += 90) {
    g.beginPath(); g.moveTo(x, 96); g.lineTo(x, FLOOR_Y); g.stroke();
  }
  // Room banner sign
  rrect(g, 290, 132, 500, 74, 14, '#1e2433', INK, 6);
  drawText(g, 'SALA DE CÂMERAS', W / 2, 171, 36, '#facc15', null, 0);

  // Top row of 3 small CCTV monitors (CÂM 1, CÂM 2, CÂM 3)
  const smallCams = [
    { x: 54, label: 'CÂM 1 • CORREDOR', col: '#334155' },
    { x: 382, label: 'CÂM 2 • PRAÇA', col: '#334155' },
    { x: 710, label: 'CÂM 3 • ESCADA', col: '#334155' },
  ];
  for (const sc of smallCams) {
    rrect(g, sc.x, 238, 316, 175, 14, '#1e2433', INK, 7);
    rrect(g, sc.x + 14, 252, 288, 126, 8, '#3d506b', INK, 4);
    // Simple empty corridor silhouette inside small monitor
    g.fillStyle = '#2d3c52'; g.fillRect(sc.x + 18, 336, 280, 40);
    drawText(g, sc.label, sc.x + 158, 396, 18, '#94a3b8', null, 0);
  }

  // HUGE CENTRAL MONITOR: CÂM 4 — PORTA (COMPLETELY EMPTY, NO MENINA!)
  const mx = 140, my = 442, mw = 800, mh = 515;
  rrect(g, mx, my, mw, mh, 24, '#1e2433', INK, 9);
  const sx = mx + 24, sy = my + 24, sw = mw - 48, sh = mh - 74;
  rrect(g, sx, sy, sw, sh, 12, '#34495e', INK, 6);

  // Inside CÂM 4 screen: draw the EXACT SAME GLASS DOOR — 100% EMPTY!
  g.save();
  g.beginPath(); g.roundRect(sx + 4, sy + 4, sw - 8, sh - 8, 8); g.clip();
  // CCTV greenish-blue security tint background
  g.fillStyle = '#476273';
  g.fillRect(sx, sy, sw, sh);
  // Wall & shutter edges
  g.fillStyle = '#5c788a'; g.fillRect(sx, sy, 175, sh - 70);
  g.fillStyle = '#5c788a'; g.fillRect(sx + sw - 175, sy, 175, sh - 70);
  // Empty glass double door in center!
  const cdx = sx + 190, cdy = sy + 42, cdw = sw - 380, cdh = sh - 112;
  rrect(g, cdx, cdy, cdw, cdh, 6, '#233447', '#0f172a', 6);
  // Glass reflection slashes (EMPTY outside — ZERO Menina!)
  g.fillStyle = 'rgba(203, 213, 225, 0.16)';
  g.beginPath(); g.moveTo(cdx + 60, cdy); g.lineTo(cdx + 115, cdy); g.lineTo(cdx + 15, cdy + cdh); g.lineTo(cdx - 30, cdy + cdh); g.closePath(); g.fill();
  g.strokeStyle = '#0f172a'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(cdx + cdw / 2, cdy); g.lineTo(cdx + cdw / 2, cdy + cdh); g.stroke();
  // Door handles
  rrect(g, cdx + cdw / 2 - 26, cdy + cdh * 0.45, 12, 72, 6, '#cbd5e1', '#0f172a', 3);
  rrect(g, cdx + cdw / 2 + 14, cdy + cdh * 0.45, 12, 72, 6, '#cbd5e1', '#0f172a', 3);
  // Empty floor strip inside CCTV
  g.fillStyle = '#718d9e'; g.fillRect(sx, sy + sh - 70, sw, 70);
  // Subtle CRT scanlines
  g.fillStyle = 'rgba(15, 23, 42, 0.14)';
  for (let ly = sy; ly < sy + sh; ly += 8) {
    g.fillRect(sx, ly, sw, 3);
  }
  // REC blinking dot + CÂM 4 overlay text
  const recOn = Math.floor(tLocal * 2) % 2 === 0;
  if (recOn) {
    g.fillStyle = '#ef4444'; g.beginPath(); g.arc(sx + 38, sy + 36, 12, 0, Math.PI * 2); g.fill();
  }
  drawText(g, 'REC  CÂM 4 — PORTA', sx + 62, sy + 38, 28, '#e2e8f0', '#0f172a', 5, 'left');
  drawText(g, clockTime, sx + sw - 26, sy + 38, 28, '#e2e8f0', '#0f172a', 5, 'right');
  g.restore();

  // Monitor bottom bezel label
  drawText(g, 'CÂM 4 • ENTRADA', W / 2 + 190, my + mh - 24, 26, '#facc15', null, 0);

  // Control desk below monitor
  rrect(g, 80, 995, 920, 62, 12, '#94a3b8', INK, 7);
  rrect(g, 115, 1057, 850, FLOOR_Y - 1057, 6, '#64748b', INK, 7);
  // Keyboard & coffee mug on desk
  rrect(g, 430, 976, 220, 22, 6, '#1e2433', INK, 5);
  rrect(g, 740, 952, 42, 46, 8, '#f8fafc', INK, 5);

  // Smooth floor below
  g.fillStyle = '#edf2f8';
  g.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  g.fillStyle = 'rgba(148, 163, 184, 0.18)';
  g.fillRect(0, FLOOR_Y, W, 110);
  g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.moveTo(0, FLOOR_Y); g.lineTo(W, FLOOR_Y); g.stroke();
}

// ---------- FIXED TOP HUD (NOITE 1/7 + Advancing Clock + BÔNUS Bar) ----------
function drawHUD(g, clockTime = '02:47', progress01 = 0.25) {
  g.fillStyle = '#11131c';
  g.fillRect(0, 0, W, 98);
  g.fillStyle = '#272c3f';
  g.fillRect(0, 94, W, 4);

  rrect(g, 24, 18, 254, 60, 14, '#facc15', '#000000', 4);
  drawText(g, 'NOITE 4/7', 151, 50, 32, '#11131c', null, 0);

  rrect(g, 304, 18, 178, 60, 14, '#1e2433', '#334155', 3);
  drawText(g, clockTime, 393, 50, 34, '#fb7185', null, 0);

  drawText(g, 'BÔNUS', 514, 49, 24, '#facc15', null, 0, 'left');
  const bx = 622, by = 28, bw = 430, bh = 40;
  rrect(g, bx, by, bw, bh, 14, '#1e2433', '#475569', 3.5);
  const fillW = Math.max(36, (bw - 8) * clamp(progress01, 0.08, 1));
  rrect(g, bx + 4, by + 4, fillW, bh - 8, 10, '#facc15', null, 0);
  drawText(g, 'R$ 4.800', bx + bw - 16, by + bh / 2 + 1, 22, '#ffffff', INK, 5, 'right');
}

// ---------- POPUPS, SEALS, PADLOCK & ONOMATOPOEIA ----------
function drawCircularSeal(g, x, y, topTxt, mainTxt, scale = 1, angleDeg = -8) {
  if (scale <= 0.01) return;
  g.save();
  g.translate(x, y); g.rotate((angleDeg * Math.PI) / 180); g.scale(scale, scale);
  g.fillStyle = 'rgba(22, 22, 34, 0.28)';
  g.beginPath(); g.arc(8, 10, 112, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(0, 0, 112, 0, Math.PI * 2);
  g.fillStyle = '#facc15'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(0, 0, 94, 0, Math.PI * 2);
  g.lineWidth = 5; g.setLineDash([12, 8]); g.strokeStyle = INK; g.stroke(); g.setLineDash([]);
  g.beginPath(); g.arc(0, 0, 82, 0, Math.PI * 2);
  g.fillStyle = '#161622'; g.fill();
  drawText(g, topTxt, 0, -38, 21, '#facc15', null, 0);
  drawText(g, mainTxt, 0, 6, 35, '#ffffff', null, 0);
  drawText(g, '★ ★ ★', 0, 48, 18, '#facc15', null, 0);
  g.restore();
}

function drawTiltedPopup(g, txt, x, y, angleDeg, bg = '#facc15', fg = '#161622', scale = 1, withPadlock = false) {
  if (scale <= 0.01) return;
  g.save();
  g.translate(x, y); g.rotate((angleDeg * Math.PI) / 180); g.scale(scale, scale);
  g.font = "900 40px 'MontserratBlack', sans-serif";
  const tw = g.measureText(txt).width;
  const padIcon = withPadlock ? 74 : 0;
  const pw = tw + 64 + padIcon, ph = 84;
  rrect(g, -pw / 2 + 8, -ph / 2 + 10, pw, ph, 20, 'rgba(22,22,34,0.30)', null, 0);
  rrect(g, -pw / 2, -ph / 2, pw, ph, 20, bg, INK, 7.5);
  if (withPadlock) {
    const px = -pw / 2 + 46;
    // Padlock shackle
    g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.arc(px, -12, 14, Math.PI, 0); g.stroke();
    // Padlock body
    rrect(g, px - 20, -10, 40, 34, 6, '#facc15', INK, 5.5);
    g.fillStyle = INK; g.beginPath(); g.arc(px, 6, 5, 0, Math.PI * 2); g.fill();
  }
  drawText(g, txt, padIcon / 2, 2, 38, fg, null, 0);
  g.restore();
}

function drawComicOnomatopoeia(g, txt, x, y, scale = 1, angleDeg = -7, bg = '#ef4444', fg = '#facc15') {
  if (scale <= 0.01) return;
  g.save();
  g.translate(x, y); g.rotate((angleDeg * Math.PI) / 180); g.scale(scale, scale);
  const spikes = 16;
  g.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const ang = (i / (spikes * 2)) * Math.PI * 2;
    const rx = i % 2 === 0 ? 275 : 228;
    const ry = i % 2 === 0 ? 100 : 72;
    const px = Math.cos(ang) * rx, py = Math.sin(ang) * ry;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath();
  g.fillStyle = bg; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  drawText(g, txt, 5, 8, 60, '#161622', '#161622', 16);
  drawText(g, txt, 0, 2, 60, fg, INK, 14);
  g.restore();
}

function drawKnockRipples(g, kx, ky, pulse = 0) {
  g.save();
  for (let i = 0; i < 3; i++) {
    const r = 24 + i * 24 + pulse * 10;
    g.beginPath(); g.arc(kx, ky, r, 0, Math.PI * 2);
    g.strokeStyle = i === 0 ? '#facc15' : (i === 1 ? '#fb923c' : '#ef4444');
    g.lineWidth = 8 - i * 2; g.stroke();
  }
  g.translate(kx, ky);
  g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round';
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2 + 0.2;
    g.beginPath(); g.moveTo(Math.cos(ang) * 48, Math.sin(ang) * 48); g.lineTo(Math.cos(ang) * 78, Math.sin(ang) * 78); g.stroke();
  }
  g.restore();
}

// ---------- CAPTION ON SMOOTH FLOOR (100% Complete Word-by-Word from ep01_timeline.json!) ----------
function drawCaption(g, words, scale = 1, y = 1680) {
  if (!words || words.length === 0 || scale <= 0.01) return;
  g.save();
  g.translate(W / 2, y);
  g.scale(scale, scale);
  let size = 84;
  const gap = 22;
  g.font = `900 ${size}px 'MontserratBlack', sans-serif`;
  let widths = words.map((w) => g.measureText(w.t).width);
  let totalW = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  // Auto-fit if 3 long words exceed 980px
  if (totalW > 980) {
    size = Math.floor(size * (980 / totalW));
    g.font = `900 ${size}px 'MontserratBlack', sans-serif`;
    widths = words.map((w) => g.measureText(w.t).width);
    totalW = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  }
  let curX = -totalW / 2;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const cx = curX + widths[i] / 2;
    drawText(g, w.t, cx + 6, 8, size, 'rgba(0,0,0,0.42)', null, 0);
    drawText(g, w.t, cx, 0, size, w.hi ? '#facc15' : '#ffffff', INK, 17);
    curX += widths[i] + gap;
  }
  g.restore();
}

// ---------- EP2 PROPS: MANUAL / CELULAR / INTERFONE CLOSE ----------
function drawManual(g, tLocal) {
  // fundo corredor escurecido simples (mesa da sala de cameras ao fundo)
  g.fillStyle = '#dde7f2'; g.fillRect(0, 0, W, FLOOR_Y);
  g.strokeStyle = '#c4d3e3'; g.lineWidth = 4;
  for (let x = 90; x < W; x += 90) { g.beginPath(); g.moveTo(x, 96); g.lineTo(x, FLOOR_Y); g.stroke(); }
  rrect(g, 290, 132, 500, 74, 14, '#1e2433', INK, 6);
  drawText(g, 'SALA DE CÂMERAS', W / 2, 171, 36, '#facc15', null, 0);
  g.fillStyle = '#edf2f8'; g.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  g.fillStyle = 'rgba(148,163,184,0.18)'; g.fillRect(0, FLOOR_Y, W, 110);
  g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.moveTo(0, FLOOR_Y); g.lineTo(W, FLOOR_Y); g.stroke();
  // mesa
  rrect(g, 60, 1050, 960, 60, 12, '#94a3b8', INK, 7);
  rrect(g, 100, 1110, 880, FLOOR_Y - 1110, 6, '#64748b', INK, 7);
  // manual aberto gigante sobre a mesa (zoom progressivo no render)
  const mx = 120, my = 330, mw = 840, mh = 700;
  g.save();
  g.translate(W / 2, my + mh / 2); g.rotate(-0.02); g.translate(-W / 2, -(my + mh / 2));
  rrect(g, mx - 18, my - 18, mw + 36, mh + 36, 26, '#7c2d12', INK, 9);
  rrect(g, mx, my, mw / 2 - 6, mh, 14, '#fff7e0', INK, 6);
  rrect(g, mx + mw / 2 + 6, my, mw / 2 - 6, mh, 14, '#ffedb8', INK, 6);
  g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(W / 2, my + 10); g.lineTo(W / 2, my + mh - 10); g.stroke();
  // pagina esquerda: regra 1 riscada
  drawText(g, 'MANUAL DO', mx + mw / 4, my + 80, 40, '#7c2d12', null, 0);
  drawText(g, 'VIGIA NOTURNO', mx + mw / 4, my + 132, 40, '#7c2d12', null, 0);
  drawText(g, 'REGRA 1', mx + mw / 4, my + 250, 44, INK, null, 0);
  drawText(g, 'Depois das 3h,', mx + mw / 4, my + 312, 36, '#475569', null, 0);
  drawText(g, 'ninguém entra.', mx + mw / 4, my + 362, 36, '#475569', null, 0);
  g.strokeStyle = '#ef4444'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(mx + 60, my + 300); g.lineTo(mx + mw / 2 - 60, my + 375); g.stroke();
  drawText(g, '✓ cumprida', mx + mw / 4, my + 450, 36, '#16a34a', null, 0);
  // pagina direita: REGRA 2 destaque
  const rx = mx + mw * 0.75;
  rrect(g, mx + mw / 2 + 34, my + 60, mw / 2 - 68, 470, 18, '#fee2e2', '#ef4444', 7);
  drawText(g, 'REGRA 2', rx, my + 140, 58, '#dc2626', null, 0);
  drawText(g, 'Se o interfone', rx, my + 232, 36, INK, null, 0);
  drawText(g, 'chamar seu nome,', rx, my + 288, 36, INK, null, 0);
  drawText(g, 'NÃO RESPONDA', rx, my + 368, 44, '#dc2626', null, 0);
  drawText(g, 'DUAS VEZES.', rx, my + 432, 44, '#dc2626', null, 0);
  // carimbo tremendo
  const shake = Math.sin(tLocal * 30) * 3;
  g.save(); g.translate(rx + shake, my + 600); g.rotate(-0.09);
  rrect(g, -190, -46, 380, 92, 14, 'rgba(239,68,68,0.14)', '#dc2626', 7);
  drawText(g, 'JÁ FOI 1 VEZ!', 0, 2, 46, '#dc2626', null, 0);
  g.restore();
  g.restore();
}

function drawPhone(g, mode, tLocal) {
  // fundo corredor desfocado (cores chapadas) + celular gigante na mao (close)
  g.fillStyle = 'rgba(22,22,34,0.22)'; g.fillRect(0, 96, W, FLOOR_Y - 96);
  g.fillStyle = '#edf2f8'; g.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.moveTo(0, FLOOR_Y); g.lineTo(W, FLOOR_Y); g.stroke();

  const vib = (mode === 'call') ? Math.sin(tLocal * 55) * 5 : 0;
  const px = 215 + vib, py = 250, pw = 650, ph = 980;
  rrect(g, px - 14, py - 14, pw + 28, ph + 28, 64, '#1e2433', INK, 9);
  rrect(g, px, py, pw, ph, 48, '#0f172a', INK, 5);
  rrect(g, px + pw / 2 - 90, py + 18, 180, 34, 17, '#1e2433', null, 0);
  drawText(g, mode === 'msg4' ? '03:25' : '03:20', px + 78, py + 38, 30, '#e2e8f0', null, 0);
  // ondas de vibracao
  if (mode === 'call') {
    g.strokeStyle = '#facc15'; g.lineWidth = 9; g.lineCap = 'round';
    for (const sgn of [-1, 1]) {
      for (let i = 1; i <= 3; i++) {
        g.beginPath();
        g.arc(px + pw / 2 + sgn * (pw / 2 + 26), py + ph / 2, 34 * i,
          sgn < 0 ? Math.PI * 0.72 : -Math.PI * 0.28, sgn < 0 ? Math.PI * 1.28 : Math.PI * 0.28);
        g.stroke();
      }
    }
  }
  if (mode === 'call') {
    // foto de perfil = porta do shopping
    const cx = px + pw / 2, cy = py + 330;
    g.save();
    g.beginPath(); g.arc(cx, cy, 150, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#334669'; g.fillRect(cx - 150, cy - 150, 300, 300);
    g.fillStyle = '#243554'; g.fillRect(cx - 150, cy + 60, 300, 90);
    g.strokeStyle = INK; g.lineWidth = 7;
    g.strokeRect(cx - 95, cy - 120, 190, 240);
    g.beginPath(); g.moveTo(cx, cy - 120); g.lineTo(cx, cy + 120); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.beginPath(); g.moveTo(cx - 60, cy - 120); g.lineTo(cx - 20, cy - 120);
    g.lineTo(cx - 80, cy + 120); g.lineTo(cx - 115, cy + 120); g.closePath(); g.fill();
    rrect(g, cx - 34, cy - 8, 14, 62, 7, '#e2e8f0', INK, 4);
    rrect(g, cx + 20, cy - 8, 14, 62, 7, '#e2e8f0', INK, 4);
    g.restore();
    g.beginPath(); g.arc(cx, cy, 150, 0, Math.PI * 2);
    g.lineWidth = 8; g.strokeStyle = '#facc15'; g.stroke();
    drawText(g, 'NÚMERO', cx, py + 575, 56, '#ffffff', INK, 10);
    drawText(g, 'DESCONHECIDO', cx, py + 645, 56, '#facc15', INK, 10);
    drawText(g, 'chamando...', cx, py + 720, 38, '#94a3b8', null, 0);
    // botoes atender/recusar
    for (const [bx, col] of [[px + 150, '#ef4444'], [px + pw - 150, '#22c55e']]) {
      g.beginPath(); g.arc(bx, py + ph - 130, 62, 0, Math.PI * 2);
      g.fillStyle = col; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
      g.save(); g.translate(bx, py + ph - 130); g.rotate(col === '#ef4444' ? 2.2 : -0.5);
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(0, 6, 34, Math.PI * 1.12, Math.PI * 1.88); g.lineTo(0, 6); g.closePath(); g.fill();
      g.restore();
    }
  } else {
    // conversa de mensagens
    drawText(g, mode==='sup' ? 'LIGAÇÃO' : 'NÚMERO DESCONHECIDO', px + pw / 2, py + 105, 34, '#facc15', null, 0);
    g.strokeStyle = '#334155'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(px + 30, py + 145); g.lineTo(px + pw - 30, py + 145); g.stroke();
    const bubble = (y, lines, bg, fg, appear) => {
      if (tLocal < appear) return;
      const sc = popScale(tLocal - appear, 0.22);
      g.save(); g.translate(px + 42, y); g.scale(sc, sc);
      const bh = 54 + lines.length * 52;
      rrect(g, 0, 0, pw - 130, bh, 28, bg, INK, 6);
      g.beginPath(); g.moveTo(6, bh - 8); g.lineTo(-22, bh + 26); g.lineTo(52, bh - 4); g.closePath();
      g.fillStyle = bg; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
      lines.forEach((ln, i) => drawText(g, ln, 34, 58 + i * 52, 34, fg, null, 0, 'left'));
      g.restore();
    };
    if (mode === 'msg4') {
      bubble(py + 200, ['ele sentou.', 'só pra testar.'], '#fee2e2', '#7f1d1d', 0.15);
      g.beginPath(); g.arc(px + pw / 2, py + 640, 150, 0, Math.PI * 2); g.fillStyle = '#facc15'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
      drawChair(g, px + pw / 2, py + 760);
      drawText(g, '03:25 ✓✓', px + pw - 120, py + 430, 30, '#64748b', null, 0);
    } else if (mode === 'msg3') {
      bubble(py + 200, ['noite 3. não abre.', 'ela já entrou.'], '#fee2e2', '#7f1d1d', 0.15);
      drawText(g, '03:19 ✓✓', px + pw - 120, py + 430, 30, '#64748b', null, 0);
    } else if (mode === 'msg2') {
      bubble(py + 200, ['não olha', 'o monitor.'], '#fee2e2', '#7f1d1d', 0.15);
      drawText(g, '03:19 ✓✓', px + pw - 120, py + 430, 30, '#64748b', null, 0);
    } else if (mode === 'sup') {
      const answered = tLocal >= 3.85;
      g.beginPath(); g.arc(px+pw/2, py+330, 130, 0, Math.PI*2);
      g.fillStyle = answered ? '#7f1d1d' : '#334155'; g.fill(); g.lineWidth=8; g.strokeStyle= answered?'#ef4444':'#facc15'; g.stroke();
      drawText(g, answered ? '?' : '☎', px+pw/2, py+338, 110, '#ffffff', INK, 12);
      drawText(g, 'SUPERVISOR', px+pw/2, py+565, 58, '#ffffff', INK, 10);
      drawText(g, answered ? 'ATENDIDO 00:03' : 'chamando...', px+pw/2, py+645, 42, answered?'#ef4444':'#94a3b8', INK, 8);
      for (const [bx,col] of [[px+150,'#ef4444'],[px+pw-150,'#22c55e']]) {
        g.beginPath(); g.arc(bx,py+ph-130,62,0,Math.PI*2); g.fillStyle=col; g.fill(); g.lineWidth=7; g.strokeStyle=INK; g.stroke();
      }
    } else if (mode === 'msg7') {
      bubble(py + 200, ['sou você da noite 7.', 'ela morre se você', 'abrir na noite 3.'], '#e2e8f0', '#161622', 0.15);
      drawText(g, '03:15 ✓✓', px + pw - 120, py + 470, 30, '#64748b', null, 0);
    } else { // mae: virada, duas mensagens
      bubble(py + 195, ['MÃE: filho, o tratamento', 'foi APROVADO!'], '#dcfce7', '#14532d', 0.1);
      bubble(py + 430, ['viu? eu já paguei.', 'agora você me deve', 'uma noite.'], '#fee2e2', '#7f1d1d', 1.35);
    }
  }
}

function drawIntercomClose(g, tLocal, pulse) {
  // close do painel do interfone na parede, botao pulsando
  g.fillStyle = '#e4edf8'; g.fillRect(0, 0, W, FLOOR_Y);
  drawStorefront(g, 640, 420, 'LIVROS', '#a78bfa', '#ffffff');
  g.fillStyle = 'rgba(22,22,34,0.22)'; g.fillRect(0, 96, W, FLOOR_Y - 96);
  g.fillStyle = '#edf2f8'; g.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.moveTo(0, FLOOR_Y); g.lineTo(W, FLOOR_Y); g.stroke();
  const px = 250, py = 300, pw = 580, ph = 860;
  const vib = pulse > 0 ? Math.sin(tLocal * 60) * 4 * pulse : 0;
  rrect(g, px + vib, py, pw, ph, 44, '#334155', INK, 10);
  rrect(g, px + 60 + vib, py + 60, pw - 120, 300, 28, '#1e293b', INK, 7);
  for (let i = 0; i < 6; i++) rrect(g, px + 110 + vib, py + 105 + i * 42, pw - 220, 20, 10, '#64748b', null, 0);
  drawText(g, 'INTERFONE • PORTA', px + pw / 2 + vib, py + 425, 40, '#e2e8f0', null, 0);
  // botao grande pulsando
  const br = 118 + pulse * 26 + Math.sin(tLocal * 6) * 8;
  const glow = g.createRadialGradient(px + pw / 2, py + 640, 20, px + pw / 2, py + 640, br + 130);
  glow.addColorStop(0, 'rgba(239,68,68,0.55)'); glow.addColorStop(1, 'rgba(239,68,68,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(px + pw / 2, py + 640, br + 130, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(px + pw / 2 + vib, py + 640, br, 0, Math.PI * 2);
  g.fillStyle = '#ef4444'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(px + pw / 2 - 34 + vib, py + 600, 34, 0, Math.PI * 2);
  g.fillStyle = 'rgba(255,255,255,0.55)'; g.fill();
  drawText(g, '2ª VEZ?', px + pw / 2 + vib, py + 640, 52, '#ffffff', INK, 11);
  // ondas sonoras do sussurro
  g.strokeStyle = '#ef4444'; g.lineWidth = 10; g.lineCap = 'round';
  for (let i = 1; i <= 3; i++) {
    g.beginPath(); g.arc(px + pw / 2, py + 210, 90 + i * 62 + pulse * 20, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
  }
}

// ---------- FINAL: ATENDER x DESLIGAR ----------
function drawFinalChoiceAB(g, tLocal, rafaMouth) {
  const splitH = 1280;
  const popA = popScale(tLocal, 0.25) * (1 + 0.035*Math.sin(tLocal*5.5));
  const popB = popScale(tLocal - 0.12, 0.25) * (1 + 0.035*Math.sin(tLocal*5.5 + Math.PI));

  g.fillStyle = '#ef4444'; g.fillRect(0, 96, W / 2, splitH - 96);
  g.save(); g.beginPath(); g.rect(0, 96, W / 2, splitH - 96); g.clip();
  g.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = -300; i < 1200; i += 90) {
    g.beginPath(); g.moveTo(i, 96); g.lineTo(i + 40, 96); g.lineTo(i - 260, splitH); g.lineTo(i - 300, splitH); g.closePath(); g.fill();
  }
  g.restore();
  g.fillStyle = '#3b82f6'; g.fillRect(W / 2, 96, W / 2, splitH - 96);
  g.save(); g.beginPath(); g.rect(W / 2, 96, W / 2, splitH - 96); g.clip();
  g.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = 300; i < 1600; i += 90) {
    g.beginPath(); g.moveTo(i, 96); g.lineTo(i + 40, 96); g.lineTo(i - 260, splitH); g.lineTo(i - 300, splitH); g.closePath(); g.fill();
  }
  g.restore();

  // janela de vidro central: menina atras, balancando nao
  g.save();
  const gx = W / 2 - 150, gy = 1052, gw = 300, gh = 228;
  rrect(g, gx, gy, gw, gh, 18, '#283959', INK, 8);
  g.beginPath(); g.roundRect(gx + 6, gy + 6, gw - 12, gh - 12, 12); g.clip();
  drawMenina(g, W / 2 + 10, gy + gh + 150, 350,
    { expr: 'worried', blink: false, mouthOpen: false, pose: 'hug', headShake: Math.sin(tLocal * 7) * 0.7 });
  g.fillStyle = 'rgba(255,255,255,0.18)';
  g.beginPath(); g.moveTo(gx + 40, gy); g.lineTo(gx + 95, gy); g.lineTo(gx + 10, gy + gh); g.lineTo(gx - 40, gy + gh); g.closePath(); g.fill();
  g.restore();
  g.fillStyle = INK; g.fillRect(W / 2 - 7, 96, 14, gy - 96);

  rrect(g, 70, 140, 940, 108, 24, '#161622', '#ffffff', 7);
  drawText(g, 'COMENTE UMA PALAVRA', W / 2, 196, 58, '#facc15', INK, 8);

  // A VIRAR: olho (ver o que esta atras)
  g.save(); g.translate(270, 0);
  g.save(); g.translate(0, 345); g.scale(popA, popA);
  g.beginPath(); g.arc(0, 0, 64, 0, Math.PI * 2);
  g.fillStyle = '#facc15'; g.fill(); g.lineWidth = 8.5; g.strokeStyle = INK; g.stroke();
  drawText(g, 'A', 0, 4, 76, '#161622', null, 0);
  g.restore();
  g.save(); g.translate(0, 595); g.scale(popA, popA);
  rrect(g, -125, -125, 250, 250, 34, '#fee2e2', INK, 8.5);
  drawChair(g, 18, 112);
  g.strokeStyle = '#dc2626'; g.lineWidth = 18; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(88, -72); g.lineTo(-58, -72); g.moveTo(-22, -108); g.lineTo(-62, -72); g.lineTo(-22, -36); g.stroke();
  g.restore();
  drawText(g, 'VOLTAR', 0, 795, 72, '#ffffff', INK, 14);
  drawText(g, 'recuperar a cadeira', 0, 868, 36, '#fef08a', INK, 10);
  g.restore();

  // B CORRER: porta aberta + seta de fuga
  g.save(); g.translate(810, 0);
  g.save(); g.translate(0, 345); g.scale(popB, popB);
  g.beginPath(); g.arc(0, 0, 64, 0, Math.PI * 2);
  g.fillStyle = '#facc15'; g.fill(); g.lineWidth = 8.5; g.strokeStyle = INK; g.stroke();
  drawText(g, 'B', 0, 4, 76, '#161622', null, 0);
  g.restore();
  g.save(); g.translate(0, 595); g.scale(popB, popB);
  rrect(g, -125, -125, 250, 250, 34, '#dbeafe', INK, 8.5);
  rrect(g, -78, -98, 118, 196, 10, '#334155', INK, 7);
  g.beginPath(); g.moveTo(-78, -98); g.lineTo(8, -72); g.lineTo(8, 82); g.lineTo(-78, 98); g.closePath();
  g.fillStyle = '#93c5fd'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(-16, 2, 9, 0, Math.PI * 2); g.fillStyle = '#facc15'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = '#16a34a'; g.lineWidth = 17; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(28, 0); g.lineTo(88, 0); g.moveTo(58, -34); g.lineTo(92, 0); g.lineTo(58, 34); g.stroke();
  g.restore();
  drawText(g, 'ESCONDER', 0, 795, 64, '#ffffff', INK, 14);
  drawText(g, 'ele fica sentado', 0, 868, 38, '#fef08a', INK, 10);
  g.restore();

  g.save(); g.translate(W / 2, 595); g.rotate((-8 * Math.PI) / 180);
  g.beginPath(); g.arc(0, 0, 56, 0, Math.PI * 2);
  g.fillStyle = '#161622'; g.fill(); g.lineWidth = 7.5; g.strokeStyle = '#ffffff'; g.stroke();
  drawText(g, '×', 0, 2, 74, '#facc15', null, 0);
  g.restore();

  drawText(g, 'tropa do VOLTAR × tropa do ESCONDER', W / 2, 985, 42, '#ffffff', INK, 12);

  g.fillStyle = '#edf2f8'; g.fillRect(0, splitH, W, H - splitH);
  g.fillStyle = 'rgba(148,163,184,0.18)'; g.fillRect(0, splitH, W, 90);
  g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.moveTo(0, splitH); g.lineTo(W, splitH); g.stroke();
  drawRafa(g, 150, 1845, 500, { frontView: true, isWalking: false, mouthOpen: !!rafaMouth, flashlightOn: false });
}


// ---------- HELPERS: ACTIVE SPEAKER & CAPTION FROM TIMELINE ----------
function getActiveLine(t) {
  if (!TIMELINE) return null;
  for (const ln of TIMELINE.lines) {
    if (t >= ln.t0 && t <= ln.t1) return ln;
  }
  return null;
}

function getActiveCaption(t) {
  if (!TIMELINE) return null;
  for (const ch of TIMELINE.captions) {
    if (t >= ch.t0 && t <= ch.t1) return ch;
  }
  return null;
}

function getHudClock(t) {
  if (!TIMELINE) return '03:23';
  const b = TIMELINE.beats;
  if (t < b.b1[0]) return '03:23';
  if (t < b.c3[0]) return '03:24';
  if (t < b.c6[0]) return '03:25';
  if (t < b.c10[0]) return '03:26';
  if (t < b.c11[0]) return '03:27';
  if (t < b.b6[0]) return '03:28';
  return '03:29';
}

function ringPulseAt(t) {
  let p = 0;
  for (const rt of TIMELINE.rings) {
    const dt = t - rt;
    if (dt >= 0 && dt < 0.72) p = Math.max(p, 1 - dt / 0.72);
  }
  return p;
}

// tela limpa voces escolheram - placar real CORRER 1 x 0 VIRAR
function drawVocesEscolheram(g, tLocal) {
  g.fillStyle = '#11131c'; g.fillRect(0, 96, W, H - 96);
  g.fillStyle = 'rgba(250,204,21,0.08)';
  for (let i = -400; i < 1600; i += 110) { g.beginPath(); g.moveTo(i, 96); g.lineTo(i + 46, 96); g.lineTo(i - 300, H); g.lineTo(i - 346, H); g.closePath(); g.fill(); }
  const sc = popScale(tLocal - 0.1, 0.26);
  g.save(); g.translate(W / 2, 430); g.scale(sc, sc);
  drawText(g, 'VOCÊS', 0, -70, 110, '#ffffff', INK, 20);
  drawText(g, 'ESCOLHERAM', 0, 55, 110, '#facc15', INK, 20);
  g.restore();
  const sc2 = popScale(tLocal - 1.25, 0.26);
  g.save(); g.translate(W / 2, 830); g.scale(sc2, sc2);
  rrect(g, -460, -150, 920, 300, 36, '#161622', '#facc15', 9);
  drawText(g, 'CORRER', -215, -55, 68, '#22c55e', INK, 14);
  drawText(g, '1', -215, 70, 130, '#ffffff', INK, 18);
  drawText(g, '×', 0, 10, 90, '#facc15', INK, 14);
  drawText(g, 'VIRAR', 230, -55, 62, '#64748b', INK, 12);
  drawText(g, '0', 230, 70, 130, '#64748b', INK, 14);
  g.restore();
  const sc3 = popScale(tLocal - 2.55, 0.26);
  g.save(); g.translate(W / 2, 1160); g.scale(sc3, sc3);
  rrect(g, -420, -34, 840, 68, 30, '#1e2433', INK, 6);
  rrect(g, -414, -28, 828, 56, 24, '#22c55e', null, 0);
  drawText(g, 'tropa do CORRER venceu', 0, 2, 40, '#ffffff', INK, 9);
  g.restore();
  if (tLocal >= 3.35) drawText(g, 'NOITE 4 COMEÇA AGORA...', W / 2, 1400, 54, '#ffffff', INK, 12);
}
function drawBunny(g, cx, baseY, scale = 1, rot = 0) {
  g.save(); g.translate(cx, baseY); g.rotate(rot); g.scale(scale, scale);
  g.fillStyle = 'rgba(22,22,34,0.22)'; g.beginPath(); g.ellipse(0, 6, 62, 13, 0, 0, Math.PI * 2); g.fill();
  for (const sgn of [-1, 1]) {
    g.save(); g.translate(sgn * 26, -168); g.rotate(sgn * 0.22);
    g.beginPath(); g.ellipse(0, -52, 19, 62, 0, 0, Math.PI * 2);
    g.fillStyle = '#f1f5f9'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.ellipse(0, -48, 9, 42, 0, 0, Math.PI * 2); g.fillStyle = '#f9a8d4'; g.fill();
    g.restore();
  }
  g.beginPath(); g.ellipse(0, -48, 58, 52, 0, 0, Math.PI * 2);
  g.fillStyle = '#f8fafc'; g.fill(); g.lineWidth = 6.5; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(0, -128, 46, 0, Math.PI * 2);
  g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6.5; g.strokeStyle = INK; g.stroke();
  for (const sgn of [-1, 1]) { g.beginPath(); g.arc(sgn * 17, -136, 6, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); }
  g.beginPath(); g.ellipse(0, -118, 8, 6, 0, 0, Math.PI * 2); g.fillStyle = '#ec4899'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -112); g.quadraticCurveTo(-8, -102, -16, -106); g.moveTo(0, -112); g.quadraticCurveTo(8, -102, 16, -106); g.stroke();
  for (const sgn of [-1, 1]) {
    g.beginPath(); g.ellipse(sgn * 52, -8, 30, 14, sgn * 0.3, 0, Math.PI * 2);
    g.fillStyle = '#f1f5f9'; g.fill(); g.lineWidth = 5.5; g.strokeStyle = INK; g.stroke();
  }
  g.restore();
}
function drawChair(g, cx, baseY) {
  g.save(); g.translate(cx, baseY);
  rrect(g, -78, -250, 156, 170, 22, '#475569', INK, 7);
  rrect(g, -62, -232, 124, 134, 16, '#64748b', INK, 5);
  rrect(g, -92, -86, 184, 34, 12, '#334155', INK, 7);
  for (const sgn of [-1, 1]) rrect(g, sgn * 72 - 11, -54, 22, 54, 6, '#1e2433', INK, 5);
  g.restore();
}
function drawSpeaker(g, cx, cy, pulse) {
  g.save(); g.translate(cx, cy);
  g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(0, -150); g.lineTo(0, -58); g.stroke();
  const glow = g.createRadialGradient(0, 0, 20, 0, 0, 260);
  glow.addColorStop(0, 'rgba(239,68,68,0.45)'); glow.addColorStop(1, 'rgba(239,68,68,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(0, 0, 260, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(-58, -52); g.lineTo(58, -52); g.lineTo(118, 58); g.lineTo(-118, 58); g.closePath();
  g.fillStyle = '#334155'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.ellipse(0, 58, 118, 34, 0, 0, Math.PI * 2);
  g.fillStyle = '#1e293b'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(0, 58, 66, 18, 0, 0, Math.PI * 2); g.fillStyle = '#64748b'; g.fill();
  g.beginPath(); g.arc(0, -78, 13, 0, Math.PI * 2); g.fillStyle = pulse > 0.2 ? '#ef4444' : '#475569'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  if (pulse > 0.05) {
    g.strokeStyle = '#ef4444'; g.lineCap = 'round';
    for (let i = 1; i <= 3; i++) {
      g.lineWidth = 11 - i * 2;
      g.beginPath(); g.arc(0, 70, 70 + i * 58 + pulse * 22, Math.PI * 0.18, Math.PI * 0.82); g.stroke();
    }
  }
  g.restore();
}

function drawRadioProp(g,cx,cy,pulse){
  g.save(); g.translate(cx,cy); g.rotate(-0.06);
  g.strokeStyle=INK; g.lineWidth=13; g.lineCap='round';
  g.beginPath(); g.moveTo(70,-170); g.lineTo(150,-430); g.stroke();
  g.beginPath(); g.arc(150,-430,17,0,Math.PI*2); g.fillStyle='#ef4444'; g.fill(); g.lineWidth=6; g.stroke();
  rrect(g,-150,-190,300,430,42,'#24344d',INK,10);
  rrect(g,-105,-140,210,105,18,'#0f172a',INK,6);
  for(let i=0;i<4;i++) rrect(g,-82,-118+i*24,164,11,5,'#64748b',null,0);
  g.beginPath(); g.arc(0,105,72,0,Math.PI*2); g.fillStyle='#facc15'; g.fill(); g.lineWidth=8; g.strokeStyle=INK; g.stroke();
  drawText(g,'RÁDIO',0,108,40,'#161622',null,0);
  g.beginPath(); g.arc(-88,-160,15,0,Math.PI*2); g.fillStyle=pulse>0.2?'#ef4444':'#475569'; g.fill(); g.lineWidth=5; g.strokeStyle=INK; g.stroke();
  if(pulse>0.05){ g.strokeStyle='#ef4444'; g.lineCap='round';
    for(let i=1;i<=3;i++){ g.lineWidth=12-i*2; g.beginPath(); g.arc(-170,-60,55+i*58+pulse*20,Math.PI*0.62,Math.PI*1.38); g.stroke(); } }
  g.restore();
}
function drawElevator(g,cx,topY,open01){
  const w=430,h=760;
  rrect(g,cx-w/2-26,topY-86,w+52,h+86,22,'#475569',INK,9);
  rrect(g,cx-120,topY-68,240,52,12,'#161622',INK,6);
  drawText(g,'▼  3',cx,topY-41,38,'#ef4444',null,0);
  const innerW=w-36, gap=innerW*clamp(open01,0,1);
  g.fillStyle='#fef9c3'; g.fillRect(cx-innerW/2,topY,innerW,h-24);
  g.fillStyle='#e7e5e4'; g.fillRect(cx-innerW/2,topY+h-150,innerW,126);
  g.strokeStyle=INK; g.lineWidth=6; g.beginPath(); g.moveTo(cx-innerW/2,topY+h-150); g.lineTo(cx+innerW/2,topY+h-150); g.stroke();
  drawText(g,'VAZIO',cx,topY+190,44,'rgba(22,22,34,0.35)',null,0);
  const doorW=(innerW-gap)/2;
  for(const sgn of[-1,1]){
    const dx=sgn<0?cx-innerW/2:cx+gap/2;
    rrect(g,dx,topY,doorW,h-24,8,'#94a3b8',INK,7);
    g.fillStyle='rgba(255,255,255,0.28)'; g.fillRect(dx+18,topY+24,26,h-80);
  }
}
function drawMonitorMenina(g,clockTime,meninaMouth,approach){
  drawCameraRoom(g,clockTime,approach);
  [54,382,710].forEach((mx2)=>{ rrect(g,mx2+14,252,288,126,8,'#7fa6c4',INK,4);
    g.fillStyle='#5b7f9e'; g.fillRect(mx2+18,336,280,40);
    g.fillStyle='#ef4444'; g.beginPath(); g.arc(mx2+40,276,9,0,Math.PI*2); g.fill(); });
  const mx=164,my=466,mw=752,mh=441;
  g.save(); g.beginPath(); g.roundRect(mx+4,my+4,mw-8,mh-8,8); g.clip();
  g.fillStyle='#476273'; g.fillRect(mx,my,mw,mh);
  g.fillStyle='#718d9e'; g.fillRect(mx,my+mh-86,mw,86);
  drawMenina(g,mx+452-approach*18,my+mh-58,442+approach*14,{expr:'creepySmile',blink:false,mouthOpen:meninaMouth,pose:'hug'});
  drawRafa(g,mx+300,my+mh-48,385,{isWalking:false,facing:1,pose:'alert',blink:false,mouthOpen:false,flashlightOn:false});
  g.fillStyle='rgba(15,23,42,0.14)';
  for(let ly=my;ly<my+mh;ly+=8) g.fillRect(mx,ly,mw,3);
  drawText(g,'REC  CÂM 5 — SALA',mx+62,my+38,28,'#e2e8f0','#0f172a',5,'left');
  g.restore();
  rrect(g,430,915,460,36,8,'#1e2433',null,0); drawText(g,'CÂM 5 • ESTA SALA',W/2+190,933,26,'#facc15',null,0);
}

// ---------- EP4 HELPERS ----------
function drawExitSign(g, x, y, on) {
  rrect(g, x - 150, y - 52, 300, 104, 18, on ? '#16a34a' : '#14532d', INK, 8);
  drawText(g, 'SAÍDA ➜', x, y + 2, 52, '#ffffff', INK, 10);
  if (on) { const gl = g.createRadialGradient(x, y, 30, x, y, 300);
    gl.addColorStop(0, 'rgba(34,197,94,0.45)'); gl.addColorStop(1, 'rgba(34,197,94,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(x, y, 300, 0, Math.PI * 2); g.fill(); }
}
function drawPadlockBig(g, cx, cy, shake) {
  g.save(); g.translate(cx + shake, cy); g.rotate(shake * 0.004);
  g.strokeStyle = INK; g.lineWidth = 30; g.lineCap = 'round';
  g.beginPath(); g.arc(0, -78, 86, Math.PI, 0); g.stroke();
  g.strokeStyle = '#cbd5e1'; g.lineWidth = 18;
  g.beginPath(); g.arc(0, -78, 86, Math.PI, 0); g.stroke();
  rrect(g, -128, -86, 256, 224, 34, '#facc15', INK, 10);
  g.beginPath(); g.arc(0, 6, 34, 0, Math.PI * 2); g.fillStyle = INK; g.fill();
  rrect(g, -15, 6, 30, 66, 12, INK, null, 0);
  g.restore();
}
function drawStairs(g, x, baseY, tL) {
  // escada a direita com degraus numerados acendendo (ele conta)
  for (let i = 0; i < 5; i++) {
    const sx = x + i * 86, sy = baseY - i * 74;
    rrect(g, sx, sy - 74, 300 - i * 30, 74, 8, i % 2 ? '#94a3b8' : '#aebfd2', INK, 6);
    const counted = tL >= 0.9 + i * 0.55;
    g.beginPath(); g.arc(sx + 52, sy - 112, 34, 0, Math.PI * 2);
    g.fillStyle = counted ? '#ef4444' : '#e2e8f0'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    drawText(g, String(i + 1), sx + 52, sy - 110, 40, counted ? '#ffffff' : '#64748b', null, 0);
  }
  rrect(g, x + 40, baseY - 560, 320, 76, 16, '#1e2433', INK, 7);
  drawText(g, 'ESCADA', x + 200, baseY - 520, 42, '#facc15', null, 0);
}
function drawWetPrint(g, px, py, sc, rot) {
  g.save(); g.translate(px, py); g.rotate(rot); g.scale(sc, sc);
  g.fillStyle = 'rgba(56,189,248,0.40)'; g.beginPath(); g.ellipse(0, 2, 38, 19, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#0284c7';
  g.beginPath(); g.ellipse(-10, 0, 23, 13, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(17, 0, 13, 10, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(-12, -3, 9, 3, -0.2, 0, Math.PI * 2); g.fill();
  g.restore();
}
function drawSeatedRafa(g, cx, baseY, mouthOpen, ghost) {
  // outro Rafa sentado na cadeira (mesmas cores/cap do rig), de frente
  g.save(); g.translate(cx, baseY);
  if (ghost) g.globalAlpha = 0.92;
  g.save(); g.scale(1.45, 1.32); drawChair(g, 0, 4); g.restore();
  for (const sgn of [-1, 1]) rrect(g, sgn * 118 - 42, -132, 84, 26, 12, '#334155', INK, 6);
  // pernas dobradas: coxas horizontais + canelas verticais + sapatos no chao
  for (const sgn of [-1, 1]) {
    drawLimb(g, sgn * 30, -112, sgn * 86, -100, 48, 44, '#27364d', '#1c283b', 7);
    drawLimb(g, sgn * 86, -100, sgn * 88, -22, 40, 34, '#27364d', '#1c283b', 7);
    rrect(g, sgn * 88 - 38, -34, 76, 34, 15, '#1e2433', INK, 7);
  }
  // tronco colete amarelo
  g.beginPath();
  g.moveTo(-72, -250); g.quadraticCurveTo(0, -272, 72, -250);
  g.lineTo(62, -96); g.quadraticCurveTo(0, -78, -62, -96); g.closePath();
  g.fillStyle = '#facc15'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(0, -258); g.lineTo(0, -92); g.stroke();
  rrect(g, -52, -218, 104, 34, 10, '#161622', null, 0);
  drawText(g, 'VIGIA', 0, -200, 26, '#facc15', null, 0);
  // bracos ate os apoios da cadeira
  for (const sgn of [-1, 1]) {
    drawLimb(g, sgn * 64, -238, sgn * 102, -168, 36, 30, '#facc15', '#eab308', 7);
    drawLimb(g, sgn * 102, -168, sgn * 96, -104, 30, 26, '#f2c29b', '#e0aa7e', 7);
    g.beginPath(); g.arc(sgn * 96, -96, 19, 0, Math.PI * 2);
    g.fillStyle = '#f2c29b'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  }
  // cabeca + cap
  g.beginPath(); g.arc(0, -330, 72, 0, Math.PI * 2);
  g.fillStyle = '#f2c29b'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(0, -352, 74, Math.PI * 1.02, Math.PI * 1.98);
  g.quadraticCurveTo(0, -392, -74, -352); g.closePath();
  g.fillStyle = '#1e3a5f'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  rrect(g, -86, -374, 172, 24, 12, '#16283f', INK, 6);
  for (const sgn of [-1, 1]) {
    g.beginPath(); g.arc(sgn * 27, -326, 13, 0, Math.PI * 2);
    g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.arc(sgn * 27, -324, 5.5, 0, Math.PI * 2); g.fillStyle = INK; g.fill();
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(sgn * 46, -352); g.lineTo(sgn * 12, -342); g.stroke();
  }
  if (mouthOpen) { g.beginPath(); g.ellipse(0, -282, 17, 21, 0, 0, Math.PI * 2);
    g.fillStyle = '#7f1d1d'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  else { g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-22, -280); g.quadraticCurveTo(0, -270, 22, -280); g.stroke(); }
  g.restore();
}
function drawMonitorChair(g, clockTime, opts) {
  // monitor grande CÂM 5: sala vazia + outro Rafa sentado (+ menina opcional)
  drawCameraRoom(g, clockTime, opts.tL || 0);
  [54, 382, 710].forEach((mx2) => { rrect(g, mx2 + 14, 252, 288, 126, 8, '#7fa6c4', INK, 4);
    g.fillStyle = '#5b7f9e'; g.fillRect(mx2 + 18, 336, 280, 40);
    g.fillStyle = '#ef4444'; g.beginPath(); g.arc(mx2 + 40, 276, 9, 0, Math.PI * 2); g.fill(); });
  const mx = 164, my = 466, mw = 752, mh = 441;
  g.save(); g.beginPath(); g.roundRect(mx + 4, my + 4, mw - 8, mh - 8, 8); g.clip();
  g.fillStyle = '#476273'; g.fillRect(mx, my, mw, mh);
  g.fillStyle = '#718d9e'; g.fillRect(mx, my + mh - 86, mw, 86);
  g.strokeStyle = '#0f172a'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(mx, my + mh - 86); g.lineTo(mx + mw, my + mh - 86); g.stroke();
  if (opts.menina) drawMenina(g, mx + 585, my + mh - 52, 380,
    { expr: 'worried', blink: false, mouthOpen: !!opts.meninaMouth, pose: 'point' });
  if (opts.seated) {
    const rise = clamp(((opts.tL || 0) - 0.85) / 0.5, 0, 1);
    g.save(); g.globalAlpha = Math.max(0.001, rise);
    g.translate(mx + 330, my + mh - 46); g.scale(0.88, 0.88); g.translate(-(mx + 330), -(my + mh - 46));
    drawSeatedRafa(g, mx + 330, my + mh - 46 + (1 - rise) * 26, !!opts.seatedMouth, true);
    g.restore();
    if (opts.circle) { g.save(); g.strokeStyle = '#ef4444'; g.lineWidth = 10; g.lineCap = 'round';
      g.beginPath(); g.arc(mx + 330, my + mh - 250, 205 + Math.sin((opts.tL || 0) * 6) * 7, 0, Math.PI * 2); g.stroke(); g.restore(); }
  } else {
    drawChair(g, mx + 330, my + mh - 46);
    drawBunny(g, mx + 330, my + mh - 134, 0.9);
  }
  g.fillStyle = 'rgba(15,23,42,0.14)';
  for (let ly = my; ly < my + mh; ly += 8) g.fillRect(mx, ly, mw, 3);
  if (Math.floor((opts.tL || 0) * 2) % 2 === 0) { g.fillStyle = '#ef4444'; g.beginPath(); g.arc(mx + 38, my + 36, 12, 0, Math.PI * 2); g.fill(); }
  drawText(g, 'REC  CÂM 5 — SALA', mx + 62, my + 38, 28, '#e2e8f0', '#0f172a', 5, 'left');
  drawText(g, opts.clock || clockTime, mx + mw - 26, my + 38, 28, '#e2e8f0', '#0f172a', 5, 'right');
  g.restore();
  rrect(g, 430, 915, 460, 36, 8, '#1e2433', null, 0);
  drawText(g, 'CÂM 5 • ESTA SALA', W / 2 + 190, 933, 26, '#facc15', null, 0);
}

// ===== V2 CENÁRIOS DISTINTOS =====
function placeSign(g, txt, x, y, w, col = '#1e2433', fg = '#facc15', size = 40) {
  rrect(g, x - w / 2, y - 42, w, 84, 18, col, INK, 7);
  drawText(g, txt, x, y + 2, size, fg, null, 0);
}
function sceneFloor(g, col = '#edf2f8') {
  g.fillStyle = col; g.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  g.fillStyle = 'rgba(148,163,184,0.20)'; g.fillRect(0, FLOOR_Y, W, 110);
  g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.moveTo(0, FLOOR_Y); g.lineTo(W, FLOOR_Y); g.stroke();
}
function ceilingLights(g, dark = false) {
  g.fillStyle = dark ? '#2b3448' : '#d1dff0'; g.fillRect(0, 96, W, 150);
  g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(0, 246); g.lineTo(W, 246); g.stroke();
  for (let lx = 70; lx < W; lx += 320) {
    rrect(g, lx, 158, 150, 28, 13, dark ? '#475569' : '#fef9c3', INK, 5);
    if (!dark) { const lg = g.createLinearGradient(lx + 75, 186, lx + 75, 430);
      lg.addColorStop(0, 'rgba(254,249,195,0.32)'); lg.addColorStop(1, 'rgba(254,249,195,0)');
      g.fillStyle = lg; g.beginPath();
      g.moveTo(lx + 8, 186); g.lineTo(lx + 142, 186); g.lineTo(lx + 225, 430); g.lineTo(lx - 75, 430);
      g.closePath(); g.fill(); }
  }
}
function shutter(g, x, y, w, h, dark = true) {
  rrect(g, x, y, w, h, 8, dark ? '#5b6b82' : '#b4c6db', INK, 6);
  g.save(); g.beginPath(); g.rect(x + 3, y + 3, w - 6, h - 6); g.clip();
  for (let yy = y + 30; yy < y + h; yy += 32) {
    g.strokeStyle = dark ? '#43536a' : '#7c92ad'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke();
  }
  g.restore();
}
function drawTableSet(g, cx, baseY, s = 1) {
  g.save(); g.translate(cx, baseY); g.scale(s, s);
  g.fillStyle = 'rgba(22,22,34,0.18)';
  g.beginPath(); g.ellipse(0, 8, 150, 18, 0, 0, Math.PI * 2); g.fill();
  for (const sgn of [-1, 1]) { // cadeiras
    rrect(g, sgn * 118 - 34, -118, 68, 74, 12, '#f59e0b', INK, 6);
    rrect(g, sgn * 118 - 38, -52, 76, 20, 8, '#d97706', INK, 6);
    rrect(g, sgn * 118 - 8, -34, 16, 40, 5, '#475569', INK, 5);
  }
  rrect(g, -14, -92, 28, 96, 8, '#64748b', INK, 6); // pé da mesa
  g.beginPath(); g.ellipse(0, -104, 132, 34, 0, 0, Math.PI * 2);
  g.fillStyle = '#f8fafc'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(-42, -112, 30, 10, 0, 0, Math.PI * 2);
  g.fillStyle = '#fca5a5'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  rrect(g, 34, -140, 26, 34, 6, '#38bdf8', INK, 5); // copo esquecido
  g.restore();
}
// C1 — PRAÇA DE ALIMENTAÇÃO: balcões fechados, mesas, saída ao fundo
function drawFoodCourt(g, o) {
  g.fillStyle = '#e8eef7'; g.fillRect(0, 96, W, FLOOR_Y - 96);
  ceilingLights(g, true);
  placeSign(g, 'PRAÇA DE ALIMENTAÇÃO', 470, 330, 720, '#7c2d12', '#ffffff', 42);
  const shops = [['PIZZA', '#ef4444'], ['BURGER', '#f59e0b'], ['SUSHI', '#38bdf8']];
  shops.forEach(([name, col], i) => {
    const x = 30 + i * 300;
    rrect(g, x, 430, 280, 96, 12, col, INK, 6);
    drawText(g, name, x + 140, 480, 46, '#ffffff', INK, 8);
    shutter(g, x + 12, 540, 256, 330, true);
    rrect(g, x - 4, 880, 288, 58, 10, '#94a3b8', INK, 6); // balcão
    drawText(g, 'FECHADO', x + 140, 700, 34, 'rgba(248,113,113,0.95)', INK, 7);
  });
  // porta de saída ao fundo direito, verde piscando
  rrect(g, 930, 470, 140, 470, 10, '#334669', INK, 7);
  g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(1000, 470); g.lineTo(1000, 940); g.stroke();
  placeSign(g, 'SAÍDA ➜', 925, 400, 240, o.exitOn ? '#16a34a' : '#14532d', '#ffffff', 40);
  sceneFloor(g);
  drawTableSet(g, 215, FLOOR_Y + 96, 0.92);
  drawTableSet(g, 830, FLOOR_Y + 150, 1.05);
  drawRafa(g, o.rafaX, FLOOR_Y + 140, 530, { isRunning: true, walkPhase: o.t * 2.3,
    facing: 1, pose: 'alert', blink: o.blink, mouthOpen: o.mouth, flashlightOn: true });
}
// C2 — CORREDOR DAS LOJAS: vitrines com manequins, pegadas ao lado
function drawShopsCorridor(g, o) {
  g.fillStyle = '#e4edf8'; g.fillRect(0, 96, W, FLOOR_Y - 96);
  ceilingLights(g, false);
  placeSign(g, 'CORREDOR DAS LOJAS', 540, 330, 640, '#1e2433', '#facc15', 42);
  const shops = [['MODA', '#f87171'], ['ÓTICA', '#38bdf8'], ['GAMES', '#34d399']];
  shops.forEach(([name, col], i) => {
    const x = 24 + i * 352;
    rrect(g, x, 430, 330, 96, 12, col, INK, 6);
    drawText(g, name, x + 165, 480, 46, '#ffffff', INK, 8);
    rrect(g, x + 14, 540, 302, 520, 8, '#9fb8d4', INK, 6); // vitrine vidro escuro
    g.fillStyle = 'rgba(255,255,255,0.20)';
    g.beginPath(); g.moveTo(x + 60, 540); g.lineTo(x + 120, 540); g.lineTo(x + 30, 1060); g.lineTo(x - 10, 1060);
    g.closePath(); g.fill();
    // manequim sem cabeça na vitrine (silhueta)
    g.fillStyle = '#334155';
    g.beginPath(); g.arc(x + 165, 640, 34, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x + 165, 790, 54, 118, 0, 0, Math.PI * 2); g.fill();
    g.fillRect(x + 158, 880, 14, 150);
    g.beginPath(); g.ellipse(x + 165, 1040, 62, 14, 0, 0, Math.PI * 2); g.fill();
    if (i === 1) drawText(g, '👓', x + 165, 700, 64, '#ffffff', null, 0);
  });
  sceneFloor(g);
  drawBench(g, 120, FLOOR_Y + 30, 230);
  drawPottedPlant(g, 955, FLOOR_Y + 26, 0.95);
  drawRafa(g, o.rafaX, FLOOR_Y + 140, 530, { isRunning: true, walkPhase: o.t * 2.3,
    facing: 1, pose: 'shock', blink: o.blink, mouthOpen: o.mouth, flashlightOn: true, flashlightAngle: 0.5 });
}
// C3 — ESCADA DE INCÊNDIO inteira: porta PISO 2 em cima, lance descendo,
// corrimão, números nos espelhos acendendo, porta TÉRREO embaixo. Rafa desce.
function drawStairwell(g, o) {
  g.fillStyle = '#dfe7f2'; g.fillRect(0, 96, W, FLOOR_Y - 96);
  ceilingLights(g, false);
  placeSign(g, 'ESCADA DE INCÊNDIO', 540, 330, 660, '#7f1d1d', '#ffffff', 42);
  // geometria: patamar superior esquerda, 8 degraus descendo p/ direita, patamar inferior
  const topX = 40, topY = 560, stepW = 92, stepH = 72, n = 8;
  const botX = topX + n * stepW, botY = topY + n * stepH; // 902, 1136
  // parede do fundo com faixa de emergência
  g.fillStyle = '#cbd8ea'; g.fillRect(0, 400, W, 90);
  drawText(g, 'ROTA DE FUGA ➜', 540, 446, 36, '#16a34a', null, 0);
  // porta superior PISO 2 (de onde ele veio)
  rrect(g, 66, 300, 190, 268, 10, '#475569', INK, 7);
  rrect(g, 92, 330, 138, 90, 8, '#93c5fd', INK, 5);
  placeSign(g, 'PISO 2', 161, 470, 170, '#1e2433', '#ffffff', 34);
  g.beginPath(); g.arc(232, 520, 11, 0, Math.PI * 2); g.fillStyle = '#facc15'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  // patamar superior
  rrect(g, 40, topY - 26, 250, 30, 8, '#94a3b8', INK, 6);
  // degraus: bloco sólido em escada (perfil), número no espelho
  for (let i = 0; i < n; i++) {
    const sx = topX + 120 + i * stepW, sy = topY + i * stepH;
    // corpo do degrau até o chão (sólido, sem flutuar)
    rrect(g, sx, sy, stepW + 6, FLOOR_Y - sy, 4, i % 2 ? '#aebfd2' : '#c3d2e4', INK, 5);
    rrect(g, sx - 6, sy - 16, stepW + 18, 20, 7, '#64748b', INK, 5); // piso do degrau
    const counted = o.tL >= 0.7 + i * 0.34;
    g.beginPath(); g.arc(sx + stepW / 2, sy + 44, 27, 0, Math.PI * 2);
    g.fillStyle = counted ? '#ef4444' : '#e2e8f0'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    drawText(g, String(i + 1), sx + stepW / 2, sy + 46, 34, counted ? '#ffffff' : '#64748b', null, 0);
  }
  // patamar inferior + porta TÉRREO
  rrect(g, botX + 60, botY - 16, 190, 20, 7, '#64748b', INK, 5);
  // corrimão diagonal acompanhando os degraus + montantes
  g.strokeStyle = '#334155'; g.lineWidth = 16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(120, topY - 190); g.lineTo(botX + 130, botY - 190); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.moveTo(120, topY - 198); g.lineTo(botX + 130, botY - 198); g.stroke();
  for (let i = 0; i <= n; i += 2) {
    const mx = 150 + i * stepW, my = topY + i * stepH;
    g.strokeStyle = '#475569'; g.lineWidth = 11;
    g.beginPath(); g.moveTo(mx, my - 16); g.lineTo(mx, my - 178); g.stroke();
  }
  sceneFloor(g);
  // porta térreo à direita embaixo (destino)
  rrect(g, 880, 760, 180, FLOOR_Y - 760, 10, '#334669', INK, 7);
  rrect(g, 906, 800, 128, 150, 8, '#93c5fd', INK, 5);
  placeSign(g, 'TÉRREO', 970, 1010, 180, '#14532d', '#ffffff', 34);
  drawExitSign(g, 970, 700, true);
  // Rafa descendo de verdade: posição interpolada degrau a degrau
  const prog = clamp(o.tL / 4.4, 0, 1);
  const fx = lerp(215, botX + 40, prog);
  const fy = lerp(topY - 6, botY - 6, prog) + Math.abs(Math.sin(o.t * 7)) * -10;
  drawRafa(g, fx, fy + 118, 440, { isRunning: true, walkPhase: o.t * 2.6,
    facing: 1, pose: 'shock', blink: o.blink, mouthOpen: false, flashlightOn: false });
  // rádio na mão dele (fonte da voz), pequeno e junto ao corpo
  ctxSaveRadio(g, fx + 105, fy - 150, o.pulse);
}
function ctxSaveRadio(g, cx, cy, pulse) {
  g.save(); g.translate(cx, cy); g.scale(0.30, 0.30); g.translate(-cx, -cy);
  drawRadioProp(g, cx, cy, pulse); g.restore();
}
// C4 — PORTA DE SAÍDA do térreo: vidro, rua à noite fora, cadeado na corrente
function drawExitDoorScene(g, o) {
  g.fillStyle = '#e4edf8'; g.fillRect(0, 96, W, FLOOR_Y - 96);
  ceilingLights(g, false);
  placeSign(g, 'SAÍDA — TÉRREO', 540, 330, 560, '#14532d', '#ffffff', 42);
  // porta dupla de vidro grande, noite/rua do outro lado
  const dx = 250, dy = 430, dw = 580, dh = FLOOR_Y - dy;
  rrect(g, dx - 22, dy - 22, dw + 44, dh + 22, 14, '#475569', INK, 8);
  g.save(); g.beginPath(); g.roundRect(dx, dy, dw, dh, 8); g.clip();
  const sky = g.createLinearGradient(0, dy, 0, dy + dh);
  sky.addColorStop(0, '#0b1020'); sky.addColorStop(0.65, '#1e2a44'); sky.addColorStop(1, '#2c3d5c');
  g.fillStyle = sky; g.fillRect(dx, dy, dw, dh);
  // lua + estrelas + prédios + rua com faixa
  g.beginPath(); g.arc(dx + dw - 110, dy + 110, 46, 0, Math.PI * 2); g.fillStyle = '#fef9c3'; g.fill();
  g.beginPath(); g.arc(dx + dw - 88, dy + 96, 40, 0, Math.PI * 2); g.fillStyle = '#0b1020'; g.fill();
  g.fillStyle = '#ffffff';
  for (const [sx, sy] of [[70, 80], [180, 140], [300, 70], [420, 160], [120, 220]]) { g.beginPath(); g.arc(dx + sx, dy + sy, 5, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#16203a';
  g.fillRect(dx + 30, dy + 300, 150, 330); g.fillRect(dx + dw - 210, dy + 250, 170, 380);
  g.fillStyle = '#facc15';
  for (const [wx, wy] of [[70, 350], [120, 420], [700 - 160, 320], [700 - 110, 400]]) g.fillRect(dx + wx, dy + wy, 26, 34);
  g.fillStyle = '#243554'; g.fillRect(dx, dy + dh - 190, dw, 190);
  g.fillStyle = '#f8fafc';
  for (let i = 0; i < 5; i++) g.fillRect(dx + 40 + i * 118, dy + dh - 104, 66, 16);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.moveTo(dx + dw / 2, dy); g.lineTo(dx + dw / 2, dy + dh); g.stroke();
  rrect(g, dx + dw / 2 - 46, dy + dh * 0.46, 20, 150, 10, '#e2e8f0', INK, 5);
  rrect(g, dx + dw / 2 + 26, dy + dh * 0.46, 20, 150, 10, '#e2e8f0', INK, 5);
  // corrente + cadeado prendendo as duas folhas
  g.strokeStyle = '#64748b'; g.lineWidth = 13; g.lineCap = 'round'; g.setLineDash([20, 14]);
  g.beginPath(); g.moveTo(dx + dw / 2 - 120, dy + dh * 0.42);
  g.quadraticCurveTo(dx + dw / 2, dy + dh * 0.52, dx + dw / 2 + 120, dy + dh * 0.42); g.stroke();
  g.setLineDash([]);
  drawExitSign(g, 540, 408, o.exitOn);
  sceneFloor(g);
  drawRafa(g, 185, FLOOR_Y + 140, 530, { isWalking: false, facing: 1, pose: 'shock',
    blink: o.blink, mouthOpen: o.mouth, flashlightOn: true });
  drawPadlockBig(g, 540, 900, o.shake);
}
// C5 — ESTACIONAMENTO coberto: pilares, carros, vagas, alto-falante no pilar
function drawCar(g, cx, baseY, col, s = 1) {
  g.save(); g.translate(cx, baseY); g.scale(s, s);
  g.fillStyle = 'rgba(22,22,34,0.25)';
  g.beginPath(); g.ellipse(0, 10, 215, 20, 0, 0, Math.PI * 2); g.fill();
  rrect(g, -205, -118, 410, 96, 34, col, INK, 8);
  g.beginPath();
  g.moveTo(-130, -118); g.quadraticCurveTo(-95, -205, -30, -212);
  g.lineTo(80, -212); g.quadraticCurveTo(140, -200, 158, -118); g.closePath();
  g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  rrect(g, -105, -196, 105, 66, 12, '#bfdbfe', INK, 6);
  rrect(g, 18, -196, 100, 66, 12, '#bfdbfe', INK, 6);
  rrect(g, 168, -92, 40, 30, 10, '#fef9c3', INK, 5);
  rrect(g, -208, -92, 34, 30, 10, '#ef4444', INK, 5);
  for (const wx of [-128, 128]) {
    g.beginPath(); g.arc(wx, -18, 46, 0, Math.PI * 2);
    g.fillStyle = '#1e2433'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.arc(wx, -18, 20, 0, Math.PI * 2); g.fillStyle = '#cbd5e1'; g.fill();
  }
  g.restore();
}
function drawParking(g, o) {
  g.fillStyle = '#39445c'; g.fillRect(0, 96, W, FLOOR_Y - 96);
  ceilingLights(g, true);
  placeSign(g, 'ESTACIONAMENTO', 540, 330, 600, '#1e2433', '#facc15', 44);
  // pilares numerados
  for (const [px, num] of [[90, 'A1'], [500, 'A2'], [905, 'A3']]) {
    rrect(g, px, 400, 96, FLOOR_Y - 400, 8, '#8fa3bd', INK, 7);
    rrect(g, px, 400, 96, 120, 8, '#facc15', INK, 6);
    drawText(g, num, px + 48, 462, 44, '#161622', null, 0);
    for (let yy = 760; yy < FLOOR_Y; yy += 90) { g.fillStyle = '#334155'; g.fillRect(px + 6, yy, 84, 34); }
  }
  drawCar(g, 300, FLOOR_Y + 6, '#3b82f6', 0.92);
  drawCar(g, 790, FLOOR_Y + 6, '#ef4444', 0.92);
  sceneFloor(g, '#4b5872');
  // vagas pintadas no chão
  g.strokeStyle = '#f8fafc'; g.lineWidth = 9;
  for (let i = 0; i < 4; i++) {
    g.beginPath(); g.moveTo(60 + i * 265, FLOOR_Y + 26); g.lineTo(20 + i * 265, FLOOR_Y + 210); g.stroke();
  }
  drawText(g, 'VAGA 12', 300, FLOOR_Y + 252, 34, 'rgba(248,250,252,0.8)', null, 0);
  drawText(g, 'VAGA 13', 790, FLOOR_Y + 252, 34, 'rgba(248,250,252,0.8)', null, 0);
  // alto-falante preso no pilar A2
  drawSpeaker(g, 548, 640, o.pulse);
  drawRafa(g, 540, FLOOR_Y + 168, 540, { isWalking: false, facing: 1, pose: 'shock',
    blink: o.blink, mouthOpen: false, flashlightOn: true });
}
// C6–C10 — GUARITA do estacionamento: janela p/ carros, monitor CÂM 5 dentro
function drawBooth(g, o) {
  g.fillStyle = '#dfe7f2'; g.fillRect(0, 96, W, FLOOR_Y - 96);
  ceilingLights(g, false);
  placeSign(g, 'GUARITA DO ESTACIONAMENTO', 540, 326, 860, '#1e2433', '#facc15', 38);
  // janela grande mostrando o estacionamento (continuidade do lugar anterior)
  rrect(g, 46, 410, 330, 430, 14, '#39445c', INK, 8);
  g.save(); g.beginPath(); g.roundRect(58, 422, 306, 406, 10); g.clip();
  g.fillStyle = '#2b3448'; g.fillRect(58, 422, 306, 406);
  drawCar(g, 205, 812, '#3b82f6', 0.62);
  rrect(g, 300, 422, 52, 406, 6, '#8fa3bd', INK, 5);
  drawText(g, 'A2', 326, 478, 30, '#161622', null, 0);
  g.restore();
  drawText(g, 'JANELA', 211, 878, 28, '#64748b', null, 0);
  // monitor grande CÂM 5 na parede
  const mx = 420, my = 410, mw = 614, mh = 500;
  rrect(g, mx, my, mw, mh, 22, '#1e2433', INK, 9);
  const sx = mx + 22, sy = my + 22, sw = mw - 44, sh = mh - 92;
  g.save(); g.beginPath(); g.roundRect(sx, sy, sw, sh, 10); g.clip();
  g.fillStyle = '#476273'; g.fillRect(sx, sy, sw, sh);
  g.fillStyle = '#718d9e'; g.fillRect(sx, sy + sh - 76, sw, 76);
  g.strokeStyle = '#0f172a'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(sx, sy + sh - 76); g.lineTo(sx + sw, sy + sh - 76); g.stroke();
  
  if (o.meninaMonitor) drawMenina(g, sx + 452, sy + sh - 44, 330,
    { expr: 'worried', blink: false, mouthOpen: !!o.meninaMouth, pose: 'point' });
  if (o.seated) {
    const rise = clamp(((o.tL || 0) - 0.85) / 0.5, 0, 1);
    g.save(); g.globalAlpha = Math.max(0.001, rise);
    drawSeatedRafa(g, sx + 240, sy + sh - 40 + (1 - rise) * 24, !!o.seatedMouth, true);
    g.restore();
    if (o.circle) { g.strokeStyle = '#ef4444'; g.lineWidth = 10;
      g.beginPath(); g.arc(sx + 240, sy + sh - 225, 190 + Math.sin((o.tL || 0) * 6) * 7, 0, Math.PI * 2); g.stroke(); }
  } else {
    drawChair(g, sx + 240, sy + sh - 40);
    drawBunny(g, sx + 240, sy + sh - 128, 0.9);
  }
  g.fillStyle = 'rgba(15,23,42,0.14)';
  for (let ly = sy; ly < sy + sh; ly += 8) g.fillRect(sx, ly, sw, 3);
  if (Math.floor((o.tL || 0) * 2) % 2 === 0) { g.fillStyle = '#ef4444'; g.beginPath(); g.arc(sx + 36, sy + 36, 12, 0, Math.PI * 2); g.fill(); }
  drawText(g, 'REC  CÂM 5 — SALA', sx + 60, sy + 38, 27, '#e2e8f0', '#0f172a', 5, 'left');
  drawText(g, o.clock || '03:23', sx + sw - 24, sy + 38, 27, '#e2e8f0', '#0f172a', 5, 'right');
  g.restore();
  drawText(g, 'CÂM 5 • SALA DE CÂMERAS (GRAVAÇÃO)', mx + mw / 2, my + mh - 34, 27, '#facc15', null, 0);
  // mesa da guarita + relógio de parede
  rrect(g, 60, 1006, 960, 56, 12, '#94a3b8', INK, 7);
  rrect(g, 100, 1062, 880, FLOOR_Y - 1062, 6, '#64748b', INK, 7);
  rrect(g, 700, 976, 190, 24, 6, '#1e2433', INK, 5);
  sceneFloor(g);
  if (o.meninaPhysical) drawMenina(g, 855, FLOOR_Y + 132, 470,
    { expr: 'worried', blink: false, mouthOpen: !!o.meninaMouth, pose: 'point' });
  drawRafa(g, o.rafaX || 300, FLOOR_Y + 150, 535, { isWalking: false, facing: 1,
    pose: o.pose || 'shock', blink: o.blink, mouthOpen: !!o.mouth, flashlightOn: false });
}
// C11 — CORREDOR DE SERVIÇO longo, portas numeradas, sala ao fundo
function drawServiceCorridor(g, o) {
  g.fillStyle = '#e2e9f4'; g.fillRect(0, 96, W, FLOOR_Y - 96);
  ceilingLights(g, false);
  placeSign(g, 'CORREDOR DE SERVIÇO', 540, 330, 680, '#334155', '#ffffff', 42);
  // canos no teto
  g.strokeStyle = '#94a3b8'; g.lineWidth = 20; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 400); g.lineTo(W, 400); g.stroke();
  g.strokeStyle = '#f59e0b'; g.lineWidth = 12;
  g.beginPath(); g.moveTo(0, 436); g.lineTo(W, 436); g.stroke();
  // portas numeradas diminuindo = corredor longo
  const doors = [['DEPÓSITO', 40, 1], ['LIMPEZA', 320, 0.86], ['MANUTENÇÃO', 565, 0.72], ['SALA DE CÂMERAS', 775, 0.58]];
  for (const [name, dx, sc] of doors) {
    const dw = 240 * sc, dh = 620 * sc, dy = FLOOR_Y - dh;
    rrect(g, dx, dy, dw, dh, 10, name.startsWith('SALA') ? '#7f1d1d' : '#64748b', INK, 7);
    rrect(g, dx + dw * 0.18, dy + 40 * sc, dw * 0.64, 110 * sc, 8, '#93c5fd', INK, 5);
    drawText(g, name, dx + dw / 2, dy + 205 * sc, Math.max(24, 34 * sc), '#ffffff', INK, 7);
    g.beginPath(); g.arc(dx + dw - 34 * sc, dy + dh * 0.55, 11 * sc, 0, Math.PI * 2);
    g.fillStyle = '#facc15'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  }
  // seta vermelha apontando pra sala ao fundo
  ctxArrow(g, 700, 560, 905, 560, '#ef4444');
  sceneFloor(g);
  drawRafa(g, o.rafaX, FLOOR_Y + 145, 535, { isRunning: true, walkPhase: o.t * 2.5,
    facing: 1, pose: 'shock', blink: o.blink, mouthOpen: o.mouth, flashlightOn: true });
}
function ctxArrow(g, x1, y1, x2, y2, col) {
  g.strokeStyle = col; g.lineWidth = 20; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.moveTo(x2 - 62, y2 - 44); g.lineTo(x2, y2); g.lineTo(x2 - 62, y2 + 44); g.stroke();
}
// C12/B6 — LOJA DE BRINQUEDOS (lugar de esconder) com prateleiras
function drawToyStore(g, o) {
  g.fillStyle = '#fdf2e3'; g.fillRect(0, 96, W, FLOOR_Y - 96);
  ceilingLights(g, false);
  placeSign(g, 'LOJA DE BRINQUEDOS', 540, 330, 700, '#db2777', '#ffffff', 44);
  // prateleiras com brinquedos
  for (let s = 0; s < 3; s++) {
    const sy = 520 + s * 215;
    rrect(g, 46, sy + 130, 700, 26, 8, '#b45309', INK, 6);
    const toys = ['🧸', '🚗', '⚽', '🎈', '🤖', '🪁'];
    toys.forEach((em, i) => drawText(g, em, 130 + i * 112, sy + 62, 78, '#ffffff', null, 0));
  }
  rrect(g, 46, 460, 26, 720, 8, '#92400e', INK, 6);
  rrect(g, 720, 460, 26, 720, 8, '#92400e', INK, 6);
  // porta da loja aberta à direita (por onde ele entrou)
  rrect(g, 820, 470, 210, FLOOR_Y - 470, 10, '#334669', INK, 7);
  g.beginPath(); g.moveTo(820, 470); g.lineTo(905, 520); g.lineTo(905, FLOOR_Y - 40); g.lineTo(820, FLOOR_Y);
  g.closePath(); g.fillStyle = '#93c5fd'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  drawText(g, 'ENTRADA', 925, 560, 30, '#ffffff', INK, 7);
  sceneFloor(g, '#f7ead2');
  if (o.menina) drawMenina(g, 800, FLOOR_Y + 130, 470,
    { expr: 'worried', blink: false, mouthOpen: !!o.meninaMouth, pose: 'point' });
  drawRafa(g, o.rafaX || 430, FLOOR_Y + 145, 535, { isWalking: false, facing: 1,
    pose: o.pose || 'shock', blink: o.blink, mouthOpen: !!o.mouth, flashlightOn: true });
}

// ---------- MASTER FRAME RENDERER EP4 CORRER V2 ----------
window.renderFrame = function renderFrame(frameIndex) {
  if (!TIMELINE) return;
  const f = clamp(Math.floor(frameIndex), 0, TIMELINE.total_frames - 1);
  const t = f / FPS;
  ctx.clearRect(0, 0, W, H);
  const activeLine = getActiveLine(t);
  const activeSpk = activeLine ? activeLine.speaker : null;
  const mouthAnim = Math.sin(t * 25) > -0.18;
  const rafaMouth = activeSpk === 'rafa' && mouthAnim;
  const meninaMouth = activeSpk === 'menina' && mouthAnim;
  const vozMouth = activeSpk === 'voz' && mouthAnim;
  const rafaBlink = (t % 3.5) > 3.36;
  const clockTime = getHudClock(t);
  const hudProg = lerp(0.42, 0.96, t / TIMELINE.total_dur);
  const b = TIMELINE.beats;

  const corridor = (zoom, focusX, opts, rafaOpts, rafaX) => {
    ctx.save();
    ctx.translate(W / 2, H * 0.49); ctx.scale(zoom, zoom); ctx.translate(-focusX, -985);
    drawMallCorridor(ctx, Object.assign({ clockTime }, opts));
    if (rafaX !== null) drawRafa(ctx, rafaX, FLOOR_Y + 112, 515, Object.assign({
      isWalking: false, facing: 1, blink: rafaBlink, mouthOpen: rafaMouth, flashlightOn: true,
    }, rafaOpts));
    ctx.restore();
  };
  const roomZoom = (tL, dur, fn) => {
    const zoom = lerp(1.02, 1.15, easeOutCubic(tL / dur));
    ctx.save(); ctx.translate(W / 2, H * 0.45); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H * 0.45);
    fn(); ctx.restore();
  };

  let shakeAmp = 0;
  for (const ev of [b.b1[0] + 0.4, b.c4[0] + 0.5, b.c7[0] + 0.9, b.c10[0] + 0.55, b.c12[0] + 0.55]) {
    const dt = t - ev; if (dt >= 0 && dt < 0.45) shakeAmp = Math.max(shakeAmp, (1 - dt / 0.45) * 11);
  }
  ctx.save();
  if (shakeAmp > 0.3) ctx.translate(Math.sin(t * 95) * shakeAmp, Math.cos(t * 83) * shakeAmp * 0.7);

  if (t < b.b0[1]) {
    // ===== B0 RECAP ep3 P&B: menina atras dele no monitor =====
    const tL = t - b.b0[0];
    roomZoom(tL, b.b0[1] - b.b0[0], () => {
      drawMonitorMenina(ctx, '03:21', false, 1.2);
      drawRafa(ctx, 205, FLOOR_Y + 140, 520, { isWalking: false, facing: 1, pose: 'shock',
        blink: false, mouthOpen: rafaMouth, flashlightOn: false });
    });
    ctx.save(); ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.fillStyle = 'rgba(10,10,16,0.25)'; ctx.fillRect(0, 96, W, H - 96);
    rrect(ctx, 90, 1380, 900, 190, 28, 'rgba(10,10,16,0.88)', '#ffffff', 6);
    drawText(ctx, 'NOITE 3: ELA ESTAVA', W / 2, 1440, 56, '#ffffff', INK, 12);
    drawText(ctx, 'ATRÁS DELE NO MONITOR', W / 2, 1512, 50, '#e2e8f0', INK, 11);
    drawTiltedPopup(ctx, 'RECAPITULANDO...', 540, 300, -3, '#ffffff', '#161622', popScale(tL - 0.3, 0.24));

  } else if (t < b.b0b[1]) {
    drawVocesEscolheram(ctx, t - b.b0b[0]);

  } else if (t < b.b1[1]) {
    // ===== B1 ele corre da sala, cadeira+coelhinho ficam pra tras =====
    const tL = t - b.b1[0];
    const prog = easeOutCubic(clamp(tL / 3.6, 0, 1));
    roomZoom(tL, b.b1[1] - b.b1[0], () => {
      drawCameraRoom(ctx, clockTime, tL);
      [54, 382, 710].forEach((mx2) => { rrect(ctx, mx2 + 14, 252, 288, 126, 8, '#7fa6c4', INK, 4);
        ctx.fillStyle = '#5b7f9e'; ctx.fillRect(mx2 + 18, 336, 280, 40); });
      drawChair(ctx, 300, FLOOR_Y + 130);
      drawBunny(ctx, 300, FLOOR_Y + 42, 0.95);
      // seta de fuga + linhas de velocidade
      ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(560, 560); ctx.lineTo(880, 560);
      ctx.moveTo(790, 480); ctx.lineTo(890, 560); ctx.lineTo(790, 640); ctx.stroke();
      drawRafa(ctx, lerp(470, 830, prog), FLOOR_Y + 140, 530, {
        isRunning: true, walkPhase: t * 2.3, facing: 1, pose: 'alert',
        blink: rafaBlink, mouthOpen: rafaMouth, flashlightOn: true,
      });
    });
    if (tL >= 0.7 && tL < 2.6) drawTiltedPopup(ctx, 'ELE CORREU DA SALA!', 540, 1465, -4, '#ef4444', '#ffffff', popScale(tL - 0.7, 0.22));
    if (tL >= 2.6) drawTiltedPopup(ctx, 'A CADEIRA FICOU PRA TRÁS', 540, 1465, 3, '#ffffff', '#161622', popScale(tL - 2.6, 0.22) * 0.92);

  } else if (t < b.c1[1]) {
    // C1 PRAÇA DE ALIMENTAÇÃO: balcões fechados, mesas, saída verde ao fundo
    const tL = t - b.c1[0];
    const prog = easeOutCubic(clamp(tL / 4.2, 0, 1));
    drawFoodCourt(ctx, { t, tL, blink: rafaBlink, mouth: rafaMouth,
      exitOn: Math.floor(t * 2.4) % 2 === 0, rafaX: lerp(300, 700, prog) });
    if (tL >= 0.8) drawTiltedPopup(ctx, 'LOJAS APAGADAS', 400, 1465, -4, '#ef4444', '#ffffff', popScale(tL - 0.8, 0.22));

  } else if (t < b.c2[1]) {
    // C2 CORREDOR DAS LOJAS: vitrines/manequins, pegadas aparecendo ao lado
    const tL = t - b.c2[0];
    const prog = easeOutCubic(clamp(tL / 3.8, 0, 1));
    drawShopsCorridor(ctx, { t, tL, blink: rafaBlink, mouth: rafaMouth, rafaX: lerp(360, 680, prog) });
    const nP = clamp(Math.floor((tL - 0.3) / 0.42) + 1, 0, 8);
    for (let i = 0; i < nP; i++)
      drawWetPrint(ctx, 150 + i * 108, 1405 + (i % 2) * 56, 1.05 + i * 0.07, -0.12 + (i % 2) * 0.24);
    if (tL >= 0.9) drawTiltedPopup(ctx, 'PEGADAS DO LADO DELE!', 540, 1465, -4, '#38bdf8', '#161622', popScale(tL - 0.9, 0.22));

  } else if (t < b.c3[1]) {
    // C3 ESCADA DE INCÊNDIO inteira: Rafa desce degrau a degrau, rádio na mão
    const tL = t - b.c3[0];
    drawStairwell(ctx, { t, tL, blink: rafaBlink,
      pulse: activeSpk === 'voz' ? 0.55 + 0.45 * Math.sin(t * 9) : 0.15 });
    if (tL >= 1.0) drawTiltedPopup(ctx, 'ELE CONTA OS DEGRAUS', 540, 1465, -4, '#ef4444', '#ffffff', popScale(tL - 1.0, 0.22));

  } else if (t < b.c4[1]) {
    // C4 PORTA DE SAÍDA do térreo: rua à noite fora, corrente + cadeado
    const tL = t - b.c4[0];
    const shake = tL >= 0.55 && tL < 1.9 ? Math.sin(t * 55) * 9 : 0;
    drawExitDoorScene(ctx, { t, tL, blink: rafaBlink, mouth: rafaMouth, shake,
      exitOn: Math.floor(t * 2.4) % 2 === 0 });
    if (tL >= 0.8) drawTiltedPopup(ctx, 'SAÍDA TRANCADA!', 540, 1465, -4, '#ef4444', '#ffffff', popScale(tL - 0.8, 0.22), true);

  } else if (t < b.c5[1]) {
    // C5 ESTACIONAMENTO: carros, pilares A1-A3, alto-falante no pilar A2
    const tL = t - b.c5[0];
    drawParking(ctx, { t, tL, blink: rafaBlink,
      pulse: activeSpk === 'voz' ? 0.55 + 0.45 * Math.sin(t * 9) : 0.12 });
    if (tL >= 0.85) drawTiltedPopup(ctx, 'A VOZ NO ALTO-FALANTE!', 540, 700, -4, '#ef4444', '#ffffff', popScale(tL - 0.85, 0.22));
    if (tL >= 2.7) drawCircularSeal(ctx, 175, 1180, 'PLANTÃO', 'NOITE 4/7', popScale(tL - 2.7, 0.24) * 0.9, -9);

  } else if (t < b.c6[1]) {
    // ===== C6 mensagem: ele sentou, so pra testar =====
    const tL = t - b.c6[0];
    const zoom = lerp(0.96, 1.08, easeOutCubic(tL / (b.c6[1] - b.c6[0])));
    ctx.save(); ctx.translate(W / 2, H * 0.44); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H * 0.44);
    drawBooth(ctx,{t,tL,blink:rafaBlink,mouth:false,seated:false,clock:'03:25',rafaX:180,pose:'down'}); drawPhone(ctx, 'msg4', tL); ctx.restore();
    drawRafa(ctx, 180, FLOOR_Y + 150, 500, { isWalking: false, facing: 1, pose: 'down',
      blink: rafaBlink, mouthOpen: rafaMouth, flashlightOn: false });
    if (tL >= 0.7) drawTiltedPopup(ctx, 'ELE SENTOU?!', 620, 1465, -4, '#ef4444', '#ffffff', popScale(tL - 0.7, 0.22));

  } else if (t < b.c7[1]) {
    // C7 GUARITA: monitor CÂM 5 (gravação 03:23) mostra outro Rafa sentado
    const tL = t - b.c7[0];
    drawBooth(ctx, { t, tL, blink: rafaBlink, mouth: rafaMouth, seated: tL >= 0.85,
      seatedMouth: false, clock: '03:23', rafaX: 300 });
    if (tL >= 0.35 && tL < 1.6) drawTiltedPopup(ctx, 'NO MONITOR: 03:23', 540, 1465, 3, '#ffffff', '#161622', popScale(tL - 0.35, 0.2));
    if (tL >= 1.7) drawTiltedPopup(ctx, 'ALGUÉM SENTOU!', 600, 1465, -4, '#ef4444', '#ffffff', popScale(tL - 1.7, 0.22));

  } else if (t < b.c8[1]) {
    // C8 menina DENTRO da guarita, apontando pro monitor
    const tL = t - b.c8[0];
    drawBooth(ctx, { t, tL: tL + 2, blink: rafaBlink, mouth: false, seated: true,
      seatedMouth: false, meninaPhysical: true, meninaMouth, clock: '03:23', rafaX: 300 });
    if (tL >= 0.9) drawTiltedPopup(ctx, 'TREINANDO PRA NOITE 7', 580, 1465, -4, '#ef4444', '#ffffff', popScale(tL - 0.9, 0.22) * 0.95);
    if (tL >= 2.9) drawCircularSeal(ctx, 150, 1180, 'PLANTÃO', 'NOITE 7', popScale(tL - 2.9, 0.24) * 0.9, 9);

  } else if (t < b.c9[1]) {
    // C9 guarita, sentado circulado no monitor
    const tL = t - b.c9[0];
    drawBooth(ctx, { t, tL: tL + 2, blink: false, mouth: rafaMouth, seated: true,
      seatedMouth: false, circle: true, clock: '03:23', rafaX: 320, pose: 'alert' });
    if (tL >= 0.7) drawTiltedPopup(ctx, 'NO LUGAR DELE?!', 620, 1465, -4, '#ef4444', '#ffffff', popScale(tL - 0.7, 0.22));

  } else if (t < b.c10[1]) {
    // C10 outro Rafa falando no monitor da guarita: prazo 03:33
    const tL = t - b.c10[0];
    drawBooth(ctx, { t, tL: tL + 2, blink: rafaBlink, mouth: false, seated: true,
      seatedMouth: vozMouth, circle: true, clock: '03:27', rafaX: 300 });
    if (tL >= 1.5) { rrect(ctx, 330, 1196, 420, 104, 22, '#161622', '#ef4444', 8);
      drawText(ctx, '03:33', 540, 1250, 72, '#ef4444', INK, 10); }
    if (tL >= 3.3) drawTiltedPopup(ctx, 'OU EU FICO!', 540, 1465, -4, '#ef4444', '#ffffff', popScale(tL - 3.3, 0.2));

  } else if (t < b.c11[1]) {
    // C11 CORREDOR DE SERVIÇO: portas numeradas, sala ao fundo, 6 minutos
    const tL = t - b.c11[0];
    const prog = easeOutCubic(clamp(tL / 4.2, 0, 1));
    drawServiceCorridor(ctx, { t, tL, blink: rafaBlink, mouth: rafaMouth, rafaX: lerp(300, 640, prog) });
    rrect(ctx, 330, 138, 420, 92, 22, '#161622', '#ef4444', 8);
    drawText(ctx, '03:27 ➜ 03:33', 540, 186, 52, '#ffffff', INK, 10);
    if (tL >= 0.8) drawTiltedPopup(ctx, 'FALTAM 6 MINUTOS!', 540, 1465, -4, '#ef4444', '#ffffff', popScale(tL - 0.8, 0.22));

  } else if (t < b.c12[1]) {
    // C12 LOJA DE BRINQUEDOS: menina avisa, caminho de pegadas até a porta
    const tL = t - b.c12[0];
    drawToyStore(ctx, { t, tL, blink: rafaBlink, mouth: false, menina: true, meninaMouth, rafaX: 430 });
    for (let i = 0; i < 6; i++)
      drawWetPrint(ctx, 150 + i * 118, 1420 + (i % 2) * 52, 1.0, -0.1 + (i % 2) * 0.2);
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.setLineDash([26, 20]);
    ctx.beginPath(); ctx.moveTo(800, 1360); ctx.quadraticCurveTo(540, 1260, 180, 1360); ctx.stroke(); ctx.setLineDash([]);
    if (tL >= 0.9) drawTiltedPopup(ctx, 'ELE APRENDE O CAMINHO', 540, 1465, -4, '#ef4444', '#ffffff', popScale(tL - 0.9, 0.22) * 0.95);

  } else if (t < b.b6[1]) {
    // ===== B6 dilema: voltar recupera a cadeira x esconder ele fica sentado =====
    const tL = t - b.b6[0];
    drawToyStore(ctx, { t, tL, blink: rafaBlink, mouth: rafaMouth, menina: false, rafaX: 540, pose: 'alert' });
    // esquerda: cadeira com seta voltar
    rrect(ctx, 60, 300, 380, 430, 28, 'rgba(254,226,226,0.94)', '#ef4444', 8);
    drawText(ctx, 'VOLTAR', 250, 372, 54, '#dc2626', null, 0);
    drawChair(ctx, 250, 700);
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(350, 470); ctx.lineTo(180, 470);
    ctx.moveTo(224, 428); ctx.lineTo(176, 470); ctx.lineTo(224, 512); ctx.stroke();
    // direita: porta de loja pra esconder + outro sentado mini
    rrect(ctx, 640, 300, 380, 430, 28, 'rgba(219,234,254,0.94)', '#3b82f6', 8);
    drawText(ctx, 'ESCONDER', 830, 372, 48, '#2563eb', null, 0);
    rrect(ctx, 745, 440, 170, 270, 12, '#334155', INK, 7);
    g2door(ctx);
    function g2door(g) { g.beginPath(); g.moveTo(745, 440); g.lineTo(830, 468); g.lineTo(830, 688); g.lineTo(745, 710); g.closePath();
      g.fillStyle = '#93c5fd'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(800, 575, 10, 0, Math.PI * 2); g.fillStyle = '#facc15'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
    if (tL >= 2.9) drawSeatedRafa(ctx, 830, 1185, false, true);
    if (tL >= 0.8 && tL < 2.9) drawTiltedPopup(ctx, 'RECUPERAR A CADEIRA', 540, 1465, -3, '#ffffff', '#161622', popScale(tL - 0.8, 0.22) * 0.92);
    if (tL >= 3.1) drawTiltedPopup(ctx, 'ELE FICA SENTADO', 540, 1465, -4, '#ef4444', '#ffffff', popScale(tL - 3.1, 0.22));

  } else {
    drawFinalChoiceAB(ctx, t - b.b7[0], rafaMouth);
  }

  ctx.restore();
  const flick = (t >= b.c1[0] && t < b.c3[0]) || (t >= b.c7[0] && t < b.b6[0]);
  if (flick && Math.sin(t * 47) + Math.sin(t * 31) > 1.72) { ctx.fillStyle = 'rgba(8,8,18,0.34)'; ctx.fillRect(0, 96, W, H - 96); }
  if (t >= b.c7[0] && t < b.b7[0]) {
    const pulse = 0.14 + 0.12 * Math.max(0, Math.sin((t - b.c7[0]) * 5.2));
    const vg = ctx.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 1150);
    vg.addColorStop(0, 'rgba(239,68,68,0)'); vg.addColorStop(1, `rgba(185,28,28,${pulse})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 96, W, H - 96);
  }
  drawHUD(ctx, clockTime, hudProg);
  const activeCap = getActiveCaption(t);
  if (activeCap) drawCaption(ctx, activeCap.words, popScale(t - activeCap.t0, 0.14), 1685);
};

fetch('/ep04_timeline.json')
  .then((r) => r.json())
  .then((data) => {
    TIMELINE = data;
    window.TIMELINE = data;
    window.ready = true;
    window.renderFrame(90);
  });

// ---------- THUMB EP04 CORRER ----------
window.drawThumb = function drawThumb() {
  ctx.fillStyle = '#0b1020'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(-1250, -320); ctx.scale(1.15, 1.15);
  drawMallCorridor(ctx, { meninaVisible: false, clockTime: '03:27', wetFootprints: true, intercomActive: false });
  drawChair(ctx, 1560, FLOOR_Y + 110);
  drawSeatedRafa(ctx, 1560, FLOOR_Y + 116, false, true);
  drawRafa(ctx, 1260, FLOOR_Y + 112, 620, { isRunning: true, walkPhase: 0.4, pose: 'shock', mouthOpen: true, flashlightOn: true, facing: 1 });
  ctx.restore();
  const vg = ctx.createLinearGradient(0, 1020, 0, 1920);
  vg.addColorStop(0, 'rgba(11,16,32,0)'); vg.addColorStop(0.32, 'rgba(11,16,32,0.88)'); vg.addColorStop(1, 'rgba(11,16,32,0.97)');
  ctx.fillStyle = vg; ctx.fillRect(0, 1020, W, 900);
  ctx.save(); ctx.translate(W / 2, 345); ctx.rotate(-0.035);
  rrect(ctx, -430, -78, 860, 156, 34, '#ef4444', INK, 10);
  drawText(ctx, 'EPISÓDIO 04', 0, 4, 104, '#ffffff', INK, 16);
  ctx.restore();
  drawCircularSeal(ctx, 918, 640, 'PLANTÃO', 'NOITE 4/7', 0.92, 9);
  drawText(ctx, 'ELE SENTOU NA', W / 2, 1275, 112, '#ffffff', INK, 21);
  drawText(ctx, 'CADEIRA DELE!', W / 2, 1415, 128, '#facc15', INK, 24);
  drawText(ctx, 'VOLTAR ou ESCONDER?', W / 2, 1535, 58, '#ffffff', INK, 12);
  ctx.fillStyle = '#161622'; ctx.fillRect(0, 1640, W, 280);
  ctx.fillStyle = '#facc15'; ctx.fillRect(0, 1640, W, 10);
  ctx.save(); ctx.translate(150, 1785);
  ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.fillStyle = '#facc15'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(26, -14, 48, 0, Math.PI * 2);
  ctx.fillStyle = '#161622'; ctx.fill();
  ctx.restore();
  drawText(ctx, 'PLANTÃO DA', 590, 1725, 76, '#ffffff', INK, 14);
  drawText(ctx, 'MADRUGADA', 590, 1825, 92, '#facc15', INK, 16);
};
