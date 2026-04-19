// ╔══════════════════════════════════════════════════════════════╗
// ║          HandTrace Pro — Local Server (Node.js)              ║
// ║  Run: node server.js  →  Open: http://localhost:3000         ║
// ╚══════════════════════════════════════════════════════════════╝

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const HTML_FILE = path.join(__dirname, 'index.html');

const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>HandTrace Pro</title>
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
:root {
  --bg: #030608; --s1: #0a0f1a; --s2: #0f1826; --border: #1a2a3a;
  --accent: #00ffe7; --accent2: #a259ff; --accent3: #ff4f8b;
  --warn: #ffb800; --text: #e0eeff; --muted: #3a5070;
  --glow: rgba(0,255,231,0.15);
}
html, body { height: 100%; background: var(--bg); color: var(--text); font-family: 'Segoe UI', system-ui, monospace; overflow: hidden; }
body::before {
  content: ''; position: fixed; inset: 0;
  background:
    radial-gradient(ellipse 60% 40% at 20% 80%, rgba(0,255,231,0.04) 0%, transparent 70%),
    radial-gradient(ellipse 50% 30% at 80% 20%, rgba(162,89,255,0.05) 0%, transparent 70%),
    linear-gradient(rgba(0,255,231,0.025) 1px, transparent 1px) 0 0 / 48px 48px,
    linear-gradient(90deg, rgba(0,255,231,0.025) 1px, transparent 1px) 0 0 / 48px 48px;
  pointer-events: none; z-index: 0;
}
#permGate {
  position: fixed; inset: 0; z-index: 9999;
  background: radial-gradient(ellipse at 50% 50%, #0d1a2a 0%, #030608 100%);
  display: flex; align-items: center; justify-content: center;
}
.perm-card {
  background: var(--s1); border: 1px solid var(--border); border-radius: 20px;
  padding: 48px 40px; max-width: 460px; width: 90%; text-align: center;
  box-shadow: 0 0 80px rgba(0,255,231,0.08), 0 0 200px rgba(162,89,255,0.06);
  animation: cardIn 0.6s cubic-bezier(.16,1,.3,1);
}
@keyframes cardIn { from { opacity:0; transform: translateY(30px) scale(0.96); } }
.perm-hand-anim {
  font-size: 64px; display: block;
  animation: handFloat 2.5s ease-in-out infinite;
  margin-bottom: 24px; filter: drop-shadow(0 0 20px rgba(0,255,231,0.4));
}
@keyframes handFloat { 0%,100%{transform:translateY(0) rotate(-5deg);} 50%{transform:translateY(-12px) rotate(5deg);} }
.perm-title { font-size: 26px; font-weight: 800; color: var(--text); margin-bottom: 10px; }
.perm-sub { color: var(--muted); font-size: 13px; line-height: 1.8; margin-bottom: 32px; }
.perm-sub b { color: var(--accent); }
.perm-features { display: flex; gap: 12px; margin-bottom: 32px; justify-content: center; flex-wrap: wrap; }
.feat-chip {
  background: var(--s2); border: 1px solid var(--border);
  padding: 6px 14px; border-radius: 100px;
  font-size: 11px; color: var(--muted); display: flex; align-items: center; gap: 6px;
}
.feat-chip i { color: var(--accent); }
.btn-allow {
  width: 100%; padding: 16px;
  background: linear-gradient(135deg, var(--accent), #00b8a9);
  color: #030608; font-weight: 800; font-size: 15px;
  border: none; border-radius: 12px; cursor: pointer;
  transition: all 0.2s; box-shadow: 0 0 30px rgba(0,255,231,0.3);
}
.btn-allow:hover { transform: translateY(-2px); box-shadow: 0 8px 40px rgba(0,255,231,0.4); }
.btn-allow:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
.perm-note { margin-top: 16px; font-size: 11px; color: var(--muted); }
.perm-error {
  margin-top: 16px; padding: 12px 16px;
  background: rgba(255,79,139,0.1); border: 1px solid rgba(255,79,139,0.3);
  border-radius: 8px; color: #ff4f8b; font-size: 12px; display: none;
}
#loadScreen {
  position: fixed; inset: 0; z-index: 9998; background: var(--bg);
  display: none; align-items: center; justify-content: center;
  flex-direction: column; gap: 24px;
}
.load-ring {
  width: 80px; height: 80px; border: 3px solid var(--border);
  border-top-color: var(--accent); border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.load-text { font-size: 13px; color: var(--muted); letter-spacing: 2px; text-transform: uppercase; }
.load-bar-wrap { width: 240px; height: 3px; background: var(--border); border-radius: 2px; overflow: hidden; }
.load-bar { height: 100%; background: var(--accent); border-radius: 2px; width: 0%; transition: width 0.4s; box-shadow: 0 0 8px var(--accent); }
#appMain {
  position: relative; z-index: 1;
  display: none;
  grid-template-columns: 260px 1fr 220px;
  grid-template-rows: 52px 1fr 72px;
  height: 100vh; gap: 1px; background: var(--border);
}
.top-bar {
  grid-column: 1/-1; background: var(--s1);
  display: flex; align-items: center; padding: 0 20px; gap: 16px;
  border-bottom: 1px solid var(--border);
}
.logo-mark {
  font-size: 17px; font-weight: 900; letter-spacing: -0.5px;
  background: linear-gradient(90deg, var(--accent), var(--accent2));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
}
.live-chip {
  display: flex; align-items: center; gap: 7px;
  background: rgba(0,255,231,0.07); border: 1px solid rgba(0,255,231,0.2);
  padding: 3px 12px; border-radius: 100px;
  font-size: 10px; color: var(--accent); letter-spacing: 1.5px; text-transform: uppercase;
}
.live-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 6px var(--accent); animation: livePulse 1.2s infinite; }
@keyframes livePulse { 0%,100%{opacity:1;} 50%{opacity:0.3;} }
.top-metrics { display: flex; gap: 20px; margin-left: auto; font-size: 11px; color: var(--muted); }
.top-metrics b { color: var(--accent); font-size: 13px; }
.panel-l, .panel-r {
  background: var(--s1); padding: 16px; overflow-y: auto;
  display: flex; flex-direction: column; gap: 18px;
}
.p-title {
  font-size: 9px; letter-spacing: 2.5px; text-transform: uppercase;
  color: var(--muted); margin-bottom: 10px;
  padding-bottom: 6px; border-bottom: 1px solid var(--border);
}
.sk-wrap { display: flex; justify-content: center; }
#skSvg { width: 130px; height: 155px; }
.stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.stat-box { background: var(--s2); border: 1px solid var(--border); border-radius: 8px; padding: 10px; }
.stat-box .lbl { font-size: 9px; color: var(--muted); letter-spacing: 1px; text-transform: uppercase; }
.stat-box .val { font-size: 18px; font-weight: 800; color: var(--accent); margin-top: 2px; }
.stat-box .val.sm { font-size: 11px; margin-top: 4px; }
.fbar { display: flex; flex-direction: column; gap: 7px; }
.fbar-row { display: flex; align-items: center; gap: 8px; font-size: 10px; }
.fbar-lbl { width: 26px; color: var(--muted); font-size: 9px; }
.fbar-track { flex:1; height: 5px; background: var(--s2); border-radius: 3px; overflow: hidden; }
.fbar-fill { height: 100%; border-radius: 3px; background: linear-gradient(90deg, var(--accent), var(--accent2)); width: 0%; transition: width 0.08s; }
.fbar-pct { width: 28px; text-align: right; color: var(--muted); font-size: 9px; }
.cv-wrap { position: relative; background: #000; overflow: hidden; }
#vid { position: absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:0; transform:scaleX(-1); }
#trailCv, #outCv { position: absolute; inset:0; width:100%; height:100%; transform:scaleX(-1); }
.hud-c { position:absolute; width:18px; height:18px; }
.hud-c.tl{top:10px;left:10px;border-top:2px solid var(--accent);border-left:2px solid var(--accent);}
.hud-c.tr{top:10px;right:10px;border-top:2px solid var(--accent);border-right:2px solid var(--accent);}
.hud-c.bl{bottom:10px;left:10px;border-bottom:2px solid var(--accent);border-left:2px solid var(--accent);}
.hud-c.br{bottom:10px;right:10px;border-bottom:2px solid var(--accent);border-right:2px solid var(--accent);}
.scan-line {
  position: absolute; left:0; right:0; height:2px;
  background: linear-gradient(90deg, transparent, var(--accent), transparent);
  opacity: 0.35; animation: scan 3s linear infinite; pointer-events: none;
}
@keyframes scan { 0%{top:-2px;} 100%{top:100%;} }
#gBadge {
  position: absolute; bottom: 16px; left: 50%; transform: translateX(-50%);
  background: rgba(10,15,26,0.92); border: 1px solid var(--accent);
  padding: 8px 24px; border-radius: 100px;
  font-size: 15px; font-weight: 700; color: var(--accent);
  white-space: nowrap; opacity: 0; transition: opacity 0.3s;
  box-shadow: 0 0 20px var(--glow);
}
#gBadge.show { opacity: 1; }
.g-list { display: flex; flex-direction: column; gap: 5px; }
.g-item {
  display: flex; align-items: center; gap: 8px;
  padding: 7px 10px; border-radius: 7px;
  border: 1px solid transparent; transition: all 0.15s; cursor: default;
}
.g-item.active { background: rgba(0,255,231,0.07); border-color: rgba(0,255,231,0.25); box-shadow: 0 0 12px rgba(0,255,231,0.08); }
.g-em { font-size: 20px; }
.g-name { font-weight: 700; color: var(--text); font-size: 11px; }
.g-desc { color: var(--muted); font-size: 10px; }
.coord-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; }
.coord-box { background: var(--s2); border:1px solid var(--border); border-radius:6px; padding:8px; text-align:center; }
.coord-axis { font-size: 9px; color: var(--muted); letter-spacing:1px; }
.coord-val { font-size: 13px; font-weight:800; color: var(--accent); margin-top:2px; }
.tog-row { display:flex; align-items:center; justify-content:space-between; font-size:11px; color:var(--muted); padding:5px 0; }
.tog { width:32px; height:17px; background:var(--s2); border:1px solid var(--border); border-radius:100px; cursor:pointer; position:relative; transition:all 0.2s; }
.tog::after { content:''; position:absolute; width:11px; height:11px; border-radius:50%; background:var(--muted); top:2px; left:2px; transition:all 0.2s; }
.tog.on { background:rgba(0,255,231,0.12); border-color:rgba(0,255,231,0.4); }
.tog.on::after { background:var(--accent); transform:translateX(15px); box-shadow:0 0 6px var(--accent); }
.foot {
  grid-column: 1/-1; background: var(--s1);
  display:flex; align-items:center; padding:0 20px; gap:28px;
  font-size:10px; color:var(--muted); border-top:1px solid var(--border);
}
.foot-metric { display:flex; align-items:center; gap:10px; }
.foot-bar { width:70px; height:3px; background:var(--s2); border-radius:2px; overflow:hidden; }
.foot-fill { height:100%; background:linear-gradient(90deg,var(--accent),var(--accent2)); border-radius:2px; transition:width 0.1s; }
.foot-val { color:var(--text); font-weight:700; font-size:11px; }
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: var(--bg); }
::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }
</style>
</head>
<body>

<!-- PERMISSION GATE -->
<div id="permGate">
  <div class="perm-card">
    <span class="perm-hand-anim">🤚</span>
    <div class="perm-title">HandTrace Pro</div>
    <p class="perm-sub">Real-time <b>AI hand tracking</b> powered by Google MediaPipe.<br>
    Tracks <b>21 landmark points</b>, detects gestures &amp; finger extension — all <b>locally in your browser</b>.</p>
    <div class="perm-features">
      <div class="feat-chip"><i>●</i> 21 Landmarks</div>
      <div class="feat-chip"><i>●</i> 10 Gestures</div>
      <div class="feat-chip"><i>●</i> Local Only</div>
      <div class="feat-chip"><i>●</i> WebGL Fast</div>
    </div>
    <button class="btn-allow" id="btnAllow">🎥 &nbsp;Allow Camera &amp; Start</button>
    <div class="perm-note">📍 Running on localhost — camera access is fully supported.</div>
    <div class="perm-error" id="permErr"></div>
  </div>
</div>

<!-- LOADING -->
<div id="loadScreen">
  <div class="load-ring"></div>
  <div class="load-text" id="loadTxt">Initializing...</div>
  <div class="load-bar-wrap"><div class="load-bar" id="loadBar"></div></div>
</div>

<!-- MAIN APP -->
<div id="appMain">
  <div class="top-bar">
    <div class="logo-mark">HandTrace Pro</div>
    <div class="live-chip"><div class="live-dot"></div>LIVE</div>
    <div class="top-metrics">
      <span>FPS <b id="fpsVal">--</b></span>
      <span>HANDS <b id="hndCount">0</b></span>
      <span>LANDMARKS <b id="lmCount">0</b></span>
      <span>CONFIDENCE <b id="confVal">--%</b></span>
    </div>
  </div>

  <!-- LEFT PANEL -->
  <div class="panel-l">
    <div>
      <div class="p-title">Skeleton Preview</div>
      <div class="sk-wrap">
        <svg id="skSvg" viewBox="0 0 130 155" fill="none">
          <rect x="25" y="88" width="80" height="55" rx="12" fill="rgba(0,255,231,0.03)" stroke="rgba(0,255,231,0.15)" stroke-width="1"/>
          <line x1="30" y1="103" x2="10" y2="82" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="10" y1="82" x2="4" y2="62" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="45" y1="88" x2="43" y2="60" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="43" y1="60" x2="42" y2="38" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="42" y1="38" x2="41" y2="20" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="65" y1="88" x2="65" y2="57" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="65" y1="57" x2="65" y2="34" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="65" y1="34" x2="65" y2="14" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="85" y1="88" x2="87" y2="60" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="87" y1="60" x2="88" y2="38" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="88" y1="38" x2="89" y2="20" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="102" y1="93" x2="107" y2="70" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="107" y1="70" x2="109" y2="52" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <line x1="109" y1="52" x2="111" y2="37" stroke="rgba(0,255,231,0.25)" stroke-width="1.5"/>
          <circle cx="65" cy="88" r="3" fill="rgba(0,255,231,0.4)"/>
          <circle cx="45" cy="88" r="2.5" fill="rgba(0,255,231,0.4)"/>
          <circle cx="85" cy="88" r="2.5" fill="rgba(0,255,231,0.4)"/>
          <circle cx="102" cy="93" r="2.5" fill="rgba(0,255,231,0.4)"/>
          <circle cx="41" cy="20" r="3.5" fill="var(--accent)"/>
          <circle cx="65" cy="14" r="3.5" fill="var(--accent)"/>
          <circle cx="89" cy="20" r="3.5" fill="var(--accent)"/>
          <circle cx="111" cy="37" r="3.5" fill="var(--accent)"/>
          <circle cx="4" cy="62" r="3.5" fill="var(--accent)"/>
        </svg>
      </div>
    </div>
    <div>
      <div class="p-title">Live Stats</div>
      <div class="stat-grid">
        <div class="stat-box"><div class="lbl">Gesture</div><div class="val sm" id="sGesture">--</div></div>
        <div class="stat-box"><div class="lbl">Handedness</div><div class="val" id="sHand">--</div></div>
        <div class="stat-box"><div class="lbl">Speed</div><div class="val" id="sSpeed">0</div></div>
        <div class="stat-box"><div class="lbl">Openness</div><div class="val" id="sOpen">0%</div></div>
      </div>
    </div>
    <div>
      <div class="p-title">Finger Extension</div>
      <div class="fbar">
        <div class="fbar-row"><span class="fbar-lbl">THM</span><div class="fbar-track"><div class="fbar-fill" id="fb0"></div></div><span class="fbar-pct" id="fp0">0%</span></div>
        <div class="fbar-row"><span class="fbar-lbl">IDX</span><div class="fbar-track"><div class="fbar-fill" id="fb1"></div></div><span class="fbar-pct" id="fp1">0%</span></div>
        <div class="fbar-row"><span class="fbar-lbl">MID</span><div class="fbar-track"><div class="fbar-fill" id="fb2"></div></div><span class="fbar-pct" id="fp2">0%</span></div>
        <div class="fbar-row"><span class="fbar-lbl">RNG</span><div class="fbar-track"><div class="fbar-fill" id="fb3"></div></div><span class="fbar-pct" id="fp3">0%</span></div>
        <div class="fbar-row"><span class="fbar-lbl">PNK</span><div class="fbar-track"><div class="fbar-fill" id="fb4"></div></div><span class="fbar-pct" id="fp4">0%</span></div>
      </div>
    </div>
  </div>

  <!-- CANVAS CENTER -->
  <div class="cv-wrap" id="cvWrap">
    <video id="vid" playsinline autoplay muted></video>
    <canvas id="trailCv"></canvas>
    <canvas id="outCv"></canvas>
    <div class="hud-c tl"></div><div class="hud-c tr"></div>
    <div class="hud-c bl"></div><div class="hud-c br"></div>
    <div class="scan-line"></div>
    <div id="gBadge">✋ Ready</div>
  </div>

  <!-- RIGHT PANEL -->
  <div class="panel-r">
    <div>
      <div class="p-title">Gesture Library</div>
      <div class="g-list">
        <div class="g-item" id="g-open"><span class="g-em">🖐</span><div><div class="g-name">Open Hand</div><div class="g-desc">All 5 fingers</div></div></div>
        <div class="g-item" id="g-fist"><span class="g-em">✊</span><div><div class="g-name">Fist</div><div class="g-desc">All closed</div></div></div>
        <div class="g-item" id="g-point"><span class="g-em">☝️</span><div><div class="g-name">Point</div><div class="g-desc">Index only</div></div></div>
        <div class="g-item" id="g-peace"><span class="g-em">✌️</span><div><div class="g-name">Peace</div><div class="g-desc">Index + middle</div></div></div>
        <div class="g-item" id="g-thumbup"><span class="g-em">👍</span><div><div class="g-name">Thumbs Up</div><div class="g-desc">Thumb up</div></div></div>
        <div class="g-item" id="g-thumbdown"><span class="g-em">👎</span><div><div class="g-name">Thumbs Down</div><div class="g-desc">Thumb down</div></div></div>
        <div class="g-item" id="g-ok"><span class="g-em">👌</span><div><div class="g-name">OK</div><div class="g-desc">Circle</div></div></div>
        <div class="g-item" id="g-rock"><span class="g-em">🤘</span><div><div class="g-name">Rock On</div><div class="g-desc">Index + pinky</div></div></div>
        <div class="g-item" id="g-call"><span class="g-em">🤙</span><div><div class="g-name">Call Me</div><div class="g-desc">Thumb + pinky</div></div></div>
        <div class="g-item" id="g-three"><span class="g-em">🤟</span><div><div class="g-name">Three</div><div class="g-desc">3 fingers</div></div></div>
      </div>
    </div>
    <div>
      <div class="p-title">Index Tip XYZ</div>
      <div class="coord-row">
        <div class="coord-box"><div class="coord-axis">X</div><div class="coord-val" id="cx">--</div></div>
        <div class="coord-box"><div class="coord-axis">Y</div><div class="coord-val" id="cy">--</div></div>
        <div class="coord-box"><div class="coord-axis">Z</div><div class="coord-val" id="cz">--</div></div>
      </div>
    </div>
    <div>
      <div class="p-title">Controls</div>
      <div class="tog-row"><span>Skeleton</span><div class="tog on" onclick="tog('skeleton',this)"></div></div>
      <div class="tog-row"><span>Landmarks</span><div class="tog on" onclick="tog('landmarks',this)"></div></div>
      <div class="tog-row"><span>Motion Trail</span><div class="tog on" onclick="tog('trail',this)"></div></div>
      <div class="tog-row"><span>Landmark IDs</span><div class="tog" onclick="tog('ids',this)"></div></div>
      <div class="tog-row"><span>Mirror Flip</span><div class="tog on" onclick="tog('mirror',this)"></div></div>
    </div>
  </div>

  <!-- FOOTER -->
  <div class="foot">
    <div class="foot-metric">
      <span>SPEED</span>
      <div class="foot-bar"><div class="foot-fill" id="fSpeed" style="width:0%"></div></div>
      <span class="foot-val" id="fSpeedV">0 px/s</span>
    </div>
    <div class="foot-metric">
      <span>OPENNESS</span>
      <div class="foot-bar"><div class="foot-fill" id="fOpen" style="width:0%"></div></div>
      <span class="foot-val" id="fOpenV">0%</span>
    </div>
    <div class="foot-metric"><span>FRAMES</span><span class="foot-val" id="fFrames">0</span></div>
    <div style="margin-left:auto;font-size:10px;color:var(--muted);">MediaPipe Hands · 21 Landmarks · WebGL · localhost:3000</div>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js" crossorigin="anonymous"></script>
<script>
const O = { skeleton:true, landmarks:true, trail:true, ids:false, mirror:true };
let frameCount=0, fps=0, fpsF=0, fpsT=0;
let lastT=performance.now(), trail=[], lastIdx=null, speed=0;
const TRAIL_MAX=80;

document.getElementById('btnAllow').addEventListener('click', async () => {
  const btn=document.getElementById('btnAllow'), err=document.getElementById('permErr');
  btn.textContent='⏳  Requesting camera...'; btn.disabled=true; err.style.display='none';
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video:{ width:{ideal:1280}, height:{ideal:720}, facingMode:'user' }, audio:false
    });
    document.getElementById('permGate').style.display='none';
    document.getElementById('loadScreen').style.display='flex';
    setLoad('Loading MediaPipe WASM...', 15);
    await initApp(stream);
  } catch(e) {
    btn.textContent='🎥  Allow Camera & Start'; btn.disabled=false; err.style.display='block';
    err.textContent = e.name==='NotAllowedError'
      ? '⚠ Permission denied. Click Allow in the browser bar at top-left.'
      : e.name==='NotFoundError' ? '⚠ No camera found.' : '⚠ '+e.message;
  }
});

function setLoad(t,p){ document.getElementById('loadTxt').textContent=t; document.getElementById('loadBar').style.width=p+'%'; }

async function initApp(stream) {
  const vid=document.getElementById('vid'), outCv=document.getElementById('outCv'),
        trailCv=document.getElementById('trailCv'), wrap=document.getElementById('cvWrap');
  const ctx=outCv.getContext('2d'), tCtx=trailCv.getContext('2d');
  vid.srcObject=stream; await vid.play();
  setLoad('Compiling hand detection model...', 45);
  function resize(){ outCv.width=trailCv.width=wrap.clientWidth; outCv.height=trailCv.height=wrap.clientHeight; }
  resize(); new ResizeObserver(resize).observe(wrap);

  const hands=new Hands({ locateFile: f=>'https://cdn.jsdelivr.net/npm/@mediapipe/hands/'+f });
  hands.setOptions({ maxNumHands:2, modelComplexity:1, minDetectionConfidence:0.72, minTrackingConfidence:0.65 });
  setLoad('Warming up inference engine...', 80);
  hands.onResults(res=>onResults(res,ctx,tCtx,outCv,trailCv));
  await new Promise(r=>setTimeout(r,800));
  setLoad('Starting camera feed...', 97);
  await new Promise(r=>setTimeout(r,300));
  document.getElementById('loadScreen').style.display='none';
  document.getElementById('appMain').style.display='grid';
  async function loop(){ await hands.send({image:vid}); requestAnimationFrame(loop); }
  loop();
}

const CONN=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],[0,17],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17]];
const FCOLS=['#ff4f8b','#ffb800','#00ffe7','#a259ff','#4fc3f7'];
const TIPS=[4,8,12,16,20];

function onResults(res,ctx,tCtx,cv,tCv) {
  const now=performance.now(), dt=now-lastT; lastT=now;
  frameCount++; fpsF++; fpsT+=dt;
  if(fpsT>=500){ fps=Math.round(fpsF/(fpsT/1000)); document.getElementById('fpsVal').textContent=fps; fpsT=0; fpsF=0; }
  document.getElementById('fFrames').textContent=frameCount.toLocaleString();
  ctx.clearRect(0,0,cv.width,cv.height);
  ctx.drawImage(res.image,0,0,cv.width,cv.height);
  tCtx.fillStyle='rgba(3,6,8,0.06)'; tCtx.fillRect(0,0,tCv.width,tCv.height);
  if(!res.multiHandLandmarks?.length){ clearUI(); return; }
  document.getElementById('hndCount').textContent=res.multiHandLandmarks.length;
  document.getElementById('lmCount').textContent=res.multiHandLandmarks.length*21;
  res.multiHandLandmarks.forEach((lm,hi)=>{ const h=res.multiHandedness?.[hi]; drawHand(ctx,tCtx,lm,h,cv.width,cv.height,dt); if(hi===0)updateUI(lm,h); });
}

function drawHand(ctx,tCtx,lm,hand,W,H,dt) {
  const p=i=>({x:lm[i].x*W, y:lm[i].y*H});
  if(O.skeleton){
    CONN.forEach(([a,b])=>{ const pa=p(a),pb=p(b); ctx.beginPath(); ctx.moveTo(pa.x,pa.y); ctx.lineTo(pb.x,pb.y); ctx.strokeStyle='rgba(0,255,231,0.3)'; ctx.lineWidth=1.5; ctx.stroke(); });
    [[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]].forEach((seg,fi)=>{
      for(let i=0;i<seg.length-1;i++){ const pa=p(seg[i]),pb=p(seg[i+1]); ctx.beginPath(); ctx.moveTo(pa.x,pa.y); ctx.lineTo(pb.x,pb.y); ctx.strokeStyle=FCOLS[fi]+'bb'; ctx.lineWidth=2.5; ctx.stroke(); }
    });
  }
  if(O.landmarks){
    lm.forEach((pt,i)=>{
      const x=pt.x*W, y=pt.y*H, isTip=TIPS.includes(i), isW=i===0;
      ctx.beginPath(); ctx.arc(x,y,isW?7:isTip?5:3.5,0,Math.PI*2);
      ctx.fillStyle=isTip?'#00ffe7':isW?'#a259ff':'rgba(255,255,255,0.75)'; ctx.fill();
      ctx.strokeStyle=isTip?'#00ffe7':'#1a2a3a'; ctx.lineWidth=1.5; ctx.stroke();
      if(O.ids){ ctx.font='8px monospace'; ctx.fillStyle='rgba(0,255,231,0.8)'; ctx.fillText(i,x+6,y-4); }
    });
  }
  if(O.trail){
    const tip=lm[8], tx=tip.x*W, ty=tip.y*H;
    trail.push({x:tx,y:ty}); if(trail.length>TRAIL_MAX) trail.shift();
    if(trail.length>1){ for(let i=1;i<trail.length;i++){ const pg=i/trail.length; tCtx.beginPath(); tCtx.moveTo(trail[i-1].x,trail[i-1].y); tCtx.lineTo(trail[i].x,trail[i].y); tCtx.strokeStyle='hsla('+(168+i*1.5)+',100%,60%,'+(pg*0.8)+')'; tCtx.lineWidth=pg*6; tCtx.lineCap='round'; tCtx.stroke(); } }
    if(lastIdx){ const dx=tx-lastIdx.x,dy=ty-lastIdx.y; speed=Math.sqrt(dx*dx+dy*dy)/(dt/1000); }
    lastIdx={x:tx,y:ty};
  }
  const wr=p(0); ctx.font='bold 11px monospace'; ctx.fillStyle='rgba(0,255,231,0.9)';
  ctx.fillText((hand?.label||'Hand').toUpperCase(),wr.x+10,wr.y+10);
}

function updateUI(lm,hand) {
  document.getElementById('confVal').textContent=hand?Math.round(hand.score*100)+'%':'--%';
  document.getElementById('sHand').textContent=hand?hand.label.toUpperCase():'--';
  const tip=lm[8];
  document.getElementById('cx').textContent=tip.x.toFixed(3);
  document.getElementById('cy').textContent=tip.y.toFixed(3);
  document.getElementById('cz').textContent=tip.z.toFixed(3);
  const fingers=[{tip:4,pip:2,thumb:true},{tip:8,pip:6},{tip:12,pip:10},{tip:16,pip:14},{tip:20,pip:18}];
  const ext=[],pcts=[];
  fingers.forEach((f,i)=>{
    let p,e;
    if(f.thumb){ p=Math.min(Math.abs(lm[f.tip].x-lm[f.pip].x)*5,1); e=p>0.35; }
    else{ p=Math.max(0,Math.min((lm[f.pip].y-lm[f.tip].y)*3,1)); e=lm[f.tip].y<lm[f.pip].y; }
    ext.push(e); pcts.push(p);
    document.getElementById('fb'+i).style.width=(p*100)+'%';
    document.getElementById('fp'+i).textContent=Math.round(p*100)+'%';
  });
  const op=Math.round((ext.filter(Boolean).length/5)*100);
  document.getElementById('sOpen').textContent=op+'%';
  document.getElementById('sSpeed').textContent=Math.round(speed);
  document.getElementById('fSpeed').style.width=Math.min(speed/2000,1)*100+'%';
  document.getElementById('fSpeedV').textContent=Math.round(speed)+' px/s';
  document.getElementById('fOpen').style.width=op+'%';
  document.getElementById('fOpenV').textContent=op+'%';
  detectGesture(ext,lm);
}

const GESTURES=[
  {id:'g-open',  test:(e)=>e.every(Boolean),                      label:'🖐 Open Hand'},
  {id:'g-fist',  test:(e)=>e.every(v=>!v),                        label:'✊ Fist'},
  {id:'g-point', test:(e)=>!e[0]&&e[1]&&!e[2]&&!e[3]&&!e[4],     label:'☝️ Pointing'},
  {id:'g-peace', test:(e)=>!e[0]&&e[1]&&e[2]&&!e[3]&&!e[4],      label:'✌️ Peace'},
  {id:'g-rock',  test:(e)=>!e[0]&&e[1]&&!e[2]&&!e[3]&&e[4],      label:'🤘 Rock On'},
  {id:'g-call',  test:(e)=>e[0]&&!e[1]&&!e[2]&&!e[3]&&e[4],      label:'🤙 Call Me'},
  {id:'g-three', test:(e)=>!e[0]&&e[1]&&e[2]&&e[3]&&!e[4],       label:'🤟 Three'},
  {id:'g-thumbup',   test:(e,lm)=>e[0]&&!e[1]&&!e[2]&&!e[3]&&!e[4]&&lm[4].y<lm[3].y, label:'👍 Thumbs Up'},
  {id:'g-thumbdown', test:(e,lm)=>e[0]&&!e[1]&&!e[2]&&!e[3]&&!e[4]&&lm[4].y>lm[3].y, label:'👎 Thumbs Down'},
  {id:'g-ok',    test:(e,lm)=>e[2]&&e[3]&&e[4]&&Math.hypot(lm[4].x-lm[8].x,lm[4].y-lm[8].y)<0.06, label:'👌 OK'},
];

function detectGesture(ext,lm){
  document.querySelectorAll('.g-item').forEach(el=>el.classList.remove('active'));
  const badge=document.getElementById('gBadge');
  for(const g of GESTURES){
    if(g.test(ext,lm)){
      const el=document.getElementById(g.id); if(el)el.classList.add('active');
      badge.textContent=g.label; badge.classList.add('show');
      document.getElementById('sGesture').textContent=g.label; return;
    }
  }
  badge.classList.remove('show'); document.getElementById('sGesture').textContent='--';
}

function clearUI(){
  ['hndCount','lmCount'].forEach(id=>document.getElementById(id).textContent='0');
  ['confVal'].forEach(id=>document.getElementById(id).textContent='--%');
  ['sHand','sGesture','cx','cy','cz'].forEach(id=>document.getElementById(id).textContent='--');
  document.getElementById('gBadge').classList.remove('show');
  document.querySelectorAll('.g-item').forEach(el=>el.classList.remove('active'));
  for(let i=0;i<5;i++){ document.getElementById('fb'+i).style.width='0%'; document.getElementById('fp'+i).textContent='0%'; }
}

function tog(key,el){ O[key]=!O[key]; el.classList.toggle('on',O[key]); if(key==='mirror'){ const f=O.mirror?'scaleX(-1)':'none'; ['vid','outCv','trailCv'].forEach(id=>document.getElementById(id).style.transform=f); } }
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  console.log('[' + new Date().toLocaleTimeString() + ']', req.method, req.url);
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-cache',
    // Allow camera in all modern browsers on localhost
    'Permissions-Policy': 'camera=*',
    'Feature-Policy': 'camera *'
  });
  res.end(HTML);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('\n╔═══════════════════════════════════════╗');
  console.log('║       HandTrace Pro — Running!        ║');
  console.log('╠═══════════════════════════════════════╣');
  console.log('║  URL  →  http://localhost:' + PORT + '         ║');
  console.log('║  Press Ctrl+C to stop the server      ║');
  console.log('╚═══════════════════════════════════════╝\n');
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.error('Port ' + PORT + ' is busy. Change PORT variable at top of file.');
  } else {
    console.error('Server error:', e.message);
  }
});
