const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const icon = (name, size=19) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const icons = {
  dashboard:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  workout:'<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/>',
  sleep:'<path d="M20 15a8 8 0 1 1-11-11 7 7 0 0 0 11 11z"/>',
  study:'<path d="M22 10L12 4 2 10l10 6 10-6z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  habit:'<path d="m5 12 4 4L19 6"/>',
  skill:'<path d="M12 2l3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1 3-6z"/>',
  water:'<path d="M12 2s7 7 7 12a7 7 0 0 1-14 0c0-5 7-12 7-12z"/>',
  goal:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  analytics:'<path d="M3 3v18h18"/><path d="m7 16 4-4 3 2 5-7"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  journal:'<path d="M4 3h12a4 4 0 0 1 4 4v14H8a4 4 0 0 1-4-4V3z"/><path d="M8 17h12M8 7h8"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2H9.9V20a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L5.1 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 4 14H3.8v-4H4a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L5.1 7 6.9 5l.1.1A1.7 1.7 0 0 0 9 5.4a1.7 1.7 0 0 0 1-1.6V3.6H15v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2v4h-.2a1.7 1.7 0 0 0-1.5 1z"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  weight:'<path d="M7 8h10l3 13H4L7 8z"/><circle cx="12" cy="10" r="3"/>',
  chevron:'<path d="m9 18 6-6-6-6"/>'
};
function svgIcon(name,size=19){ return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]||icons.dashboard}</svg>`; }

let token = localStorage.getItem("lifetrack_token");
let me = null;
let currentPage = "Dashboard";
let collapsed = false;

async function api(path, options={}) {
  const opts = { ...options, headers: { "Content-Type":"application/json", ...(options.headers||{}) } };
  if (token) opts.headers.Authorization = `Bearer ${token}`;
  const res = await fetch(path, opts);
  let data;
  try { data = await res.json(); } catch { data = {}; }
  if (!res.ok) throw new Error(data.detail || "Something went wrong");
  return data;
}
function toast(message) { const el=$("#toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2400); }
function today(){ return new Date().toISOString().slice(0,10); }
function fmt(n, digits=0){ return Number(n||0).toLocaleString(undefined,{maximumFractionDigits:digits,minimumFractionDigits:digits}); }

async function boot() {
  if (token) {
    try { me = await api("/api/me"); renderApp(); }
    catch { token=null; localStorage.removeItem("lifetrack_token"); renderAuth(); }
  } else renderAuth();
}
function renderAuth() {
  $("#app").innerHTML = `<div class="auth-page"><div class="auth-card">
    <div class="brand"><div class="brand-mark">${svgIcon("habit",21)}</div><span>LIFETRACK</span></div>
    <h1 id="auth-title">Welcome back</h1><p class="subtitle" id="auth-subtitle">Continue building your better everyday.</p>
    <form id="auth-form" style="margin-top:20px">
      <div class="field register-only" style="display:none"><label>Full name</label><input name="name" placeholder="Alex Morgan"></div>
      <div class="field"><label>Email address</label><input name="email" type="email" required placeholder="you@example.com"></div>
      <div class="field"><label>Password</label><input name="password" type="password" required minlength="6" placeholder="At least 6 characters"></div>
      <button class="btn" style="width:100%;margin-top:8px" type="submit">Sign in</button>
    </form>
    <div class="auth-switch"><span id="auth-switch-text">New to LifeTrack?</span> <button id="auth-switch">Create an account</button></div>
  </div></div>`;
  let registering=false;
  $("#auth-switch").onclick=()=>{registering=!registering; $("#auth-title").textContent=registering?"Create your account":"Welcome back"; $("#auth-subtitle").textContent=registering?"Start tracking what matters to you.":"Continue building your better everyday."; $(".register-only").style.display=registering?"flex":"none"; $("#auth-form button").textContent=registering?"Create account":"Sign in"; $("#auth-switch-text").textContent=registering?"Already have an account?":"New to LifeTrack?"; $("#auth-switch").textContent=registering?"Sign in":"Create an account";};
  $("#auth-form").onsubmit=async e=>{e.preventDefault(); const fd=new FormData(e.target); const payload=Object.fromEntries(fd); try{const data=await api(registering?"/api/auth/register":"/api/auth/login",{method:"POST",body:JSON.stringify(payload)}); token=data.token; localStorage.setItem("lifetrack_token",token); me=await api("/api/me"); renderApp();}catch(err){toast(err.message);}};
}

const navItems=[
 ["Dashboard","dashboard"],["Workout","workout"],["Sleep","sleep"],["Study","study"],["Habits","habit"],
 ["Skill Development","skill"],["Water Intake","water"],["Goals","goal"],["Analytics","analytics"],
 ["Calendar","calendar"],["Journal","journal"],["Settings","settings"]
];
function renderApp() {
  $("#app").innerHTML=`<div class="app-shell">
    <aside class="sidebar ${collapsed?'collapsed':''}" id="sidebar">
      <div class="brand"><div class="brand-mark">${svgIcon("habit",21)}</div><span class="brand-name">LIFETRACK</span></div>
      <nav class="nav">${navItems.map(([name,iconName])=>`<button data-page="${name}" class="${name===currentPage?'active':''}">${svgIcon(iconName)}<span class="nav-label">${name}</span></button>`).join("")}</nav>
      <div class="sidebar-footer"><button class="nav collapse-btn" id="collapse" style="width:100%;justify-content:center" title="Collapse sidebar">${svgIcon("menu")}</button></div>
    </aside>
    <main class="main ${collapsed?'expanded':''}">
      <header class="topbar">
        <button class="icon-btn mobile-menu" id="mobile-menu">${svgIcon("menu")}</button>
        <span class="date-label">${new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}</span>
        <div class="search">${svgIcon("search")}<input id="global-search" placeholder="Search your records"></div>
        <button class="icon-btn">${svgIcon("bell")}</button>
        <div class="profile"><div class="avatar">${(me.name||"U")[0].toUpperCase()}</div><span>${me.name||"User"}</span></div>
      </header>
      <div class="content" id="content"></div>
    </main>
  </div>`;
  $$(".nav button[data-page]").forEach(b=>b.onclick=()=>{currentPage=b.dataset.page; $$(".nav button").forEach(x=>x.classList.remove("active")); b.classList.add("active"); $("#sidebar").classList.remove("mobile-open"); renderPage();});
  $("#collapse").onclick=()=>{collapsed=!collapsed; $(".sidebar").classList.toggle("collapsed",collapsed); $(".main").classList.toggle("expanded",collapsed);};
  $("#mobile-menu").onclick=()=>$("#sidebar").classList.toggle("mobile-open");
  renderPage();
}

function pageHead(title, actionLabel="", actionIcon="plus") {
  return `<div class="page-head"><div><h1>${title}</h1><p class="subtitle">${new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</p></div>${actionLabel?`<button class="btn" id="page-action">${svgIcon(actionIcon,17)}${actionLabel}</button>`:""}</div>`;
}

async function renderPage(){
  const el=$("#content");
  el.innerHTML='<div class="empty">Loading your data...</div>';
  if(currentPage==="Dashboard") await dashboardPage();
  else if(currentPage==="Workout") await workoutPage();
  else if(currentPage==="Sleep") await sleepPage();
  else if(currentPage==="Study") await studyPage();
  else if(currentPage==="Habits") await habitsPage();
  else if(currentPage==="Skill Development") await skillsPage();
  else if(currentPage==="Water Intake") await waterPage();
  else if(currentPage==="Goals") await goalsPage();
  else if(currentPage==="Analytics") await analyticsPage();
  else if(currentPage==="Calendar") await calendarPage();
  else if(currentPage==="Journal") await journalPage();
  else if(currentPage==="Settings") await settingsPage();
}

function modal(title, fields, submitText="Save") {
  document.body.insertAdjacentHTML("beforeend",`<div class="modal-backdrop"><div class="modal"><div class="modal-head"><h2>${title}</h2><button class="icon-btn" id="close-modal">×</button></div><form id="modal-form"><div class="form-grid">${fields}</div><div class="modal-actions"><button type="button" class="btn secondary" id="cancel-modal">Cancel</button><button class="btn" type="submit">${submitText}</button></div></form></div></div>`);
  const close=()=>$(".modal-backdrop")?.remove();
  $("#close-modal").onclick=close; $("#cancel-modal").onclick=close;
  return {form:$("#modal-form"),close};
}
const field=(name,label,type="text",value="",extra="",full=false)=>`<div class="field ${full?'full':''}"><label>${label}</label><input name="${name}" type="${type}" value="${value}" ${extra}></div>`;
const select=(name,label,options,value="",full=false)=>`<div class="field ${full?'full':''}"><label>${label}</label><select name="${name}">${options.map(o=>`<option ${o===value?'selected':''}>${o}</option>`).join("")}</select></div>`;
const textarea=(name,label,value="",full=true)=>`<div class="field ${full?'full':''}"><label>${label}</label><textarea name="${name}">${value}</textarea></div>`;

async function dashboardPage(){
  const d=await api("/api/dashboard");
  const hour=(x)=>`${fmt(x)} min`;
  const completion=Math.round(((d.workout>0?1:0)+(d.sleep>0?1:0)+(d.study>0?1:0)+(d.habits.completed>0?1:0)+(d.water>0?1:0))/5*100);
  $("#content").innerHTML=`
    <div class="card welcome"><div><p class="subtitle">${d.date||new Date().toLocaleDateString()}</p><h2>${new Date().getHours()<12?'Good morning':new Date().getHours()<18?'Good afternoon':'Good evening'}, ${me.name.split(" ")[0]}.</h2><p class="subtitle">Small steps today become lasting progress.</p></div><div class="completion" style="--pct:${completion}%"><span>${completion}%</span></div></div>
    <div class="grid grid-4" style="margin-bottom:16px">
      ${metric("workout","Workout",hour(d.workout),60,d.workout,d.workout-d.workoutYesterday)}
      ${metric("weight","Body weight",d.weight?`${fmt(d.weight,1)} kg`:"Not recorded","kg",d.weight?50:0,0)}
      ${metric("sleep","Sleep",`${fmt(d.sleep,1)} hrs`,me.daily_sleep,d.sleep,0)}
      ${metric("study","Study",`${fmt(d.study,1)} hrs`,me.daily_study,d.study,d.study-d.studyYesterday)}
      ${metric("habit","Habits",`${d.habits.completed}/${d.habits.total}`,"daily",d.habits.total?d.habits.completed/d.habits.total*100:0,0)}
      ${metric("water","Water",`${fmt(d.water,1)} L`,`${fmt(me.daily_water)} L`,d.water/me.daily_water*100,d.water-d.waterYesterday)}
      ${metric("goal","Goals","View progress","current",55,0)}
      ${metric("analytics","Consistency",`${completion}%`,"today",completion,0)}
    </div>
    <div class="grid grid-2" style="margin-bottom:16px">
      <div class="card"><h3>Weekly activity</h3><div class="chart-bars">${d.week.map(x=>`<div class="bar-group"><div class="bar" style="height:${Math.max(3,x.workout/90*100)}%" title="${x.workout} min"></div><div class="bar alt" style="height:${Math.max(3,x.study/8*100)}%" title="${x.study} hrs"></div><span class="bar-label">${new Date(x.date+"T00:00").toLocaleDateString(undefined,{weekday:"narrow"})}</span></div>`).join("")}</div></div>
      <div class="card"><h3>Smart insights</h3><div id="insights"><div class="insight">${d.study>=d.studyYesterday?`Your study time today is ${fmt(d.study-d.studyYesterday,1)} hours above yesterday.`:"Today's study time is lower than yesterday. A short session still counts."}</div><div class="insight">${d.habits.total?`You have completed ${d.habits.completed} of ${d.habits.total} active habits today.`:"Create a habit to begin tracking consistency."}</div><div class="insight">${d.water>=me.daily_water?"You have reached your daily water target.":`You have ${fmt(me.daily_water-d.water,1)} litres remaining toward today's water target.`}</div></div></div>
    </div>
    <div class="card"><h3>Quick actions</h3><div class="quick-actions">
      ${quick("workout","Log workout","Workout")} ${quick("sleep","Record sleep","Sleep")} ${quick("study","Add study","Study")} ${quick("habit","Update habit","Habits")} ${quick("water","Add water","Water")} ${quick("journal","Add note","Journal")}
    </div></div>`;
  $$(".quick-actions button").forEach(b=>b.onclick=()=>{currentPage=b.dataset.page; $$(".nav button").forEach(x=>x.classList.toggle("active",x.dataset.page===currentPage)); renderPage();});
}
function metric(iconName,title,value,target,current,change){
  const pct=Math.min(100,Math.max(0,current));
  const label=typeof target==="number"?`${target}`:target;
  return `<div class="card metric-card"><div class="metric-top"><span class="subtitle">${title}</span><div class="metric-icon">${svgIcon(iconName,18)}</div></div><div class="metric-value">${value}</div><div class="metric-target">Target: ${label}</div><div class="progress-track"><div class="progress-bar" style="width:${pct}%"></div></div><div class="compare ${change>0?'positive':''}">${change>0?'↑':change<0?'↓':'–'} ${fmt(Math.abs(change),1)} from yesterday</div></div>`;
}
function quick(iconName,label,page){return `<button data-page="${page}">${svgIcon(iconName)}<span>${label}</span></button>`;}

async function workoutPage(){
  const data=await api("/api/workouts");
  $("#content").innerHTML=pageHead("Workout & Fitness","Log workout")+`
  <div class="grid grid-3" style="margin-bottom:16px">${metric("workout","Sessions",data.length,"month",Math.min(100,data.length*8),0)}${metric("workout","Weekly minutes",fmt(data.filter(x=>Date.now()-new Date(x.date+"T00:00").getTime()<604800000).reduce((s,x)=>s+x.duration,0)),"150 min",65,0)}${metric("weight","Latest weight",data.find(x=>x.body_weight)?.body_weight?`${fmt(data.find(x=>x.body_weight).body_weight,1)} kg`:"Not recorded","kg",0,0)}</div>
  <div class="card table-wrap"><h3>Workout history</h3>${data.length?`<table><thead><tr><th>Date</th><th>Type</th><th>Exercise</th><th>Duration</th><th>Calories</th><th></th></tr></thead><tbody>${data.map(r=>`<tr><td>${r.date}</td><td><span class="pill">${r.workout_type}</span></td><td>${r.exercise||"—"}</td><td>${r.duration} min</td><td>${r.calories||"—"}</td><td><button class="icon-btn delete-workout" data-id="${r.id}" style="width:32px;height:32px" title="Delete">×</button></td></tr>`).join("")}</tbody></table>`:`<div class="empty">No workouts yet. Log your first session to start the trend.</div>`}</div>`;
  $("#page-action").onclick=openWorkoutModal;
  $$(".delete-workout").forEach(b=>b.onclick=async()=>{if(confirm("Delete this workout?")){await api("/api/workouts/"+b.dataset.id,{method:"DELETE"});toast("Workout deleted");renderPage();}});
}
function openWorkoutModal(){
  const m=modal("Log workout",`
    ${field("date","Date","date",today(),"required")}
    ${select("workout_type","Workout type",["Gym","Home workout","Running","Walking","Cycling","Yoga","Other"])}
    ${field("duration","Duration (minutes)","number","","min=1 required")}
    ${field("exercise","Exercise","text","","")}
    ${field("sets","Sets","number","","min=0")}
    ${field("reps","Repetitions","number","","min=0")}
    ${field("weight","Weight lifted (kg)","number","","min=0 step=.1")}
    ${field("distance","Distance (km)","number","","min=0 step=.1")}
    ${field("calories","Calories burned","number","","min=0")}
    ${field("body_weight","Body weight (kg)","number","","min=0 step=.1")}
    ${textarea("notes","Notes","","")}
  `,"Log workout");
  m.form.onsubmit=async e=>{e.preventDefault();const p=Object.fromEntries(new FormData(e.target));["duration","sets","reps","weight","distance","calories","body_weight"].forEach(k=>{if(p[k]!==""&&!isNaN(p[k]))p[k]=Number(p[k]);});try{await api("/api/workouts",{method:"POST",body:JSON.stringify(p)});m.close();toast("Workout logged");renderPage();}catch(err){toast(err.message)}};
}

async function sleepPage(){
  const data=await api("/api/sleep");
  $("#content").innerHTML=pageHead("Sleep Tracking","Record sleep")+`
    <div class="grid grid-3" style="margin-bottom:16px">${metric("sleep","Average duration",data.length?`${fmt(data.reduce((s,x)=>s+x.duration,0)/data.length,1)} hrs`:"0 hrs",`${fmt(me.daily_sleep)} hrs`,data.length?Math.min(100,data.reduce((s,x)=>s+x.duration,0)/data.length/me.daily_sleep*100):0,0)}</div>
    <div class="card table-wrap"><h3>Sleep history</h3>${data.length?`<table><thead><tr><th>Date</th><th>Bedtime</th><th>Wake time</th><th>Duration</th><th>Quality</th></tr></thead><tbody>${data.map(r=>`<tr><td>${r.date}</td><td>${r.bedtime}</td><td>${r.wake_time}</td><td>${fmt(r.duration,1)} hrs</td><td><span class="pill">${r.quality}</span></td></tr>`).join("")}</tbody></table>`:`<div class="empty">No sleep records yet. Add one to understand your sleep trend.</div>`}</div>`;
  $("#page-action").onclick=()=>{
    const m=modal("Record sleep",`${field("date","Date","date",today(),"required")}${field("bedtime","Bedtime","time","","required")}${field("wake_time","Wake-up time","time","","required")}${field("duration","Duration (hours)","number","","min=.1 max=24 step=.1 required")}${select("quality","Sleep quality",["Very poor","Poor","Average","Good","Excellent"],"Good")}${textarea("notes","Notes","","")}`,"Save");
    m.form.onsubmit=async e=>{e.preventDefault();const p=Object.fromEntries(new FormData(e.target));p.duration=Number(p.duration);try{await api("/api/sleep",{method:"POST",body:JSON.stringify(p)});m.close();toast("Sleep recorded");renderPage()}catch(err){toast(err.message)}};
  };
}

async function studyPage(){
  const data=await api("/api/study");
  const total=data.reduce((s,x)=>s+Number(x.duration),0);
  const subjects=[...new Set(data.map(x=>x.subject))];
  $("#content").innerHTML=pageHead("Study Tracking","Add study session")+`
    <div class="grid grid-3" style="margin-bottom:16px">${metric("study","Total study",`${fmt(total,1)} hrs`,"total",Math.min(100,total),0)}${metric("study","Subjects",subjects.length,"active",subjects.length*20,0)}${metric("study","Today's sessions",data.filter(x=>x.date===today()).length,"daily",0,0)}</div>
    <div class="card table-wrap"><h3>Study sessions</h3>${data.length?`<table><thead><tr><th>Date</th><th>Subject</th><th>Duration</th><th>Type</th><th>Topics</th></tr></thead><tbody>${data.map(r=>`<tr><td>${r.date}</td><td><span class="pill">${r.subject}</span></td><td>${fmt(r.duration,1)} hrs</td><td>${r.study_type||"—"}</td><td>${r.topics||"—"}</td></tr>`).join("")}</tbody></table>`:`<div class="empty">No study sessions yet. Add what you learned today.</div>`}</div>`;
  $("#page-action").onclick=()=>{
    const m=modal("Add study session",`${field("date","Date","date",today(),"required")}${field("subject","Subject","text","","required")}${field("duration","Duration (hours)","number","","min=.1 step=.1 required")}${select("study_type","Study type",["Reading","Lecture","Practice","Revision","Research","Project"])}${field("topics","Topics covered","text","","")}${textarea("notes","Notes","","")}`,"Add session");
    m.form.onsubmit=async e=>{e.preventDefault();const p=Object.fromEntries(new FormData(e.target));p.duration=Number(p.duration);try{await api("/api/study",{method:"POST",body:JSON.stringify(p)});m.close();toast("Study session added");renderPage()}catch(err){toast(err.message)}};
  };
}

async function habitsPage(){
  const d=await api("/api/habits");
  const todayCompletions=d.completions.filter(x=>x.date===today()).map(x=>x.habit_id);
  $("#content").innerHTML=pageHead("Habit Tracker","Create habit")+`
    <div class="grid grid-3" style="margin-bottom:16px">${metric("habit","Completed today",`${todayCompletions.length}/${d.habits.filter(h=>h.active).length}`,"daily",d.habits.length?todayCompletions.length/d.habits.filter(h=>h.active).length*100:0,0)}${metric("habit","Active habits",d.habits.filter(h=>h.active).length,"daily",0,0)}${metric("habit","Completion log",d.completions.length,"entries",0,0)}</div>
    <div class="card"><h3>Today’s habits</h3>${d.habits.length?d.habits.filter(h=>h.active).map(h=>{
      const done=todayCompletions.includes(h.id);
      let streak=0; for(let i=0;i<365;i++){const day=new Date(Date.now()-i*86400000).toISOString().slice(0,10);if(d.completions.some(c=>c.habit_id===h.id&&c.date===day)){streak++;}else if(i>0)break;}
      return `<div class="habit-row"><button class="habit-check ${done?'done':''}" data-id="${h.id}">${done?"✓":""}</button><div style="flex:1"><strong>${h.name}</strong><div class="subtitle">${h.description||h.category||"Daily habit"} · ${h.frequency||"Daily"}</div></div><span class="pill">${streak} day streak</span></div>`;
    }).join(""):`<div class="empty">No habits yet. Create a habit you can repeat consistently.</div>`}</div>`;
  $("#page-action").onclick=()=>{
    const m=modal("Create habit",`${field("name","Habit name","text","","required")}${textarea("description","Description","","")}${field("category","Category","text","","")}${select("frequency","Frequency",["Daily","Weekdays","Weekly"],"Daily")}${field("target","Target","number","1","min=1")}${field("start_date","Start date","date",today(),"required")}${field("reminder","Reminder (optional)","time","","")}`,"Create habit");
    m.form.onsubmit=async e=>{e.preventDefault();const p=Object.fromEntries(new FormData(e.target));p.target=Number(p.target);p.active=true;try{await api("/api/habits",{method:"POST",body:JSON.stringify(p)});m.close();toast("Habit created");renderPage()}catch(err){toast(err.message)}};
  };
  $$(".habit-check").forEach(b=>b.onclick=async()=>{await api(`/api/habits/${b.dataset.id}/toggle`,{method:"POST",body:JSON.stringify({date:today()})});renderPage();});
}

async function skillsPage(){
  const d=await api("/api/skills");
  const total=d.sessions.reduce((s,x)=>s+Number(x.duration),0);
  $("#content").innerHTML=pageHead("Skill Development","Add skill")+`
    <div class="grid grid-3" style="margin-bottom:16px">${metric("skill","Total practice",`${fmt(total,1)} hrs`,"total",0,0)}${metric("skill","Active skills",d.skills.length,"total",0,0)}${metric("goal","Completed projects",d.sessions.filter(x=>x.project).length,"total",0,0)}</div>
    <div class="card">${d.skills.length?d.skills.map(s=>`<div class="habit-row"><div class="metric-icon">${svgIcon("skill",18)}</div><div style="flex:1"><strong>${s.name}</strong><div class="subtitle">${s.category||"General"} · ${s.proficiency}</div></div><button class="btn secondary add-practice" data-id="${s.id}">Log practice</button></div>`).join(""):`<div class="empty">No skills yet. Add a skill and begin tracking practice.</div>`}</div>`;
  $("#page-action").onclick=()=>{
    const m=modal("Add skill",`${field("name","Skill name","text","","required")}${field("category","Category","text","","")}${textarea("description","Description","","")}${field("start_date","Start date","date",today(),"")}${field("target_hours","Target hours","number","100","min=1")}${select("proficiency","Current proficiency",["Beginner","Intermediate","Advanced","Expert"],"Beginner")}${textarea("goal","Personal goal","","")}`,"Add skill");
    m.form.onsubmit=async e=>{e.preventDefault();const p=Object.fromEntries(new FormData(e.target));p.target_hours=Number(p.target_hours);try{await api("/api/skills",{method:"POST",body:JSON.stringify(p)});m.close();toast("Skill added");renderPage()}catch(err){toast(err.message)}};
  };
  $$(".add-practice").forEach(b=>b.onclick=()=>{
    const m=modal("Log practice",`${field("date","Date","date",today(),"required")}${field("duration","Duration (hours)","number","","min=.1 step=.1 required")}${textarea("practiced","What did you practice?","","")}${textarea("learned","What did you learn?","","")}${field("project","Project or output","text","","")}${textarea("notes","Notes","","")}`,"Save session");
    m.form.onsubmit=async e=>{e.preventDefault();const p=Object.fromEntries(new FormData(e.target));p.skill_id=Number(b.dataset.id);p.duration=Number(p.duration);api("/api/skill-sessions",{method:"POST",body:JSON.stringify(p)}).then(()=>{m.close();toast("Practice logged");renderPage()}).catch(err=>toast(err.message));};
  });
}

async function waterPage(){
  const data=await api("/api/water");
  const todayAmount=data.filter(x=>x.date===today()).reduce((s,x)=>s+Number(x.amount),0);
  const pct=Math.min(100,todayAmount/me.daily_water*100);
  $("#content").innerHTML=pageHead("Water Intake","Custom amount")+`
    <div class="grid grid-3" style="margin-bottom:16px">
      <div class="card"><h3>Today’s progress</h3><div class="water-ring" style="--pct:${pct}%"><div class="water-ring-inner"><div><strong style="font-size:26px">${fmt(todayAmount,1)} L</strong><div class="subtitle">of ${fmt(me.daily_water)} L</div></div></div></div></div>
      ${metric("water","Today",`${fmt(todayAmount,1)} L`,`${fmt(me.daily_water)} L`,pct,0)}
      ${metric("water","Entries",data.filter(x=>x.date===today()).length,"today",0,0)}
    </div>
    <div class="card"><h3>Quick add</h3><div class="quick-actions" style="grid-template-columns:repeat(4,1fr)">${[0.25,0.35,0.5,1].map(n=>`<button class="quick-water" data-amount="${n}" style="min-height:65px">${svgIcon("water")}<span>${n} L</span></button>`).join("")}</div></div>`;
  $("#page-action").onclick=()=>{
    const m=modal("Add water",`${field("date","Date","date",today(),"required")}${field("amount","Amount (litres)","number","","min=.05 step=.05 required")}`,"Add water");
    m.form.onsubmit=async e=>{e.preventDefault();const p=Object.fromEntries(new FormData(e.target));p.amount=Number(p.amount);api("/api/water",{method:"POST",body:JSON.stringify(p)}).then(()=>{m.close();toast("Water added");renderPage()}).catch(err=>toast(err.message));};
  };
  $$(".quick-water").forEach(b=>b.onclick=async()=>{await api("/api/water",{method:"POST",body:JSON.stringify({date:today(),amount:Number(b.dataset.amount)})});toast("Water added");renderPage();});
}

async function goalsPage(){
  const data=await api("/api/goals");
  $("#content").innerHTML=pageHead("Goals & Achievements","Create goal")+`
    <div class="grid grid-3" style="margin-bottom:16px">${metric("goal","Active goals",data.filter(g=>g.status!=="Completed").length,"total",0,0)}${metric("goal","Completed",data.filter(g=>g.status==="Completed").length,"total",0,0)}${metric("goal","Average progress",data.length?Math.round(data.reduce((s,g)=>s+Number(g.progress),0)/data.length):0,"%",data.length?data.reduce((s,g)=>s+Number(g.progress),0)/data.length:0,0)}</div>
    ${data.length?`<div class="grid grid-2">${data.map(g=>`<div class="card"><div class="metric-top"><span class="pill">${g.category||"Personal"}</span><span class="pill">${g.status}</span></div><h3 style="margin-top:12px">${g.title}</h3><p class="subtitle">${g.description||"No description"}</p><div class="progress-track"><div class="progress-bar" style="width:${g.progress}%"></div></div><div class="compare">${g.progress}% complete · Target ${g.target_date||"Not set"}</div><button class="btn secondary update-goal" data-id="${g.id}" style="margin-top:12px">Update</button></div>`).join("")}</div>`:`<div class="card empty">No goals yet. Define your next meaningful milestone.</div>`}`;
  $("#page-action").onclick=()=>{
    const m=modal("Create goal",`${field("title","Goal title","text","","required")}${textarea("description","Description","","")}${select("category","Category",["Fitness","Education","Career","Personal","Creative","Financial","Other"],"Personal")}${field("start_date","Start date","date",today(),"")}${field("target_date","Target date","date","","")}${select("priority","Priority",["Low","Medium","High"],"Medium")}${field("progress","Progress (%)","number","0","min=0 max=100")}${select("status","Status",["Not started","In progress","Completed","On hold"],"Not started")}`,"Create goal");
    m.form.onsubmit=async e=>{e.preventDefault();const p=Object.fromEntries(new FormData(e.target));p.progress=Number(p.progress);api("/api/goals",{method:"POST",body:JSON.stringify(p)}).then(()=>{m.close();toast("Goal created");renderPage()}).catch(err=>toast(err.message));};
  };
  $$(".update-goal").forEach(b=>b.onclick=()=>{
    const m=modal("Update goal",`${field("progress","Progress (%)","number","0","min=0 max=100 required")}${select("status","Status",["Not started","In progress","Completed","On hold"],"In progress")}`,"Update");
    m.form.onsubmit=async e=>{e.preventDefault();const p=Object.fromEntries(new FormData(e.target));p.progress=Number(p.progress);api("/api/goals/"+b.dataset.id,{method:"PUT",body:JSON.stringify(p)}).then(()=>{m.close();toast("Goal updated");renderPage()}).catch(err=>toast(err.message));};
  });
}

async function analyticsPage(){
  const [d,w,s,st,h,wa]=await Promise.all([api("/api/dashboard"),api("/api/workouts"),api("/api/sleep"),api("/api/study"),api("/api/habits"),api("/api/water")]);
  const workoutHours=w.reduce((sum,x)=>sum+Number(x.duration),0)/60;
  const avgSleep=s.length?s.reduce((sum,x)=>sum+Number(x.duration),0)/s.length:0;
  const studyHours=st.reduce((sum,x)=>sum+Number(x.duration),0);
  const habitRate=h.completions.length&&h.habits.length?Math.round(h.completions.length/(h.habits.length*30)*100):0;
  const avgWater=wa.length?wa.reduce((sum,x)=>sum+Number(x.amount),0)/new Set(wa.map(x=>x.date)).size:0;
  $("#content").innerHTML=pageHead("Analytics & Reports","Export CSV","plus")+`
    <div class="grid grid-4" style="margin-bottom:16px">
      ${metric("workout","Workout hours",`${fmt(workoutHours,1)}`,"total",0,0)}${metric("sleep","Avg. sleep",`${fmt(avgSleep,1)} hrs`,"all records",0,0)}
      ${metric("study","Study hours",`${fmt(studyHours,1)}`,"total",0,0)}${metric("habit","Habit consistency",`${Math.min(100,habitRate)}%`,"30 days",0,0)}
    </div>
    <div class="grid grid-2" style="margin-bottom:16px">
      <div class="card"><h3>7-day activity overview</h3><div class="chart-bars">${d.week.map(x=>`<div class="bar-group"><div class="bar" style="height:${Math.max(3,x.study/8*100)}%" title="${fmt(x.study)} hrs"></div><div class="bar alt" style="height:${Math.max(3,x.water/3*100)}%" title="${fmt(x.water)} L"></div><span class="bar-label">${new Date(x.date+"T00:00").toLocaleDateString(undefined,{weekday:"narrow"})}</span></div>`).join("")}</div></div>
      <div class="card"><h3>Progress summary</h3><div class="insight">You have recorded ${w.length} workout session${w.length===1?"":"s"}.</div><div class="insight">Average study time across records is ${studyHours?fmt(studyHours/st.length||0,1):0} hours per entry.</div><div class="insight">Average recorded water intake is ${fmt(avgWater,1)} litres per active day.</div></div>
    </div>`;
  $("#page-action").onclick=async()=>{
    const data=await api("/api/export");
    const csv=Object.entries(data).map(([table,rows])=>{if(!rows.length)return "";const keys=Object.keys(rows[0]);return `${table}\n${keys.join(",")}\n${rows.map(r=>keys.map(k=>`"${String(r[k]??"").replaceAll('"','""')}"`).join(",")).join("\n")}`;}).filter(Boolean).join("\n\n");
    const blob=new Blob([csv],{type:"text/csv"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`lifetrack-${today()}.csv`;a.click();URL.revokeObjectURL(a.href);toast("CSV exported");
  };
}

async function calendarPage(){
  let cursor=new Date();
  function draw(){
    const year=cursor.getFullYear(),month=cursor.getMonth();
    const first=new Date(year,month,1),start=new Date(year,month,1-first.getDay());
    $("#content").innerHTML=`${pageHead("Calendar","")}<div class="card"><div class="metric-top" style="margin-bottom:12px"><button class="icon-btn" id="cal-prev">‹</button><h3 style="margin:0">${cursor.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</h3><button class="icon-btn" id="cal-next">›</button></div><div class="calendar">${["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=>`<div class="cal-head">${d}</div>`).join("")}${Array.from({length:42},(_,i)=>{
      const d=new Date(start);d.setDate(start.getDate()+i);const iso=d.toISOString().slice(0,10);
      return `<div class="cal-day ${d.getMonth()!=month?'muted':''}" data-date="${iso}"><strong>${d.getDate()}</strong><div class="cal-dots"><span class="cal-dot"></span><span class="cal-dot" style="background:#74C690"></span><span class="cal-dot" style="background:#D9B56D"></span></div></div>`;
    }).join("")}</div></div>`;
    $("#cal-prev").onclick=()=>{cursor=new Date(year,month-1,1);draw()};
    $("#cal-next").onclick=()=>{cursor=new Date(year,month+1,1);draw()};
  }
  draw();
}

async function journalPage(){
  const data=await api("/api/journal");
  const entry=data.find(x=>x.date===today())||{};
  $("#content").innerHTML=pageHead("Daily Journal","Save entry")+`
    <div class="grid grid-2"><div class="card"><h3>Today’s reflection</h3><div class="form-grid" id="journal-form">
      ${textarea("accomplished","What did I accomplish today?",entry.accomplished||"",true)}
      ${textarea("went_well","What went well?",entry.went_well||"",true)}
      ${textarea("improve","What could I improve?",entry.improve||"",true)}
      ${textarea("learned","What did I learn?",entry.learned||"",true)}
      ${textarea("focus","What should I focus on tomorrow?",entry.focus||"",true)}
      ${textarea("notes","General notes",entry.notes||"",true)}
    </div></div><div class="card"><h3>Previous entries</h3>${data.length?data.map(x=>`<div class="habit-row"><div style="flex:1"><strong>${x.date}</strong><div class="subtitle">${(x.accomplished||x.notes||"Reflection entry").slice(0,80)}</div></div></div>`).join(""):`<div class="empty">No previous entries.</div>`}</div></div>`;
  $("#page-action").onclick=async()=>{
    const p={date:today()};
    $$("#journal-form textarea").forEach(x=>p[x.name]=x.value);
    try{await api("/api/journal",{method:"POST",body:JSON.stringify(p)});toast("Journal saved");renderPage()}catch(err){toast(err.message)}
  };
}

async function settingsPage(){
  $("#content").innerHTML=pageHead("Settings","Save changes")+`
    <div class="grid grid-2"><div class="card"><h3>Profile & targets</h3><div class="form-grid" id="settings-form">
      ${field("name","Full name","text",me.name,"")}
      ${field("daily_sleep","Sleep target (hours)","number",me.daily_sleep,"min=1 max=24 step=.1")}
      ${field("daily_study","Study target (hours)","number",me.daily_study,"min=.1 step=.1")}
      ${field("daily_water","Water target (litres)","number",me.daily_water,"min=.1 step=.1")}
    </div></div><div class="card"><h3>Appearance & data</h3><div class="habit-row"><div style="flex:1"><strong>Dark theme</strong><div class="subtitle">Use the green-based dark interface</div></div><button class="btn secondary" id="theme-toggle">${document.body.classList.contains("dark")?"Disable":"Enable"}</button></div><div class="habit-row"><div style="flex:1"><strong>Data export</strong><div class="subtitle">Download all personal records as JSON</div></div><button class="btn secondary" id="export-json">Export</button></div><div class="habit-row"><div style="flex:1"><strong>Sign out</strong><div class="subtitle">End this device session</div></div><button class="btn danger" id="logout">Sign out</button></div></div></div>`;
  $("#page-action").onclick=async()=>{
    const p={};$$("#settings-form input").forEach(x=>p[x.name]=x.value);
    p.daily_sleep=Number(p.daily_sleep);p.daily_study=Number(p.daily_study);p.daily_water=Number(p.daily_water);
    try{await api("/api/settings",{method:"PUT",body:JSON.stringify(p)});me=await api("/api/me");toast("Settings saved");renderApp()}catch(err){toast(err.message)}
  };
  $("#theme-toggle").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("lifetrack_theme",document.body.classList.contains("dark")?"dark":"light");renderPage()};
  $("#export-json").onclick=async()=>{const data=await api("/api/export");const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`lifetrack-${today()}.json`;a.click();URL.revokeObjectURL(a.href);toast("Data exported");};
  $("#logout").onclick=()=>{token=null;localStorage.removeItem("lifetrack_token");renderAuth()};
}

if(localStorage.getItem("lifetrack_theme")==="dark") document.body.classList.add("dark");
boot();
