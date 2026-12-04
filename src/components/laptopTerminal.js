import * as THREE from "three";

/*
  The laptop's display: a small terminal drawn on a canvas and used as the
  screen's texture. It types its lines once the lid is open, then leaves a
  blinking cursor. With reduced motion it shows the finished state at once.
*/

const W = 1600;
const H = 1000;
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

const C = {
  prompt: "#8b8ff8",
  text: "#e6e8f2",
  accent: "#a5a8ff",
  muted: "#6b7390",
  title: "#7f86a6",
  cursor: "#a5b4fc",
  window: "#11152a",
  bar: "#181c33",
};

const PROMPT = "tanish@portfolio ~ % ";

// What the terminal shows, in order. `type` lines are typed after a prompt;
// `out` lines appear whole.
const SCRIPT = [
  { type: "whoami" },
  { out: [["Tanish Arora", C.text, "bold"], ["  ·  ", C.muted], ["Full Stack Developer", C.accent, "bold"]] },
  { type: "ls portfolio/" },
  { out: [["about/   experience/   skills/   projects/   contact/", C.accent]] },
  { type: "cd portfolio && open ." },
  { out: [["Opening workspace…", C.muted]], cursor: true },
];

const CHAR_MS = 55;
const AFTER_COMMAND_MS = 260;
const AFTER_OUTPUT_MS = 380;
const BLINK_MS = 530;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createTerminal({ reduceMotion = false } = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  // Typing state: how many script steps are done, and how much of the current
  // command is typed.
  let step = 0;
  let typed = 0;
  let cursorOn = true;
  let timers = [];
  let blink = null;
  let started = false;

  const font = (size, weight = "normal") => `${weight} ${size}px ${MONO}`;

  function drawBackground() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#ffffff");
    bg.addColorStop(0.45, "#f1f0fe");
    bg.addColorStop(1, "#9c9ef3");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W * 0.2, H * 0.15, 0, W * 0.2, H * 0.15, W * 0.7);
    glow.addColorStop(0, "rgba(255,255,255,0.9)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }

  function drawWindow() {
    const x = 210, y = 233, w = 1180, h = 534, r = 28;
    ctx.save();
    ctx.shadowColor = "rgba(49,46,129,0.28)";
    ctx.shadowBlur = 70;
    ctx.shadowOffsetY = 24;
    roundRect(ctx, x, y, w, h, r);
    ctx.fillStyle = C.window;
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRect(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.fillStyle = C.bar;
    ctx.fillRect(x, y, w, 68);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fillRect(x, y + 68, w, 1);
    ctx.restore();

    [["#ff5f57", 247], ["#febc2e", 279], ["#28c840", 311]].forEach(([c, cx]) => {
      ctx.beginPath();
      ctx.arc(cx, y + 34, 9, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    });

    ctx.font = font(22);
    ctx.fillStyle = C.title;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("tanish@portfolio · zsh", x + w / 2, y + 34);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }

  // Draws coloured runs left to right; returns the x where it stopped.
  function runs(parts, x, y) {
    for (const [text, color, weight] of parts) {
      ctx.font = font(34, weight);
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      x += ctx.measureText(text).width;
    }
    return x;
  }

  function draw() {
    drawBackground();
    drawWindow();

    let y = 378;
    let endX = 266;
    let endY = y;
    for (let i = 0; i <= Math.min(step, SCRIPT.length - 1); i++) {
      const line = SCRIPT[i];
      if (line.type !== undefined) {
        const shown = i < step ? line.type : line.type.slice(0, typed);
        endX = runs([[PROMPT, C.prompt], [shown, C.text]], 266, y);
      } else {
        if (i === step && step < SCRIPT.length) break;
        endX = runs(line.out, 266, y);
      }
      endY = y;
      y += 61;
    }

    // Cursor: after the command being typed, or after the last line.
    const done = step >= SCRIPT.length;
    if (cursorOn) {
      ctx.fillStyle = C.cursor;
      ctx.fillRect(endX + (done ? 18 : 4), endY - 30, 20, 38);
    }
    texture.needsUpdate = true;
  }

  function startBlink() {
    clearInterval(blink);
    blink = setInterval(() => {
      cursorOn = !cursorOn;
      draw();
    }, BLINK_MS);
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function next() {
    if (step >= SCRIPT.length) {
      startBlink();
      return;
    }
    const line = SCRIPT[step];
    if (line.type !== undefined) {
      if (typed < line.type.length) {
        typed += 1;
        cursorOn = true;
        draw();
        later(next, CHAR_MS + Math.random() * 35);
      } else {
        step += 1;
        typed = 0;
        later(() => {
          draw();
          next();
        }, AFTER_COMMAND_MS);
      }
    } else {
      step += 1;
      draw();
      later(next, AFTER_OUTPUT_MS);
    }
  }

  // First frame: an empty prompt, so the screen is never blank.
  draw();

  return {
    texture,
    canvas,
    start(delayMs = 0) {
      if (started) return;
      started = true;
      if (reduceMotion) {
        step = SCRIPT.length;
        cursorOn = true;
        draw();
        return;
      }
      if (step >= SCRIPT.length) startBlink();
      else later(next, delayMs);
    },
    dispose() {
      timers.forEach(clearTimeout);
      timers = [];
      clearInterval(blink);
      started = false;
      texture.dispose();
    },
  };
}
