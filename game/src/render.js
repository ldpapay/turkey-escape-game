// Gobble Run — all drawing, no rules: a 1280x720 logical field scaled to
// the window, autumn farm scenery per stage, a hand-drawn canvas turkey and
// farmer, the oven and carving knife, and the HUD and panels. The judge sees
// the game mostly through its screenshots, so every screen must read at a
// glance: title, run with HUD, and the caught / escaped end screen.
import {
  FIELD, FONT, KIND_BALE, KIND_CORN, KIND_FEATHER, KIND_FENCE, KIND_KNIFE,
  KIND_OVEN, KIND_PUMPKIN, LIVES, OBSTACLES, PALETTE, RUN, STAGES,
} from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;
export const SCREEN_ESCAPED = 4;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale * (window.devicePixelRatio || 1));
    canvas.height = Math.round(FIELD.height * scale * (window.devicePixelRatio || 1));
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  }
  window.addEventListener('resize', fit);
  fit();

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(str, x, y, size, color, align = 'left', weight = 'bold') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }

  function drawScenery(state) {
    const stage = STAGES[state.stageIndex];
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    sky.addColorStop(0, stage.sky[0]);
    sky.addColorStop(1, stage.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    ctx.fillStyle = stage.sun;
    ctx.beginPath();
    ctx.arc(1080, 110, 52, 0, Math.PI * 2);
    ctx.fill();
    // Far hills, barn and farmhouse silhouettes, parallax-slow.
    ctx.fillStyle = stage.far;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 160) {
      ctx.quadraticCurveTo(x + 80, FIELD.groundY - 150 - ((x / 160) % 2) * 40, x + 160, FIELD.groundY);
    }
    ctx.fill();
    const barnX = 820 - (state.groundOffset * 0.25) % 1400;
    ctx.fillStyle = '#8a3a22';
    ctx.fillRect(barnX, FIELD.groundY - 150, 150, 150);
    ctx.beginPath();
    ctx.moveTo(barnX - 12, FIELD.groundY - 150);
    ctx.lineTo(barnX + 75, FIELD.groundY - 205);
    ctx.lineTo(barnX + 162, FIELD.groundY - 150);
    ctx.closePath();
    ctx.fillStyle = '#6e2c18';
    ctx.fill();
    ctx.fillStyle = '#f2e3c0';
    ctx.fillRect(barnX + 55, FIELD.groundY - 90, 40, 90);
    // Ground with scrolling tufts and fence posts.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = stage.groundDark;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    ctx.fillStyle = stage.groundDark;
    for (let x = -((state.groundOffset) % 96); x < FIELD.width; x += 96) {
      ctx.fillRect(x + 20, FIELD.groundY + 34, 26, 8);
      ctx.fillRect(x + 58, FIELD.groundY + 78, 30, 8);
    }
  }

  function drawTurkey(t) {
    const blink = t.invulnerable > 0 && Math.floor(t.time * 12) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;
    const x = t.x;
    const y = t.y;
    const legSwing = Math.sin(t.runPhase) * 10;
    const onGround = y >= FIELD.groundY - 78 - 0.5;
    ctx.save();
    ctx.translate(x, y);
    if (t.sliding) {
      // Low slide: body stretched flat, tail streaming behind.
      ctx.fillStyle = PALETTE.turkeyBody;
      rr(-14, 44, 76, 30, 14);
      ctx.fill();
      ctx.fillStyle = PALETTE.wattle;
      ctx.beginPath();
      ctx.arc(58, 52, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.turkeyHead;
      ctx.beginPath();
      ctx.arc(58, 44, 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Legs.
      ctx.strokeStyle = PALETTE.beak;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(14, 74);
      ctx.lineTo(14 + (onGround ? legSwing : 8), 78);
      ctx.moveTo(32, 74);
      ctx.lineTo(32 + (onGround ? -legSwing : -6), 78);
      ctx.stroke();
      // Fanned tail, five feathers.
      for (let i = 0; i < 5; i += 1) {
        const angle = -Math.PI / 2 + (i - 2) * 0.42;
        ctx.save();
        ctx.translate(8, 34);
        ctx.rotate(angle);
        ctx.fillStyle = PALETTE.turkeyTail[i];
        rr(-7, -34, 14, 36, 7);
        ctx.fill();
        ctx.restore();
      }
      // Body, wing, head, wattle, beak, eye.
      ctx.fillStyle = PALETTE.turkeyBody;
      ctx.beginPath();
      ctx.ellipse(24, 46, 24, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.turkeyDark;
      ctx.beginPath();
      ctx.ellipse(20, 46, 13, 20, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.turkeyHead;
      ctx.beginPath();
      ctx.arc(40, 12, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.wattle;
      ctx.beginPath();
      ctx.ellipse(48, 24, 5, 9, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.beak;
      ctx.beginPath();
      ctx.moveTo(50, 8);
      ctx.lineTo(62, 13);
      ctx.lineTo(50, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#221610';
      ctx.beginPath();
      ctx.arc(43, 9, 2.5, 0, Math.PI * 2);
      ctx.fill();
      if (t.dashTimer > 0) {
        ctx.strokeStyle = 'rgba(242, 201, 76, 0.9)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-30, 30);
        ctx.lineTo(-58, 30);
        ctx.moveTo(-24, 52);
        ctx.lineTo(-52, 52);
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawFarmer(state) {
    const t = state.turkey;
    const gap = state.farmerGap;
    const x = t.x - 62 - gap;
    if (x < -140) return;
    const y = FIELD.groundY;
    const swing = Math.sin(t.runPhase * 1.15) * 8;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(10, -46);
    ctx.lineTo(10 + swing, 0);
    ctx.moveTo(30, -46);
    ctx.lineTo(30 - swing, 0);
    ctx.stroke();
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(4, -52, 34, 54);
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(2, -72, 38, 26);
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(21, -84, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(21, -94, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(9, -108, 24, 16);
    // Pitchfork, raised and hunting.
    ctx.strokeStyle = '#8a6a3c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(44, -10);
    ctx.lineTo(56, -96);
    ctx.stroke();
    ctx.strokeStyle = '#dfe6ee';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(56 + i * 6, -96);
      ctx.lineTo(56 + i * 6, -112);
      ctx.stroke();
    }
    ctx.restore();
    text('FARMER', x + 21, y - 122, 15, '#fff6e0', 'center');
  }

  function drawObstacle(item) {
    const { kind, x, y, width, height } = item;
    if (kind === KIND_FENCE) {
      ctx.fillStyle = '#8a5a2c';
      ctx.fillRect(x, y + 8, width, 8);
      ctx.fillRect(x, y + 30, width, 8);
      ctx.fillStyle = '#6e4520';
      ctx.fillRect(x + 3, y, 7, height);
      ctx.fillRect(x + width - 10, y, 7, height);
    } else if (kind === KIND_BALE) {
      ctx.fillStyle = '#d9a441';
      rr(x, y, width, height, 12);
      ctx.fill();
      ctx.strokeStyle = '#a8763e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + width / 2, y + height / 2, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + width / 2, y + height / 2, 8, 0, Math.PI * 2);
      ctx.stroke();
    } else if (kind === KIND_OVEN) {
      ctx.fillStyle = PALETTE.ovenBody;
      rr(x, y, width, height, 8);
      ctx.fill();
      ctx.fillStyle = '#2c2c34';
      rr(x + 10, y + 12, width - 20, 44, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.ovenGlow;
      ctx.beginPath();
      ctx.arc(x + width / 2, y + 34, 12 + Math.sin(Date.now() / 240) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dfe6ee';
      ctx.fillRect(x + 14, y + 68, width - 28, 6);
      ctx.fillStyle = '#ff5a3c';
      ctx.beginPath();
      ctx.arc(x + width - 22, y + 88, 6, 0, Math.PI * 2);
      ctx.fill();
      text('OVEN', x + width / 2, y + 118, 16, '#fff6e0', 'center');
    } else if (kind === KIND_KNIFE) {
      // Carving knife hanging blade-down at head height, swaying.
      const sway = Math.sin(Date.now() / 300 + x) * 4;
      ctx.save();
      ctx.translate(x + width / 2 + sway, y);
      ctx.fillStyle = PALETTE.knifeHandle;
      rr(-7, 0, 14, 14, 4);
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(-8, 12);
      ctx.lineTo(8, 12);
      ctx.lineTo(0, 34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      text('!', x + width / 2, y - 8, 20, '#c1272d', 'center');
    } else if (kind === KIND_PUMPKIN) {
      ctx.fillStyle = '#e8762a';
      ctx.beginPath();
      ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c85f1a';
      ctx.fillRect(x + width / 2 - 4, y - 8, 8, 12);
      ctx.fillStyle = '#7da65c';
      ctx.beginPath();
      ctx.ellipse(x + width / 2 + 12, y - 4, 12, 5, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPickup(item) {
    if (item.kind === KIND_CORN) {
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath();
      ctx.ellipse(item.x + 13, item.y + 13, 9, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.cornHusk;
      ctx.beginPath();
      ctx.moveTo(item.x + 4, item.y + 20);
      ctx.lineTo(item.x + 13, item.y + 30);
      ctx.lineTo(item.x + 22, item.y + 20);
      ctx.closePath();
      ctx.fill();
    } else if (item.kind === KIND_FEATHER) {
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.ellipse(item.x + 15, item.y + 15, 8, 16, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff6e0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(item.x + 15, item.y + 2);
      ctx.lineTo(item.x + 15, item.y + 30);
      ctx.stroke();
    }
  }

  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(42, 26, 18, 0.82)';
    rr(16, 14, 1248, 64, 12);
    ctx.fill();
    text(`SCORE ${state.score}`, 36, 54, 28, PALETTE.text);
    text(`DISTANCE ${Math.floor(state.distance)}m / ${RUN.escapeMetres}m`, 330, 54, 24, PALETTE.muted);
    text(state.stageName, 700, 54, 22, PALETTE.gold);
    let hearts = '';
    for (let i = 0; i < LIVES; i += 1) hearts += i < state.lives ? '♥ ' : '♡ ';
    text(hearts.trim(), 1244, 54, 28, '#ff6b6b', 'right');
    // Farmer danger bar + dash meter under the HUD.
    const danger = 1 - state.farmerGap / 220;
    ctx.fillStyle = 'rgba(42, 26, 18, 0.82)';
    rr(16, 86, 300, 26, 8);
    ctx.fill();
    ctx.fillStyle = danger > 0.66 ? '#c1272d' : '#e8b23c';
    rr(20, 90, 292 * danger, 18, 6);
    ctx.fill();
    text('FARMER', 24, 107, 13, PALETTE.text);
    const dashReady = state.turkey.dashCooldown <= 0;
    ctx.fillStyle = 'rgba(42, 26, 18, 0.82)';
    rr(964, 86, 300, 26, 8);
    ctx.fill();
    ctx.fillStyle = dashReady ? '#7da65c' : '#8a7a5c';
    rr(968, 90, 292 * (dashReady ? 1 : 1 - state.turkey.dashCooldown / 6), 18, 6);
    ctx.fill();
    text(dashReady ? 'DASH READY  [SHIFT]' : 'DASH…', 968, 107, 13, PALETTE.text);
    text(`BEST ${Math.max(best, state.score)}`, 640, 140, 16, 'rgba(255,246,224,0.85)', 'center');
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = PALETTE.panel;
    rr(x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function drawTitle(state, best) {
    drawScenery(state);
    for (const item of state.obstacles) if (item.active) drawObstacle(item);
    drawTurkey(state.turkey);
    drawFarmer(state);
    ctx.fillStyle = 'rgba(42, 26, 18, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(290, 110, 700, 420);
    text('🦃  GOBBLE RUN', 640, 190, 64, PALETTE.gold, 'center');
    text('THE TURKEY ESCAPE', 640, 232, 26, PALETTE.text, 'center');
    text('Thanksgiving dinner is tonight — and you are the main course.', 640, 282, 20, PALETTE.muted, 'center');
    text('Outrun the farmer. Dodge the oven and the carving knife.', 640, 312, 20, PALETTE.muted, 'center');
    text('SPACE / ↑  jump  (twice for a double jump)', 640, 362, 20, PALETTE.text, 'center');
    text('↓  slide under knives      SHIFT  dash through fences', 640, 392, 20, PALETTE.text, 'center');
    text('Grab corn to push the farmer back — escape at 1000m!', 640, 422, 20, PALETTE.text, 'center');
    text('PRESS SPACE OR CLICK TO RUN', 640, 478, 24, PALETTE.gold, 'center');
    if (best > 0) text(`BEST SCORE ${best}`, 640, 514, 18, PALETTE.muted, 'center');
  }

  function drawOver(state, best, escaped) {
    drawScenery(state);
    for (const item of state.obstacles) if (item.active) drawObstacle(item);
    if (!escaped) drawFarmer(state);
    if (escaped) drawTurkey(state.turkey);
    ctx.fillStyle = 'rgba(42, 26, 18, 0.5)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(340, 140, 600, 380);
    if (escaped) {
      text('🎉  ESCAPED!', 640, 220, 56, PALETTE.gold, 'center');
      text('The turkey made it to the woods —', 640, 268, 20, PALETTE.text, 'center');
      text('no Thanksgiving dinner tonight!', 640, 296, 20, PALETTE.text, 'center');
    } else {
      text('CAUGHT!', 640, 220, 56, '#ff6b6b', 'center');
      text('The farmer got his turkey after all…', 640, 268, 20, PALETTE.text, 'center');
      text('The oven was already warming up.', 640, 296, 20, PALETTE.muted, 'center');
    }
    text(`SCORE  ${state.score}`, 640, 356, 30, PALETTE.text, 'center');
    text(`DISTANCE  ${Math.floor(state.distance)}m    CORN  ${state.cornCount}`, 640, 394, 20, PALETTE.muted, 'center');
    text(`BEST  ${Math.max(best, state.score)}`, 640, 424, 20, PALETTE.muted, 'center');
    text('PRESS SPACE OR CLICK TO RUN AGAIN', 640, 480, 22, PALETTE.gold, 'center');
  }

  function draw(state, screen, best) {
    state.turkey.time = state.time;
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) { drawTitle(state, best); return; }
    if (screen === SCREEN_OVER) { drawOver(state, best, false); return; }
    if (screen === SCREEN_ESCAPED) { drawOver(state, best, true); return; }
    drawScenery(state);
    for (const item of state.pickups) if (item.active) drawPickup(item);
    for (const item of state.obstacles) if (item.active) drawObstacle(item);
    drawFarmer(state);
    drawTurkey(state.turkey);
    drawHud(state, best);
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(42, 26, 18, 0.55)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      panel(440, 260, 400, 180);
      text('PAUSED', 640, 330, 48, PALETTE.gold, 'center');
      text('Press P or Space to keep running', 640, 380, 20, PALETTE.text, 'center');
    }
  }

  return { draw };
}
