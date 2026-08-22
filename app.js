const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const state={
  routine:{wake:false,water:false,meditation:false,workout:false,observation:false},
  skills:{core:[false,false,false,false,false,false,false,false,false,false],career:[false,false,false,false],finance:[false,false,false]},
  target:10000,
  goals:[
    {name:"Laptop",amount:70000,saved:0,notes:"Development + embedded projects",date:"2026-12-31"},
    {name:"Home",amount:1200000,saved:0,notes:"Long-term home fund",date:"2030-12-31"},
    {name:"Custom AI Linux OS",amount:150000,saved:0,notes:"Build a lightweight personal AI operating system",date:"2029-06-30"}
  ]
};
const core=["C/C++ — 20 programs","Embedded Systems","Embedded C — 15 programs","Embedded Software Engineer","Microcontrollers — ARM / AVR / PIC","UART / SPI / I2C","PCB Design","RTOS","Hardware Interfacing","Linux + Firmware Design"];
const career=["Communication","Aptitude","Interview Preparation","GATE"];
const finance=["Candlestick Patterns","Technical Analysis","Demo Trading ₹10 → ₹1,000"];

function save(){localStorage.setItem("lifeos",JSON.stringify(state))}
function load(){try{const x=JSON.parse(localStorage.getItem("lifeos"));if(x)Object.assign(state,x)}catch(e){}}
function pct(a){return Math.round(a.reduce((x,v)=>x+(v?1:0),0)/a.length*100)}
function corePct(){return pct(state.skills.core)}
function careerPct(){return pct(state.skills.career)}
function financePct(){return pct(state.skills.finance)}
function tradingUnlocked(){return financePct()===100}
function refreshOverview(){
  const r=Object.values(state.routine), rp=r.filter(Boolean).length;
  $("#routineKpi").textContent=`${rp}/5`; $("#todayScore").textContent=Math.round(rp/5*100)+"%";
  const total=state.skills.core.length+state.skills.career.length+state.skills.finance.length;
  const done=state.skills.core.filter(Boolean).length+state.skills.career.filter(Boolean).length+state.skills.finance.filter(Boolean).length;
  $("#skillKpi").textContent=Math.round(done/total*100)+"%";
  $("#goalKpi").textContent=Math.round(state.goals.reduce((s,g)=>s+(g.amount?Math.min(g.saved/g.amount,1):0),0)/Math.max(state.goals.length,1)*100)+"%";
  $("#tradeKpi").textContent=tradingUnlocked()?"₹12,820":"Locked";
  $("#nextAction").textContent=r.findIndex(x=>!x)>=0?["Wake up","Drink 3L water","Meditate","Workout","Observation"][r.findIndex(x=>!x)]:"Routine complete. Protect your momentum.";
  $("#topGoal").textContent=state.goals[0]?.name||"Add your first goal";
  drawTaskChart(); drawPnlChart(); renderPipeline();
}
function renderRoutine(){
  $$("[data-routine]").forEach(b=>{const k=b.dataset.routine;b.classList.toggle("done",!!state.routine[k])});
  const n=Object.values(state.routine).filter(Boolean).length; $("#streak").textContent=n===5?"1 day":"0 days";
  $("#sleepValue").textContent=$("#sleepHours").value;
}
function renderSkills(){
  const tracks=[
    {id:"core",name:"Core Skills",tag:"ENGINEERING",pct:corePct(),desc:"C/C++, Embedded C, MCU, protocols, PCB, RTOS, Linux and firmware.",locked:false},
    {id:"career",name:"Career Development",tag:"CAREER",pct:careerPct(),desc:"Communication, aptitude, interview preparation and GATE.",locked:corePct()<100},
    {id:"finance",name:"Finance Skills",tag:"FINANCE",pct:financePct(),desc:"Candlesticks, technical analysis and demo trading ₹10 → ₹1,000.",locked:careerPct()<100}
  ];
  $("#skillTracks").innerHTML=tracks.map(t=>`<article class="track ${t.locked?"locked":""}"><span class="track-badge">${t.tag}</span>${t.locked?'<span class="lock">🔒</span>':''}<h3>${t.name}</h3><p>${t.desc}</p><div class="progress"><i style="width:${t.pct}%"></i></div><small>${t.pct}% complete</small></article>`).join("");
  let active="core"; if(corePct()===100)active="career"; if(careerPct()===100)active="finance";
  const arr=state.skills[active], names=active==="core"?core:active==="career"?career:finance;
  $("#roadmapPercent").textContent=pct(arr)+"%"; $("#roadmapBar").style.width=pct(arr)+"%";
  $("#skillList").innerHTML=names.map((n,i)=>`<label class="skill-row"><input type="checkbox" data-skill="${active}" data-index="${i}" ${arr[i]?"checked":""}><span>${n}</span><small>${arr[i]?"Done":"Open"}</small></label>`).join("");
  $$("[data-skill]").forEach(x=>x.addEventListener("change",e=>{state.skills[e.target.dataset.skill][+e.target.dataset.index]=e.target.checked;save();renderSkills();refreshOverview();updateTradingLock()}));
}
function renderPipeline(){
  const items=[["core","Core Skills",corePct()],["career","Career Development",careerPct()],["finance","Finance Skills",financePct()],["trade","Trading Dashboard",tradingUnlocked()?100:0]];
  $("#unlockPipeline").innerHTML=items.map((x,i)=>`<div class="pipe ${x[2]===100?"done":(i>0&&items[i-1][2]<100?"locked":"")}"><div class="pipe-dot">${x[2]===100?"✓":i+1}</div><div><b>${x[1]}</b><small>${x[2]===100?"Unlocked":i===0?"Start here":"Locked until previous track is complete"}</small></div><strong>${x[2]}%</strong></div>`).join("");
}
function updateTradingLock(){
  $("#trading").classList.toggle("unlocked",tradingUnlocked());
  $("#targetKpi").textContent="₹"+state.target.toLocaleString("en-IN");
}
function renderGoals(){
  $("#goalGrid").innerHTML=state.goals.map((g,i)=>{const p=Math.min(100,Math.round(g.saved/g.amount*100));return `<article class="goal"><span class="eyebrow">GOAL ${String(i+1).padStart(2,"0")}</span><h3>${g.name}</h3><p>${g.notes}</p><div class="goal-meta"><span>₹${Number(g.saved).toLocaleString("en-IN")} saved</span><b>${p}%</b></div><div class="progress"><i style="width:${p}%"></i></div><div class="goal-meta"><span>Target ₹${Number(g.amount).toLocaleString("en-IN")}</span><span>${g.date}</span></div><div class="goal-actions"><button class="secondary-btn edit-goal" data-i="${i}">Edit</button><button class="secondary-btn delete-goal" data-i="${i}">Delete</button></div></article>`}).join("");
  $$(".delete-goal").forEach(b=>b.onclick=()=>{state.goals.splice(+b.dataset.i,1);save();renderGoals();refreshOverview()});
  $$(".edit-goal").forEach(b=>b.onclick=()=>{const i=+b.dataset.i,g=state.goals[i];const amount=prompt("Target amount",g.amount);const saved=prompt("Amount saved",g.saved);const notes=prompt("Notes",g.notes);if(amount!==null)g.amount=+amount;if(saved!==null)g.saved=+saved;if(notes!==null)g.notes=notes;save();renderGoals();refreshOverview()});
}
function drawLine(canvas,values,labels){
  const c=canvas.getContext("2d"),d=devicePixelRatio||1,w=canvas.clientWidth,h=canvas.height;c.width=w*d;c.height=h*d;c.scale(d,d);c.clearRect(0,0,w,h);
  const pad={l:30,r:12,t:15,b:28}, max=Math.max(...values,1), min=Math.min(...values,0), range=max-min||1;
  c.strokeStyle=getComputedStyle(document.body).getPropertyValue("--line");c.lineWidth=1;
  for(let i=0;i<4;i++){const y=pad.t+(h-pad.t-pad.b)*i/3;c.beginPath();c.moveTo(pad.l,y);c.lineTo(w-pad.r,y);c.stroke()}
  c.strokeStyle="#6757e8";c.lineWidth=3;c.beginPath();
  values.forEach((v,i)=>{const x=pad.l+(w-pad.l-pad.r)*i/(values.length-1),y=pad.t+(h-pad.t-pad.b)*(max-v)/range;i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
  c.fillStyle="#6757e8";values.forEach((v,i)=>{const x=pad.l+(w-pad.l-pad.r)*i/(values.length-1),y=pad.t+(h-pad.t-pad.b)*(max-v)/range;c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill();c.fillStyle=getComputedStyle(document.body).getPropertyValue("--muted");c.font="10px DM Sans";c.fillText(labels[i],x-8,h-8);c.fillStyle="#6757e8"});
}
function drawTaskChart(){drawLine($("#taskChart"),[35,55,45,70,60,82,90],["M","T","W","T","F","S","S"])}
function drawPnlChart(){drawLine($("#pnlChart"),[0,1200,900,3100,2700,4800,6200,9820,12820],["1","3","5","7","9","11","13","15","18"])}
function renderCalendar(){
  const vals={2:-1300,5:6400,10:7400,11:9110,12:-920,13:-1300,16:4200,17:1600,18:-3600,19:5400,24:-2100,27:2300,30:2900};
  const first=new Date(2025,5,1).getDay(),days=30;let html=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(x=>`<div class="muted" style="padding:5px;font-size:10px;font-weight:800">${x}</div>`).join("");
  for(let i=0;i<first;i++)html+=`<div class="day empty"></div>`;
  for(let d=1;d<=days;d++){const v=vals[d];let cls=v>5000?"darkgreen":v>0?"green":v<0?"red":"";html+=`<div class="day ${cls}"><b>${d}</b>${v?`<span>${v>0?"+":""}₹${Math.abs(v).toLocaleString("en-IN")}</span>`:""}</div>`}
  $("#tradeCalendar").innerHTML=html;
}
function addGoal(){const name=prompt("Goal name","New Goal");if(!name)return;const amount=+(prompt("Target amount","10000")||0);const notes=prompt("Mini notes","");const date=prompt("Deadline","2027-12-31");state.goals.push({name,amount,saved:0,notes,date});save();renderGoals();refreshOverview()}
function importGoals(file){const r=new FileReader();r.onload=()=>{try{const data=JSON.parse(r.result);state.goals=Array.isArray(data)?data:data.goals;save();renderGoals();refreshOverview()}catch(e){alert("Invalid JSON file.")}};r.readAsText(file)}
function navigate(id){$$(".section").forEach(s=>s.classList.toggle("active",s.id===id));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.section===id));$("#pageTitle").textContent=document.querySelector(`[data-section="${id}"]`).textContent.trim();window.scrollTo({top:0,behavior:"smooth"})}
load();
$("#today").textContent=new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
$$(".nav-item").forEach(b=>b.onclick=()=>navigate(b.dataset.section));
$$("[data-go]").forEach(b=>b.onclick=()=>navigate(b.dataset.go));
$$("[data-routine]").forEach(b=>b.onclick=()=>{const k=b.dataset.routine;state.routine[k]=!state.routine[k];save();renderRoutine();refreshOverview()});
$("#sleepHours").oninput=()=>$("#sleepValue").textContent=$("#sleepHours").value;
$("#themeBtn").onclick=()=>{document.body.classList.toggle("dark-mode");localStorage.setItem("lifeosTheme",document.body.classList.contains("dark-mode")?"dark":"light");drawTaskChart();drawPnlChart()};
if(localStorage.getItem("lifeosTheme")==="dark")document.body.classList.add("dark-mode");
$("#setTarget").onclick=()=>{if(!tradingUnlocked()){alert("Complete Finance Skills first.");return}const x=prompt("Monthly target amount",state.target);if(x){state.target=+x;save();updateTradingLock()}};
$("#addGoal").onclick=addGoal;$("#importBtn").onclick=()=>$("#goalFile").click();$("#goalFile").onchange=e=>e.target.files[0]&&importGoals(e.target.files[0]);
$("#quickAdd").onclick=()=>$("#taskDialog").showModal();
$("#taskForm").onsubmit=e=>{e.preventDefault();alert("Task added: "+$("#taskName").value);$("#taskDialog").close();$("#taskForm").reset()};
renderRoutine();renderSkills();renderGoals();renderCalendar();updateTradingLock();refreshOverview();
window.addEventListener("resize",()=>{drawTaskChart();drawPnlChart()});
