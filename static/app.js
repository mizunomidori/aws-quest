// Cloud Practitioner クエスト フロントエンド
"use strict";
const app = document.getElementById("app");
const statsEl = document.getElementById("stats");

let state = null; // {xp, cleared:{}, answers:{qid:{correct,choice}}, wrong:[], bestMock, reviewClearedOnce, mockHistory:[]}
let view = "home";
let session = null; // プレイ中の状態

function defaultState(){ return {xp:0, cleared:{}, answers:{}, wrong:[], bestMock:0, reviewClearedOnce:false, mockHistory:[]}; }

async function loadState(){
  try{
    const r = await fetch("/api/progress");
    if(r.ok){ const d = await r.json(); state = Object.assign(defaultState(), d.progress||{}); return; }
  }catch(e){}
  try{ state = Object.assign(defaultState(), JSON.parse(localStorage.getItem("aws-quest-progress")||"{}")); }
  catch(e){ state = defaultState(); }
}
async function saveState(){
  try{ localStorage.setItem("aws-quest-progress", JSON.stringify(state)); }catch(e){}
  try{ await fetch("/api/progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({progress:state})}); }catch(e){}
}

function esc(s){ return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function shuffle(a){ const x=a.slice(); for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];} return x; }

function renderStats(){
  const total = Object.keys(state.answers).length;
  const correct = Object.values(state.answers).filter(a=>a.correct).length;
  const rate = total? Math.round(correct/total*100) : 0;
  statsEl.innerHTML =
    `<span><span class="mdi mdi-star-outline"></span> Lv.${levelOf(state.xp)}</span>`+
    `<span>XP ${state.xp}</span>`+
    `<span>クリア ${Object.keys(state.cleared).length}/${QUESTS.length+DIAGRAM_STAGES.length}</span>`+
    `<span>正答率 ${rate}%</span>`;
  document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("active", b.dataset.view===view));
}
function goto(v){ view=v; session=null; render(); window.scrollTo(0,0); }
document.getElementById("tabs").addEventListener("click",e=>{
  const b=e.target.closest("button[data-view]"); if(b) goto(b.dataset.view);
});

function render(){
  renderStats();
  if(view==="home") renderHome();
  else if(view==="diagram") renderDiagramList();
  else if(view==="review") renderReview();
  else if(view==="mock") renderMock();
  else if(view==="records") renderRecords();
  else if(view==="play") renderPlay();
}


// ---------- 島マップ ----------
let homeMode = "map"; // "map" | "list"
const MAP_POINTS = [
  {x:120,y:56, name:"パン屋", side:"right"},
  {x:250,y:92, name:"宿屋", side:"right"},
  {x:150,y:130, name:"役場", side:"left"},
  {x:270,y:166, name:"港の倉庫", side:"right"},
  {x:140,y:202, name:"銀行", side:"left"},
  {x:260,y:238, name:"レストラン", side:"right"},
  {x:150,y:274, name:"議会", side:"left"},
  {x:270,y:310, name:"商店街", side:"right"},
  {x:140,y:346, name:"美容室", side:"left"},
  {x:260,y:382, name:"写真館", side:"right"},
  {x:150,y:418, name:"宅配便", side:"left"},
  {x:265,y:452, name:"図書館", side:"right"},
  {x:155,y:486, name:"会計小屋", side:"left"},
  {x:250,y:518, name:"工場", side:"right"},
];
const DOMAIN_COLORS = {concept:"#43a047", security:"#5e35b1", tech:"#ef6c00", billing:"#c49000"};

function islandMapHtml(){
  const firstOpen = QUESTS.findIndex((q,i)=>!state.cleared[q.id] && (i===0 || state.cleared[QUESTS[i-1].id]));
  const pathD = MAP_POINTS.map((p,i)=>(i===0?"M":"L")+p.x+" "+p.y).join(" ");
  const trees = [[80,90],[320,70],[90,240],[325,210],[75,380],[330,350],[95,470],[320,480],[200,150],[205,330]]
    .map(([x,y])=>`<g fill="var(--tree)"><circle cx="${x}" cy="${y}" r="9"/><circle cx="${x-7}" cy="${y+5}" r="6"/><circle cx="${x+7}" cy="${y+5}" r="6"/></g>`).join("");
  const waves = [[40,40],[355,120],[35,300],[360,300],[45,520],[350,540],[200,25]]
    .map(([x,y])=>`<path d="M${x-14} ${y} q7 -6 14 0 q7 6 14 0" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="2.5" stroke-linecap="round"/>`).join("");
  const nodes = QUESTS.map((q,i)=>{
    const p = MAP_POINTS[i];
    const cleared = !!state.cleared[q.id];
    const unlocked = i===0 || !!state.cleared[QUESTS[i-1].id] || cleared;
    const current = i===firstOpen;
    const fill = !unlocked ? "#9aa0a6" : current ? "var(--node-current)" : DOMAIN_COLORS[q.domain];
    const inner = cleared
      ? `<path d="M${p.x-7} ${p.y} l5 5 l9 -10" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`
      : !unlocked
      ? `<g stroke="#fff" fill="none" stroke-width="2.4"><rect x="${p.x-6}" y="${p.y-1}" width="12" height="9" rx="2" fill="#fff" stroke="none"/><path d="M${p.x-4} ${p.y-1} v-3 a4 4 0 0 1 8 0 v3"/></g>`
      : `<text x="${p.x}" y="${p.y+5}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${i+1}</text>`;
    const labelX = p.side==="right" ? p.x+26 : p.x-26;
    const anchor = p.side==="right" ? "start" : "end";
    return `<g class="map-node ${unlocked?"":"locked"}" ${unlocked?`data-play="${q.id}" tabindex="0" role="button"`:'aria-disabled="true"'}
        aria-label="${i+1}. ${esc(q.title)}${cleared?"（クリア済み）":unlocked?"":"（ロック中）"}">
      <circle cx="${p.x}" cy="${p.y}" r="24" fill="transparent"/>
      ${current?`<circle cx="${p.x}" cy="${p.y}" r="23" fill="none" stroke="var(--node-current)" stroke-width="3" stroke-dasharray="5 4"/>`:""}
      <circle class="node-ring" cx="${p.x}" cy="${p.y}" r="17" fill="${fill}" stroke="#fff" stroke-width="3"/>
      ${inner}
      <text class="map-label" x="${labelX}" y="${p.y+4}" text-anchor="${anchor}">${p.name}</text>
    </g>`;
  }).join("");
  return `<div class="island-wrap"><svg viewBox="0 0 400 560" role="img" aria-label="クエスト島マップ">
    <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--sea1)"/><stop offset="1" stop-color="var(--sea2)"/>
    </linearGradient></defs>
    <rect width="400" height="560" fill="url(#sea)"/>
    ${waves}
    <path d="M200 18 C290 10 350 70 345 150 C340 225 365 300 340 380 C318 452 300 535 205 545 C115 555 55 500 58 415 C60 340 38 265 58 190 C76 120 115 26 200 18 Z" fill="var(--sand)"/>
    <path d="M200 34 C278 27 332 80 328 152 C324 222 347 298 324 372 C304 438 288 518 205 528 C124 537 72 490 75 412 C77 340 56 268 74 196 C90 132 124 41 200 34 Z" fill="var(--land)"/>
    <ellipse cx="205" cy="255" rx="120" ry="200" fill="var(--land2)" opacity=".45"/>
    <g fill="var(--mountain)"><path d="M310 130 l26 40 h-52 Z"/><path d="M310 130 l9 14 h-18 Z" fill="#fff" opacity=".85"/></g>
    <ellipse cx="95" cy="300" rx="26" ry="15" fill="var(--lake)"/>
    ${trees}
    <path d="${pathD}" fill="none" stroke="var(--path)" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round"/>
    <text class="map-area" x="200" y="42" text-anchor="middle">クラウドの概念エリア</text>
    <text class="map-area" x="200" y="292" text-anchor="middle">セキュリティエリア</text>
    <text class="map-area" x="200" y="438" text-anchor="middle">技術エリア</text>
    ${nodes}
  </svg></div>
  <div class="legend">${Object.keys(DOMAINS).map(d=>{
    const qs=QUESTS.filter(q=>q.domain===d), done=qs.filter(q=>state.cleared[q.id]).length;
    return `<span class="chip"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${DOMAIN_COLORS[d]}"></span>${DOMAINS[d].label}（${DOMAINS[d].weight}%）${done}/${qs.length}</span>`;
  }).join("")}</div>`;
}

// ---------- 一覧 ----------
function questCard(item, idx, list, kind){
  const cleared = !!state.cleared[item.id];
  const unlocked = idx===0 || !!state.cleared[list[idx-1].id] || cleared;
  const domainChip = kind==="quest"
    ? `<span class="chip"><span class="mdi ${DOMAINS[item.domain].icon}"></span>${DOMAINS[item.domain].label}</span>`
    : `<span class="chip">優先: ${esc(item.priority)}</span>` + (item.saa?` <span class="chip saa">SAAでも出る</span>`:"");
  return `<button class="quest-card ${unlocked?"":"locked"}" data-play="${item.id}" ${unlocked?"":"disabled"}>
    ${domainChip} ${cleared?'<span class="chip done"><span class="mdi mdi-check"></span>クリア済み</span>':""}
    <div class="title">${idx+1}. ${esc(item.title)}</div>
    <div class="muted">${esc(kind==="quest"? item.client+"の依頼" : item.story)}</div>
    ${unlocked?"":'<div class="muted"><span class="mdi mdi-lock-outline"></span> 前のクエストをクリアで解放</div>'}
  </button>`;
}
function renderHome(){
  const byDomain = Object.keys(DOMAINS).map(d=>{
    const qs = QUESTS.filter(q=>q.domain===d);
    const done = qs.filter(q=>state.cleared[q.id]).length;
    return `<div class="card"><b><span class="mdi ${DOMAINS[d].icon}"></span> ${DOMAINS[d].label}</b>
      <span class="muted">（試験配分 ${DOMAINS[d].weight}%） ${done}/${qs.length} クリア</span>
      <div class="progressbar" style="margin-top:8px"><div style="width:${qs.length?done/qs.length*100:0}%"></div></div></div>`;
  }).join("");
  const body = homeMode==="map"
    ? islandMapHtml()
    : `${byDomain}<div class="grid">${QUESTS.map((q,i)=>questCard(q,i,QUESTS,"quest")).join("")}</div>`;
  app.innerHTML = `<h2>島マップ</h2>
    <p class="muted">住民の依頼を受けて、サービスカードを構成図に配置し「デプロイ」で判定。クリアで次のクエストが解放されるよ。</p>
    <div class="view-toggle">
      <button data-home-mode="map" class="${homeMode==="map"?"active":""}"><span class="mdi mdi-map-outline"></span> マップ</button>
      <button data-home-mode="list" class="${homeMode==="list"?"active":""}"><span class="mdi mdi-format-list-bulleted"></span> 一覧</button>
    </div>
    ${body}`;
  app.querySelectorAll("[data-home-mode]").forEach(b=>b.onclick=()=>{ homeMode=b.dataset.homeMode; renderHome(); });
  bindPlayButtons();
}
function renderDiagramList(){
  app.innerHTML = `<h2>構成図クエスト</h2>
    <p class="muted">構成図の穴埋め → リクエストの旅 → 障害イベント → 読み方解説 → 確認問題。構成図を読む力を鍛えるモード。</p>
    <p class="muted">学び方の参考: <a href="https://speakerdeck.com/cyberagentdevelopers/2026-public" target="_blank" rel="noopener">CyberAgent AWSハンズオン研修資料</a>（図・文章は複製せず、オリジナル構成です）</p>
    <div class="grid">${DIAGRAM_STAGES.map((d,i)=>questCard(d,i,DIAGRAM_STAGES,"diagram")).join("")}</div>`;
  bindPlayButtons();
}
function bindPlayButtons(){
  app.querySelectorAll("[data-play]").forEach(b=>{ b.addEventListener("click",()=>startPlay(b.dataset.play)); b.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); startPlay(b.dataset.play); } }); });
}

// ---------- プレイ ----------
function findItem(id){ return QUESTS.find(q=>q.id===id) || DIAGRAM_STAGES.find(d=>d.id===id); }
function startPlay(id){
  const item = findItem(id);
  session = { item, kind: id.startsWith("d")?"diagram":"quest", phase:"build",
              placed:{}, selected:null, judged:null, flowStep:0, flowOrder:shuffle(item.flow||[]),
              incidentDone:false, quizIdx:0, quizResults:[] };
  view = "play"; render(); window.scrollTo(0,0);
}

function renderPlay(){
  const s = session, item = s.item;
  if(s.phase==="build") return renderBuild();
  if(s.phase==="flow") return renderFlow();
  if(s.phase==="incident") return renderIncident();
  if(s.phase==="reading") return renderReading();
  if(s.phase==="quiz") return renderQuizPhase();
  if(s.phase==="clear") return renderClear();
}

function renderBuild(){
  const s=session, item=s.item;
  const usedCards = Object.values(s.placed);
  const slotsHtml = item.slots.map((slot,i)=>{
    const placed = s.placed[i];
    let cls="slot"+(placed?" filled":"");
    let extra="";
    if(s.judged){
      const ok = placed===slot.answer;
      cls += ok? " correct":" wrong";
      if(!ok) extra = `<div class="hint"><span class="mdi mdi-lightbulb-outline"></span> ${esc(slot.hint)}</div>`;
    }
    return `${i>0?'<div class="arrow"><span class="mdi mdi-arrow-down"></span></div>':""}
      <div class="${cls}" data-slot="${i}">
        <div class="slot-label">${esc(slot.label)}</div>
        <div class="placed">${placed? esc(placed) : '<span class="muted">ここにカードを配置</span>'}</div>${extra}
      </div>`;
  }).join("");
  const cardsHtml = item.cards.map(c=>
    `<button class="svc-card ${s.selected===c?"selected":""} ${usedCards.includes(c)?"used":""}" draggable="true" data-card="${esc(c)}">${esc(c)}</button>`).join("");
  const allPlaced = item.slots.every((_,i)=>s.placed[i]);
  let feedback="";
  if(s.judged){
    feedback = s.judged.ok
      ? `<div class="feedback ok"><b><span class="mdi mdi-rocket-launch-outline"></span> デプロイ成功！</b><p>${esc(item.learn||"構成が完成したよ。")}</p></div>`
      : `<div class="feedback ng"><b>まだ要件を満たしていないよ。</b><p class="muted">赤いスロットのヒントを見て、カードを差し替えてみよう。</p></div>`;
  }
  app.innerHTML = `
    <button class="ghost" id="backBtn"><span class="mdi mdi-arrow-left"></span> 一覧へ戻る</button>
    <h2>${esc(item.title)}</h2>
    ${s.kind==="quest"?`<p class="muted">${esc(item.client)}の依頼</p>`:`<p><span class="chip">優先: ${esc(item.priority)}</span>${item.saa?' <span class="chip saa">SAAでも出る</span>':""}</p>`}
    <div class="card">${esc(item.story)}</div>
    <h3>構成図スロット</h3>
    <div class="slots">${slotsHtml}</div>
    <h3>サービスカード</h3>
    <p class="muted">ドラッグ＆ドロップ、またはカードをタップしてからスロットをタップ。</p>
    <div class="cards">${cardsHtml}</div>
    ${feedback}
    <div class="row">
      ${s.judged && s.judged.ok
        ? `<button class="primary" id="nextBtn">${s.kind==="diagram"?"リクエストの旅へ":"確認問題へ"} <span class="mdi mdi-arrow-right"></span></button>`
        : `<button class="primary" id="deployBtn" ${allPlaced?"":"disabled"}><span class="mdi mdi-rocket-launch-outline"></span> デプロイ</button>`}
    </div>`;
  document.getElementById("backBtn").onclick=()=>goto(s.kind==="diagram"?"diagram":"home");
  app.querySelectorAll("[data-card]").forEach(el=>{
    el.addEventListener("click",()=>{ s.selected = s.selected===el.dataset.card? null: el.dataset.card; renderBuild(); });
    el.addEventListener("dragstart",e=>{ e.dataTransfer.setData("text/plain", el.dataset.card); });
  });
  app.querySelectorAll("[data-slot]").forEach(el=>{
    const place=(card)=>{
      const i=+el.dataset.slot;
      for(const k of Object.keys(s.placed)) if(s.placed[k]===card) delete s.placed[k];
      s.placed[i]=card; s.selected=null; s.judged=null; renderBuild();
    };
    el.addEventListener("click",()=>{ if(s.selected) place(s.selected); });
    el.addEventListener("dragover",e=>e.preventDefault());
    el.addEventListener("drop",e=>{ e.preventDefault(); const c=e.dataTransfer.getData("text/plain"); if(c) place(c); });
  });
  const deploy=document.getElementById("deployBtn");
  if(deploy) deploy.onclick=()=>{
    const ok = item.slots.every((slot,i)=>s.placed[i]===slot.answer);
    s.judged={ok}; renderBuild();
  };
  const next=document.getElementById("nextBtn");
  if(next) next.onclick=()=>{
    s.phase = s.kind==="diagram"? "flow":"quiz"; render(); window.scrollTo(0,0);
  };
}

function renderFlow(){
  const s=session, item=s.item;
  const nodes = s.flowOrder.map(n=>{
    const done = item.flow.slice(0,s.flowStep).includes(n);
    return `<button class="flow-node ${done?"done":""}" data-node="${esc(n)}" ${done?"disabled":""}>${done?'<span class="mdi mdi-check"></span> ':""}${esc(n)}</button>`;
  }).join("");
  app.innerHTML = `<h2>リクエストの旅</h2>
    <p class="muted">リクエストが通る順にノードをタップしてね（${s.flowStep}/${item.flow.length}）</p>
    <div class="flow-nodes">${nodes}</div>
    <div id="flowMsg"></div>`;
  app.querySelectorAll("[data-node]").forEach(el=>el.onclick=()=>{
    if(el.dataset.node===item.flow[s.flowStep]){
      s.flowStep++;
      if(s.flowStep>=item.flow.length){ s.phase="incident"; render(); window.scrollTo(0,0); }
      else renderFlow();
    }else{
      document.getElementById("flowMsg").innerHTML=`<div class="feedback ng">そこじゃないよ。次に通るのはどこかな？</div>`;
    }
  });
}

function choiceHtml(q, picked){
  return q.choices.map((c,i)=>{
    let cls="choice";
    if(picked!==null && picked!==undefined){
      if(i===q.answer) cls+=" correct"; else if(i===picked) cls+=" wrong";
    }
    return `<button class="${cls}" data-choice="${i}">${esc(c)}</button>`;
  }).join("");
}

function renderIncident(){
  const s=session, item=s.item, q=item.incident;
  app.innerHTML = `<h2>障害イベント</h2>
    <div class="card"><span class="mdi mdi-alert-outline"></span> ${esc(q.q)}</div>
    <div id="choices">${choiceHtml(q, s.incidentPicked)}</div>
    <div id="incidentMsg">${s.incidentPicked!==undefined&&s.incidentPicked!==null?
      `<div class="feedback ${s.incidentPicked===q.answer?"ok":"ng"}">${esc(q.explain)}</div>
       <button class="primary" id="toReading">この構成の読み方へ <span class="mdi mdi-arrow-right"></span></button>`:""}</div>`;
  app.querySelectorAll("[data-choice]").forEach(el=>el.onclick=()=>{
    if(s.incidentPicked!==undefined && s.incidentPicked!==null) return;
    s.incidentPicked=+el.dataset.choice; renderIncident();
  });
  const b=document.getElementById("toReading");
  if(b) b.onclick=()=>{ s.phase="reading"; render(); window.scrollTo(0,0); };
}

function renderReading(){
  const s=session, item=s.item, r=item.reading;
  app.innerHTML = `<h2>この構成の読み方</h2>
    <div class="card"><h3><span class="mdi mdi-transit-connection-variant"></span> リクエストの流れ</h3><p>${esc(r.flow)}</p>
    <h3><span class="mdi mdi-shield-alert-outline"></span> 障害時の挙動</h3><p>${esc(r.failure)}</p>
    <h3><span class="mdi mdi-cash-multiple"></span> 費用の発生箇所</h3><p>${esc(r.cost)}</p></div>
    <button class="primary" id="toQuiz">確認問題へ <span class="mdi mdi-arrow-right"></span></button>`;
  document.getElementById("toQuiz").onclick=()=>{ s.phase="quiz"; render(); window.scrollTo(0,0); };
}

function recordAnswer(qid, correct){
  state.answers[qid]={correct};
  if(!correct && !state.wrong.includes(qid)) state.wrong.push(qid);
  if(correct) state.wrong = state.wrong.filter(x=>x!==qid);
}

function renderQuizPhase(){
  const s=session, item=s.item, q=item.quiz[s.quizIdx];
  app.innerHTML = `<h2>確認問題 ${s.quizIdx+1}/${item.quiz.length}</h2>
    <div class="card">${esc(q.q)}</div>
    <div>${choiceHtml(q, s.quizPicked)}</div>
    <div>${s.quizPicked!==undefined&&s.quizPicked!==null?
      `<div class="feedback ${s.quizPicked===q.answer?"ok":"ng"}"><b>${s.quizPicked===q.answer?"正解！":"不正解"}</b><p>${esc(q.explain)}</p></div>
       <button class="primary" id="quizNext">${s.quizIdx+1<item.quiz.length?"次の問題へ":"結果を見る"} <span class="mdi mdi-arrow-right"></span></button>`:""}</div>`;
  app.querySelectorAll("[data-choice]").forEach(el=>el.onclick=async()=>{
    if(s.quizPicked!==undefined && s.quizPicked!==null) return;
    s.quizPicked=+el.dataset.choice;
    const correct = s.quizPicked===q.answer;
    s.quizResults.push(correct);
    recordAnswer(item.id+"-quiz"+s.quizIdx, correct);
    if(correct) state.xp+=10;
    await saveState(); renderStats(); renderQuizPhase();
  });
  const b=document.getElementById("quizNext");
  if(b) b.onclick=async()=>{
    s.quizPicked=null;
    if(s.quizIdx+1<item.quiz.length){ s.quizIdx++; renderQuizPhase(); window.scrollTo(0,0); }
    else{
      const first = !state.cleared[item.id];
      state.cleared[item.id]=true;
      const gained = first? (s.kind==="diagram"?120:100) : 0;
      state.xp+=gained; s.gained=gained;
      await saveState(); s.phase="clear"; render(); window.scrollTo(0,0);
    }
  };
}

function renderClear(){
  const s=session, item=s.item;
  const correctCount = s.quizResults.filter(Boolean).length;
  app.innerHTML = `<div class="card" style="text-align:center">
    <div style="font-size:48px"><span class="mdi mdi-trophy-outline"></span></div>
    <h2>「${esc(item.title)}」クリア！</h2>
    <p>確認問題 ${correctCount}/${item.quiz.length} 正解${s.gained?` ／ XP +${s.gained}`:""}</p>
    <p class="muted">現在 Lv.${levelOf(state.xp)}（XP ${state.xp}）</p>
    <div class="row" style="justify-content:center">
      <button class="primary" id="toList">一覧へ戻る</button>
      <button class="ghost" id="toReview">復習を見る</button>
    </div></div>`;
  document.getElementById("toList").onclick=()=>goto(s.kind==="diagram"?"diagram":"home");
  document.getElementById("toReview").onclick=()=>goto("review");
}

// ---------- 復習 ----------
function allQuestions(){
  const list=[];
  for(const item of [...QUESTS, ...DIAGRAM_STAGES])
    item.quiz.forEach((q,i)=>list.push({qid:item.id+"-quiz"+i, item, q,
      domain: item.domain || "tech"}));
  return list;
}
function renderReview(){
  const wrongQs = allQuestions().filter(x=>state.wrong.includes(x.qid));
  if(!session || session.mode!=="review"){
    app.innerHTML = `<h2>復習モード</h2>
      <p class="muted">間違えた問題だけを集めたよ。現在 ${wrongQs.length} 問。</p>
      ${wrongQs.length? `<button class="primary" id="startReview">復習をはじめる</button>`
        : `<div class="card">復習する問題はないよ。クエストやミニ模試で間違えると、ここに集まる。</div>`}`;
    const b=document.getElementById("startReview");
    if(b) b.onclick=()=>{ session={mode:"review", list:shuffle(wrongQs), idx:0, picked:null}; renderReview(); window.scrollTo(0,0); };
    return;
  }
  const s=session;
  if(s.idx>=s.list.length){
    if(state.wrong.length===0 && !state.reviewClearedOnce){ state.reviewClearedOnce=true; saveState(); }
    app.innerHTML=`<div class="card" style="text-align:center"><h2>復習おわり！</h2>
      <p>残りの復習問題: ${state.wrong.length} 問</p>
      <button class="primary" id="backHome">島マップへ</button></div>`;
    document.getElementById("backHome").onclick=()=>goto("home");
    return;
  }
  const cur=s.list[s.idx], q=cur.q;
  app.innerHTML=`<h2>復習 ${s.idx+1}/${s.list.length}</h2>
    <p class="muted">${esc(cur.item.title)}より</p>
    <div class="card">${esc(q.q)}</div>
    <div>${choiceHtml(q,s.picked)}</div>
    <div>${s.picked!==null?`<div class="feedback ${s.picked===q.answer?"ok":"ng"}"><b>${s.picked===q.answer?"正解！復習リストから外れたよ":"不正解。また出るよ"}</b><p>${esc(q.explain)}</p></div>
      <button class="primary" id="revNext">次へ <span class="mdi mdi-arrow-right"></span></button>`:""}</div>`;
  app.querySelectorAll("[data-choice]").forEach(el=>el.onclick=async()=>{
    if(s.picked!==null) return;
    s.picked=+el.dataset.choice;
    recordAnswer(cur.qid, s.picked===q.answer);
    await saveState(); renderStats(); renderReview();
  });
  const b=document.getElementById("revNext");
  if(b) b.onclick=()=>{ s.idx++; s.picked=null; renderReview(); window.scrollTo(0,0); };
}

// ---------- ミニ模試 ----------
function renderMock(){
  if(!session || session.mode!=="mock"){
    app.innerHTML=`<h2>ミニ模試（10問）</h2>
      <p class="muted">全クエスト・構成図クエストの確認問題からランダムに10問。ドメイン別の結果と解説付き。ベストスコア: ${state.bestMock}%</p>
      <button class="primary" id="startMock">模試をはじめる</button>`;
    document.getElementById("startMock").onclick=()=>{
      session={mode:"mock", list:shuffle(allQuestions()).slice(0,10), idx:0, picked:null, results:[]};
      renderMock(); window.scrollTo(0,0);
    };
    return;
  }
  const s=session;
  if(s.idx>=s.list.length){
    const correct=s.results.filter(r=>r.correct).length;
    const pct=Math.round(correct/s.list.length*100);
    const byDomain={};
    s.results.forEach(r=>{ byDomain[r.domain]=byDomain[r.domain]||{c:0,t:0}; byDomain[r.domain].t++; if(r.correct)byDomain[r.domain].c++; });
    const rows=Object.keys(byDomain).map(d=>
      `<div class="card"><b>${DOMAINS[d].label}</b> ${byDomain[d].c}/${byDomain[d].t}
       <div class="progressbar" style="margin-top:8px"><div style="width:${byDomain[d].c/byDomain[d].t*100}%"></div></div></div>`).join("");
    const details=s.list.map((cur,i)=>{
      const r=s.results[i];
      return `<div class="card"><b>${r.correct?"○":"×"} ${esc(cur.q.q)}</b>
        <p class="muted">正解: ${esc(cur.q.choices[cur.q.answer])}</p><p>${esc(cur.q.explain)}</p></div>`;
    }).join("");
    app.innerHTML=`<h2>ミニ模試 結果</h2>
      <div class="card" style="text-align:center"><div style="font-size:40px;font-weight:700">${correct}/${s.list.length}（${pct}%）</div>
      <p class="muted">${pct>=80?"合格ライン（目安80%）を超えたよ！":"80%を安定して超えたら本番も見えてくるよ"}</p></div>
      <h3>ドメイン別</h3>${rows}<h3>解説</h3>${details}
      <div class="row"><button class="primary" id="mockAgain">もう一度</button>
      <button class="ghost" id="mockReview">復習を見る</button></div>`;
    document.getElementById("mockAgain").onclick=()=>{ session=null; renderMock(); window.scrollTo(0,0); };
    document.getElementById("mockReview").onclick=()=>goto("review");
    return;
  }
  const cur=s.list[s.idx], q=cur.q;
  app.innerHTML=`<h2>ミニ模試 ${s.idx+1}/${s.list.length}</h2>
    <div class="card">${esc(q.q)}</div>
    <div>${choiceHtml(q,s.picked)}</div>
    <div>${s.picked!==null?`<div class="feedback ${s.picked===q.answer?"ok":"ng"}"><b>${s.picked===q.answer?"正解！":"不正解"}</b><p>${esc(q.explain)}</p></div>
      <button class="primary" id="mockNext">${s.idx+1<s.list.length?"次の問題へ":"結果を見る"} <span class="mdi mdi-arrow-right"></span></button>`:""}</div>`;
  app.querySelectorAll("[data-choice]").forEach(el=>el.onclick=async()=>{
    if(s.picked!==null) return;
    s.picked=+el.dataset.choice;
    const correct=s.picked===q.answer;
    s.results.push({correct, domain:cur.domain});
    recordAnswer(cur.qid, correct);
    if(correct) state.xp+=10;
    if(s.idx+1>=s.list.length){
      const pct=Math.round(s.results.filter(r=>r.correct).length/s.list.length*100);
      if(pct>state.bestMock) state.bestMock=pct;
      state.mockHistory.push({at:new Date().toISOString(), pct});
    }
    await saveState(); renderStats(); renderMock();
  });
  const b=document.getElementById("mockNext");
  if(b) b.onclick=()=>{ s.idx++; s.picked=null; renderMock(); window.scrollTo(0,0); };
}

// ---------- 記録 ----------
function renderRecords(){
  const domainRows=Object.keys(DOMAINS).map(d=>{
    const qs=allQuestions().filter(x=>x.domain===d);
    const answered=qs.filter(x=>state.answers[x.qid]);
    const correct=answered.filter(x=>state.answers[x.qid].correct).length;
    return `<div class="card"><b><span class="mdi ${DOMAINS[d].icon}"></span> ${DOMAINS[d].label}</b>
      <span class="muted">（配分${DOMAINS[d].weight}%） 正解 ${correct}/${answered.length}問（全${qs.length}問）</span>
      <div class="progressbar" style="margin-top:8px"><div style="width:${answered.length?correct/answered.length*100:0}%"></div></div></div>`;
  }).join("");
  const badgeHtml=BADGES.map(b=>{
    const got=b.cond(state);
    return `<div class="badge ${got?"got":""}"><div><span class="mdi ${b.icon}"></span></div><div>${esc(b.label)}</div>
      <div class="muted">${got?"獲得済み":"未獲得"}</div></div>`;
  }).join("");
  app.innerHTML=`<h2>記録</h2>
    <div class="card">レベル <b>${levelOf(state.xp)}</b> ／ XP <b>${state.xp}</b> ／
      クエストクリア <b>${Object.keys(state.cleared).length}/${QUESTS.length+DIAGRAM_STAGES.length}</b> ／
      ミニ模試ベスト <b>${state.bestMock}%</b> ／ 復習待ち <b>${state.wrong.length}問</b></div>
    <h3>ドメイン別進捗</h3>${domainRows}
    <h3>バッジ</h3><div class="badges">${badgeHtml}</div>
    <h3>データ</h3>
    <div class="row"><button class="ghost" id="resetBtn"><span class="mdi mdi-delete-outline"></span> 進捗をリセット</button></div>`;
  document.getElementById("resetBtn").onclick=async()=>{
    if(!confirm("進捗をすべてリセットしますか？")) return;
    state=defaultState(); await saveState(); render(); window.scrollTo(0,0);
  };
}

loadState().then(render);
