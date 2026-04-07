// ============================================
// STAR ESTATES CRM v2 — DATA MODEL
// Contact-Opportunity architecture
// ============================================

const PROJECTS=[
  {name:'Prestige Lakeside Habitat',builder:'Prestige',location:'Varthur, Bangalore',ticketMin:12000000,ticketMax:25000000},
  {name:'Sobha Dream Acres',builder:'Sobha',location:'Panathur, Bangalore',ticketMin:8000000,ticketMax:15000000},
  {name:'Godrej Splendour',builder:'Godrej',location:'Whitefield, Bangalore',ticketMin:10000000,ticketMax:18000000},
  {name:'Purva Atmosphere',builder:'Puravankara',location:'Thanisandra, Bangalore',ticketMin:9000000,ticketMax:16000000},
  {name:'Brigade El Dorado',builder:'Brigade',location:'Bagalur, Bangalore',ticketMin:6000000,ticketMax:12000000},
  {name:'Prestige City',builder:'Prestige',location:'Sarjapur Road, Bangalore',ticketMin:15000000,ticketMax:30000000},
  {name:'Sobha Windsor',builder:'Sobha',location:'Whitefield, Bangalore',ticketMin:20000000,ticketMax:40000000},
];

const RMS=[
  {name:'Rajesh Kumar',team:'Team Alpha'},{name:'Priya Sharma',team:'Team Alpha'},{name:'Amit Patel',team:'Team Alpha'},
  {name:'Sneha Reddy',team:'Team Beta'},{name:'Vikram Singh',team:'Team Beta'},{name:'Deepika Nair',team:'Team Beta'},
  {name:'Arjun Mehta',team:'Team Gamma'},{name:'Kavitha Rao',team:'Team Gamma'},
];

const CHANNELS=[
  {key:'google_search',label:'Google Search',cls:'google'},
  {key:'google_display',label:'Google Display',cls:'google'},
  {key:'google_demandgen',label:'Google DemandGen',cls:'google'},
  {key:'google_pmax',label:'Google PMax',cls:'google'},
  {key:'meta_lead',label:'Meta Lead',cls:'meta'},
  {key:'meta_conversion',label:'Meta Conv.',cls:'meta'},
  {key:'meta_retargeting',label:'Meta Retarget',cls:'meta'},
  {key:'organic_walkin',label:'Walk-in',cls:'organic'},
  {key:'referral',label:'Referral',cls:'referral'},
  {key:'builder_direct',label:'Builder Direct',cls:'builder'},
];

const STAGES=[
  {key:'new-lead',label:'New Lead',color:'#9CA3AF',css:'new-lead',ord:1},
  {key:'contacted',label:'Contacted',color:'#2563EB',css:'contacted',ord:2},
  {key:'qualified',label:'Qualified',color:'#0D9488',css:'qualified',ord:3},
  {key:'sv-scheduled',label:'SV Scheduled',color:'#0F766E',css:'sv-scheduled',ord:4},
  {key:'sv-done',label:'SV Done',color:'#059669',css:'sv-done',ord:5},
  {key:'negotiation',label:'Negotiation',color:'#047857',css:'negotiation',ord:6},
  {key:'booked',label:'Booked',color:'#065F46',css:'booked',ord:7},
  {key:'closed-lost',label:'Closed–Lost',color:'#DC2626',css:'closed-lost',ord:8},
];

const BUDGETS=['< ₹50L','₹50L–1Cr','₹1–1.5Cr','₹1.5–2Cr','₹2–3Cr','₹3–5Cr','₹5Cr+'];
const TIMELINES=['Immediate (0–3 months)','3–6 months','6–12 months','12+ months'];
const CHURN_REASONS=['RM Not Following Up','RM Capacity Exceeded','Prospect Requested Different RM','Team / Shift Rebalancing','RM Exit / Long Leave','Escalation to Senior RM','Project Specialist Routing','Auto-Churn (System)'];

const DISPOSITIONS={
  progression:[
    {key:'connected-interested',label:'Connected – Interested',toStage:'contacted',toStatus:'Active',from:['new-lead','contacted'],fields:['notes']},
    {key:'qualified',label:'Qualified',toStage:'qualified',toStatus:'Active',from:['contacted','new-lead'],fields:['budget','timeline']},
    {key:'sv-scheduled',label:'Site Visit Scheduled',toStage:'sv-scheduled',toStatus:'Follow-up Scheduled',from:['qualified','contacted','sv-done','negotiation'],fields:['visitDate','visitTime']},
    {key:'sv-completed',label:'Site Visit Completed',toStage:'sv-done',toStatus:'Active',from:['sv-scheduled'],fields:['feedback','interestLevel']},
    {key:'negotiation-started',label:'Negotiation Started',toStage:'negotiation',toStatus:'Active',from:['sv-done'],fields:['unitPref','offer']},
    {key:'booked',label:'Booked',toStage:'booked',toStatus:'Booked',from:['negotiation'],fields:['unitNo','amount','plan']},
  ],
  followUp:[
    {key:'follow-up-required',label:'Follow-up Required',toStage:null,toStatus:'Follow-up Scheduled',from:['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation'],fields:['nextFU']},
    {key:'not-answered',label:'Not Answered',toStage:null,toStatus:'Active',from:['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation'],fields:[]},
    {key:'switched-off',label:'Switched Off / Unreachable',toStage:null,toStatus:'Active',from:['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation'],fields:[]},
    {key:'busy-call-later',label:'Busy / Call Later',toStage:null,toStatus:'Follow-up Scheduled',from:['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation'],fields:['nextFU']},
    {key:'sv-no-show',label:'Site Visit No-Show',toStage:'qualified',toStatus:'Active',from:['sv-scheduled'],fields:[]},
    {key:'sv-cancelled',label:'Site Visit Cancelled',toStage:'qualified',toStatus:'Follow-up Scheduled',from:['sv-scheduled'],fields:['nextFU','reason']},
  ],
  closure:[
    {key:'not-interested',label:'Not Interested',reason:'Not Interested',from:['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation']},
    {key:'budget-mismatch',label:'Budget Mismatch',reason:'Budget Mismatch',from:['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation']},
    {key:'location-not-preferred',label:'Location Not Preferred',reason:'Location Mismatch',from:['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation']},
    {key:'bought-elsewhere',label:'Bought Elsewhere',reason:'Lost to Competitor',from:['qualified','sv-scheduled','sv-done','negotiation']},
    {key:'bought-same-direct',label:'Bought Same Project – Direct',reason:'Channel Leakage',from:['qualified','sv-scheduled','sv-done','negotiation']},
    {key:'timeline-12plus',label:'Timeline >12 Months',reason:'Long Timeline',from:['new-lead','contacted','qualified']},
    {key:'loan-financial',label:'Loan / Financial Issue',reason:'Financial Issue',from:['qualified','sv-done','negotiation']},
    {key:'not-genuine',label:'Not Genuine / Spam',reason:'Not Genuine',from:['new-lead','contacted']},
    {key:'wrong-number',label:'Wrong Number',reason:'Invalid Contact',from:['new-lead','contacted']},
    {key:'dnd',label:'DND Requested',reason:'DND',from:['new-lead','contacted','qualified']},
    {key:'duplicate',label:'Duplicate',reason:'Duplicate',from:['new-lead']},
  ]
};

// Helpers
const NOW=new Date(2026,2,26);
function ri(a,b){return Math.floor(Math.random()*(b-a+1))+a;}
function rItem(a){return a[Math.floor(Math.random()*a.length)];}
function rDate(s,e){return new Date(s.getTime()+Math.random()*(e.getTime()-s.getTime()));}
const MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function fmtD(d){return `${d.getDate().toString().padStart(2,'0')} ${MO[d.getMonth()]} ${d.getFullYear()}`;}
function fmtDT(d){return `${fmtD(d)} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;}
function fmtC(n){if(n>=10000000)return `₹${(n/10000000).toFixed(1)} Cr`;if(n>=100000)return `₹${(n/100000).toFixed(0)}L`;return `₹${n.toLocaleString('en-IN')}`;}
function fmtN(n){return n.toLocaleString('en-IN');}
function stgInfo(k){return STAGES.find(s=>s.key===k)||STAGES[0];}
function chLabel(k){const c=CHANNELS.find(x=>x.key===k);return c?c.label:k;}
function chCls(k){const c=CHANNELS.find(x=>x.key===k);return c?c.cls:'organic';}
function genPhone(){return `+91 ${ri(70,99)}${ri(100,999)} ${ri(10000,99999)}`;}

const FIRST=['Ramesh','Priya','Vikram','Anita','Suresh','Meena','Rajiv','Kavita','Ajay','Neha','Sanjay','Pooja','Arun','Divya','Kiran','Ritu','Manoj','Swati','Deepak','Anjali','Venkat','Lakshmi','Harsh','Nandini','Gaurav','Smitha','Rohit','Jyoti','Nikhil','Padma','Sachin','Asha','Vivek','Shreya','Prakash','Bhavna','Ashok','Sunita','Mohan','Geeta','Naveen','Trupti','Siddharth','Pallavi','Yogesh','Aparna','Dinesh','Madhuri'];
const LAST=['Sharma','Verma','Gupta','Patel','Reddy','Nair','Iyer','Mehta','Singh','Kumar','Rao','Joshi','Desai','Chatterjee','Menon','Bhat','Pillai','Hegde','Shetty','Kulkarni','Krishnamurthy','Malhotra','Kapoor','Agarwal','Banerjee'];
const LOCALITIES=['Whitefield','Marathahalli','Sarjapur Road','Electronic City','HSR Layout','Koramangala','Indiranagar','Hebbal','Yelahanka','Thanisandra','Varthur','Bellandur','Panathur','Bagalur','JP Nagar','Bannerghatta Road'];
const CAMPAIGNS={google_search:['PL_Search_Brand','SDA_Search_Generic','GS_Whitefield_2BHK','PC_Sarjapur_Search','BED_Budget_Search'],google_demandgen:['PL_DemandGen_Q1','SDA_DemandGen_Video','GS_DemandGen_Lifestyle'],google_display:['PL_Display_Retarget','SDA_Display_InMarket'],google_pmax:['PL_PMax_All','SDA_PMax_Leads'],meta_lead:['PL_Meta_LeadGen','SDA_Meta_LeadGen','GS_Meta_LeadGen','PA_Meta_LeadGen','BED_Meta_LeadGen'],meta_conversion:['PL_Meta_Conv','SDA_Meta_Conv','PC_Meta_Conv'],meta_retargeting:['PL_Meta_Retarget'],referral:['Referral'],organic_walkin:['Walk-in'],builder_direct:['Builder Pipeline']};
const ADGROUPS=['Brand Terms','Generic - 2BHK','Generic - 3BHK','Location Based','Budget Based','Lifestyle'];
const KEYWORDS=['prestige lakeside habitat price','2 bhk whitefield bangalore','premium apartments bangalore','sobha dream acres review','flats in sarjapur road','godrej splendour price'];

// ============================================
// GENERATE DATA
// ============================================
let cid=10001,oid=10001,aid=1,chid=1;

// Contacts
const contacts=[];
const opportunities=[];
const churnLogs=[];

function genContacts(n){
  for(let i=0;i<n;i++){
    const fn=rItem(FIRST),ln=rItem(LAST);
    contacts.push({
      contactId:`SE-C-${cid++}`,name:`${fn} ${ln}`,
      phone:genPhone(),email:`${fn.toLowerCase()}.${ln.toLowerCase()}@${rItem(['gmail.com','yahoo.com','outlook.com','hotmail.com'])}`,
      city:'Bangalore',locality:rItem(LOCALITIES),budget:rItem(BUDGETS),timeline:rItem(TIMELINES),
      source:rItem(CHANNELS).key,createdDate:rDate(new Date(2025,10,1),new Date(2026,2,20)),
    });
  }
}
genContacts(45);

function makeOpp(contact,project,stage,rm,opts={}){
  const ch=opts.channel||rItem(CHANNELS).key;
  const isGoogle=ch.startsWith('google'),isMeta=ch.startsWith('meta');
  const camp=rItem(CAMPAIGNS[ch]||['Direct']);
  const created=opts.created||rDate(new Date(2026,0,5),new Date(2026,2,22));
  const dip=Math.floor((NOW-created)/(864e5));
  const dis=ri(1,Math.min(12,dip));
  let status=opts.status||rItem(['Active','Active','Follow-up Scheduled']);
  if(opts.unresponsive)status='Unresponsive';
  if(stage==='booked')status='Booked';
  if(stage==='closed-lost')status=opts.closedStatus||'Closed';
  const nextFU=(status==='Follow-up Scheduled'&&stage!=='booked'&&stage!=='closed-lost')?rDate(new Date(2026,2,24),new Date(2026,2,30)):((stage!=='booked'&&stage!=='closed-lost'&&Math.random()<.3)?rDate(new Date(2026,2,22),new Date(2026,2,28)):null);
  const lastAct=rDate(new Date(2026,2,18),NOW);
  const stageTs={};
  let rd=new Date(created);
  const so=['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation','booked','closed-lost'];
  const si=so.indexOf(stage);
  for(let j=0;j<=si&&j<so.length;j++){
    if(so[j]==='closed-lost'&&stage!=='closed-lost')continue;
    stageTs[so[j]]=new Date(rd);
    rd=new Date(rd.getTime()+ri(1,3)*864e5);
  }
  const o={
    oppId:`SE-O-${oid++}`,contactId:contact.contactId,contactName:contact.name,
    project:project.name,builder:project.builder,stage,status,
    inactivationReason:opts.inactivationReason||null,
    leadType:opts.leadType||'New',parentOppId:opts.parentOppId||null,
    assignedRM:rm.name,rmTeam:rm.team,nextFollowUp:nextFU,
    churnCount:opts.churnCount||0,createdDate:created,lastActivityDate:lastAct,
    daysInStage:dis,daysInPipeline:dip,
    channel:ch,campaign:camp,
    adGroup:isGoogle?rItem(ADGROUPS):null,keyword:ch==='google_search'?rItem(KEYWORDS):null,
    utmSource:isGoogle?'google':(isMeta?'facebook':(ch==='referral'?'referral':'direct')),
    utmMedium:isGoogle?'cpc':(isMeta?'paid_social':(ch==='referral'?'referral':'none')),
    utmCampaign:camp,utmContent:(isGoogle||isMeta)?rItem(['variant_a','variant_b','control','hero_image']):null,
    gclid:isGoogle?`Cj0KCQi${Math.random().toString(36).substr(2,10)}`:null,
    fbclid:isMeta?`fb.1.${Date.now()}.${Math.random().toString(36).substr(2,10)}`:null,
    landingPage:`https://starestates.in/${project.name.toLowerCase().replace(/\s+/g,'-')}`,
    stageTimestamps:stageTs,
    activities:[],
    ticketSize:(project.ticketMin+project.ticketMax)/2,
  };
  // Generate activities
  o.activities=genActivities(o);
  opportunities.push(o);
  return o;
}

function genActivities(o){
  const acts=[];
  const so=['new-lead','contacted','qualified','sv-scheduled','sv-done','negotiation','booked'];
  const si=so.indexOf(o.stage);
  let rd=new Date(o.createdDate);
  acts.push({id:aid++,oppId:o.oppId,type:'System',disposition:'Lead Created',notes:o.leadType==='Churned'?`Churned opportunity created from ${o.parentOppId}`:'Lead captured from marketing campaign',nextFU:null,by:'System',at:new Date(rd),cat:'system'});
  if(si>=1){rd=new Date(rd.getTime()+ri(30,180)*6e4);acts.push({id:aid++,oppId:o.oppId,type:'Call',disposition:'Connected – Interested',notes:rItem(['Prospect interested in 2BHK options','Asked about pricing','Wants brochure']),nextFU:null,by:o.assignedRM,at:new Date(rd),cat:'progression'});}
  if(si>=2){rd=new Date(rd.getTime()+ri(1,3)*864e5);acts.push({id:aid++,oppId:o.oppId,type:'Call',disposition:'Qualified',notes:rItem(['Budget confirmed ₹1.2Cr, timeline 3 months','Pre-approved loan, ready to invest']),nextFU:null,by:o.assignedRM,at:new Date(rd),cat:'progression'});}
  if(si>=3){rd=new Date(rd.getTime()+ri(1,2)*864e5);acts.push({id:aid++,oppId:o.oppId,type:'Call',disposition:'Site Visit Scheduled',notes:'Visit confirmed for Saturday 10 AM',nextFU:new Date(rd.getTime()+2*864e5),by:o.assignedRM,at:new Date(rd),cat:'progression'});}
  if(si>=4){rd=new Date(rd.getTime()+ri(1,3)*864e5);acts.push({id:aid++,oppId:o.oppId,type:'Site Visit',disposition:'Site Visit Completed',notes:rItem(['Loved 3BHK model flat, interested in Tower B','Positive feedback on amenities']),nextFU:null,by:o.assignedRM,at:new Date(rd),cat:'progression'});}
  if(si>=5){rd=new Date(rd.getTime()+ri(1,2)*864e5);acts.push({id:aid++,oppId:o.oppId,type:'Meeting',disposition:'Negotiation Started',notes:rItem(['Discussing Unit 1204, asking for 2% discount','Comparing with competitor offer']),nextFU:null,by:o.assignedRM,at:new Date(rd),cat:'progression'});}
  if(si>=6){rd=new Date(rd.getTime()+ri(1,3)*864e5);acts.push({id:aid++,oppId:o.oppId,type:'Meeting',disposition:'Booked',notes:rItem(['Token ₹5L received. Unit 1204 confirmed','EOI signed. Unit 803 blocked']),nextFU:null,by:o.assignedRM,at:new Date(rd),cat:'progression'});}
  if(o.stage==='closed-lost'){acts.push({id:aid++,oppId:o.oppId,type:'Call',disposition:rItem(['Not Interested','Budget Mismatch','Bought Elsewhere','Not Genuine / Spam','Wrong Number']),notes:'Opportunity closed',nextFU:null,by:o.assignedRM,at:new Date(o.lastActivityDate),cat:'closure'});}
  // Extra follow-up activities
  if(si>=1&&o.stage!=='closed-lost'){
    for(let i=0;i<ri(1,3);i++){
      acts.push({id:aid++,oppId:o.oppId,type:rItem(['Call','WhatsApp','Email']),disposition:rItem(['Follow-up Required','Not Answered','Busy / Call Later']),notes:rItem(['No answer, will try later','Sent brochure via WhatsApp','Busy, call back at 6 PM']),nextFU:rDate(o.createdDate,o.lastActivityDate),by:o.assignedRM,at:rDate(o.createdDate,o.lastActivityDate),cat:'follow-up'});
    }
  }
  if(o.status==='Unresponsive'){
    for(let i=0;i<3;i++){
      acts.push({id:aid++,oppId:o.oppId,type:'Call',disposition:'Not Answered',notes:`Attempt ${i+1} - No response`,nextFU:null,by:o.assignedRM,at:new Date(o.lastActivityDate.getTime()-(3-i)*864e5),cat:'follow-up'});
    }
    acts.push({id:aid++,oppId:o.oppId,type:'System',disposition:'Auto-Unresponsive',notes:'3+ consecutive no-contact. Status → Unresponsive.',nextFU:null,by:'System',at:o.lastActivityDate,cat:'system'});
  }
  acts.sort((a,b)=>b.at-a.at);
  return acts;
}

// Distribution: ~30% New/Contacted, ~25% Qual/SV, ~15% SVDone/Nego, ~5% Booked, ~25% Lost
const stgDist=[
  {stage:'new-lead',n:8},{stage:'contacted',n:7},{stage:'qualified',n:6},{stage:'sv-scheduled',n:5},
  {stage:'sv-done',n:4},{stage:'negotiation',n:3},{stage:'booked',n:3},{stage:'closed-lost',n:12},
];

// Create primary opportunities
stgDist.forEach(({stage,n})=>{
  for(let i=0;i<n;i++){
    const contact=contacts[ri(0,contacts.length-1)];
    const project=rItem(PROJECTS);
    const rm=rItem(RMS);
    const unr=stage!=='booked'&&stage!=='closed-lost'&&Math.random()<.08;
    const reasons=['Not Interested','Budget Mismatch','Location Mismatch','Lost to Competitor','Channel Leakage','Long Timeline','Financial Issue','Not Genuine','Invalid Contact','DND','Duplicate'];
    makeOpp(contact,project,stage,rm,{
      unresponsive:unr,
      inactivationReason:stage==='closed-lost'?rItem(reasons):null,
    });
  }
});

// Create churned opportunities (~15% = ~8-10 opps)
// For some, create a parent "closed-lost (churned)" opp + child "churned" opp
for(let i=0;i<9;i++){
  const contact=contacts[ri(0,contacts.length-1)];
  const project=rItem(PROJECTS);
  const oldRM=rItem(RMS);
  const newRM=rItem(RMS.filter(r=>r.name!==oldRM.name));
  const parentStage=rItem(['contacted','qualified','sv-scheduled','sv-done']);
  const parentCreated=rDate(new Date(2026,0,1),new Date(2026,2,10));
  const ch=rItem(CHANNELS).key;

  // Parent opp (churned out → closed-lost)
  const parentOpp=makeOpp(contact,project,'closed-lost',oldRM,{
    channel:ch,created:parentCreated,
    inactivationReason:`Churned to ${newRM.name}`,
    closedStatus:'Churned Out',
  });
  // Add churn system activity to parent
  parentOpp.activities.unshift({id:aid++,oppId:parentOpp.oppId,type:'System',disposition:'Churned Out',notes:`Re-allocated to ${newRM.name}. Reason: ${rItem(CHURN_REASONS)}`,nextFU:null,by:'System',at:rDate(new Date(2026,2,10),new Date(2026,2,22)),cat:'system'});

  // Child opp (churned in)
  const childCreated=new Date(parentOpp.activities[0].at.getTime()+ri(1,60)*6e4);
  const childStage=parentStage; // preserve stage
  const childOpp=makeOpp(contact,project,childStage,newRM,{
    channel:ch,created:childCreated,leadType:'Churned',parentOppId:parentOpp.oppId,
    churnCount:1,
  });
  // Inherit attribution from parent
  childOpp.campaign=parentOpp.campaign;childOpp.adGroup=parentOpp.adGroup;childOpp.keyword=parentOpp.keyword;
  childOpp.utmSource=parentOpp.utmSource;childOpp.utmMedium=parentOpp.utmMedium;childOpp.utmCampaign=parentOpp.utmCampaign;
  childOpp.utmContent=parentOpp.utmContent;childOpp.gclid=parentOpp.gclid;childOpp.fbclid=parentOpp.fbclid;
  childOpp.landingPage=parentOpp.landingPage;

  // Churn log
  const churnReason=rItem(CHURN_REASONS);
  churnLogs.push({
    churnId:`CHN-${chid++}`,origOppId:parentOpp.oppId,newOppId:childOpp.oppId,
    timestamp:childCreated,fromRM:oldRM.name,toRM:newRM.name,reason:churnReason,
    initiatedBy:rItem(['Suresh Menon','System',oldRM.name]),stageAtChurn:parentStage,
    statusAtChurn:rItem(['Active','Unresponsive']),notes:rItem(['Lead not progressing','RM on leave','Capacity rebalancing','']),
    contactName:contact.name,project:project.name,
  });
}

// Create a few contacts with multiple opportunities (cross-project interest)
for(let i=0;i<5;i++){
  const contact=contacts[ri(0,14)]; // reuse early contacts
  const proj1=PROJECTS[ri(0,2)];
  const proj2=PROJECTS[ri(3,6)];
  const rm1=rItem(RMS);
  const rm2=rItem(RMS);
  const stages=['contacted','qualified','sv-scheduled','closed-lost'];
  makeOpp(contact,proj1,rItem(stages),rm1,{});
  makeOpp(contact,proj2,rItem(stages),rm2,{inactivationReason:rItem(stages)==='closed-lost'?rItem(['Budget Mismatch','Not Interested']):null});
}

// Add contact-level computed fields
contacts.forEach(c=>{
  const opps=opportunities.filter(o=>o.contactId===c.contactId);
  c.totalOpps=opps.length;
  c.activeOpps=opps.filter(o=>o.stage!=='booked'&&o.stage!=='closed-lost').length;
});

// Campaign performance data
function genCampaignData(){
  const data=[];
  const metrics={
    google_search:{cpl:2800,qr:.32,svr:.45,br:.12},
    google_demandgen:{cpl:1800,qr:.20,svr:.35,br:.08},
    google_display:{cpl:1200,qr:.12,svr:.25,br:.04},
    google_pmax:{cpl:2000,qr:.22,svr:.38,br:.09},
    meta_lead:{cpl:800,qr:.12,svr:.28,br:.05},
    meta_conversion:{cpl:1500,qr:.18,svr:.32,br:.07},
    meta_retargeting:{cpl:1100,qr:.25,svr:.40,br:.10},
    referral:{cpl:0,qr:.55,svr:.65,br:.25},
    organic_walkin:{cpl:0,qr:.50,svr:.60,br:.20},
    builder_direct:{cpl:500,qr:.35,svr:.50,br:.15},
  };
  PROJECTS.forEach(p=>{
    Object.entries(metrics).forEach(([ch,m])=>{
      if((ch==='organic_walkin'||ch==='builder_direct')&&Math.random()<.5)return;
      const camps=CAMPAIGNS[ch]||['Direct'];
      camps.forEach(camp=>{
        if(Math.random()<.5)return;
        const spend=ch==='referral'||ch==='organic_walkin'?0:ri(50000,500000);
        const impr=spend>0?Math.floor(spend/(ri(5,25)/10)):0;
        const clicks=Math.floor(impr*(ri(15,45)/1000));
        const leads=Math.max(1,Math.floor(spend>0?spend/(m.cpl*(.8+Math.random()*.4)):ri(2,8)));
        const qual=Math.max(0,Math.floor(leads*m.qr*(.7+Math.random()*.6)));
        const svs=Math.max(0,Math.floor(qual*m.svr*(.6+Math.random()*.8)));
        const book=Math.max(0,Math.floor(svs*m.br*(.5+Math.random())));
        data.push({project:p.name,builder:p.builder,channel:ch,campaign:camp,adGroup:ch.startsWith('google')?rItem(ADGROUPS):'-',spend,impressions:impr,clicks,leads,qualifiedLeads:qual,siteVisits:svs,bookings:book,ticketSize:(p.ticketMin+p.ticketMax)/2});
      });
    });
  });
  return data;
}
const campaignData=genCampaignData();

// RM Performance
const rmPerf=RMS.map(rm=>{
  const opps=opportunities.filter(o=>o.assignedRM===rm.name);
  const active=opps.filter(o=>o.stage!=='booked'&&o.stage!=='closed-lost');
  const newOpps=active.filter(o=>o.leadType==='New');
  const churnedOpps=active.filter(o=>o.leadType==='Churned');
  const booked=opps.filter(o=>o.stage==='booked');
  return{
    ...rm,activeLeads:active.length,newLeads:newOpps.length,churnedLeads:churnedOpps.length,
    totalLeads:opps.length,bookedCount:booked.length,bookedRevenue:booked.reduce((s,o)=>s+o.ticketSize,0),
    contacted7d:ri(8,25),avgResponse:ri(15,120),calls7d:ri(30,80),
    fuCompleted:ri(10,25),fuDue:ri(15,30),svScheduled7d:ri(1,6),svDone7d:ri(0,4),
    convRate:opps.length>0?((booked.length/opps.length)*100).toFixed(1):'0',
    hygieneScore:ri(55,98),churnRate:opps.length>0?((opps.filter(o=>o.churnCount>0).length/opps.length)*100).toFixed(1):'0',
    weeklyBookings:[ri(0,3),ri(0,3),ri(0,4),ri(0,3)],
  };
});

// Summary stats
const STATS={
  activePipeline:opportunities.filter(o=>o.stage!=='booked'&&o.stage!=='closed-lost').length,
  newToday:ri(8,18),
  svWeek:opportunities.filter(o=>o.stage==='sv-scheduled'||o.stage==='sv-done').length,
  bookingsMonth:opportunities.filter(o=>o.stage==='booked').length,
  bookingsRev:opportunities.filter(o=>o.stage==='booked').reduce((s,o)=>s+o.ticketSize,0),
  avgResponse:ri(22,45),
  overdueFU:opportunities.filter(o=>o.nextFollowUp&&o.nextFollowUp<NOW&&o.stage!=='booked'&&o.stage!=='closed-lost').length,
  // Marketing stats
  totalSpend:campaignData.reduce((s,d)=>s+d.spend,0),
  totalLeadsNew:opportunities.filter(o=>o.leadType==='New').length,
};
STATS.cpl=STATS.totalLeadsNew>0?Math.round(STATS.totalSpend/STATS.totalLeadsNew):0;
const qualNew=opportunities.filter(o=>o.leadType==='New'&&['qualified','sv-scheduled','sv-done','negotiation','booked'].includes(o.stage)).length;
STATS.cpql=qualNew>0?Math.round(STATS.totalSpend/qualNew):0;
const svNew=opportunities.filter(o=>o.leadType==='New'&&['sv-done','negotiation','booked'].includes(o.stage)).length;
STATS.cpsv=svNew>0?Math.round(STATS.totalSpend/svNew):0;
const bookNew=opportunities.filter(o=>o.leadType==='New'&&o.stage==='booked').length;
STATS.costAV=bookNew>0?Math.round(STATS.totalSpend/bookNew):0;
