(function (tt) {
var __douyinInteractBridgeEnv = require('./dy-web-env.js').env;
if (!__douyinInteractBridgeEnv) throw new Error('[dy] 请通过互动内容入口加载此模块');
var __douyinInteractBridgeRun = function (__douyinInteractBridgeWin) {
"use strict";
if (typeof __douyinInteractBridgeWin.dy === "undefined") {
  __douyinInteractBridgeWin.window.dy = { deferFeedReady: function() {
    return function() {
    };
  } };
}
const ready = __douyinInteractBridgeWin.dy.deferFeedReady();
let readyDone = false;
const canvas = __douyinInteractBridgeWin.document.getElementById("game"), c = canvas.getContext("2d");
const W = 360, H = 640, TAU = Math.PI * 2, PI = Math.PI, CX = 180, CY = 430, R = 79, D = 204;
const C = { bg: "#071122", white: "#effbff", muted: "#92a9c5", teal: "#6ef5db", mint: "#b3ffe1", gold: "#ffce88", pink: "#ff819e", blue: "#6994ff" };
let scale = 1, ox = 0, oy = 0, mode = "intro", phase = 0, aim = -PI / 2, theta = -1.88, station = 1, lives = 3, score = 0, streak = 0, best = 0, fx = 0, shot = 0, precision = "", last = 0, clock = 0, particles = [];
try {
  best = Math.max(0, Number(__douyinInteractBridgeWin.localStorage.getItem("xinggui-kuaidi-best")) || 0);
} catch (e) {
}
let randSeed = 19723;
function rnd() {
  randSeed = randSeed * 1664525 + 1013904223 >>> 0;
  return randSeed / 4294967296;
}
const stars = Array.from({ length: 105 }, () => ({ x: rnd() * W, y: rnd() * H, r: 0.3 + rnd() * 1.2, a: 0.12 + rnd() * 0.55, p: rnd() * TAU }));
function fit() {
  let dpr = Math.min(3, __douyinInteractBridgeWin.window.devicePixelRatio || 1), rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
  scale = Math.min(canvas.width / W, canvas.height / H);
  ox = (canvas.width - W * scale) / 2;
  oy = (canvas.height - H * scale) / 2;
}
(0, __douyinInteractBridgeWin.addEventListener)("resize", fit);
fit();
function circle(x, y, r, fill, stroke, line2 = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = line2;
    c.stroke();
  }
}
function round(x, y, w, h, r, fill, stroke, line2 = 1) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = line2;
    c.stroke();
  }
}
function txt(s, x, y, size = 14, col = C.white, weight = 500, align = "center") {
  c.fillStyle = col;
  c.font = `${weight} ${size}px "Noto Sans SC","Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(s, x, y);
}
function line(x1, y1, x2, y2, col, w = 1) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
}
function arc(x, y, r, a, b, col, w = 1) {
  c.beginPath();
  c.arc(x, y, r, a, b);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = "round";
  c.stroke();
  c.lineCap = "butt";
}
function glow(x, y, r, col) {
  let g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, "transparent");
  circle(x, y, r, g);
}
function pos(a, r = D) {
  return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r };
}
function gap() {
  return Math.max(0.073, 0.2 - (station - 1) * 0.0115);
}
function near() {
  return Math.abs(aim - theta) <= gap();
}
function back() {
  c.fillStyle = C.bg;
  c.fillRect(0, 0, W, H);
  let g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#0b1831");
  g.addColorStop(0.52, "#101c33");
  g.addColorStop(1, "#071122");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  glow(252, 190, 208, "#27396566");
  glow(75, 474, 180, "#0e625a35");
  for (const s of stars) {
    c.globalAlpha = s.a * (0.8 + 0.2 * Math.sin(clock * 0.9 + s.p));
    circle(s.x, s.y, s.r, "#d8e9ff");
  }
  c.globalAlpha = 1;
}
function planet(x, y, r, palette, ring = true) {
  glow(x, y, r * 2.4, palette[0] + "30");
  let g = c.createRadialGradient(x - r * 0.36, y - r * 0.4, r * 0.08, x, y, r);
  g.addColorStop(0, palette[0]);
  g.addColorStop(0.62, palette[1]);
  g.addColorStop(1, palette[2]);
  circle(x, y, r, g);
  c.save();
  c.globalAlpha = 0.17;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.ellipse(x - 4, y - r * 0.5 + i * r * 0.33, r * 0.72, r * 0.13, -0.33, 0, TAU);
    c.fillStyle = palette[0];
    c.fill();
  }
  c.restore();
  if (ring) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.26);
    c.beginPath();
    c.ellipse(0, 0, r * 1.52, r * 0.35, 0, 0.04, PI - 0.04);
    c.strokeStyle = palette[0] + "a0";
    c.lineWidth = 2;
    c.stroke();
    c.restore();
  }
}
function burst(x, y, n, col) {
  for (let i = 0; i < n; i++) {
    let a = rnd() * TAU, s = 36 + rnd() * 120;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0.35 + rnd() * 0.4, max: 0.75, col });
  }
}
function drawParticles() {
  for (const p of particles) {
    c.globalAlpha = Math.min(1, p.t / p.max);
    circle(p.x, p.y, 1.6, p.col);
  }
  c.globalAlpha = 1;
}
function orbScene(preview = false) {
  const t = pos(theta), hit = near();
  let gc = hit ? C.mint : C.teal;
  c.setLineDash([3, 7]);
  line(CX, CY, t.x, t.y, "#83e9d373", 1.2);
  c.setLineDash([]);
  arc(CX, CY, R, -PI / 2 - 0.81, -PI / 2 + 0.81, "#405b77", 2);
  arc(CX, CY, R, theta - gap(), theta + gap(), "#153b3e", 13);
  arc(CX, CY, R, theta - gap(), theta + gap(), C.teal, 5);
  for (let i = 0; i <= 16; i++) {
    const a = -PI / 2 - 0.8 + i * 0.1, p = pos(a, R + 13), q = pos(a, R + 17);
    line(p.x, p.y, q.x, q.y, "#7289a34d", 1);
  }
  circle(t.x, t.y, 27, null, "#6ef5db5e", 1.4);
  circle(t.x, t.y, 32, null, "#6ef5db24", 1);
  planet(t.x, t.y, 20, ["#b0ffe5", "#33a9ae", "#235a80"]);
  round(t.x - 27, t.y + 30, 54, 20, 10, "#102238e6");
  txt("\u4E0B\u4E00\u7AD9", t.x, t.y + 40, 11, C.muted, 600);
  planet(CX, CY, 45, ["#b3c7ff", "#5269d5", "#29366b"]);
  if (mode !== "flight") {
    const p = pos(aim, R), q = pos(aim, 54), q2 = pos(aim, R + 13);
    line(q.x, q.y, q2.x, q2.y, hit ? C.mint : "#d7e7fe9c", 2);
    glow(p.x, p.y, hit ? 24 : 14, hit ? "#90ffdb99" : "#cce8ff70");
    circle(p.x, p.y, hit ? 6.5 : 5, C.white);
    circle(p.x, p.y, hit ? 11 : 8, null, hit ? C.teal : "#9cbfff", 1.6);
    if (hit && !preview) txt("\u53D1\u5C04\u7A97\u53E3", CX, CY + 63, 13, C.mint, 700);
    else txt("\u661F\u5149\u8231", CX, CY + 63, 12, C.muted, 600);
  } else {
    const k = Math.min(1, shot / 0.44), easing = k * k * (3 - 2 * k), x = CX + (t.x - CX) * easing, y = CY + (t.y - CY) * easing;
    line(CX, CY, x, y, "#6ef5db44", 4);
    glow(x, y, 30, "#91ffed9c");
    circle(x, y, 8, C.white);
    circle(x, y, 14, null, C.teal, 2);
    txt(precision, 180, 501, 18, C.mint, 800);
  }
  if (mode === "miss") {
    circle(CX, CY, 51 + fx * 18, null, C.pink, 2);
    txt("\u504F\u79BB\u8F68\u9053\uFF01", 180, 501, 15, C.pink, 800);
  }
  drawParticles();
}
function pill(s, x, y, w, col = C.teal) {
  round(x, y, w, 26, 13, "#142c40", col + "50");
  txt(s, x + w / 2, y + 13, 11, col, 700);
}
function button(label, x, y, w, h) {
  let g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "#b6ffe8");
  g.addColorStop(1, "#52e0cb");
  round(x, y + 4, w, h, 16, "#06483f");
  round(x, y, w, h, 16, g);
  txt(label, x + w / 2, y + h / 2, 19, "#072f31", 800);
}
function progress() {
  round(23, 124, 314, 8, 4, "#34405a");
  if (station > 1) round(23, 124, 314 * (station - 1) / 12, 8, 4, C.teal);
  for (let i = 1; i < 12; i++) {
    line(23 + 314 * i / 12, 124, 23 + 314 * i / 12, 132, "#0a1e33", 1);
  }
  txt("\u661F\u7AD9 " + station + " / 12", 23, 110, 12, C.muted, 600, "left");
  txt("\u2665  " + lives, 337, 110, 14, C.pink, 700, "right");
}
function header() {
  txt("\u661F\u8F68\u5FEB\u9012", 22, 34, 24, C.white, 800, "left");
  pill("DOT \xB7 01", 253, 20, 84);
  txt("\u5F97\u5206", 23, 70, 11, C.muted, 600, "left");
  txt(String(score), 62, 70, 23, C.white, 800, "left");
  txt(streak ? "\u8FDE\u51FB \xD7" + streak : "\u7A33\u4F4F\u8282\u594F", 337, 71, 14, streak ? C.gold : C.muted, 700, "right");
  progress();
}
function intro() {
  pill("STARPOST / 01", 108, 23, 144);
  txt("\u661F\u8F68\u5FEB\u9012", 180, 77, 40, C.white, 900);
  txt("\u4E00\u952E\u53D1\u5C04\uFF0C\u628A\u661F\u5149\u9001\u5230\u4E0B\u4E00\u7AD9", 180, 114, 14, C.muted, 600);
  theta = -1.93;
  aim = theta + 0.5 * Math.sin(clock * 1.75);
  orbScene(true);
  round(23, 151, 314, 47, 13, "#12253bd9", "#75d0c444");
  txt("\u5149\u6807\u626B\u8FC7\u9752\u8272\u533A\u65F6\u70B9\u51FB\u53D1\u5C04", 180, 169, 14, C.mint, 700);
  txt("\u6311\u6218 12 \u7AD9 \xB7 3 \u6761\u751F\u547D \xB7 \u8FDE\u51FB\u52A0\u5206", 180, 186, 11, C.muted, 500);
  button("\u5F00\u59CB\u63A5\u529B  \u2192", 26, 543, 308, 56);
  txt(best ? "\u5386\u53F2\u6700\u4F73 " + best : "\u4E0D\u7528\u62D6\u52A8\uFF0C\u8F7B\u70B9\u4E00\u4E0B\u5C31\u80FD\u73A9", 180, 617, 12, C.muted, 500);
}
function play() {
  header();
  orbScene();
  round(23, 151, 314, 42, 12, near() && mode === "play" ? "#184134" : "#14243b", "#29536b");
  if (mode === "play") txt(near() ? "\u73B0\u5728\uFF01\u8F7B\u70B9\u53D1\u5C04" : "\u7B49\u767D\u8272\u5149\u6807\u8FDB\u5165\u9752\u8272\u533A", 180, 172, 15, near() ? C.mint : C.muted, 700);
  else txt(mode === "flight" ? "\u661F\u5149\u4F20\u9001\u4E2D\u2026" : "\u7A0D\u7B49\uFF0C\u51C6\u5907\u91CD\u8BD5", 180, 172, 14, C.muted, 600);
  button(mode === "play" ? "\u70B9\u51FB\u53D1\u5C04" : "\u7B49\u5F85\u4E0B\u4E00\u6B21\u53D1\u5C04", 26, 543, 308, 56);
  txt("\u4EFB\u610F\u4F4D\u7F6E\u8F7B\u70B9 / \u7A7A\u683C\u952E", 180, 617, 12, C.muted, 500);
}
function end() {
  const win = lives > 0;
  pill(win ? "DELIVERY COMPLETE" : "MISSION END", 96, 26, 168, win ? C.teal : C.pink);
  txt(win ? "\u5168\u90E8\u9001\u8FBE\uFF01" : "\u661F\u5149\u5DF2\u8017\u5C3D", 180, 81, 34, C.white, 900);
  txt(win ? "\u4F60\u5B8C\u6210\u4E86\u5168\u90E8 12 \u6B21\u63A5\u529B" : "\u522B\u7740\u6025\uFF0C\u518D\u8BD5\u4E00\u6B21\u5C31\u66F4\u51C6\u4E86", 180, 118, 13, C.muted, 500);
  glow(180, 250, 135, win ? "#1df2c755" : "#ff8ba22c");
  planet(180, 250, 57, win ? ["#d3ffef", "#43c4bb", "#317398"] : ["#ffc2d2", "#9062af", "#38365c"]);
  txt("\u672C\u6B21\u5F97\u5206", 180, 348, 13, C.muted, 600);
  txt(String(score), 180, 384, 45, C.white, 900);
  round(26, 421, 308, 63, 15, "#162a40", "#35606c");
  txt("\u9001\u8FBE " + (win ? 12 : station - 1) + " / 12", 106, 440, 16, C.white, 700);
  txt("\u5386\u53F2\u6700\u4F73 " + best, 250, 440, 16, C.gold, 700);
  txt(win ? "\u5B8C\u7F8E\u53D1\u5C04 +150\uFF0C\u666E\u901A\u53D1\u5C04 +100" : "\u5B8C\u7F8E\u53D1\u5C04 +150\uFF0C\u8FDE\u51FB\u989D\u5916\u5F97\u5206", 180, 466, 11, C.muted, 500);
  button("\u518D\u6765\u4E00\u5C40  \u21BB", 26, 543, 308, 56);
  txt("\u6311\u6218\u670B\u53CB\uFF0C\u770B\u8C01\u7684\u5206\u6570\u66F4\u9AD8", 180, 617, 12, C.muted, 500);
}
function choose() {
  theta = -PI / 2 + (rnd() - 0.5) * 1.14;
  phase = -PI / 2;
  aim = -PI / 2 - 0.78;
}
function begin() {
  mode = "play";
  station = 1;
  lives = 3;
  score = 0;
  streak = 0;
  fx = 0;
  shot = 0;
  particles = [];
  randSeed = (Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0;
  choose();
}
function finish() {
  mode = "end";
  best = Math.max(best, score);
  try {
    __douyinInteractBridgeWin.localStorage.setItem("xinggui-kuaidi-best", String(best));
  } catch (e) {
  }
}
function fire() {
  if (mode !== "play") return;
  if (near()) {
    const perfect = Math.abs(aim - theta) <= gap() * 0.44;
    streak++;
    score += (perfect ? 150 : 100) + Math.min(5, streak - 1) * 15;
    precision = perfect ? "\u5B8C\u7F8E\uFF01 +" + (150 + Math.min(5, streak - 1) * 15) : "\u547D\u4E2D\uFF01 +" + (100 + Math.min(5, streak - 1) * 15);
    shot = 0;
    mode = "flight";
    burst(CX, CY, 12, C.teal);
  } else {
    lives--;
    streak = 0;
    fx = 0;
    mode = "miss";
    burst(CX, CY, 17, C.pink);
  }
}
function step(dt) {
  clock += dt;
  if (mode === "play") {
    phase += dt * (1.38 + (station - 1) * 0.12);
    aim = -PI / 2 + 0.78 * Math.sin(phase);
  } else if (mode === "flight") {
    shot += dt;
    if (shot >= 0.44) {
      let t = pos(theta);
      burst(t.x, t.y, 22, C.mint);
      if (station === 12) finish();
      else {
        station++;
        choose();
        mode = "play";
      }
    }
  } else if (mode === "miss") {
    fx += dt;
    if (fx >= 0.55) {
      if (lives <= 0) finish();
      else {
        mode = "play";
        phase = -PI / 2;
        aim = -PI / 2 - 0.78;
      }
    }
  }
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.t -= dt;
  }
  particles = particles.filter((p) => p.t > 0);
}
function frame(now) {
  let dt = last ? Math.min(0.05, Math.max(0, (now - last) / 1e3)) : 0;
  last = now;
  step(dt);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = C.bg;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.setTransform(scale, 0, 0, scale, ox, oy);
  back();
  if (mode === "intro") intro();
  else if (mode === "end") end();
  else play();
  if (!readyDone) {
    readyDone = true;
    ready();
  }
  (0, __douyinInteractBridgeWin.requestAnimationFrame)(frame);
}
function action(e) {
  if (mode === "play") fire();
  else if (mode === "intro" || mode === "end") begin();
}
canvas.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button > 0) return;
  e.preventDefault();
  if (mode === "intro" || mode === "end") {
    const rect = canvas.getBoundingClientRect(), x = ((e.clientX - rect.left) * canvas.width / rect.width - ox) / scale, y = ((e.clientY - rect.top) * canvas.height / rect.height - oy) / scale;
    if (x >= 26 && x <= 334 && y >= 543 && y <= 603) action();
  } else action();
}, { passive: false });
(0, __douyinInteractBridgeWin.addEventListener)("keydown", (e) => {
  if ((e.code === "Space" || e.code === "Enter") && !e.repeat) {
    e.preventDefault();
    action();
  }
});
__douyinInteractBridgeWin.document.addEventListener("visibilitychange", () => {
  last = 0;
});
(0, __douyinInteractBridgeWin.requestAnimationFrame)(frame);

};
try {
__douyinInteractBridgeRun.call(__douyinInteractBridgeEnv.win, __douyinInteractBridgeEnv.win);
} catch (error) { __douyinInteractBridgeEnv.reportError(error); }
})();
