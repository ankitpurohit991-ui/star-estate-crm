// ============================================
// STAR ESTATES CRM v2 — APPLICATION
// ============================================
let role='sales'; // 'sales' | 'marketing'
let view='dashboard';
let selOpp=null;
let pf={project:'',channel:'',rm:'',team:'',status:'',type:'',search:''};
let reportTab=0,churnTab=0;

// ---- INIT ----
function init(){
  document.querySelectorAll('.nav-link').forEach(a=>a.addEventListener('click',()=>nav(a.dataset.view)));
  updateSidebarStats();
  render();
}

function nav(v,data){
  view=v;if(data)selOpp=data;
  document.querySelectorAll('.nav-link').forEach(n=>n.classList.toggle('active',n.dataset.view===v));
  render();
  document.getElementById('main').scrollTop=0;
}

function switchRole(r){
  role=r;
  document.querySelectorAll('.role-btn').forEach(b=>b.classList.toggle('active',b.dataset.role===r));
  if(view==='dashboard')render();
  if(view==='reports'){reportTab=0;render();}
}

function render(){
  const m=document.getElementById('main');
  switch(view){
    case'dashboard':m.innerHTML=role==='marketing'?mktDash():salesDash();break;
    case'pipeline':m.innerHTML=pipelineView();break;
    case'contacts':m.innerHTML=contactsView();break;
    case'lead-detail':m.innerHTML=leadDetailView();break;
    case'churn':m.innerHTML=churnView();break;
    case'reports':m.innerHTML=reportsView();break;
    case'team':m.innerHTML=teamView();break;
  }
}

function updateSidebarStats(){
  document.getElementById('sidebarActive').textContent=STATS.activePipeline;
  document.getElementById('sidebarBooked').textContent=STATS.bookingsMonth;
}

function toast(msg,type='ok'){
  const w=document.getElementById('toastWrap');
  const t=document.createElement('div');t.className=`toast ${type}`;t.textContent=msg;
  w.appendChild(t);setTimeout(()=>t.remove(),4000);
}

function showModal(html){document.getElementById('modal').innerHTML=html;document.getElementById('modalBackdrop').classList.add('on');}
function closeModal(){document.getElementById('modalBackdrop').classList.remove('on');}

function openOpp(id){selOpp=opportunities.find(o=>o.oppId===id)||opportunities[0];nav('lead-detail');}

// ============================================
// VIEW 1A: MARKETING HEAD DASHBOARD
// ============================================
function mktDash(){
  const newOpps=opportunities.filter(o=>o.leadType==='New');
  const stages=['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation','booked'];
  const counts=stages.map(s=>newOpps.filter(o=>o.stage===s||(stages.indexOf(o.stage)>stages.indexOf(s)&&o.stage!=='closed-lost')).length);
  const max=Math.max(...counts,1);

  // Channel attribution
  const chAgg={};
  campaignData.forEach(d=>{
    if(!chAgg[d.channel])chAgg[d.channel]={ch:d.channel,spend:0,leads:0,qual:0,svs:0,book:0};
    const a=chAgg[d.channel];a.spend+=d.spend;a.leads+=d.leads;a.qual+=d.qualifiedLeads;a.svs+=d.siteVisits;a.book+=d.bookings;
  });
  const chRows=Object.values(chAgg).sort((a,b)=>(a.qual>0?a.spend/a.qual:Infinity)-(b.qual>0?b.spend/b.qual:Infinity));

  // Loss reasons
  const lostOpps=opportunities.filter(o=>o.stage==='closed-lost'&&o.inactivationReason&&!o.inactivationReason.startsWith('Churned'));
  const reasonCounts={};lostOpps.forEach(o=>{reasonCounts[o.inactivationReason]=(reasonCounts[o.inactivationReason]||0)+1;});
  const reasons=Object.entries(reasonCounts).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const rTotal=reasons.reduce((s,r)=>s+r[1],0);
  const rColors=['#DC2626','#D97706','#2563EB','#0D9488','#7C3AED','#9CA3AF'];

  // Cohort data (simulated 8 weeks)
  const cohorts=[];
  for(let w=0;w<8;w++){
    const leads=ri(30,60);
    const contacted=Math.round(leads*(.6+Math.random()*.25));
    const qual=Math.round(contacted*(.35+Math.random()*.2));
    const sv=Math.round(qual*(.4+Math.random()*.25));
    const book=Math.round(sv*(.1+Math.random()*.15));
    const spend=ri(200000,600000);
    cohorts.push({week:`W${8-w} (${fmtD(new Date(NOW.getTime()-(w+1)*7*864e5)).substring(0,6)})`,leads,contacted,qual,sv,book,spend});
  }
  cohorts.reverse();

  return `
<div class="page-header"><div class="page-header-left"><div class="page-title">Marketing Dashboard</div><div class="page-sub">Funnel efficiency, attribution & spend optimization</div></div>
<div class="filters"><select><option>All Projects</option>${PROJECTS.map(p=>`<option>${p.name}</option>`).join('')}</select>
<div class="pill-group"><button class="pill" onclick="this.classList.toggle('on')">7d</button><button class="pill on">30d</button><button class="pill">90d</button></div></div></div>

<!-- Funnel -->
<div class="card mb2"><div class="card-h">Pipeline Funnel (New Leads Only)</div><div class="card-b">
<div class="funnel">${stages.map((s,i)=>{const info=stgInfo(s);const conv=i>0&&counts[i-1]>0?Math.round(counts[i]/counts[i-1]*100)+'%':'';return `<div class="funnel-block" style="background:${info.color}"><div class="funnel-count">${counts[i]}</div><div class="funnel-name">${info.label}</div><div class="funnel-conv">${conv?conv+' conv.':''}</div></div>`;}).join('')}</div>
<div class="kpi-row c5" style="margin-top:16px">
<div class="kpi"><div class="kpi-label">Total Spend</div><div class="kpi-val">${fmtC(STATS.totalSpend)}</div></div>
<div class="kpi"><div class="kpi-label">CPL</div><div class="kpi-val">${fmtC(STATS.cpl)}</div></div>
<div class="kpi"><div class="kpi-label">CPQL</div><div class="kpi-val">${fmtC(STATS.cpql)}</div><div class="kpi-sub down">↑ 8% vs last period</div></div>
<div class="kpi"><div class="kpi-label">CPSV</div><div class="kpi-val">${fmtC(STATS.cpsv)}</div><div class="kpi-sub up">↓ 12% vs last period</div></div>
<div class="kpi"><div class="kpi-label">Cost/AV</div><div class="kpi-val">${fmtC(STATS.costAV)}</div><div class="kpi-sub up">↓ 5%</div></div>
</div></div></div>

<!-- Channel Attribution + Loss Reasons -->
<div class="g-6-4 mb2">
<div class="card"><div class="card-h">Channel Attribution</div><div class="card-b np"><div class="tbl-wrap"><table>
<thead><tr><th>Channel</th><th class="num">Spend</th><th class="num">Leads</th><th class="num">CPL</th><th class="num">Qual.</th><th class="num">CPQL</th><th class="num">Qual%</th><th class="num">SVs</th><th class="num">CPSV</th><th class="num">Book.</th><th class="num">Cost/AV</th></tr></thead>
<tbody>${chRows.map(r=>{
  const cpl=r.leads>0&&r.spend>0?Math.round(r.spend/r.leads):0;
  const cpql=r.qual>0&&r.spend>0?Math.round(r.spend/r.qual):0;
  const qr=r.leads>0?((r.qual/r.leads)*100).toFixed(0):0;
  const cpsv=r.svs>0&&r.spend>0?Math.round(r.spend/r.svs):0;
  const cav=r.book>0&&r.spend>0?Math.round(r.spend/r.book):0;
  const bestCPQL=Math.min(...chRows.filter(x=>x.qual>0&&x.spend>0).map(x=>Math.round(x.spend/x.qual)));
  return `<tr><td><span class="ch-badge ${chCls(r.ch)}">${chLabel(r.ch)}</span></td>
  <td class="num">${fmtC(r.spend)}</td><td class="num">${r.leads}</td><td class="num">${fmtC(cpl)}</td>
  <td class="num">${r.qual}</td><td class="num ${cpql===bestCPQL?'good':cpql>15000?'bad':''}">${fmtC(cpql)}</td>
  <td class="num">${qr}%</td><td class="num">${r.svs}</td><td class="num">${fmtC(cpsv)}</td>
  <td class="num">${r.book}</td><td class="num">${cav>0?fmtC(cav):'—'}</td></tr>`;
}).join('')}</tbody></table></div></div></div>

<div class="card"><div class="card-h">Loss Reasons (Closed–Lost)</div><div class="card-b">
<div class="donut-wrap"><div class="donut-legend">${reasons.map((r,i)=>`<div class="dl-item"><div class="dl-color" style="background:${rColors[i]}"></div><span>${r[0]}</span><span class="dl-pct">${rTotal>0?Math.round(r[1]/rTotal*100):0}%</span></div>`).join('')}</div></div>
<div class="insight" style="margin-top:12px"><strong>Insight</strong>${reasons[0]?`${reasons[0][0]} is the #1 loss reason. Consider tightening audience targeting on high-CPL channels.`:''}</div>
</div></div></div>

<!-- Cohort Tracker -->
<div class="card mb2"><div class="card-h">Weekly Cohort Tracker (New Leads Only)</div><div class="card-b np"><div class="tbl-wrap"><table>
<thead><tr><th>Cohort</th><th class="num">Leads</th><th class="num">W1 Contacted</th><th class="num">W2 Qualified</th><th class="num">W4 SV Done</th><th class="num">W8 Booked</th><th class="num">CPQL</th><th class="num">CPSV</th></tr></thead>
<tbody>${cohorts.map(c=>{
  const cpql=c.qual>0?Math.round(c.spend/c.qual):0;
  const cpsv=c.sv>0?Math.round(c.spend/c.sv):0;
  return `<tr><td style="font-weight:600">${c.week}</td><td class="num">${c.leads}</td>
  <td class="num cohort-cell ${c.contacted/c.leads>.7?'cohort-good':'cohort-bad'}">${c.contacted} (${Math.round(c.contacted/c.leads*100)}%)</td>
  <td class="num cohort-cell ${c.qual/c.contacted>.3?'cohort-good':'cohort-bad'}">${c.qual} (${Math.round(c.qual/Math.max(1,c.contacted)*100)}%)</td>
  <td class="num cohort-cell">${c.sv} (${Math.round(c.sv/Math.max(1,c.qual)*100)}%)</td>
  <td class="num cohort-cell ${c.book>0?'cohort-good':''}">${c.book}</td>
  <td class="num">${fmtC(cpql)}</td><td class="num">${fmtC(cpsv)}</td></tr>`;
}).join('')}</tbody></table></div></div></div>

<!-- Project P&L -->
<div class="card"><div class="card-h">Project P&L Summary</div><div class="card-b np"><div class="tbl-wrap"><table>
<thead><tr><th>Project</th><th>Builder</th><th class="num">Spend</th><th class="num">Leads</th><th class="num">CPQL</th><th class="num">CPSV</th><th class="num">Book.</th><th class="num">Cost/AV</th><th class="num">Brokerage</th><th class="num">ROI</th></tr></thead>
<tbody>${(()=>{
  const pnl={};campaignData.forEach(d=>{if(!pnl[d.project])pnl[d.project]={p:d.project,b:d.builder,spend:0,leads:0,qual:0,svs:0,book:0,ts:d.ticketSize};const a=pnl[d.project];a.spend+=d.spend;a.leads+=d.leads;a.qual+=d.qualifiedLeads;a.svs+=d.siteVisits;a.book+=d.bookings;});
  return Object.values(pnl).sort((a,b)=>(a.book>0?a.spend/a.book:Infinity)-(b.book>0?b.spend/b.book:Infinity)).map(r=>{
    const cav=r.book>0?Math.round(r.spend/r.book):0;const brok=r.book*r.ts*.025;const roi=r.spend>0?Math.round(brok/r.spend*100):0;const unprofitable=cav>r.ts*.025&&r.book>0;
    return `<tr style="${unprofitable?'border-left:3px solid var(--danger)':''}"><td style="font-weight:600">${r.p}</td><td>${r.b}</td><td class="num">${fmtC(r.spend)}</td><td class="num">${r.leads}</td><td class="num">${r.qual>0?fmtC(Math.round(r.spend/r.qual)):'—'}</td><td class="num">${r.svs>0?fmtC(Math.round(r.spend/r.svs)):'—'}</td><td class="num ${r.book>0?'good':''}">${r.book}</td><td class="num ${unprofitable?'bad':r.book>0?'good':''}">${cav>0?fmtC(cav):'—'}</td><td class="num">${fmtC(brok)}</td><td class="num ${roi>100?'good':'bad'}">${roi}%</td></tr>`;
  }).join('');
})()}</tbody></table></div></div></div>`;
}

// ============================================
// VIEW 1B: SALES MANAGER DASHBOARD
// ============================================
function salesDash(){
  const activeOpps=opportunities.filter(o=>o.stage!=='booked'&&o.stage!=='closed-lost');
  const alerts=genAlerts();
  const fuToday=activeOpps.filter(o=>o.nextFollowUp&&fmtD(o.nextFollowUp)===fmtD(NOW));
  const fuOverdue=activeOpps.filter(o=>o.nextFollowUp&&o.nextFollowUp<NOW&&fmtD(o.nextFollowUp)!==fmtD(NOW));
  const fuDone=Math.round(fuToday.length*.6);

  // Stage distribution
  const activeStages=['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation'];
  const stgCounts=activeStages.map(s=>({stage:s,info:stgInfo(s),total:activeOpps.filter(o=>o.stage===s).length,active:activeOpps.filter(o=>o.stage===s&&o.status==='Active').length,fu:activeOpps.filter(o=>o.stage===s&&o.status==='Follow-up Scheduled').length,unr:activeOpps.filter(o=>o.stage===s&&o.status==='Unresponsive').length}));
  const maxStg=Math.max(...stgCounts.map(s=>s.total),1);

  return `
<div class="page-header"><div class="page-header-left"><div class="page-title">Sales Dashboard</div><div class="page-sub">Pipeline health, team activity & follow-up discipline · ${fmtD(NOW)}</div></div></div>

<div class="kpi-row c6 mb2">
<div class="kpi"><div class="kpi-label">Active Pipeline</div><div class="kpi-val">${STATS.activePipeline}</div><div class="kpi-sub up">↑ 12% vs last month</div></div>
<div class="kpi"><div class="kpi-label">New Leads Today</div><div class="kpi-val">${STATS.newToday}</div><div class="kpi-sub up">↑ 3 vs yesterday</div></div>
<div class="kpi"><div class="kpi-label">Site Visits (Week)</div><div class="kpi-val">${STATS.svWeek}</div><div class="kpi-sub flat">→ On target</div></div>
<div class="kpi"><div class="kpi-label">Bookings (Month)</div><div class="kpi-val">${STATS.bookingsMonth}</div><div class="kpi-sub">${fmtC(STATS.bookingsRev)}</div></div>
<div class="kpi"><div class="kpi-label">Avg Response</div><div class="kpi-val">${STATS.avgResponse}m</div><div class="kpi-sub up">↓ 8m vs last week</div></div>
<div class="kpi ${STATS.overdueFU>0?'alert':''}"><div class="kpi-label">Overdue Follow-ups</div><div class="kpi-val">${STATS.overdueFU}</div><div class="kpi-sub ${STATS.overdueFU>0?'down':'up'}">${STATS.overdueFU>0?'Needs attention':'All clear'}</div></div>
</div>

<!-- Stage Distribution + Follow-ups -->
<div class="g-55-45 mb2">
<div class="card"><div class="card-h">Stage Distribution</div><div class="card-b">
${stgCounts.map(s=>`<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
<div style="width:80px;font-size:11px;font-weight:500;text-align:right;color:var(--text2)">${s.info.label}</div>
<div style="flex:1;display:flex;height:20px;border-radius:3px;overflow:hidden;background:var(--bg2)">
  <div style="width:${s.active/maxStg*100}%;background:var(--success);min-width:${s.active?'2px':'0'}" title="Active: ${s.active}"></div>
  <div style="width:${s.fu/maxStg*100}%;background:var(--accent);min-width:${s.fu?'2px':'0'}" title="Follow-up: ${s.fu}"></div>
  <div style="width:${s.unr/maxStg*100}%;background:var(--warn);min-width:${s.unr?'2px':'0'}" title="Unresponsive: ${s.unr}"></div>
</div>
<div style="width:30px;font-size:12px;font-weight:600;font-family:var(--mono)">${s.total}</div>
</div>`).join('')}
<div style="display:flex;gap:16px;margin-top:10px;font-size:10px;color:var(--muted)">
<span style="display:flex;align-items:center;gap:4px"><span style="width:10px;height:10px;border-radius:2px;background:var(--success)"></span>Active</span>
<span style="display:flex;align-items:center;gap:4px"><span style="width:10px;height:10px;border-radius:2px;background:var(--accent)"></span>Follow-up</span>
<span style="display:flex;align-items:center;gap:4px"><span style="width:10px;height:10px;border-radius:2px;background:var(--warn)"></span>Unresponsive</span>
</div></div></div>

<div class="card"><div class="card-h"><span>Follow-ups Due Today</span><span style="font-size:11px;color:var(--muted)">${fuDone}/${fuToday.length} completed</span></div><div class="card-b np">
<div style="padding:10px 16px;display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--border)">
<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" stroke="var(--border)" stroke-width="2" fill="none"/><circle cx="18" cy="18" r="16" stroke="var(--success)" stroke-width="2" fill="none" stroke-dasharray="${fuToday.length>0?Math.round(fuDone/fuToday.length*100):0} 100" style="transform:rotate(-90deg);transform-origin:center"/></svg>
<div><div style="font-size:14px;font-weight:700">${fuDone} of ${fuToday.length}</div><div style="font-size:11px;color:var(--muted)">completed today</div></div>
</div>
<div class="fu-list">${fuToday.slice(0,8).map((o,i)=>{const done=i<fuDone;return `<div class="fu-item"><div class="fu-check ${done?'done':''}">${done?'✓':'○'}</div><div class="fu-info"><div style="font-weight:500">${o.contactName}</div><div style="font-size:10px;color:var(--muted)">${o.project} · <span class="stg ${stgInfo(o.stage).css}" style="font-size:9px">${stgInfo(o.stage).label}</span></div></div><div style="font-size:10px;color:var(--muted)">${o.assignedRM.split(' ')[0]}</div></div>`;}).join('')}
${fuOverdue.length>0?`<div style="padding:6px 12px;background:var(--danger-light);font-size:11px;font-weight:600;color:var(--danger)">OVERDUE (${fuOverdue.length})</div>${fuOverdue.slice(0,4).map(o=>`<div class="fu-item" style="background:var(--danger-light);cursor:pointer" onclick="openOpp('${o.oppId}')"><div class="fu-check" style="border-color:var(--danger)">!</div><div class="fu-info"><div style="font-weight:500">${o.contactName}</div><div style="font-size:10px;color:var(--danger)">${o.project} · ${Math.floor((NOW-o.nextFollowUp)/864e5)}d overdue</div></div></div>`).join('')}`:''}
</div></div></div></div>

<!-- Alerts -->
<div class="card mb2"><div class="card-h">Needs Attention (${alerts.length})</div><div class="card-b np"><div class="alert-list">
${alerts.map(a=>`<div class="al-item" onclick="openOpp('${a.oppId}')"><div class="al-dot ${a.sev}"></div><div class="al-info"><div class="al-title">${a.title}</div><div class="al-meta">${a.meta}</div></div><button class="al-btn">View</button></div>`).join('')}
</div></div></div>

<!-- Team Snapshot -->
<div class="card"><div class="card-h">Team Snapshot</div><div class="card-b np"><div class="tbl-wrap"><table>
<thead><tr><th>RM</th><th>Team</th><th class="num">Active</th><th class="num">New</th><th class="num">Churned</th><th class="num">Contacted (7d)</th><th class="num">FU Done/Due</th><th class="num">SV Done</th><th class="num">Book. (30d)</th><th class="num">Conv.</th><th class="num">Response</th><th>Hygiene</th></tr></thead>
<tbody>${rmPerf.map(r=>{const hc=r.hygieneScore>=80?'var(--success)':r.hygieneScore>=60?'var(--warn)':'var(--danger)';return `<tr><td style="font-weight:600">${r.name}</td><td>${r.team}</td><td class="num">${r.activeLeads}</td><td class="num">${r.newLeads}</td><td class="num">${r.churnedLeads}</td><td class="num">${r.contacted7d}</td><td class="num">${r.fuCompleted}/${r.fuDue}</td><td class="num">${r.svDone7d}</td><td class="num ${r.bookedCount>0?'good':''}">${r.bookedCount}</td><td class="num">${r.convRate}%</td><td class="num">${r.avgResponse}m</td><td><div class="hyg"><div class="hyg-fill" style="width:${r.hygieneScore}%;background:${hc}"></div></div><span style="font-size:11px;font-weight:600;color:${hc}">${r.hygieneScore}%</span></td></tr>`;}).join('')}</tbody></table></div></div></div>`;
}

function genAlerts(){
  const a=[];const active=opportunities.filter(o=>o.stage!=='booked'&&o.stage!=='closed-lost');
  active.filter(o=>o.stage==='new-lead').slice(0,3).forEach(o=>a.push({oppId:o.oppId,title:`${o.contactName} — New lead not contacted`,meta:`${o.project} · ${o.assignedRM} · ${ri(65,180)}min ago`,sev:'red'}));
  active.filter(o=>o.stage==='qualified'&&o.daysInStage>5).slice(0,2).forEach(o=>a.push({oppId:o.oppId,title:`${o.contactName} — Qualified, no SV scheduled`,meta:`${o.project} · ${o.assignedRM} · ${o.daysInStage}d in stage`,sev:'red'}));
  active.filter(o=>o.nextFollowUp&&o.nextFollowUp<NOW).slice(0,3).forEach(o=>a.push({oppId:o.oppId,title:`${o.contactName} — Follow-up overdue`,meta:`${o.project} · ${o.assignedRM} · ${Math.floor((NOW-o.nextFollowUp)/864e5)}d overdue`,sev:'orange'}));
  active.filter(o=>o.status==='Unresponsive').slice(0,2).forEach(o=>a.push({oppId:o.oppId,title:`${o.contactName} — Unresponsive, churn candidate`,meta:`${o.project} · ${o.assignedRM}`,sev:'orange'}));
  active.filter(o=>o.stage==='sv-scheduled').slice(0,2).forEach(o=>a.push({oppId:o.oppId,title:`${o.contactName} — SV today, no confirmation`,meta:`${o.project} · ${o.assignedRM}`,sev:'yellow'}));
  return a;
}

// ============================================
// VIEW 2: PIPELINE (KANBAN)
// ============================================
function pipelineView(){
  const kanbanStages=STAGES.filter(s=>s.key!=='closed-lost'&&s.key!=='booked');
  let f=opportunities.filter(o=>o.stage!=='closed-lost'&&o.stage!=='booked');
  if(pf.project)f=f.filter(o=>o.project===pf.project);
  if(pf.channel)f=f.filter(o=>o.channel===pf.channel);
  if(pf.rm)f=f.filter(o=>o.assignedRM===pf.rm);
  if(pf.team)f=f.filter(o=>o.rmTeam===pf.team);
  if(pf.status)f=f.filter(o=>o.status===pf.status);
  if(pf.type)f=f.filter(o=>o.leadType===pf.type);
  if(pf.search){const q=pf.search.toLowerCase();f=f.filter(o=>o.contactName.toLowerCase().includes(q)||o.oppId.toLowerCase().includes(q));}
  return `
<div class="page-header"><div class="page-header-left"><div class="page-title">Lead Pipeline</div><div class="page-sub">Kanban view of active opportunities by stage</div></div></div>
<div class="filters">
<select onchange="pf.project=this.value;render()"><option value="">All Projects</option>${PROJECTS.map(p=>`<option ${pf.project===p.name?'selected':''}>${p.name}</option>`).join('')}</select>
<select onchange="pf.channel=this.value;render()"><option value="">All Channels</option>${CHANNELS.map(c=>`<option value="${c.key}" ${pf.channel===c.key?'selected':''}>${c.label}</option>`).join('')}</select>
<select onchange="pf.rm=this.value;render()"><option value="">All RMs</option>${RMS.map(r=>`<option ${pf.rm===r.name?'selected':''}>${r.name}</option>`).join('')}</select>
<select onchange="pf.type=this.value;render()"><option value="">All Types</option><option ${pf.type==='New'?'selected':''}>New</option><option ${pf.type==='Churned'?'selected':''}>Churned</option></select>
<select onchange="pf.status=this.value;render()"><option value="">All Statuses</option><option>Active</option><option>Follow-up Scheduled</option><option>Unresponsive</option></select>
<input type="text" placeholder="Search name / ID..." value="${pf.search}" oninput="pf.search=this.value;render()">
</div>
<div class="kanban">${kanbanStages.map(s=>{
  const sOpps=f.filter(o=>o.stage===s.key);
  return `<div class="k-col"><div class="k-col-head" style="background:${s.color}"><span>${s.label}</span><span>${sOpps.length}</span></div><div class="k-col-body">${sOpps.map(o=>{
    const overdue=o.nextFollowUp&&o.nextFollowUp<NOW;
    return `<div class="k-card ${o.leadType==='Churned'?'churned':''}" onclick="openOpp('${o.oppId}')">
<div class="k-card-name">${o.contactName}</div>
<div class="k-card-proj">${o.project} · ${o.daysInStage}d</div>
<div class="k-card-meta"><span class="sts ${o.status==='Active'?'active':o.status==='Follow-up Scheduled'?'follow-up':'unresponsive'}">${o.status==='Follow-up Scheduled'?'Follow-up':o.status}</span><span class="ch-badge ${chCls(o.channel)}">${chLabel(o.channel)}</span></div>
<div class="k-card-foot"><span>${o.assignedRM.split(' ')[0]}</span><span>${o.churnCount>0?`<span class="churn-badge">↻${o.churnCount}</span> `:''}</span></div>
${overdue?`<div class="k-card-overdue">⚠ Overdue: ${fmtD(o.nextFollowUp)}</div>`:(o.nextFollowUp?`<div style="font-size:10px;color:var(--muted);margin-top:2px">FU: ${fmtD(o.nextFollowUp)}</div>`:'')}
</div>`;}).join('')}${sOpps.length===0?'<div style="text-align:center;padding:16px;color:var(--muted);font-size:11px">No leads</div>':''}</div></div>`;
}).join('')}</div>`;
}

// ============================================
// VIEW 3: CONTACTS
// ============================================
function contactsView(){
  const cs=contacts.filter(c=>c.totalOpps>0).sort((a,b)=>b.totalOpps-a.totalOpps);
  return `
<div class="page-header"><div class="page-header-left"><div class="page-title">Contacts</div><div class="page-sub">Person-level view showing Contact → Opportunity relationships</div></div></div>
<div class="card"><div class="card-b np"><div class="tbl-wrap"><table>
<thead><tr><th>Contact</th><th>Phone</th><th>Email</th><th>City</th><th>Locality</th><th>Budget</th><th>Timeline</th><th>Source</th><th>Opps</th><th>Created</th></tr></thead>
<tbody>${cs.map(c=>{
  const opps=opportunities.filter(o=>o.contactId===c.contactId);
  return `<tr class="clickable" onclick="toggleContactExpand('${c.contactId}',this)">
<td style="font-weight:600">${c.name}</td><td style="font-family:var(--mono);font-size:11px">${c.phone}</td><td style="font-size:11px">${c.email}</td><td>${c.city}</td><td>${c.locality}</td><td>${c.budget}</td><td style="font-size:11px">${c.timeline}</td><td><span class="ch-badge ${chCls(c.source)}">${chLabel(c.source)}</span></td>
<td><span class="badge" style="background:var(--accent-light);color:var(--accent);cursor:pointer;font-weight:600">${c.totalOpps} opp${c.totalOpps>1?'s':''}</span></td>
<td style="font-size:11px">${fmtD(c.createdDate)}</td>
</tr>
<tr class="contact-expand" id="cx-${c.contactId}" style="display:none"><td colspan="10"><table style="width:100%;margin:4px 0">
<thead><tr><th>Opp ID</th><th>Project</th><th>Stage</th><th>Status</th><th>RM</th><th>Lead Type</th><th>Created</th><th>Last Activity</th></tr></thead>
<tbody>${opps.map(o=>`<tr class="clickable" onclick="event.stopPropagation();openOpp('${o.oppId}')">
<td style="font-family:var(--mono)">${o.oppId}</td><td>${o.project}</td><td><span class="stg ${stgInfo(o.stage).css}">${stgInfo(o.stage).label}</span></td>
<td><span class="sts ${o.status==='Active'?'active':o.status==='Follow-up Scheduled'?'follow-up':o.status==='Unresponsive'?'unresponsive':''}">${o.status}</span></td>
<td>${o.assignedRM}</td><td><span class="type-badge ${o.leadType.toLowerCase()}">${o.leadType}</span></td>
<td>${fmtD(o.createdDate)}</td><td>${fmtD(o.lastActivityDate)}</td></tr>`).join('')}</tbody></table></td></tr>`;
}).join('')}</tbody></table></div></div></div>`;
}
function toggleContactExpand(cid,row){
  const el=document.getElementById(`cx-${cid}`);
  el.style.display=el.style.display==='none'?'table-row':'none';
}

// ============================================
// VIEW 4: LEAD DETAIL
// ============================================
function leadDetailView(){
  const o=selOpp||opportunities.find(o=>o.stage==='qualified')||opportunities[0];
  selOpp=o;const si=stgInfo(o.stage);const isTerminal=o.stage==='booked'||o.stage==='closed-lost';
  const contact=contacts.find(c=>c.contactId===o.contactId);
  const otherOpps=opportunities.filter(x=>x.contactId===o.contactId&&x.oppId!==o.oppId);
  const validDisps=getValidDisps(o.stage);

  return `
<div class="page-header"><div class="page-header-left"><div class="page-title">Lead Detail</div></div><button class="btn btn-s" onclick="nav('pipeline')">← Back</button></div>

<div class="ld-header">
<div style="display:flex;justify-content:space-between;align-items:flex-start">
<div><div class="ld-id">${o.oppId}</div><div class="ld-name">${o.contactName}</div>
<div class="ld-contact">${contact?contact.phone:''} · ${contact?contact.email:''}</div>
<div style="display:flex;gap:6px;margin-top:8px">
<a href="tel:${contact?contact.phone.replace(/\s/g,''):''}" class="ld-action-btn call">📞 Call</a>
<a href="https://wa.me/${contact?contact.phone.replace(/[^0-9]/g,''):''}" target="_blank" class="ld-action-btn wa">💬 WhatsApp</a>
</div></div>
<div class="ld-stage-status">
<div class="ld-stage-block" style="background:${si.color}"><div class="ld-stage-label">Stage</div><div class="ld-stage-value">${si.label}</div></div>
<div class="ld-status-block ${o.status==='Active'?'active':o.status==='Follow-up Scheduled'?'follow-up':'unresponsive'}"><div class="ld-stage-label">Status</div><div class="ld-stage-value">${o.status}</div></div>
${o.churnCount>0?`<span class="churn-badge" style="align-self:center">↻ ${o.churnCount}</span>`:''}
</div></div>
<div class="ld-row" style="margin-top:10px">
<span><strong>Project:</strong> ${o.project}</span><span><strong>Builder:</strong> ${o.builder}</span>
<span><strong>RM:</strong> ${o.assignedRM} · ${o.rmTeam}</span><span><strong>Created:</strong> ${fmtD(o.createdDate)}</span>
<span><strong>Day ${o.daysInPipeline}</strong> in pipeline</span>
<span><strong>Lead Type:</strong> <span class="type-badge ${o.leadType.toLowerCase()}">${o.leadType}</span></span>
</div>
${o.leadType==='Churned'&&o.parentOppId?`<div class="ld-churned">↻ Churned from previous RM · <a onclick="openOpp('${o.parentOppId}')">View previous opportunity (${o.parentOppId}) →</a></div>`:''}

${role==='marketing'?`<div class="attr-panel"><div class="attr-toggle" onclick="this.nextElementSibling.classList.toggle('hide')"><span>Source Attribution (Read-only)</span><span>▼</span></div>
<div class="attr-body"><div class="af"><label>Channel</label><span class="ch-badge ${chCls(o.channel)}">${chLabel(o.channel)}</span></div>
<div class="af"><label>Campaign</label><span>${o.campaign}</span></div><div class="af"><label>Ad Group</label><span>${o.adGroup||'—'}</span></div>
<div class="af"><label>Keyword</label><span>${o.keyword||'—'}</span></div><div class="af"><label>UTM Source</label><span>${o.utmSource}</span></div>
<div class="af"><label>UTM Medium</label><span>${o.utmMedium}</span></div><div class="af"><label>GCLID</label><span>${o.gclid?o.gclid.substring(0,16)+'...':'—'}</span></div>
<div class="af"><label>Landing Page</label><span style="color:var(--accent)">${o.landingPage}</span></div></div></div>`:''}
</div>

<div class="g-65-35">
<!-- LEFT -->
<div>
<div class="contact-card"><h4>Contact Details</h4><div class="cc-grid">
<div class="cc-field"><label>Budget</label><div class="v">${contact?contact.budget:'—'}</div></div>
<div class="cc-field"><label>Timeline</label><div class="v">${contact?contact.timeline:'—'}</div></div>
<div class="cc-field"><label>City</label><div class="v">${contact?contact.city:'—'}</div></div>
<div class="cc-field"><label>Locality</label><div class="v">${contact?contact.locality:'—'}</div></div>
</div>
${otherOpps.length>0?`<div class="other-opps"><h5>Other Opportunities for this Contact</h5>${otherOpps.map(x=>`<div class="oo-item" onclick="openOpp('${x.oppId}')"><span style="font-family:var(--mono);font-size:10px">${x.oppId}</span><span>${x.project}</span><span>→</span><span class="stg ${stgInfo(x.stage).css}" style="font-size:9px">${stgInfo(x.stage).label}</span>${x.inactivationReason?`<span style="font-size:10px;color:var(--muted)">(${x.inactivationReason})</span>`:''}<span style="font-size:10px;color:var(--muted)">· ${x.assignedRM}</span>${x.oppId===o.parentOppId?'<span style="font-size:9px;font-weight:700;color:var(--purple)">[Parent]</span>':''}</div>`).join('')}</div>`:''}</div>

<div class="card"><div class="card-h">Activity Timeline (${o.activities.length})</div><div class="card-b">
<div class="timeline">${o.activities.map(a=>{
  const dc=a.type==='System'?(a.disposition.includes('Churn')?'churn':'system'):a.type.toLowerCase().replace(' ','');
  const isSys=a.type==='System';const isChurn=a.disposition.includes('Churn');
  const dCls=a.cat==='progression'?'prog':a.cat==='follow-up'?'fu':a.cat==='closure'?'close':'sys';
  return `<div class="tl-item ${isSys?'sys':''} ${isChurn?'churn-ev':''}"><div class="tl-dot ${dc}"></div>
<div class="tl-head"><span class="tl-type">${a.type}</span><span class="tl-disp ${dCls}">${a.disposition}</span><span class="tl-time">${fmtDT(a.at)}</span></div>
<div class="tl-notes">${a.notes}</div>
<div class="tl-by">— ${a.by}${a.nextFU?' · Next FU: '+fmtD(a.nextFU):''}</div></div>`;
}).join('')}</div></div></div></div>

<!-- RIGHT -->
<div class="act-panel">
${!isTerminal?`<div class="log-card"><div class="card-h">Log Activity</div><div class="log-form">
<div class="fg"><label>Activity Type</label><select id="actType"><option>Call</option><option>WhatsApp</option><option>Email</option><option>Site Visit</option><option>Meeting</option><option>Note</option></select></div>
<div class="fg"><label>Disposition *</label><select id="dispSel" onchange="onDispChange()"><option value="">Select disposition...</option>
<optgroup label="── Progression ──">${validDisps.prog.map(d=>`<option value="${d.key}">${d.label}</option>`).join('')}</optgroup>
<optgroup label="── Follow-up ──">${validDisps.fu.map(d=>`<option value="${d.key}">${d.label}</option>`).join('')}</optgroup>
<optgroup label="── Close ──">${validDisps.close.map(d=>`<option value="${d.key}">${d.label}</option>`).join('')}</optgroup>
</select></div>
<div id="condFields"></div>
<div class="fg"><label>Notes</label><textarea id="actNotes" placeholder="Add notes..."></textarea></div>
<button class="btn-submit" onclick="submitAct()">Submit Activity</button>
</div></div>`:`
<div class="card" style="margin-bottom:12px"><div class="card-b" style="text-align:center;padding:24px">
<div style="font-size:28px;margin-bottom:6px">${o.stage==='booked'?'🎉':'❌'}</div>
<div style="font-size:15px;font-weight:700;color:${o.stage==='booked'?'var(--success)':'var(--danger)'}">${o.stage==='booked'?'Booked!':'Closed – Lost'}</div>
${o.inactivationReason?`<div style="font-size:12px;color:var(--text2);margin-top:4px">Reason: ${o.inactivationReason}</div>`:''}
</div></div>`}

<div class="card mb" style="padding:14px"><div style="font-size:12px;font-weight:600;margin-bottom:10px">Stage Journey</div>
<div class="journey">${renderJourney(o)}</div></div>

<div class="qs">${[
  {v:o.daysInStage,l:'Days in Stage'},{v:o.activities.filter(a=>a.by!=='System').length,l:'Activities'},
  {v:fmtD(o.lastActivityDate),l:'Last Activity'},{v:o.nextFollowUp?fmtD(o.nextFollowUp):'—',l:o.nextFollowUp&&o.nextFollowUp<NOW?'⚠ Overdue':'Next Follow-up',cls:o.nextFollowUp&&o.nextFollowUp<NOW?'overdue':''},
  {v:o.churnCount,l:'Churn Count'},{v:o.daysInPipeline,l:'Days in Pipeline'}
].map(q=>`<div class="qs-item ${q.cls||''}"><div class="qv">${q.v}</div><div class="ql">${q.l}</div></div>`).join('')}</div>

${!isTerminal?`<button class="btn-realloc" onclick="showChurnModal()">↻ Re-allocate Lead</button>`:''}
</div></div>`;
}

function getValidDisps(stage){return{prog:DISPOSITIONS.progression.filter(d=>d.from.includes(stage)),fu:DISPOSITIONS.followUp.filter(d=>d.from.includes(stage)),close:DISPOSITIONS.closure.filter(d=>d.from.includes(stage))};}

function renderJourney(o){
  const so=['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation','booked'];
  const ci=so.indexOf(o.stage);
  return so.map((s,i)=>{const info=stgInfo(s);const done=i<ci||(o.stage==='closed-lost'&&o.stageTimestamps[s]);const cur=s===o.stage&&o.stage!=='closed-lost';const ts=o.stageTimestamps[s];
  return `<div class="j-step"><div class="j-dot ${done?'done':cur?'cur':'fut'}">${done?'✓':i+1}</div><div class="j-name ${cur?'cur':!done?'fut':''}">${info.label}</div>${ts?`<div class="j-date">${fmtD(ts)}</div>`:''}</div>`;}).join('');
}

function onDispChange(){
  const k=document.getElementById('dispSel').value;const c=document.getElementById('condFields');
  if(!k){c.innerHTML='';return;}
  let d=null,cat='';
  for(const[ct,ds]of Object.entries(DISPOSITIONS)){const f=ds.find(x=>x.key===k);if(f){d=f;cat=ct;break;}}
  if(!d){c.innerHTML='';return;}
  if(cat==='closure'){c.innerHTML=`<div class="close-warn"><strong>⚠ Close Opportunity?</strong>This will permanently close this opportunity. Inactivation reason: <strong>${d.reason}</strong></div>`;return;}
  let h='';const fl=d.fields||[];
  if(fl.includes('budget'))h+=`<div class="fg"><label>Budget Range *</label><select>${BUDGETS.map(b=>`<option>${b}</option>`).join('')}</select></div>`;
  if(fl.includes('timeline'))h+=`<div class="fg"><label>Timeline *</label><select>${TIMELINES.map(t=>`<option>${t}</option>`).join('')}</select></div>`;
  if(fl.includes('visitDate'))h+=`<div class="fg"><label>Visit Date *</label><input type="date" value="2026-03-28"></div>`;
  if(fl.includes('visitTime'))h+=`<div class="fg"><label>Visit Time *</label><input type="time" value="10:00"></div>`;
  if(fl.includes('nextFU'))h+=`<div class="fg"><label>Next Follow-up Date *</label><input type="date" value="2026-03-28"></div>`;
  if(fl.includes('feedback'))h+=`<div class="fg"><label>Visit Feedback</label><textarea placeholder="How did the visit go?"></textarea></div>`;
  if(fl.includes('interestLevel'))h+=`<div class="fg"><label>Interest Level</label><select><option>High</option><option>Medium</option><option>Low</option></select></div>`;
  if(fl.includes('unitPref'))h+=`<div class="fg"><label>Unit Preference</label><input type="text" placeholder="e.g., 3BHK, Tower B"></div>`;
  if(fl.includes('offer'))h+=`<div class="fg"><label>Offer Discussed</label><textarea placeholder="Pricing, discounts..."></textarea></div>`;
  if(fl.includes('unitNo'))h+=`<div class="fg"><label>Unit No. *</label><input type="text" placeholder="Unit 1204, Tower B"></div>`;
  if(fl.includes('amount'))h+=`<div class="fg"><label>Booking Amount *</label><input type="text" placeholder="₹5,00,000"></div>`;
  if(fl.includes('plan'))h+=`<div class="fg"><label>Payment Plan *</label><select><option>CLP</option><option>Down Payment</option><option>Flexi</option></select></div>`;
  if(fl.includes('reason'))h+=`<div class="fg"><label>Reason</label><textarea placeholder="Why cancelled?"></textarea></div>`;
  c.innerHTML=h?`<div class="cond-fields">${h}</div>`:'';
}

function submitAct(){
  const k=document.getElementById('dispSel').value;
  if(!k){toast('Select a disposition','warn');return;}
  let d=null,cat='';
  for(const[ct,ds]of Object.entries(DISPOSITIONS)){const f=ds.find(x=>x.key===k);if(f){d=f;cat=ct;break;}}
  if(!d)return;
  if(cat==='closure'){showModal(`<div class="m-head"><h3>Confirm Closure</h3><button class="m-close" onclick="closeModal()">×</button></div><div class="m-body" style="text-align:center;padding:24px"><div style="font-size:36px;margin-bottom:8px">⚠️</div><div style="font-size:15px;font-weight:700;margin-bottom:6px">Close this opportunity?</div><div style="font-size:13px;color:var(--text2)">Inactivation reason: <strong>${d.reason}</strong><br>This action cannot be undone.</div></div><div class="m-foot"><button class="btn btn-s" onclick="closeModal()">Cancel</button><button class="btn btn-d" onclick="confirmClose('${d.key}','${d.reason}')">Confirm Closure</button></div>`);return;}
  const ts=d.toStage||selOpp.stage;const tst=d.toStatus||selOpp.status;
  selOpp.stage=ts;selOpp.status=tst;selOpp.lastActivityDate=NOW;
  selOpp.activities.unshift({id:aid++,oppId:selOpp.oppId,type:document.getElementById('actType').value,disposition:d.label,notes:document.getElementById('actNotes').value||'Activity logged',nextFU:null,by:selOpp.assignedRM,at:NOW,cat:cat==='progression'?'progression':'follow-up'});
  toast(`Activity logged. Stage → ${stgInfo(ts).label}. Status → ${tst}.`);render();
}

function confirmClose(key,reason){
  selOpp.stage='closed-lost';selOpp.status='Closed';selOpp.inactivationReason=reason;selOpp.lastActivityDate=NOW;
  selOpp.activities.unshift({id:aid++,oppId:selOpp.oppId,type:'System',disposition:`Closed – ${reason}`,notes:`Opportunity closed. Reason: ${reason}`,nextFU:null,by:selOpp.assignedRM,at:NOW,cat:'closure'});
  closeModal();toast(`Opportunity closed. Reason: ${reason}`,'err');render();
}

function showChurnModal(){
  const o=selOpp;const others=RMS.filter(r=>r.name!==o.assignedRM);
  showModal(`<div class="m-head"><h3>↻ Re-allocate Lead</h3><button class="m-close" onclick="closeModal()">×</button></div>
<div class="m-body">
<div style="background:var(--bg2);padding:10px;border-radius:var(--radius);margin-bottom:12px;font-size:12px">
<strong>${o.contactName}</strong> · ${o.project}<br>
<span style="color:var(--text2)">Current RM: ${o.assignedRM} · Stage: ${stgInfo(o.stage).label} · ${o.daysInStage}d in stage</span>
</div>
<div style="background:var(--warn-light);padding:8px 10px;border-radius:var(--radius);margin-bottom:12px;font-size:11px;color:var(--warn)">
This will close the current opportunity and create a new one assigned to the selected RM. Stage will be preserved.
</div>
<div class="fg"><label>New RM *</label><select id="churnRM"><option value="">Select RM...</option>${others.map(r=>`<option value="${r.name}">${r.name} (${r.team})</option>`).join('')}</select></div>
<div class="fg"><label>Reason *</label><select id="churnReason"><option value="">Select reason...</option>${CHURN_REASONS.map(r=>`<option>${r}</option>`).join('')}</select></div>
<div class="fg"><label>Notes</label><textarea id="churnNotes" placeholder="Optional..."></textarea></div>
</div>
<div class="m-foot"><button class="btn btn-s" onclick="closeModal()">Cancel</button><button class="btn btn-p" onclick="confirmChurn()">Confirm Re-allocation</button></div>`);
}

function confirmChurn(){
  const newRM=document.getElementById('churnRM').value;const reason=document.getElementById('churnReason').value;
  if(!newRM||!reason){toast('Select RM and reason','warn');return;}
  const o=selOpp;const fromRM=o.assignedRM;
  // 1. Close old opp
  o.stage='closed-lost';o.status='Churned Out';o.inactivationReason=`Churned to ${newRM}`;o.lastActivityDate=NOW;
  o.activities.unshift({id:aid++,oppId:o.oppId,type:'System',disposition:'Churned Out',notes:`Re-allocated to ${newRM}. Reason: ${reason}`,nextFU:null,by:'System',at:NOW,cat:'system'});
  // 2. Create new opp
  const contact=contacts.find(c=>c.contactId===o.contactId);
  const project=PROJECTS.find(p=>p.name===o.project);
  const rm=RMS.find(r=>r.name===newRM);
  const prevStage=stgInfo(o.stageTimestamps?Object.keys(o.stageTimestamps).filter(k=>k!=='closed-lost').pop()||'contacted':'contacted');
  const newOpp={
    oppId:`SE-O-${oid++}`,contactId:o.contactId,contactName:o.contactName,
    project:o.project,builder:o.builder,stage:prevStage.key||'contacted',status:'Active',
    inactivationReason:null,leadType:'Churned',parentOppId:o.oppId,
    assignedRM:newRM,rmTeam:rm.team,nextFollowUp:null,churnCount:o.churnCount+1,
    createdDate:NOW,lastActivityDate:NOW,daysInStage:0,daysInPipeline:0,
    channel:o.channel,campaign:o.campaign,adGroup:o.adGroup,keyword:o.keyword,
    utmSource:o.utmSource,utmMedium:o.utmMedium,utmCampaign:o.utmCampaign,utmContent:o.utmContent,
    gclid:o.gclid,fbclid:o.fbclid,landingPage:o.landingPage,
    stageTimestamps:{...o.stageTimestamps},activities:[],ticketSize:o.ticketSize,
  };
  newOpp.activities=[{id:aid++,oppId:newOpp.oppId,type:'System',disposition:'Lead Created (Churned)',notes:`Churned from ${fromRM} (${o.oppId}). Reason: ${reason}. Stage preserved: ${prevStage.label||'Contacted'}`,nextFU:null,by:'System',at:NOW,cat:'system'}];
  opportunities.push(newOpp);
  // 3. Churn log
  churnLogs.push({churnId:`CHN-${chid++}`,origOppId:o.oppId,newOppId:newOpp.oppId,timestamp:NOW,fromRM:fromRM,toRM:newRM,reason,initiatedBy:'Suresh Menon',stageAtChurn:prevStage.key||'contacted',statusAtChurn:o.status,notes:document.getElementById('churnNotes').value,contactName:o.contactName,project:o.project});
  closeModal();selOpp=newOpp;
  toast(`Old opp closed. New opp ${newOpp.oppId} created for ${newRM}. Stage preserved.`);render();
}

// ============================================
// VIEW 5: CHURN CENTER
// ============================================
function churnView(){
  return `
<div class="page-header"><div class="page-header-left"><div class="page-title">Churn Center</div><div class="page-sub">Re-allocation management & analytics</div></div></div>
<div class="tabs"><div class="tab ${churnTab===0?'on':''}" onclick="churnTab=0;render()">Churn Queue</div><div class="tab ${churnTab===1?'on':''}" onclick="churnTab=1;render()">Churn History</div><div class="tab ${churnTab===2?'on':''}" onclick="churnTab=2;render()">Churn Analytics</div></div>
${churnTab===0?churnQueue():churnTab===1?churnHistory():churnAnalytics()}`;
}

function churnQueue(){
  const cands=opportunities.filter(o=>o.stage!=='booked'&&o.stage!=='closed-lost'&&(o.status==='Unresponsive'||(o.nextFollowUp&&o.nextFollowUp<new Date(NOW.getTime()-7*864e5))));
  return `<div class="card"><div class="card-h">Leads Recommended for Re-allocation (${cands.length})</div><div class="card-b np"><div class="tbl-wrap"><table>
<thead><tr><th>Contact</th><th>Project</th><th>Current RM</th><th>Stage</th><th>Status</th><th class="num">Days</th><th>Churns</th><th>Action</th></tr></thead>
<tbody>${cands.map(o=>`<tr><td style="font-weight:600;cursor:pointer;color:var(--accent)" onclick="openOpp('${o.oppId}')">${o.contactName}</td><td>${o.project}</td><td>${o.assignedRM}</td><td><span class="stg ${stgInfo(o.stage).css}">${stgInfo(o.stage).label}</span></td><td><span class="sts ${o.status==='Unresponsive'?'unresponsive':'active'}">${o.status}</span></td><td class="num bad">${o.daysInStage}d</td><td>${o.churnCount>0?`<span class="churn-badge">↻${o.churnCount}</span>`:'0'}</td><td><button class="btn btn-p" style="padding:3px 8px;font-size:10px" onclick="selOpp=opportunities.find(x=>x.oppId==='${o.oppId}');showChurnModal()">Re-allocate</button></td></tr>`).join('')}</tbody></table></div></div></div>`;
}

function churnHistory(){
  const logs=[...churnLogs].sort((a,b)=>b.timestamp-a.timestamp);
  return `<div class="card"><div class="card-h">All Churn Events (${logs.length})</div><div class="card-b np"><div class="tbl-wrap"><table>
<thead><tr><th>Date</th><th>Contact</th><th>Project</th><th>From RM</th><th>To RM</th><th>Reason</th><th>Stage</th><th>Old Opp</th><th>New Opp</th></tr></thead>
<tbody>${logs.map(cl=>`<tr><td style="font-size:11px">${fmtDT(cl.timestamp)}</td><td style="font-weight:500">${cl.contactName}</td><td>${cl.project}</td><td>${cl.fromRM}</td><td style="font-weight:600">${cl.toRM}</td><td>${cl.reason}</td><td><span class="stg ${stgInfo(cl.stageAtChurn).css}">${stgInfo(cl.stageAtChurn).label}</span></td><td style="cursor:pointer;color:var(--accent);font-family:var(--mono);font-size:10px" onclick="openOpp('${cl.origOppId}')">${cl.origOppId}</td><td style="cursor:pointer;color:var(--accent);font-family:var(--mono);font-size:10px" onclick="openOpp('${cl.newOppId}')">${cl.newOppId}</td></tr>`).join('')}</tbody></table></div></div></div>`;
}

function churnAnalytics(){
  const churnedOpps=opportunities.filter(o=>o.leadType==='Churned');
  const churnedBooked=churnedOpps.filter(o=>o.stage==='booked').length;
  const recoveryRate=churnedOpps.length>0?((churnedOpps.filter(o=>['sv-done','booked'].includes(o.stage)).length/churnedOpps.length)*100).toFixed(1):0;
  const bookedAvgChurn=opportunities.filter(o=>o.stage==='booked').reduce((s,o)=>s+o.churnCount,0)/Math.max(1,opportunities.filter(o=>o.stage==='booked').length);
  const lostAvgChurn=opportunities.filter(o=>o.stage==='closed-lost').reduce((s,o)=>s+o.churnCount,0)/Math.max(1,opportunities.filter(o=>o.stage==='closed-lost').length);

  // New vs Churned by RM
  const rmData=RMS.map(r=>{
    const all=opportunities.filter(o=>o.assignedRM===r.name);
    const newB=all.filter(o=>o.leadType==='New'&&o.stage==='booked').length;
    const newT=all.filter(o=>o.leadType==='New').length;
    const chB=all.filter(o=>o.leadType==='Churned'&&o.stage==='booked').length;
    const chT=all.filter(o=>o.leadType==='Churned').length;
    return{name:r.name.split(' ')[0],newConv:newT>0?Math.round(newB/newT*100):0,chConv:chT>0?Math.round(chB/chT*100):0};
  });
  const maxConv=Math.max(...rmData.map(r=>Math.max(r.newConv,r.chConv)),1);

  return `
<div class="kpi-row c4 mb2">
<div class="kpi"><div class="kpi-label">Churned Lead Recovery</div><div class="kpi-val">${recoveryRate}%</div><div class="kpi-sub">reached SV Done or Booked</div></div>
<div class="kpi"><div class="kpi-label">Post-Churn Response</div><div class="kpi-val">${ri(18,35)}m</div><div class="kpi-sub">avg first contact time</div></div>
<div class="kpi"><div class="kpi-label">Avg Churns (Booked)</div><div class="kpi-val">${bookedAvgChurn.toFixed(1)}</div></div>
<div class="kpi"><div class="kpi-label">Avg Churns (Lost)</div><div class="kpi-val">${lostAvgChurn.toFixed(1)}</div></div>
</div>
<div class="card"><div class="card-h">New vs Churned Conversion by RM</div><div class="card-b">
<div class="bar-chart" style="height:200px">${rmData.map(r=>`<div class="bc-item"><div style="display:flex;gap:3px;align-items:flex-end;height:100%;justify-content:flex-end"><div><div class="bc-val">${r.newConv}%</div><div class="bc-bar" style="height:${r.newConv/maxConv*150}px;background:var(--accent);width:18px"></div></div><div><div class="bc-val">${r.chConv}%</div><div class="bc-bar" style="height:${r.chConv/maxConv*150}px;background:var(--purple);width:18px"></div></div></div><div class="bc-lbl">${r.name}</div></div>`).join('')}</div>
<div style="display:flex;gap:16px;margin-top:10px;font-size:10px;justify-content:center"><span style="display:flex;align-items:center;gap:4px"><span style="width:10px;height:10px;border-radius:2px;background:var(--accent)"></span>New Leads</span><span style="display:flex;align-items:center;gap:4px"><span style="width:10px;height:10px;border-radius:2px;background:var(--purple)"></span>Churned Leads</span></div>
</div></div>`;
}

// ============================================
// VIEW 6: REPORTS
// ============================================
function reportsView(){
  const salesTabs=['Funnel Conversion','Lead Aging','RM Performance','Campaign Performance','Channel Attribution','Project P&L','Disposition Analysis'];
  const mktTabs=['Campaign Performance','Channel Attribution','Project P&L','Cohort Analysis','Disposition Analysis','Funnel Conversion','RM Performance'];
  const tabs=role==='marketing'?mktTabs:salesTabs;
  return `
<div class="page-header"><div class="page-header-left"><div class="page-title">Reports</div></div></div>
<div class="tabs">${tabs.map((t,i)=>`<div class="tab ${reportTab===i?'on':''}" onclick="reportTab=${i};render()">${t}</div>`).join('')}</div>
<div>${renderReport(tabs[reportTab])}</div>`;
}

function renderReport(name){
  switch(name){
    case'Campaign Performance':return rptCampaign();
    case'Funnel Conversion':return rptFunnel();
    case'Channel Attribution':return rptChannel();
    case'Project P&L':return rptPnL();
    case'Lead Aging':return rptAging();
    case'RM Performance':return rptRM();
    case'Disposition Analysis':return rptDisposition();
    case'Cohort Analysis':return rptCohort();
    default:return `<div class="card"><div class="card-b" style="text-align:center;padding:40px;color:var(--muted)">${name} report</div></div>`;
  }
}

function rptCampaign(){
  const agg={};campaignData.forEach(d=>{if(!agg[d.campaign])agg[d.campaign]={...d,ags:{}};else{const a=agg[d.campaign];a.spend+=d.spend;a.impressions+=d.impressions;a.clicks+=d.clicks;a.leads+=d.leads;a.qualifiedLeads+=d.qualifiedLeads;a.siteVisits+=d.siteVisits;a.bookings+=d.bookings;}if(d.adGroup&&d.adGroup!=='-')agg[d.campaign].ags[d.adGroup]={...d};});
  const rows=Object.values(agg).sort((a,b)=>b.spend-a.spend).slice(0,18);
  return `<div class="filters"><select><option>All Projects</option>${PROJECTS.map(p=>`<option>${p.name}</option>`).join('')}</select><select><option>All Channels</option>${CHANNELS.map(c=>`<option>${c.label}</option>`).join('')}</select><div class="pill-group"><button class="pill">7d</button><button class="pill on">30d</button><button class="pill">90d</button></div></div>
<div class="card"><div class="card-b np"><div class="tbl-wrap"><table><thead><tr><th></th><th>Campaign</th><th class="num">Spend</th><th class="num">Impr.</th><th class="num">Clicks</th><th class="num">CTR</th><th class="num">Leads</th><th class="num">CPL</th><th class="num">Qual.</th><th class="num">CPQL</th><th class="num">Qual%</th><th class="num">SVs</th><th class="num">Book.</th><th class="num">Cost/AV</th></tr></thead>
<tbody>${rows.map(r=>{const cpl=r.leads>0&&r.spend>0?Math.round(r.spend/r.leads):0;const cpql=r.qualifiedLeads>0&&r.spend>0?Math.round(r.spend/r.qualifiedLeads):0;const ctr=r.impressions>0?((r.clicks/r.impressions)*100).toFixed(2):'0';const qr=r.leads>0?((r.qualifiedLeads/r.leads)*100).toFixed(0):'0';const cav=r.bookings>0&&r.spend>0?Math.round(r.spend/r.bookings):0;const hasAG=Object.keys(r.ags).length>0;
return `<tr class="clickable" onclick="toggleDrill(this)"><td><span class="expand-icon">${hasAG?'▶':''}</span></td><td style="font-weight:600">${r.campaign}</td><td class="num">${fmtC(r.spend)}</td><td class="num">${fmtN(r.impressions)}</td><td class="num">${fmtN(r.clicks)}</td><td class="num">${ctr}%</td><td class="num">${r.leads}</td><td class="num">${fmtC(cpl)}</td><td class="num">${r.qualifiedLeads}</td><td class="num ${cpql>15000?'bad':cpql>0?'good':''}">${fmtC(cpql)}</td><td class="num">${qr}%</td><td class="num">${r.siteVisits}</td><td class="num">${r.bookings}</td><td class="num">${cav>0?fmtC(cav):'—'}</td></tr>
${hasAG?Object.values(r.ags).map(ag=>`<tr class="exp-row"><td></td><td style="padding-left:28px;color:var(--text2)">↳ ${ag.adGroup}</td><td class="num">${fmtC(ag.spend)}</td><td class="num">${fmtN(ag.impressions)}</td><td class="num">${fmtN(ag.clicks)}</td><td class="num">${ag.impressions>0?((ag.clicks/ag.impressions)*100).toFixed(2):'0'}%</td><td class="num">${ag.leads}</td><td class="num">${ag.leads>0?fmtC(Math.round(ag.spend/ag.leads)):'—'}</td><td class="num">${ag.qualifiedLeads}</td><td class="num">${ag.qualifiedLeads>0?fmtC(Math.round(ag.spend/ag.qualifiedLeads)):'—'}</td><td class="num">${ag.leads>0?((ag.qualifiedLeads/ag.leads)*100).toFixed(0):'0'}%</td><td class="num">${ag.siteVisits}</td><td class="num">${ag.bookings}</td><td class="num">${ag.bookings>0?fmtC(Math.round(ag.spend/ag.bookings)):'—'}</td></tr>`).join(''):''}`;}).join('')}</tbody></table></div></div></div>`;
}
function toggleDrill(row){let n=row.nextElementSibling;const ic=row.querySelector('.expand-icon');const exp=ic&&ic.textContent==='▼';while(n&&n.classList.contains('exp-row')){n.classList.toggle('show',!exp);n=n.nextElementSibling;}if(ic&&ic.textContent)ic.textContent=exp?'▶':'▼';}

function rptFunnel(){
  const stages=['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation','booked'];
  const counts=stages.map(s=>opportunities.filter(o=>o.stage===s||(stages.indexOf(o.stage)>stages.indexOf(s)&&o.stage!=='closed-lost')).length);
  const max=Math.max(...counts,1);
  return `<div class="filters"><select><option>All Projects</option></select><select><option>All Types</option><option>New Only</option><option>Churned Only</option></select><div class="pill-group"><button class="pill on">30d</button><button class="pill">90d</button></div></div>
<div class="card mb2"><div class="card-h">Conversion Funnel</div><div class="card-b">${stages.map((s,i)=>{const info=stgInfo(s);const w=Math.max(15,counts[i]/max*100);const conv=i>0&&counts[i-1]>0?((counts[i]/counts[i-1])*100).toFixed(0):'';const drop=i>0&&counts[i-1]>0?(100-counts[i]/counts[i-1]*100).toFixed(0):'';
return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:4px"><div style="width:90px;text-align:right;font-size:11px;font-weight:500;color:var(--text2)">${info.label}</div><div style="width:${w}%;height:28px;background:${info.color};border-radius:3px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:13px;min-width:32px">${counts[i]}</div><div style="width:60px;font-size:10px;color:var(--text2)">${conv?conv+'%':''}</div><div style="width:60px;font-size:10px;color:var(--danger)">${drop?drop+'% drop':''}</div></div>`;}).join('')}</div></div>
<div class="card"><div class="card-h">Data Table</div><div class="card-b np"><table><thead><tr><th>Stage</th><th class="num">Count</th><th class="num">Conv. Rate</th><th class="num">Drop-off</th><th class="num">Cumulative</th></tr></thead><tbody>${stages.map((s,i)=>{const info=stgInfo(s);return `<tr><td><span class="stg ${info.css}">${info.label}</span></td><td class="num">${counts[i]}</td><td class="num">${i>0&&counts[i-1]>0?((counts[i]/counts[i-1])*100).toFixed(1)+'%':'—'}</td><td class="num">${i>0?counts[i-1]-counts[i]:'—'}</td><td class="num">${counts[0]>0?((counts[i]/counts[0])*100).toFixed(1)+'%':'—'}</td></tr>`;}).join('')}</tbody></table></div></div>`;
}

function rptChannel(){
  const byProj={};campaignData.forEach(d=>{const k=`${d.project}__${d.channel}`;if(!byProj[k])byProj[k]={p:d.project,ch:d.channel,spend:0,leads:0,qual:0,svs:0,book:0};const a=byProj[k];a.spend+=d.spend;a.leads+=d.leads;a.qual+=d.qualifiedLeads;a.svs+=d.siteVisits;a.book+=d.bookings;});
  const grouped={};Object.values(byProj).forEach(d=>{if(!grouped[d.p])grouped[d.p]=[];grouped[d.p].push(d);});
  return Object.entries(grouped).map(([proj,chs])=>{
    const best=chs.filter(c=>c.svs>0&&c.spend>0).sort((a,b)=>a.spend/a.svs-b.spend/b.svs)[0];
    return `<div class="card mb2"><div class="card-h"><span>${proj}</span>${best?`<span style="font-size:10px;color:var(--success)">Best CPSV: ${chLabel(best.ch)} (${fmtC(Math.round(best.spend/best.svs))})</span>`:''}</div><div class="card-b np"><table><thead><tr><th>Channel</th><th class="num">Spend</th><th class="num">Leads</th><th class="num">CPL</th><th class="num">Qual.</th><th class="num">CPQL</th><th class="num">Qual%</th><th class="num">SVs</th><th class="num">CPSV</th><th class="num">Book.</th><th class="num">Cost/AV</th></tr></thead><tbody>${chs.sort((a,b)=>b.spend-a.spend).map(c=>{const cpl=c.leads>0&&c.spend>0?Math.round(c.spend/c.leads):0;const cpql=c.qual>0&&c.spend>0?Math.round(c.spend/c.qual):0;const qr=c.leads>0?((c.qual/c.leads)*100).toFixed(0):'0';const cpsv=c.svs>0&&c.spend>0?Math.round(c.spend/c.svs):0;const cav=c.book>0&&c.spend>0?Math.round(c.spend/c.book):0;const isBest=best&&c.ch===best.ch;return `<tr style="${isBest?'background:var(--success-light)':''}"><td><span class="ch-badge ${chCls(c.ch)}">${chLabel(c.ch)}</span></td><td class="num">${fmtC(c.spend)}</td><td class="num">${c.leads}</td><td class="num">${fmtC(cpl)}</td><td class="num">${c.qual}</td><td class="num ${cpql>15000?'bad':cpql>0?'good':''}">${fmtC(cpql)}</td><td class="num">${qr}%</td><td class="num">${c.svs}</td><td class="num">${fmtC(cpsv)}</td><td class="num">${c.book}</td><td class="num">${cav>0?fmtC(cav):'—'}</td></tr>`;}).join('')}</tbody></table></div></div>`;
  }).join('');
}

function rptPnL(){return mktDash().split('Project P&L Summary')[1]?`<div class="card"><div class="card-h">Project P&L Summary</div>`+mktDash().split('Project P&L Summary</div>')[1].split('</div></div></div>').slice(0,1).join('')+'</div></div></div>':'<div class="card"><div class="card-b">See Marketing Dashboard for P&L</div></div>';}

function rptAging(){
  const activeStages=['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation'];
  const sla={'new-lead':1,contacted:5,qualified:7,'sv-scheduled':3,'sv-done':5,negotiation:10};
  return activeStages.map(s=>{const opps=opportunities.filter(o=>o.stage===s).sort((a,b)=>b.daysInStage-a.daysInStage);const info=stgInfo(s);const sl=sla[s];
  return `<div class="card mb"><div class="card-h"><span class="stg ${info.css}">${info.label}</span> — ${opps.length} leads (SLA: ${sl}d)</div><div class="card-b np"><table><thead><tr><th>Contact</th><th>Project</th><th>RM</th><th>Status</th><th>Type</th><th class="num">Days</th><th>Last Activity</th><th>Next FU</th><th>Alert</th></tr></thead><tbody>${opps.map(o=>{const al=o.daysInStage>sl?'critical':o.daysInStage>sl*.7?'warning':'healthy';const emoji=al==='critical'?'🔴':al==='warning'?'🟠':'🟢';return `<tr class="clickable" onclick="openOpp('${o.oppId}')"><td style="font-weight:500">${o.contactName}</td><td>${o.project}</td><td>${o.assignedRM}</td><td><span class="sts ${o.status==='Active'?'active':o.status==='Follow-up Scheduled'?'follow-up':'unresponsive'}">${o.status}</span></td><td><span class="type-badge ${o.leadType.toLowerCase()}">${o.leadType}</span></td><td class="num ${al==='critical'?'bad':al==='warning'?'':''}">${o.daysInStage}d</td><td style="font-size:11px">${fmtD(o.lastActivityDate)}</td><td style="font-size:11px;${o.nextFollowUp&&o.nextFollowUp<NOW?'color:var(--danger);font-weight:600':''}">${o.nextFollowUp?fmtD(o.nextFollowUp):'—'}</td><td>${emoji}</td></tr>`;}).join('')}</tbody></table></div></div>`;}).join('');
}

function rptRM(){
  return `<div class="filters"><div class="pill-group"><button class="pill on">Combined</button><button class="pill">New Only</button><button class="pill">Churned Only</button></div></div>
<div class="insight mb2"><strong>Churned Lead Effectiveness</strong>${(()=>{const newAll=opportunities.filter(o=>o.leadType==='New');const newB=newAll.filter(o=>o.stage==='booked').length;const chAll=opportunities.filter(o=>o.leadType==='Churned');const chB=chAll.filter(o=>o.stage==='booked').length;return `${newAll.length>0?Math.round(newB/newAll.length*100):0}% of new leads convert vs ${chAll.length>0?Math.round(chB/chAll.length*100):0}% of churned leads.`;})()}</div>
<div class="card"><div class="card-b np"><div class="tbl-wrap"><table><thead><tr><th>RM</th><th>Team</th><th class="num">Active</th><th class="num">New</th><th class="num">Churned</th><th class="num">Contacted</th><th class="num">Avg Resp.</th><th class="num">FU</th><th class="num">SV Done</th><th class="num">Book.</th><th class="num">Conv%</th><th>Hygiene</th><th class="num">Churn%</th><th>Trend</th></tr></thead>
<tbody>${rmPerf.map(r=>{const hc=r.hygieneScore>=80?'var(--success)':r.hygieneScore>=60?'var(--warn)':'var(--danger)';return `<tr><td style="font-weight:600">${r.name}</td><td>${r.team}</td><td class="num">${r.activeLeads}</td><td class="num">${r.newLeads}</td><td class="num">${r.churnedLeads}</td><td class="num">${r.contacted7d}</td><td class="num">${r.avgResponse}m</td><td class="num">${r.fuCompleted}/${r.fuDue}</td><td class="num">${r.svDone7d}</td><td class="num ${r.bookedCount>0?'good':''}">${r.bookedCount}</td><td class="num">${r.convRate}%</td><td><div class="hyg"><div class="hyg-fill" style="width:${r.hygieneScore}%;background:${hc}"></div></div><span style="font-size:10px;font-weight:600;color:${hc}">${r.hygieneScore}%</span></td><td class="num ${parseFloat(r.churnRate)>15?'bad':''}">${r.churnRate}%</td><td><div class="spark">${r.weeklyBookings.map(b=>`<div class="spark-b" style="height:${Math.max(3,b*6)}px"></div>`).join('')}</div></td></tr>`;}).join('')}</tbody></table></div></div></div>`;
}

function rptDisposition(){
  const closureDisps=DISPOSITIONS.closure.map(d=>d.label);const projNames=PROJECTS.map(p=>p.name.split(' ').slice(0,2).join(' '));
  const heat={};closureDisps.forEach(d=>{heat[d]={};projNames.forEach(p=>{heat[d][p]=ri(0,20);});});const mx=Math.max(...Object.values(heat).flatMap(d=>Object.values(d)),1);
  return `<div class="card mb2"><div class="card-h">Disposition Heatmap (Closure Reasons × Projects)</div><div class="card-b np"><div class="tbl-wrap"><table><thead><tr><th>Disposition</th>${projNames.map(p=>`<th style="font-size:9px;max-width:80px;white-space:normal">${p}</th>`).join('')}<th class="num">Total</th></tr></thead>
<tbody>${closureDisps.map(d=>{const total=projNames.reduce((s,p)=>s+heat[d][p],0);return `<tr><td style="font-weight:500;font-size:11px">${d}</td>${projNames.map(p=>{const v=heat[d][p];const lv=Math.min(5,Math.ceil(v/mx*5));const bg=v===0?'transparent':lv<=2?'var(--danger-light)':lv<=3?'#FECACA':lv<=4?'#FCA5A5':'#F87171';const col=lv>=4?'#fff':'var(--text)';return `<td class="num" style="background:${bg};color:${col};font-weight:600">${v}</td>`;}).join('')}<td class="num" style="font-weight:700">${total}</td></tr>`;}).join('')}</tbody></table></div></div></div>
<div class="insight"><strong>Insight</strong>Budget Mismatch and Not Interested dominate closure reasons across projects. Consider tightening audience targeting on high-CPL channels.</div>`;
}

function rptCohort(){
  const cohorts=[];for(let w=0;w<8;w++){const leads=ri(30,60);const c=Math.round(leads*(.6+Math.random()*.25));const q=Math.round(c*(.35+Math.random()*.2));const sv=Math.round(q*(.4+Math.random()*.25));const b=Math.round(sv*(.1+Math.random()*.15));const sp=ri(200000,600000);cohorts.push({wk:`W${8-w}`,leads,c,q,sv,b,cpql:q>0?Math.round(sp/q):0,cpsv:sv>0?Math.round(sp/sv):0});}cohorts.reverse();
  return `<div class="card"><div class="card-h">Weekly Cohort Tracker (New Leads Only)</div><div class="card-b np"><table><thead><tr><th>Cohort</th><th class="num">Leads</th><th class="num">Contacted</th><th class="num">Qualified</th><th class="num">SV Done</th><th class="num">Booked</th><th class="num">CPQL</th><th class="num">CPSV</th></tr></thead><tbody>${cohorts.map(c=>`<tr><td style="font-weight:600">${c.wk}</td><td class="num">${c.leads}</td><td class="num ${c.c/c.leads>.7?'cohort-good':'cohort-bad'}">${c.c} (${Math.round(c.c/c.leads*100)}%)</td><td class="num ${c.q/Math.max(1,c.c)>.3?'cohort-good':'cohort-bad'}">${c.q} (${Math.round(c.q/Math.max(1,c.c)*100)}%)</td><td class="num">${c.sv} (${Math.round(c.sv/Math.max(1,c.q)*100)}%)</td><td class="num ${c.b>0?'cohort-good':''}">${c.b}</td><td class="num">${fmtC(c.cpql)}</td><td class="num">${fmtC(c.cpsv)}</td></tr>`).join('')}</tbody></table></div></div>`;
}

// ============================================
// VIEW 7: TEAM PERFORMANCE
// ============================================
function teamView(){
  const totalBook=rmPerf.reduce((s,r)=>s+r.bookedCount,0);const totalRev=rmPerf.reduce((s,r)=>s+r.bookedRevenue,0);
  const leaderboard=[...rmPerf].sort((a,b)=>b.bookedCount-a.bookedCount||b.bookedRevenue-a.bookedRevenue);
  const heatCells=Array.from({length:60},(_,i)=>({val:ri(5,65),date:fmtD(new Date(NOW.getTime()-(60-i)*864e5))}));const maxH=Math.max(...heatCells.map(c=>c.val));
  const teams=['Team Alpha','Team Beta','Team Gamma'];
  const stages=['New Lead','Contacted','Qualified','SV Sched.','SV Done','Negotiation','Booked'];
  const stageKeys=['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation','booked'];
  const colors=['#9CA3AF','#2563EB','#0D9488','#0F766E','#059669','#047857','#065F46'];
  const teamFunnels=teams.map(t=>{const to=opportunities.filter(o=>o.rmTeam===t);return{team:t,counts:stageKeys.map(s=>to.filter(o=>o.stage===s||(stageKeys.indexOf(o.stage)>stageKeys.indexOf(s)&&o.stage!=='closed-lost')).length)};});
  const maxF=Math.max(...teamFunnels.flatMap(t=>t.counts),1);

  return `
<div class="page-header"><div class="page-header-left"><div class="page-title">Team Performance</div><div class="page-sub">Leadership dashboard — 30-day overview</div></div></div>
<div class="kpi-row c4 mb2">
<div class="kpi"><div class="kpi-label">Bookings (30d)</div><div class="kpi-val">${totalBook}</div><div class="kpi-sub">${fmtC(totalRev)}</div></div>
<div class="kpi"><div class="kpi-label">Avg Cycle Time</div><div class="kpi-val">${ri(28,52)}d</div><div class="kpi-sub up">↓ 3d vs last month</div></div>
<div class="kpi"><div class="kpi-label">Qualification Rate</div><div class="kpi-val">${((opportunities.filter(o=>['qualified','sv-scheduled','sv-done','negotiation','booked'].includes(o.stage)).length/opportunities.length)*100).toFixed(1)}%</div><div class="kpi-sub up">↑ 2.1%</div></div>
<div class="kpi"><div class="kpi-label">SV Conv. Rate</div><div class="kpi-val">${((opportunities.filter(o=>['sv-done','negotiation','booked'].includes(o.stage)).length/Math.max(1,opportunities.filter(o=>['sv-scheduled','sv-done','negotiation','booked'].includes(o.stage)).length))*100).toFixed(1)}%</div><div class="kpi-sub flat">→ Flat</div></div>
</div>

<div class="g2 mb2">
<div class="card"><div class="card-h">RM Leaderboard — Bookings (30d)</div><div class="card-b np"><table><thead><tr><th>Rank</th><th>RM</th><th class="num">Book.</th><th class="num">Revenue</th><th class="num">SVs</th><th class="num">Response</th><th class="num">Conv%</th></tr></thead>
<tbody>${leaderboard.map((r,i)=>`<tr><td>${i<3?`<span class="lb-rank ${['g','s','b'][i]}">${i+1}</span>`:`<span style="font-weight:600;color:var(--muted)">${i+1}</span>`}</td><td><div style="font-weight:600">${r.name}</div><div style="font-size:10px;color:var(--muted)">${r.team}</div></td><td class="num good" style="font-size:16px">${r.bookedCount}</td><td class="num">${fmtC(r.bookedRevenue)}</td><td class="num">${r.svDone7d}</td><td class="num">${r.avgResponse}m</td><td class="num">${r.convRate}%</td></tr>`).join('')}</tbody></table></div></div>

<div class="card"><div class="card-h">Team Activity Heatmap (60 days)</div><div class="card-b">
<div class="heatmap">${heatCells.map(c=>`<div class="hm-cell" style="background:rgba(37,99,235,${(.1+c.val/maxH*.9).toFixed(2)})" title="${c.date}: ${c.val}"></div>`).join('')}</div>
<div style="display:flex;align-items:center;gap:6px;margin-top:8px;font-size:10px;color:var(--muted)"><span>Less</span>${[.1,.3,.5,.7,.9].map(i=>`<div style="width:12px;height:12px;border-radius:2px;background:rgba(37,99,235,${i})"></div>`).join('')}<span>More</span></div>
</div></div></div>

<div class="card"><div class="card-h">Conversion Funnel Comparison by Team</div><div class="card-b">
<div style="display:flex;gap:24px">${teamFunnels.map(tf=>`<div style="flex:1"><div style="text-align:center;font-size:12px;font-weight:600;margin-bottom:10px">${tf.team}</div><div class="v-funnel">${stages.map((s,i)=>`<div class="vf-step"><div class="vf-lbl">${s}</div><div class="vf-bar" style="width:${Math.max(10,tf.counts[i]/maxF*100)}%;background:${colors[i]}">${tf.counts[i]}</div></div>`).join('')}</div></div>`).join('')}</div>
</div></div>`;
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded',init);
