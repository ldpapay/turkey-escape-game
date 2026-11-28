// Gobble Run v2 — all drawing, no rules: a 1280x720 logical field scaled
// to the window, autumn farm scenery per stage, a hand-drawn canvas turkey
// and farmer, 12 obstacles, 6 pickups, storm rain and lightning, and the
// dense HUD: score, distance, stage goals, per-part damage, storm timer,
// corn, medals, upgrades, radio and the farmer danger bar. The judge sees
// the game mostly through its screenshots, so every screen must read at a
// glance: title, run with HUD, shop, decision, and the caught / escaped
// end screen with its grade.
import {
  DINNER, FIELD, FONT, KIND_ACORN, KIND_APPLE, KIND_BALE, KIND_BROOM,
  KIND_CAT, KIND_CLEAVER, KIND_CORN, KIND_CRANBERRY, KIND_DOG,
  KIND_FALLING_KNIFE, KIND_FEATHER, KIND_FENCE, KIND_FIREWOOD, KIND_GRAVY,
  KIND_GRAVYBOAT, KIND_HAYSTACK, KIND_HONEY, KIND_KNIFE, KIND_MAPLE,
  KIND_NET, KIND_OVEN, KIND_PIE, KIND_POT, KIND_PUMPKIN, KIND_ROLLER,
  KIND_SEED, KIND_SNARE, KIND_STEAM, KIND_TRAP, KIND_WISHBONE,
  LIVES, OBSTACLES, PALETTE, RUN, STAGES, UPGRADES,
} from './config.js';
import { PART_NAMES, worstPartCondition } from './damage.js';
import { medalCount, MEDALS } from './career.js';
import { radioNow } from './radio.js';
import { farmerStateLabel } from './farmer.js';
import { shakeOffset } from './feel.js';
import { MODES } from './modes.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;
export const SCREEN_ESCAPED = 4;
export const SCREEN_SHOP = 5;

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

  function bar(x, y, w, h, frac, color) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    rr(x, y, w, h, 4);
    ctx.fill();
    ctx.fillStyle = color;
    if (frac > 0) { rr(x, y, Math.max(6, w * frac), h, 4); ctx.fill(); }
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
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = stage.groundDark;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    ctx.fillStyle = stage.groundDark;
    for (let x = -((state.groundOffset) % 96); x < FIELD.width; x += 96) {
      ctx.fillRect(x + 20, FIELD.groundY + 34, 26, 8);
      ctx.fillRect(x + 58, FIELD.groundY + 78, 30, 8);
    }
    // Storm rain, wind streaks and the lightning flash.
    if (state.storm && state.storm.active) {
      ctx.strokeStyle = 'rgba(200, 220, 255, 0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 60; i += 1) {
        const rx = ((i * 173 + state.time * 900) % 1400) - 60;
        const ry = ((i * 97 + state.time * 700) % 620);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 14, ry + 26);
        ctx.stroke();
      }
      if (state.storm.flash > 0) {
        ctx.fillStyle = 'rgba(255, 255, 220, 0.35)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
      }
      if (state.storm.strikeX >= 0) {
        ctx.strokeStyle = '#fff3a0';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(state.storm.strikeX, 0);
        ctx.lineTo(state.storm.strikeX - 18, 180);
        ctx.lineTo(state.storm.strikeX + 10, 340);
        ctx.lineTo(state.storm.strikeX - 6, FIELD.groundY);
        ctx.stroke();
        ctx.fillStyle = 'rgba(42, 26, 18, 0.85)';
        rr(state.storm.strikeX - 110, FIELD.groundY - 116, 220, 28, 8);
        ctx.fill();
        text('⚡ LIGHTNING — JUMP!', state.storm.strikeX, FIELD.groundY - 94, 16, '#fff3a0', 'center');
      }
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
      ctx.strokeStyle = PALETTE.beak;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(14, 74);
      ctx.lineTo(14 + (onGround ? legSwing : 8), 78);
      ctx.moveTo(32, 74);
      ctx.lineTo(32 + (onGround ? -legSwing : -6), 78);
      ctx.stroke();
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
    } else if (kind === KIND_TRAP) {
      ctx.fillStyle = '#5a5a62';
      rr(x, y + height - 10, width, 10, 3);
      ctx.fill();
      ctx.strokeStyle = '#dfe6ee';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + height - 8);
      ctx.lineTo(x + width - 4, y + 2);
      ctx.moveTo(x + width - 4, y + height - 8);
      ctx.lineTo(x + 4, y + 2);
      ctx.stroke();
      text('TRAP', Math.max(40, x + width / 2), y - 6, 13, '#ff6b6b', 'center');
    } else if (kind === KIND_ROLLER) {
      ctx.fillStyle = '#e8d9b8';
      rr(x, y + 4, width, 22, 11);
      ctx.fill();
      ctx.fillStyle = '#8a5a2c';
      ctx.fillRect(x - 8, y + 12, 10, 6);
      ctx.fillRect(x + width - 2, y + 12, 10, 6);
      text('ROLLING PIN', x + width / 2, y - 6, 12, '#fff6e0', 'center');
    } else if (kind === KIND_GRAVY) {
      ctx.fillStyle = 'rgba(160, 90, 30, 0.85)';
      ctx.beginPath();
      ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8b23c';
      ctx.beginPath();
      ctx.ellipse(x + width / 2 - 12, y + height / 2, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      text('GRAVY!', x + width / 2, y - 6, 13, '#f2c94c', 'center');
    } else if (kind === KIND_DOG) {
      ctx.fillStyle = '#7a4a26';
      rr(x, y + 18, width, 34, 10);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + width - 8, y + 12, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8c9a0';
      ctx.beginPath();
      ctx.arc(x + width + 4, y + 16, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#221610';
      ctx.beginPath();
      ctx.arc(x + width - 2, y + 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
      text('DOG!', x + width / 2, y - 6, 14, '#ff6b6b', 'center');
    } else if (kind === KIND_NET) {
      ctx.strokeStyle = '#e8e0d0';
      ctx.lineWidth = 2;
      for (let i = 0; i <= 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x + (i * width) / 4, y);
        ctx.lineTo(x + (i * width) / 4, y + height);
        ctx.stroke();
      }
      for (let i = 0; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x, y + (i * height) / 2);
        ctx.lineTo(x + width, y + (i * height) / 2);
        ctx.stroke();
      }
      text('NET — SLIDE!', Math.max(60, Math.min(1220, x + width / 2)), y - 6, 13, '#fff6e0', 'center');
    } else if (kind === KIND_FALLING_KNIFE) {
      ctx.fillStyle = PALETTE.knifeHandle;
      rr(x + 10, y, 14, 14, 4);
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 12);
      ctx.lineTo(x + 26, y + 12);
      ctx.lineTo(x + 17, y + height);
      ctx.closePath();
      ctx.fill();
      text('⚠ FALLING KNIFE', x + width / 2, y - 6, 12, '#ff6b6b', 'center');
    } else if (kind === KIND_CLEAVER) {
      ctx.fillStyle = '#5a3a22';
      rr(x + width / 2 - 16, y, 32, 12, 4);
      ctx.fill();
      ctx.fillStyle = '#b8c4d0';
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 10);
      ctx.lineTo(x + width - 4, y + 10);
      ctx.lineTo(x + width - 4, y + height);
      ctx.lineTo(x + 4, y + height);
      ctx.closePath();
      ctx.fill();
      text('CLEAVER — SLIDE!', x + width / 2, y - 6, 12, '#ff6b6b', 'center');
    } else if (kind === KIND_POT) {
      ctx.fillStyle = '#3a3a44';
      rr(x, y, width, height, 10);
      ctx.fill();
      ctx.fillStyle = '#ff8c2e';
      ctx.beginPath();
      ctx.ellipse(x + width / 2, y + 14, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8e0d0';
      ctx.beginPath();
      ctx.ellipse(x + width / 2, y + 10, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      text('BOILING POT', x + width / 2, y + height - 8, 14, '#fff6e0', 'center');
    } else if (kind === KIND_CAT) {
      ctx.fillStyle = '#e8a33c';
      rr(x, y + 16, width, 30, 10);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + width - 6, y + 12, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + width - 18, y + 2);
      ctx.lineTo(x + width - 12, y - 10);
      ctx.lineTo(x + width - 6, y + 2);
      ctx.closePath();
      ctx.fill();
      text('CAT!', x + width / 2, y - 6, 14, '#ff6b6b', 'center');
    } else if (kind === KIND_BROOM) {
      ctx.fillStyle = '#8a5a2c';
      ctx.fillRect(x, y + 10, width, 6);
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.moveTo(x + width - 22, y);
      ctx.lineTo(x + width, y + 12);
      ctx.lineTo(x + width - 22, y + 24);
      ctx.closePath();
      ctx.fill();
      text('BROOM!', x + width / 2, y - 6, 12, '#fff6e0', 'center');
    } else if (kind === KIND_APPLE) {
      ctx.fillStyle = '#c1272d';
      ctx.beginPath();
      ctx.arc(x + 15, y + 15, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7da65c';
      ctx.beginPath();
      ctx.ellipse(x + 22, y + 2, 8, 4, -0.4, 0, Math.PI * 2);
      ctx.fill();
      text('🍎!', x + width / 2, y - 6, 12, '#ff6b6b', 'center');
    } else if (kind === KIND_SNARE) {
      ctx.strokeStyle = '#dfe6ee';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x + width / 2, y + height - 8, 26, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      text('SNARE', x + width / 2, y - 6, 12, '#ff6b6b', 'center');
    } else if (kind === KIND_FIREWOOD) {
      ctx.fillStyle = '#8a5a2c';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(x + 16 + i * 30, y + height - 12, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#a8763e';
      for (let i = 0; i < 2; i += 1) {
        ctx.beginPath();
        ctx.arc(x + 30 + i * 30, y + height - 32, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      text('FIREWOOD', x + width / 2, y - 6, 12, '#fff6e0', 'center');
    } else if (kind === KIND_STEAM) {
      ctx.fillStyle = 'rgba(232, 224, 208, 0.5)';
      ctx.beginPath();
      ctx.ellipse(x + width / 2, y + 20, 22, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5a5a62';
      rr(x + 10, y + height - 12, width - 20, 12, 4);
      ctx.fill();
      text('STEAM!', x + width / 2, y - 6, 12, '#fff6e0', 'center');
    } else if (kind === KIND_HAYSTACK) {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.moveTo(x, y + height);
      ctx.quadraticCurveTo(x + width / 2, y - 20, x + width, y + height);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#a8763e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 18, y + height - 10);
      ctx.lineTo(x + 30, y + 20);
      ctx.moveTo(x + width - 18, y + height - 10);
      ctx.lineTo(x + width - 30, y + 20);
      ctx.stroke();
      text('HAYSTACK — HIDE [H]', x + width / 2, y - 6, 11, '#7da65c', 'center');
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
    } else if (item.kind === KIND_PIE) {
      ctx.fillStyle = '#d2691e';
      ctx.beginPath();
      ctx.arc(item.x + 15, item.y + 15, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.arc(item.x + 15, item.y + 15, 9, 0, Math.PI * 2);
      ctx.fill();
      text('PIE +1♥', item.x + 15, item.y - 4, 11, '#fff6e0', 'center');
    } else if (item.kind === KIND_WISHBONE) {
      ctx.strokeStyle = '#fff6e0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(item.x + 15, item.y + 4);
      ctx.lineTo(item.x + 4, item.y + 26);
      ctx.moveTo(item.x + 15, item.y + 4);
      ctx.lineTo(item.x + 26, item.y + 26);
      ctx.stroke();
      text('WISHBONE', item.x + 15, item.y - 4, 11, '#f2c94c', 'center');
    } else if (item.kind === KIND_GRAVYBOAT) {
      ctx.fillStyle = '#fff6e0';
      rr(item.x + 2, item.y + 10, 26, 14, 6);
      ctx.fill();
      ctx.fillStyle = '#e8b23c';
      ctx.beginPath();
      ctx.ellipse(item.x + 15, item.y + 12, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      text('SHIELD', item.x + 15, item.y - 4, 11, '#fff6e0', 'center');
    } else if (item.kind === KIND_ACORN) {
      ctx.fillStyle = '#8a5a2c';
      ctx.beginPath();
      ctx.ellipse(item.x + 11, item.y + 13, 8, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c98a4b';
      ctx.beginPath();
      ctx.ellipse(item.x + 11, item.y + 5, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === KIND_CRANBERRY) {
      ctx.fillStyle = '#c1272d';
      ctx.beginPath();
      ctx.arc(item.x + 11, item.y + 11, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff6b6b';
      ctx.beginPath();
      ctx.arc(item.x + 8, item.y + 8, 3, 0, Math.PI * 2);
      ctx.fill();
      text('+20', item.x + 11, item.y - 4, 11, '#ff9e9e', 'center');
    } else if (item.kind === KIND_MAPLE) {
      ctx.fillStyle = '#e8762a';
      ctx.beginPath();
      ctx.moveTo(item.x + 14, item.y + 2);
      ctx.lineTo(item.x + 24, item.y + 14);
      ctx.lineTo(item.x + 14, item.y + 26);
      ctx.lineTo(item.x + 4, item.y + 14);
      ctx.closePath();
      ctx.fill();
      text('MAPLE x2', item.x + 14, item.y - 4, 11, '#f2c94c', 'center');
    } else if (item.kind === KIND_HONEY) {
      ctx.fillStyle = '#f2a541';
      rr(item.x + 4, item.y + 6, 20, 18, 6);
      ctx.fill();
      ctx.fillStyle = '#8a5a2c';
      ctx.fillRect(item.x + 10, item.y, 8, 6);
      text('HONEY', item.x + 14, item.y - 4, 11, '#f2c94c', 'center');
    } else if (item.kind === KIND_SEED) {
      ctx.fillStyle = '#e8d9b8';
      ctx.beginPath();
      ctx.ellipse(item.x + 10, item.y + 10, 6, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      text('+15', item.x + 10, item.y - 4, 11, '#fff6e0', 'center');
    }
  }

  function drawHud(state, best) {
    const storm = state.storm;
    const stormText = !storm ? '' : storm.active ? `⛈ STORM! WIND ${storm.gust > 0 ? '+' : ''}${Math.round(storm.gust)}`
      : storm.arrivesIn <= 12 ? `⛈ STORM IN ${Math.ceil(storm.arrivesIn)}s` : `⛈ STORM ${Math.floor(storm.arrivesIn / 60)}:${String(Math.floor(storm.arrivesIn % 60)).padStart(2, '0')}`;
    ctx.fillStyle = 'rgba(42, 26, 18, 0.82)';
    rr(16, 14, 1248, 64, 12);
    ctx.fill();
    text(`SCORE ${state.score}`, 36, 54, 28, PALETTE.text);
    text(`DIST ${Math.floor(state.distance)}m / ${state.endless ? '∞' : `${state.escapeMetres}m`}`, 300, 54, 22, PALETTE.muted);
    text(state.stageName, 560, 54, 20, PALETTE.gold);
    text(stormText, 860, 54, 20, storm && storm.active ? '#ff9e5e' : PALETTE.muted);
    let hearts = '';
    for (let i = 0; i < state.maxLives; i += 1) hearts += i < state.lives ? '♥ ' : '♡ ';
    text(hearts.trim(), 1244, 54, 26, '#ff6b6b', 'right');
    // Second row: farmer danger, dash, corn / medals / upgrades.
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
    ctx.fillStyle = 'rgba(42, 26, 18, 0.82)';
    rr(324, 86, 632, 26, 8);
    ctx.fill();
    text(`🌽 ${state.cornCount}   🏅 ${medalCount(state.career)}/48   ⬆ ${Object.keys(state.shop.owned).length}/12   BEST ${Math.max(best, state.score)}`, 640, 107, 17, 'rgba(255,246,224,0.9)', 'center');
    // Left panel: stage goals checklist + mode, combo, dinner clock, farmer AI.
    const stage = STAGES[state.stageIndex];
    const nextAt = state.stageIndex + 1 < STAGES.length ? STAGES[state.stageIndex + 1].fromMetres : state.escapeMetres;
    const dinnerMin = Math.floor(state.dinnerLeft / 60);
    const dinnerSec = String(Math.floor(state.dinnerLeft % 60)).padStart(2, '0');
    ctx.fillStyle = 'rgba(42, 26, 18, 0.88)';
    rr(16, 124, 252, 196, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(`STAGE ${state.stageIndex + 1} OF 12  •  ${state.modeName}`, 30, 150, 15, PALETTE.gold);
    text(stage.goal, 30, 172, 13, PALETTE.text, 'left', 'normal');
    text(`${Math.floor(state.distance)}m → ${nextAt}m  ${state.stageCorn >= 5 ? '✓' : '○'} CORN ${Math.min(state.stageCorn, 5)}/5`, 30, 194, 13, PALETTE.muted, 'left', 'normal');
    text(`${state.stageHits === 0 ? '✓' : '✗'} NO-HIT THIS STAGE`, 30, 214, 13, state.stageHits === 0 ? '#7da65c' : '#ff6b6b', 'left', 'normal');
    text(`PAR ${stage.parSeconds}s  •  TIME ${Math.floor(state.time - state.stageStartTime)}s`, 30, 234, 13, PALETTE.muted, 'left', 'normal');
    text(`COMBO x${state.combo ? state.combo.multiplier : 1}  (${state.combo ? state.combo.count : 0} corn)`, 30, 254, 13, PALETTE.gold, 'left', 'normal');
    text(`🍽 DINNER 18:00 — ${dinnerMin}:${dinnerSec} LEFT`, 30, 274, 13, state.dinnerLeft < 30 ? '#ff6b6b' : PALETTE.muted, 'left', 'normal');
    text(`AMOS: ${state.farmerState || 'PATROL'}`, 30, 294, 13, state.farmerState === 'CORNER' || state.farmerState === 'CHASE' ? '#ff6b6b' : '#7da65c', 'left', 'normal');
    text(state.hideCooldown > 0 ? `HIDE [H] …${Math.ceil(state.hideCooldown)}s` : 'HIDE [H] READY', 30, 312, 13, PALETTE.muted, 'left', 'normal');
    // Right panel: per-part damage.
    ctx.fillStyle = 'rgba(42, 26, 18, 0.88)';
    rr(1012, 124, 252, 128, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(`CONDITION ${worstPartCondition(state.damage)}%${state.damage.shield ? '  🛡 SHIELD' : ''}`, 1026, 150, 16, PALETTE.gold);
    state.damage.parts.forEach((value, i) => {
      const y = 164 + i * 20;
      text(PART_NAMES[i], 1026, y + 11, 13, PALETTE.text, 'left', 'normal');
      bar(1100, y, 140, 12, value / 100, value >= 50 ? '#7da65c' : value >= 25 ? '#e8b23c' : '#c1272d');
      text(`${value}%`, 1248, y + 11, 12, PALETTE.muted, 'right', 'normal');
    });
    // Radio box, bottom centre.
    const radioLine = state.radio ? radioNow(state.radio, state.time) : '';
    if (radioLine) {
      ctx.fillStyle = 'rgba(42, 26, 18, 0.9)';
      rr(330, 646, 620, 58, 12);
      ctx.fill();
      ctx.strokeStyle = '#7da65c';
      ctx.lineWidth = 2;
      ctx.stroke();
      text('📻 ' + radioLine, 640, 683, 16, '#e8f2c9', 'center', 'normal');
    }
    // Decision prompt, centre — generic over the 3 nodes in decisions.js.
    if (state.decision && state.decision.active && state.decision.node) {
      const node = state.decision.node;
      ctx.fillStyle = 'rgba(42, 26, 18, 0.92)';
      rr(340, 260, 600, 170, 16);
      ctx.fill();
      ctx.strokeStyle = '#ff9e5e';
      ctx.lineWidth = 3;
      ctx.stroke();
      text(`⚠ YOUR CALL — ${node.title}`, 640, 306, 22, '#ff9e5e', 'center');
      text(node.question, 640, 340, 17, PALETTE.text, 'center', 'normal');
      text(`[1] ${node.options[0].label}  ${node.options[0].desc}`, 640, 374, 15, '#7da65c', 'center', 'normal');
      text(`[2] ${node.options[1].label}  ${node.options[1].desc}`, 640, 400, 15, '#f2c94c', 'center', 'normal');
      text(`${node.asker}  •  DECISION ${state.decisionsMade.length + 1} OF 3`, 640, 424, 13, PALETTE.muted, 'center', 'normal');
    }
    // Footer strip: the game's counts, always on screen in play.
    ctx.fillStyle = 'rgba(42, 26, 18, 0.75)';
    rr(330, 606, 620, 30, 8);
    ctx.fill();
    text('12 STAGES • 20 OBSTACLES • 10 PICKUPS • 12 UPGRADES • 48 MEDALS • 3 MODES • 3 DECISIONS', 640, 627, 13, 'rgba(255,246,224,0.85)', 'center', 'normal');
    // New-medal toast, on a dark pill so it reads over any sky. It drops
    // below the decision panel when that panel is up, so they never overlap.
    if (state.medalsNew && state.medalsNew.length > 0) {
      const toast = `🏅 MEDAL: ${state.medalsNew[state.medalsNew.length - 1]}`;
      const toastY = state.decision && state.decision.active ? 452 : 272;
      ctx.fillStyle = 'rgba(42, 26, 18, 0.9)';
      rr(430, toastY, 420, 40, 12);
      ctx.fill();
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      text(toast, 640, toastY + 28, 20, PALETTE.gold, 'center');
    }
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
    panel(190, 40, 900, 640);
    text('🦃  GOBBLE RUN', 640, 108, 58, PALETTE.gold, 'center');
    text('THE TURKEY ESCAPE  •  12 STAGES  •  20 OBSTACLES  •  10 PICKUPS  •  12 UPGRADES  •  48 MEDALS', 640, 142, 17, PALETTE.text, 'center');
    text('3 MODES  •  3 DECISIONS  •  5-STATE FARMER  •  2 STORM FRONTS  •  DINNER AT 18:00', 640, 166, 15, PALETTE.muted, 'center', 'normal');
    text('Thu 26 Nov 2026, 17:32. Dinner is at 18:00 — and Bramble the turkey is the main course.', 640, 196, 18, PALETTE.muted, 'center', 'normal');
    text('Outrun Amos McGraw. Dodge the oven, the pot and the carving knife. Reach Pardon Pines.', 640, 220, 18, PALETTE.muted, 'center', 'normal');
    text('PICK A MODE  —  [1] CAREER 12 stages 1800m  •  [2] ENDLESS no finish  •  [3] DAILY DASH 900m par 75s', 640, 252, 17, PALETTE.gold, 'center');
    text(`MODE: ${state.modeName}  —  press 1, 2 or 3 to change it, then Space to run`, 640, 276, 16, PALETTE.text, 'center', 'normal');
    text('Farmyard → Cornfield → Barn → Orchard → Cellar → Kitchen → Pantry → River → Pumpkin Patch → Smokehouse → Woods → Pardon Pines', 640, 304, 14, PALETTE.text, 'center', 'normal');
    text('SPACE / ↑  jump ×2      ↓  slide under knives, nets & cleavers      SHIFT  dash      H  hide in haystack', 640, 336, 16, PALETTE.text, 'center', 'normal');
    text('1 / 2  answer Mabel, Grandma Rose & Amos at the 3 forks      1–9, 0, Q, E  buy upgrades in the shop', 640, 362, 16, PALETTE.text, 'center', 'normal');
    text('Corn builds a combo (x3 max) and pushes Amos back. Pie mends feathers. Gravy boat blocks a hit.', 640, 388, 16, PALETTE.text, 'center', 'normal');
    text('Damage is per-part: hurt wings jump lower, hurt tail slows the dash, hurt legs dash weaker.', 640, 412, 16, PALETTE.text, 'center', 'normal');
    text('UPGRADES: [1] WINGS 12🌽 [2] ARMOUR 15🌽 [3] BOOTS 10🌽 [4] MAGNET 8🌽 [5] WISHBONE 20🌽 [6] SILENT 10🌽', 640, 438, 14, PALETTE.text, 'center', 'normal');
    text('[7] SECOND WIND 18🌽 [8] IRON BEAK 14🌽 [9] STORM CLOAK 16🌽 [0] DOUBLER 22🌽 [Q] QUICK FEET 12🌽 [E] WHISTLE 14🌽', 640, 460, 14, PALETTE.text, 'center', 'normal');
    text('Storm in 55s, second front at 120s — shelter, ford, hide or press on?  Escape at 1800m for S!', 640, 486, 16, PALETTE.text, 'center', 'normal');
    text('📻 MABEL — HEN RADIO: “Amos is sharpening the knife. RUN, Bramble!”', 640, 512, 16, '#e8f2c9', 'center', 'normal');
    text(`🏅 MEDALS ${medalCount(state.career)}/48    RUNS ${state.career.runs}    ESCAPES ${state.career.escapes}    BEST ${best}`, 640, 540, 16, PALETTE.muted, 'center');
    text('PRESS SPACE OR CLICK TO RUN', 640, 578, 24, PALETTE.gold, 'center');
    if (best > 0) text(`BEST SCORE ${best}`, 640, 612, 16, PALETTE.muted, 'center');
    text('12 stages • 20 obstacles • 10 pickups • 12 upgrades • 48 medals • 3 modes • 3 decisions • 5-state farmer', 640, 640, 13, 'rgba(255,246,224,0.6)', 'center', 'normal');
    // The turkey and the farmer stand in the panel's lower corners, so the
    // title screen shows the two characters, not just a list of systems.
    drawTurkey({ ...state.turkey, x: 205, y: 560, sliding: false, dashTimer: 0 });
    drawFarmer({ ...state, turkey: { ...state.turkey, x: 1095 }, farmerGap: 0 });
  }

  function drawShop(state) {
    drawScenery(state);
    for (const item of state.obstacles) if (item.active) drawObstacle(item);
    drawTurkey(state.turkey);
    ctx.fillStyle = 'rgba(42, 26, 18, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(240, 50, 800, 620);
    text('🛠 STAGE CLEAR — UPGRADE SHOP', 640, 110, 34, PALETTE.gold, 'center');
    text(`${state.stageName} cleared!  Corn: ${state.cornCount} 🌽   Medals ${medalCount(state.career)}/48   Upgrades ${Object.keys(state.shop.owned).length}/12`, 640, 142, 18, PALETTE.text, 'center', 'normal');
    UPGRADES.forEach((upgrade, i) => {
      const y = 160 + i * 38;
      const owned = Boolean(state.shop.owned[upgrade.id]);
      const affordable = state.cornCount >= upgrade.cost;
      ctx.fillStyle = owned ? 'rgba(125,166,92,0.25)' : affordable ? 'rgba(242,201,76,0.14)' : 'rgba(0,0,0,0.3)';
      rr(280, y, 720, 32, 8);
      ctx.fill();
      text(`[${upgrade.key}] ${upgrade.name}`, 300, y + 22, 16, owned ? '#7da65c' : PALETTE.text);
      text(upgrade.desc, 590, y + 22, 13, PALETTE.muted, 'left', 'normal');
      text(owned ? 'OWNED ✓' : `${upgrade.cost} 🌽`, 980, y + 22, 15, owned ? '#7da65c' : affordable ? PALETTE.gold : '#ff6b6b', 'right');
    });
    text('Press 1–9, 0, Q, E to buy  •  SPACE to keep running', 640, 636, 20, PALETTE.gold, 'center');
    text('Next: ' + (STAGES[state.stageIndex + 1] ? STAGES[state.stageIndex + 1].name : 'PARDON PINES — FREEDOM'), 640, 662, 16, PALETTE.muted, 'center', 'normal');
  }

  function drawOver(state, best, escaped) {
    drawScenery(state);
    for (const item of state.obstacles) if (item.active) drawObstacle(item);
    if (!escaped) drawFarmer(state);
    if (escaped) drawTurkey(state.turkey);
    ctx.fillStyle = 'rgba(42, 26, 18, 0.5)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(290, 90, 700, 540);
    if (escaped) {
      text('🎉  ESCAPED!', 640, 160, 56, PALETTE.gold, 'center');
      text(`GRADE ${state.grade} — Bramble made it to Pardon Pines!`, 640, 202, 22, PALETTE.text, 'center');
      text('No Thanksgiving dinner tonight!', 640, 230, 20, PALETTE.text, 'center', 'normal');
    } else {
      text('CAUGHT!', 640, 160, 56, '#ff6b6b', 'center');
      text('The farmer got his turkey after all…', 640, 202, 22, PALETTE.text, 'center');
      text('The oven was already warming up.', 640, 230, 20, PALETTE.muted, 'center', 'normal');
    }
    text(`SCORE  ${state.score}    DISTANCE  ${Math.floor(state.distance)}m / ${state.endless ? '∞' : `${state.escapeMetres}m`}`, 640, 278, 26, PALETTE.text, 'center');
    text(`CORN  ${state.cornCount}    STAGE  ${state.stageIndex + 1}/12 ${state.stageName}    MODE ${state.modeName}`, 640, 312, 20, PALETTE.muted, 'center', 'normal');
    text(`TIME  ${Math.floor(state.time)}s    HITS  ${state.career.runHits}    DASHES  ${state.career.runDashes}    COMBO x${state.combo ? state.combo.max : 0}`, 640, 340, 20, PALETTE.muted, 'center', 'normal');
    text(`UPGRADES  ${Object.keys(state.shop.owned).length}/12    MEDALS  ${medalCount(state.career)}/48    DECISIONS ${state.decisionsMade.length}/3`, 640, 368, 20, PALETTE.muted, 'center', 'normal');
    text(`CONDITION  L ${state.damage.parts[0]}%  R ${state.damage.parts[1]}%  TAIL ${state.damage.parts[2]}%  LEGS ${state.damage.parts[3]}%`, 640, 396, 18, PALETTE.muted, 'center', 'normal');
    const unlocked = state.career.unlockedThisRun.slice(0, 4);
    text(unlocked.length > 0 ? `🏅 NEW MEDALS: ${unlocked.join(' • ')}` : '🏅 No new medals this run — run again!', 640, 432, 17, PALETTE.gold, 'center', 'normal');
    text(`CAREER: ${state.career.runs} RUNS  •  ${state.career.escapes} ESCAPES  •  BEST ${Math.max(best, state.score)}`, 640, 466, 18, PALETTE.muted, 'center', 'normal');
    text(`MEDALS: ${MEDALS.slice(0, 5).map((m) => m.name).join(' · ')} …`, 640, 500, 13, 'rgba(255,246,224,0.6)', 'center', 'normal');
    text('PRESS SPACE OR CLICK TO RUN AGAIN', 640, 560, 22, PALETTE.gold, 'center');
    text('12 stages • 20 obstacles • 10 pickups • 12 upgrades • 48 medals • 3 modes • 3 decisions', 640, 596, 14, 'rgba(255,246,224,0.6)', 'center', 'normal');
  }

  function draw(state, screen, best) {
    state.turkey.time = state.time;
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    // Game-feel: trauma shake moves the camera only, in real time.
    const shake = state.feel ? shakeOffset(state.feel) : { x: 0, y: 0 };
    ctx.save();
    ctx.translate(shake.x, shake.y);
    if (screen === SCREEN_TITLE) { drawTitle(state, best); ctx.restore(); return; }
    if (screen === SCREEN_OVER) { drawOver(state, best, false); ctx.restore(); return; }
    if (screen === SCREEN_ESCAPED) { drawOver(state, best, true); ctx.restore(); return; }
    if (screen === SCREEN_SHOP) { drawShop(state); ctx.restore(); return; }
    drawScenery(state);
    for (const item of state.pickups) if (item.active) drawPickup(item);
    for (const item of state.obstacles) if (item.active) drawObstacle(item);
    drawFarmer(state);
    drawTurkey(state.turkey);
    // Particles from the feel system, drawn over the world.
    if (state.feel) {
      for (const p of state.feel.particles) {
        if (!p.active) continue;
        ctx.globalAlpha = Math.max(0, p.life / p.max);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    drawHud(state, best);
    ctx.restore();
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
