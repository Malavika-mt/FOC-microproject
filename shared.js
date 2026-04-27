// ============================================================
//  CodeQuest — shared.js
//  Global state, XP system, leaderboard, confetti, observers
// ============================================================

// ---- STATE (persisted to sessionStorage so it survives page nav) ----
function loadState() {
  try { return JSON.parse(sessionStorage.getItem('cqState')) || null; } catch{ return null; }
}
function saveState() { sessionStorage.setItem('cqState', JSON.stringify(S)); }

const DEFAULT = { xp:0, level:1, streak:0, questsDone:0, badges:0, dailyClaimed:false, qp:{} };
const S = Object.assign({}, DEFAULT, loadState());

const LVL = [0,200,450,750,1100,1500,2000];

const LB_DATA = [
  {name:"Arjun S.", av:"AS", avc:"a1", xp:1840, streak:21},
  {name:"Priya M.", av:"PM", avc:"a2", xp:1620, streak:15},
  {name:"Rohan K.", av:"RK", avc:"a3", xp:1380, streak:9 },
  {name:"Divya N.", av:"DN", avc:"a4", xp:1150, streak:7 },
  {name:"Aditya R.",av:"AR", avc:"a5", xp:940,  streak:5 },
  {name:"Sneha T.", av:"ST", avc:"a6", xp:720,  streak:3 },
];

const QUESTS = [
  {id:"q1",title:"Hello, Health World",    desc:"Write your first Python script that prints a daily wellness tip.",              badge:"beginner",    xp:50,  base:100, lang:"Python"},
  {id:"q2",title:"BMI Calculator",         desc:"Build a function that calculates BMI and categorizes the result.",              badge:"beginner",    xp:80,  base:60,  lang:"Python"},
  {id:"q3",title:"Step Counter Visualizer",desc:"Use matplotlib to chart a week of step-count data.",                           badge:"intermediate",xp:120, base:30,  lang:"Python"},
  {id:"q4",title:"Nutrition Data Parser",  desc:"Parse a CSV of food items and find nutritional averages with JS.",             badge:"intermediate",xp:150, base:0,   lang:"JavaScript"},
  {id:"q5",title:"Mental Health Quiz App", desc:"Build an interactive quiz that scores mental wellness habits using React.",     badge:"intermediate",xp:180, base:0,   lang:"React"},
  {id:"q6",title:"Disease Trend Dashboard",desc:"Create a full dashboard analyzing public health trend data with Python.",      badge:"advanced",    xp:250, base:0,   lang:"Python"},
  {id:"q7",title:"Fitness Tracker API",    desc:"Build a REST API that logs and retrieves daily fitness metrics.",              badge:"advanced",    xp:220, base:0,   lang:"Node.js"},
  {id:"q8",title:"Medication Reminder App",desc:"Create a mobile-first reminder app with push notification logic.",            badge:"intermediate",xp:160, base:0,   lang:"JavaScript"},
  {id:"q9",title:"Health Data Visualizer", desc:"Visualize WHO public dataset with D3.js charts and filters.",                 badge:"advanced",    xp:280, base:0,   lang:"JavaScript"},
];

// ---- XP ----
function addXP(amt, msg) {
  S.xp += amt;
  showPopup(msg || `+${amt} XP`);
  checkLvl();
  updateNav();
  if (typeof updatePanel === 'function') updatePanel();
  if (typeof renderLB === 'function') renderLB();
  saveState();
}

function showPopup(msg) {
  const el = document.getElementById('xpPopup');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

function checkLvl() {
  for (let i = LVL.length - 1; i >= 0; i--) {
    if (S.xp >= LVL[i] && S.level <= i) {
      S.level = i + 1; S.badges++;
      const el = document.getElementById('lvlNum');
      if (el) el.textContent = S.level;
      const ov = document.getElementById('lvlOverlay');
      if (ov) ov.classList.add('show');
      confetti(); break;
    }
  }
}

function closeLvl() {
  const ov = document.getElementById('lvlOverlay');
  if (ov) ov.classList.remove('show');
}

function claimDaily() {
  if (S.dailyClaimed) { showPopup('Already claimed today!'); return; }
  S.dailyClaimed = true; S.streak++;
  addXP(75, '+75 XP Daily Bonus!');
}

function updateNav() {
  const xpEl = document.getElementById('navXP');
  const stEl = document.getElementById('navStreak');
  if (xpEl) xpEl.textContent = S.xp;
  if (stEl) stEl.textContent = S.streak;
}

// ---- LEADERBOARD ----
function renderLB() {
  const c = document.getElementById('lbRows');
  if (!c) return;
  const withYou = [...LB_DATA, {name:"You",av:"YO",avc:"you",xp:S.xp,streak:S.streak,isYou:true}]
    .sort((a,b) => b.xp - a.xp).slice(0,8);
  const max = withYou[0]?.xp || 1;
  c.innerHTML = '';
  withYou.forEach((p,i) => {
    const rc = i===0?'r1':i===1?'r2':i===2?'r3':'';
    const r = document.createElement('div');
    r.className = 'lb-row' + (p.isYou ? ' you' : '');
    r.innerHTML = `
      <div class="lb-rank ${rc}">${i+1}</div>
      <div class="lb-av ${p.avc}">${p.av}</div>
      <div class="lb-info">
        <div class="lb-name${p.isYou?' you-lbl':''}">${p.name}</div>
        <div class="lb-streak">${p.streak}d streak</div>
      </div>
      <div style="text-align:right">
        <div class="lb-xp-val">${p.xp} XP</div>
        <div class="lb-xp-bar-wrap"><div class="lb-xp-bar" style="width:${Math.round(p.xp/max*100)}%"></div></div>
      </div>`;
    c.appendChild(r);
  });
}

function shuffleLB() {
  LB_DATA.forEach(p => { p.xp += Math.floor(Math.random()*100); p.streak += Math.random()>.5?1:0; });
  renderLB(); showPopup('Leaderboard updated!');
}

// ---- QUESTS ----
function renderQuests(containerId) {
  const g = document.getElementById(containerId || 'questGrid');
  if (!g) return;
  g.innerHTML = '';
  QUESTS.forEach(q => {
    const p = S.qp[q.id] ?? q.base;
    const done = p >= 100;
    const d = document.createElement('div');
    d.className = 'quest-card fi' + (done ? ' completed' : '');
    d.innerHTML = `
      <div class="qc-top">
        <span class="q-badge ${q.badge}">${q.badge}</span>
        <span class="q-xp">+${q.xp} XP</span>
      </div>
      <div class="qc-title">${q.title}</div>
      <div class="qc-desc">${q.desc}</div>
      <div class="qc-bar-wrap"><div class="qc-bar-fill" id="qb_${q.id}" style="width:${p}%"></div></div>
      <div class="qc-bar-label"><span>${q.lang}</span><span>${p}%</span></div>
      <button class="qc-btn${done?' done':''}" onclick="doQuest('${q.id}',${q.xp})">
        ${done ? 'Completed' : p > 0 ? 'Continue Quest' : 'Start Quest'}
      </button>`;
    g.appendChild(d);
  });
  g.querySelectorAll('.fi').forEach(el => obs.observe(el));
}

function doQuest(id, xpVal) {
  const cur = S.qp[id] ?? QUESTS.find(q=>q.id===id).base;
  if (cur >= 100) return;
  const inc = Math.floor(Math.random()*25)+15;
  const np = Math.min(100, cur + inc);
  S.qp[id] = np;
  const bar = document.getElementById('qb_'+id);
  if (bar) {
    bar.style.width = np + '%';
    bar.closest('.quest-card').querySelector('.qc-bar-label span:last-child').textContent = np + '%';
  }
  if (np >= 100) {
    const card = bar?.closest('.quest-card');
    if (card) { card.classList.add('completed'); card.querySelector('.qc-btn').textContent='Completed'; card.querySelector('.qc-btn').classList.add('done'); }
    S.questsDone++; S.badges++;
    addXP(xpVal, `+${xpVal} XP Quest Complete!`);
    confetti();
  } else {
    addXP(Math.floor(xpVal*.18), `+${Math.floor(xpVal*.18)} XP Progress!`);
  }
  if (typeof updatePanel === 'function') updatePanel();
  saveState();
}

// ---- USER PANEL ----
function updatePanel() {
  const cur = LVL[S.level-1]||0, nxt = LVL[S.level]||cur+200;
  const pct = Math.min(100,((S.xp-cur)/(nxt-cur))*100);
  const set = (id,v) => { const e=document.getElementById(id); if(e) e.textContent=v; };
  const sty = (id,v) => { const e=document.getElementById(id); if(e) e.style.width=v; };
  set('upXP', S.xp); set('upMax', nxt); sty('upFill', pct+'%');
  set('upLevel', S.level); set('upQD', S.questsDone);
  set('upSt', S.streak); set('upBg', S.badges);
  const rank = LB_DATA.filter(p=>p.xp>S.xp).length+1;
  set('upRk','#'+rank);
}

// ---- CONFETTI ----
function confetti() {
  const cols = ['#19c4b2','#4f8fff','#3ddc84','#ff6b8a','#f5a623','#b07fff'];
  for (let i=0; i<30; i++) {
    const el = document.createElement('div');
    el.className = 'cp';
    el.style.cssText = `left:${Math.random()*100}vw;top:0;background:${cols[Math.floor(Math.random()*cols.length)]};transform:rotate(${Math.random()*360}deg);animation-duration:${.7+Math.random()*.7}s;animation-delay:${Math.random()*.25}s;`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }
}

// ---- COUNTER ANIMATION ----
function animCount(el, target, suf) {
  let c=0, step=Math.ceil(target/40);
  const iv = setInterval(() => { c=Math.min(c+step,target); el.textContent=c+suf; if(c>=target) clearInterval(iv); }, 40);
}

// ---- INTERSECTION OBSERVER ----
const obs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('v');
      if (e.target.id==='cnt1') animCount(e.target,3,'x');
      if (e.target.id==='cnt2') animCount(e.target,60,'%');
      obs.unobserve(e.target);
    }
  });
}, { threshold:0.1 });

// ---- NAV ACTIVE LINK ----
function setActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  updateNav();
  updatePanel();
  renderLB();
  setActiveNav();
  document.querySelectorAll('.fi').forEach(el => obs.observe(el));
  setInterval(renderLB, 9000);
});
