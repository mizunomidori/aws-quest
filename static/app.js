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
// サービスカードの表示順。データ定義では先頭からスロット数分が正解順になっているため、
// クエスト開始時にシャッフルし、偶然「先頭が正解順と完全一致」したら引き直す。
function shuffledCards(item){
  const answers = item.slots.map(s=>s.answer);
  let order = shuffle(item.cards);
  for(let tries=0; tries<50 && answers.every((a,i)=>order[i]===a); tries++) order = shuffle(item.cards);
  return order;
}
// 選択肢の表示順（元インデックスの並び）。正解位置が固定にならないよう表示開始時に1回だけ作り、
// 回答後の再描画でも順序が変わらないよう session に保持する。判定は元インデックスのまま。
function shuffledChoiceOrder(q){ return shuffle(q.choices.map((_,i)=>i)); }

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
  else if(view==="compare") renderCompare();
  else if(view==="review") renderReview();
  else if(view==="mock") renderMock();
  else if(view==="records") renderRecords();
  else if(view==="play") renderPlay();
}


// ---------- 島マップ ----------
// Muse内版に合わせた楕円の島。下（1.島のパン屋）から破線の道が
// ジグザグに登って山頂の祭壇（14）へ向かう。
let homeMode = "map"; // "map" | "list"
const MAP_POINTS = [
  {x:235,y:662, name:"島のパン屋"},
  {x:152,y:620, name:"島の宿屋"},
  {x:248,y:592, name:"島の役場"},
  {x:316,y:546, name:"城壁の門"},
  {x:248,y:498, name:"島の図書館"},
  {x:182,y:462, name:"見張り塔"},
  {x:126,y:412, name:"島の郵便局"},
  {x:92, y:342, name:"灯台岬"},
  {x:172,y:372, name:"王国の金庫"},
  {x:240,y:406, name:"大橋のたもと"},
  {x:310,y:362, name:"島の王宮"},
  {x:262,y:276, name:"移住船の桟橋"},
  {x:186,y:240, name:"会計所"},
  {x:122,y:186, name:"山頂の祭壇"},
];

function islandMapHtml(){
  const firstOpen = QUESTS.findIndex((q,i)=>!state.cleared[q.id] && (i===0 || state.cleared[QUESTS[i-1].id]));
  const pathD = MAP_POINTS.map((p,i)=>(i===0?"M":"L")+p.x+" "+p.y).join(" ");
  const trees = [[120,300],[300,470],[105,520],[285,150],[150,90],[320,640],[80,640],[215,330]]
    .map(([x,y])=>`<g><rect x="${x-2}" y="${y+8}" width="4" height="9" fill="#6d4c2f"/><circle cx="${x}" cy="${y}" r="13" fill="var(--tree)"/></g>`).join("");
  const waves = [[38,120],[360,210],[34,430],[362,520],[60,60],[345,80]]
    .map(([x,y])=>`<path d="M${x-16} ${y} q8 -7 16 0 q8 7 16 0" fill="none" stroke="#ffffff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>`).join("");
  const clouds = [[70,58],[330,300]]
    .map(([x,y])=>`<g fill="#ffffff" opacity=".75"><ellipse cx="${x}" cy="${y}" rx="22" ry="9"/><ellipse cx="${x+16}" cy="${y-5}" rx="15" ry="8"/></g>`).join("");
  const nodes = QUESTS.map((q,i)=>{
    const p = MAP_POINTS[i];
    const cleared = !!state.cleared[q.id];
    const unlocked = i===0 || !!state.cleared[QUESTS[i-1].id] || cleared;
    const current = i===firstOpen;
    const fill = cleared ? "#43a047" : current ? "#fb8c00" : "rgba(120,128,122,.88)";
    const inner = cleared
      ? `<path d="M${p.x-8} ${p.y} l6 6 l10 -11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
      : !unlocked
      ? `<g><rect x="${p.x-7}" y="${p.y-1}" width="14" height="11" rx="2.5" fill="#fff"/><path d="M${p.x-4.5} ${p.y-1} v-3.5 a4.5 4.5 0 0 1 9 0 v3.5" fill="none" stroke="#fff" stroke-width="2.6"/></g>`
      : `<text x="${p.x}" y="${p.y+6}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${i+1}</text>`;
    const label = `${i+1}. ${p.name}`;
    const labelW = Math.round(16 + label.length*11.5);
    const labelX = Math.min(Math.max(p.x, labelW/2+4), 400-labelW/2-4);
    return `<g class="map-node ${unlocked?"":"locked"}" ${unlocked?`data-play="${q.id}" tabindex="0" role="button"`:'aria-disabled="true"'}
        aria-label="${label} ${esc(q.title)}${cleared?"（クリア済み）":unlocked?"":"（ロック中）"}">
      <circle cx="${p.x}" cy="${p.y}" r="26" fill="transparent"/>
      ${current?`<circle cx="${p.x}" cy="${p.y}" r="25" fill="none" stroke="#fb8c00" stroke-width="3" stroke-dasharray="5 4"/>`:""}
      <circle class="node-ring" cx="${p.x}" cy="${p.y}" r="19" fill="${fill}" stroke="#ffffff" stroke-opacity=".85" stroke-width="2.5"/>
      ${inner}
      <rect x="${labelX-labelW/2}" y="${p.y+23}" width="${labelW}" height="19" rx="9.5" fill="rgba(20,24,20,.82)"/>
      <text class="map-label" x="${labelX}" y="${p.y+37}" text-anchor="middle">${label}</text>
    </g>`;
  }).join("");
  return `<div class="island-wrap"><svg viewBox="0 0 400 720" role="img" aria-label="クエスト島マップ">
    <rect width="400" height="720" fill="var(--sea)"/>
    ${waves}${clouds}
    <ellipse cx="202" cy="362" rx="168" ry="342" fill="var(--sand)" transform="rotate(-7 202 362)"/>
    <ellipse cx="202" cy="362" rx="148" ry="322" fill="var(--land)" transform="rotate(-7 202 362)"/>
    <ellipse cx="192" cy="382" rx="112" ry="272" fill="var(--land2)" opacity=".55" transform="rotate(-7 192 382)"/>
    <path d="M122 148 L172 228 L72 228 Z" fill="var(--mountain)"/>
    <path d="M122 148 L140 177 L104 177 Z" fill="#ffffff" opacity=".8"/>
    ${trees}
    <path d="${pathD}" fill="none" stroke="var(--path)" stroke-width="6" stroke-dasharray="11 9" stroke-linecap="round" stroke-linejoin="round"/>
    ${nodes}
  </svg></div>
  <div class="legend">${Object.keys(DOMAINS).map(d=>{
    const qs=QUESTS.filter(q=>q.domain===d), done=qs.filter(q=>state.cleared[q.id]).length;
    return `<span class="chip">${DOMAINS[d].label}（${DOMAINS[d].weight}%）${done}/${qs.length}</span>`;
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
              cardOrder:shuffledCards(item),
              incidentOrder:item.incident? shuffledChoiceOrder(item.incident):null,
              quizOrders:item.quiz.map(shuffledChoiceOrder),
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
  const cardsHtml = (s.cardOrder||item.cards).map(c=>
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

function choiceHtml(q, picked, order){
  const idxs = order || q.choices.map((_,i)=>i);
  return idxs.map(i=>{
    const c = q.choices[i];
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
    <div id="choices">${choiceHtml(q, s.incidentPicked, s.incidentOrder)}</div>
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
    <div>${choiceHtml(q, s.quizPicked, s.quizOrders[s.quizIdx])}</div>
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


// ---------- 使い分け道場 ----------
function comparisonQuestions(){
  const list=[];
  for(const set of COMPARISON_SETS)
    set.questions.forEach((q,i)=>list.push({qid:set.id+"-q"+i, item:{title:set.title}, set, q, domain:set.domain}));
  return list;
}
function renderCompare(){
  if(session && session.mode==="compare") return renderComparePlay();
  const cards = COMPARISON_SETS.map(set=>{
    const qs = set.questions.map((_,i)=>set.id+"-q"+i);
    const answered = qs.filter(id=>state.answers[id]);
    const correct = answered.filter(id=>state.answers[id].correct).length;
    const done = correct===qs.length;
    return `<div class="card">
      <b><span class="mdi ${set.icon}"></span> ${esc(set.title)}</b>
      ${done?'<span class="chip done"><span class="mdi mdi-check"></span>全問正解</span>':""}
      <span class="muted">（${qs.length}問・正解 ${correct}/${answered.length}問回答済み）</span>
      <p class="muted">${esc(set.axis)}</p>
      <div class="progressbar" style="margin:8px 0"><div style="width:${qs.length?correct/qs.length*100:0}%"></div></div>
      <button class="primary" data-compare-set="${set.id}">このセットに挑戦</button>
    </div>`;
  }).join("");
  app.innerHTML = `<h2>使い分け道場</h2>
    <p class="muted">似たサービス同士、シナリオに合うのはどれ？ 回答後に「判断軸」を解説するよ。正解でXP+10、間違えた問題は復習に入る。</p>
    <div class="row"><button class="ghost" id="compareRandom"><span class="mdi mdi-shuffle-variant"></span> 全セットからランダム10問</button></div>
    ${cards}`;
  app.querySelectorAll("[data-compare-set]").forEach(b=>b.onclick=()=>{
    const set = COMPARISON_SETS.find(s=>s.id===b.dataset.compareSet);
    startCompare(comparisonQuestions().filter(x=>x.set===set), set.title, set.id);
  });
  document.getElementById("compareRandom").onclick=()=>{
    startCompare(shuffle(comparisonQuestions()).slice(0,10), "ランダム10問", null);
  };
}
function startCompare(list, title, setId){
  session = {mode:"compare", title, setId,
             list: shuffle(list).map(x=>({...x, order:shuffledChoiceOrder(x.q)})),
             idx:0, picked:null, results:[]};
  renderCompare(); window.scrollTo(0,0);
}
function renderComparePlay(){
  const s=session;
  if(s.idx>=s.list.length){
    const correct=s.results.filter(Boolean).length;
    app.innerHTML=`<div class="card" style="text-align:center">
      <div style="font-size:48px"><span class="mdi mdi-scale-balance"></span></div>
      <h2>「${esc(s.title)}」結果</h2>
      <p style="font-size:24px;font-weight:700">${correct}/${s.list.length} 正解</p>
      <p class="muted">${correct===s.list.length?"判断軸が身についてきたね！":correct>=s.list.length*0.7?"あと少し。間違えた問題は復習に入っているよ。":"解説の判断軸をもう一度見てみよう。間違えた問題は復習に入っているよ。"}</p>
      <div class="row" style="justify-content:center">
        <button class="primary" id="compareAgain">もう一度</button>
        <button class="ghost" id="compareBack">セット一覧へ</button>
        <button class="ghost" id="compareReview">復習を見る</button>
      </div></div>`;
    document.getElementById("compareAgain").onclick=()=>{
      if(s.setId){ const set=COMPARISON_SETS.find(x=>x.id===s.setId);
        startCompare(comparisonQuestions().filter(x=>x.set===set), set.title, set.id); }
      else startCompare(shuffle(comparisonQuestions()).slice(0,10), "ランダム10問", null);
    };
    document.getElementById("compareBack").onclick=()=>{ session=null; renderCompare(); window.scrollTo(0,0); };
    document.getElementById("compareReview").onclick=()=>goto("review");
    return;
  }
  const cur=s.list[s.idx], q=cur.q;
  app.innerHTML=`<button class="ghost" id="compareQuit"><span class="mdi mdi-arrow-left"></span> セット一覧へ</button>
    <h2>使い分け道場 ${esc(s.title)} ${s.idx+1}/${s.list.length}</h2>
    <p class="muted">${esc(cur.set.title)}より</p>
    <div class="card">${esc(q.q)}</div>
    <div>${choiceHtml(q,s.picked,cur.order)}</div>
    <div>${s.picked!==null?`<div class="feedback ${s.picked===q.answer?"ok":"ng"}"><b>${s.picked===q.answer?"正解！":"不正解"}</b><p>${esc(q.explain)}</p></div>
      <button class="primary" id="compareNext">${s.idx+1<s.list.length?"次の問題へ":"結果を見る"} <span class="mdi mdi-arrow-right"></span></button>`:""}</div>`;
  document.getElementById("compareQuit").onclick=()=>{ session=null; renderCompare(); window.scrollTo(0,0); };
  app.querySelectorAll("[data-choice]").forEach(el=>el.onclick=async()=>{
    if(s.picked!==null) return;
    s.picked=+el.dataset.choice;
    const correct=s.picked===q.answer;
    s.results.push(correct);
    recordAnswer(cur.qid, correct);
    if(correct) state.xp+=10;
    await saveState(); renderStats(); renderComparePlay();
  });
  const b=document.getElementById("compareNext");
  if(b) b.onclick=()=>{ s.idx++; s.picked=null; renderComparePlay(); window.scrollTo(0,0); };
}

// ---------- 復習 ----------
function allQuestions(){
  const list=[];
  for(const item of [...QUESTS, ...DIAGRAM_STAGES])
    item.quiz.forEach((q,i)=>list.push({qid:item.id+"-quiz"+i, item, q,
      domain: item.domain || "tech"}));
  list.push(...comparisonQuestions());
  return list;
}
function renderReview(){
  const wrongQs = allQuestions().filter(x=>state.wrong.includes(x.qid));
  if(!session || session.mode!=="review"){
    app.innerHTML = `<h2>復習モード</h2>
      <p class="muted">間違えた問題だけを集めたよ。現在 ${wrongQs.length} 問。</p>
      ${wrongQs.length? `<button class="primary" id="startReview">復習をはじめる</button>`
        : `<div class="card">復習する問題はないよ。クエスト・使い分け道場・ミニ模試で間違えると、ここに集まる。</div>`}`;
    const b=document.getElementById("startReview");
    if(b) b.onclick=()=>{ session={mode:"review", list:shuffle(wrongQs).map(x=>({...x, order:shuffledChoiceOrder(x.q)})), idx:0, picked:null}; renderReview(); window.scrollTo(0,0); };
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
    <div>${choiceHtml(q,s.picked,cur.order)}</div>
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
      <p class="muted">全クエスト・構成図クエスト・使い分け道場の問題からランダムに10問。ドメイン別の結果と解説付き。ベストスコア: ${state.bestMock}%</p>
      <button class="primary" id="startMock">模試をはじめる</button>`;
    document.getElementById("startMock").onclick=()=>{
      session={mode:"mock", list:shuffle(allQuestions()).slice(0,10).map(x=>({...x, order:shuffledChoiceOrder(x.q)})), idx:0, picked:null, results:[]};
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
    <div>${choiceHtml(q,s.picked,cur.order)}</div>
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
