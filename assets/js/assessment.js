// All inputs refer to the same monthly volume of accepted outcomes.
function assess({volume, stages, setup, fixed, unit, share}) {
  let base=0, assisted=0, released=0, extra=0, gain=0, burden=0;
  const rows=stages.map(([name,rate,before,after,review])=>{
    const current=volume*before/60, future=volume*(after+review)/60;
    const delta=Math.abs(current-future)<1e-10?0:current-future;
    base+=current*rate;
    assisted+=future*rate;
    released+=Math.max(delta,0);
    extra+=Math.max(-delta,0);
    gain+=Math.max(delta,0)*rate;
    burden+=Math.max(-delta,0)*rate;
    return {name,current,future,delta};
  });
  const monthly=fixed+unit*volume, cost=setup+12*monthly;
  // Cancel floating-point noise when the two sides balance.
  const difference=(a,b)=>Math.abs(a-b)<=Number.EPSILON*16*Math.max(Math.abs(a),Math.abs(b))?0:a-b;
  const annual=p=>difference(12*gain*p/100,12*burden+cost);
  const net=annual(share), recurring=difference(gain*share/100,burden+monthly);
  return {rows,base,assisted,released,extra,gain,burden,cost,monthly,annual,net,
    roi:cost?100*net/cost:null, threshold:gain?100*(cost/12+burden)/gain:null,
    payback:setup && recurring>0 ? setup/recurring:null};
}

if(typeof document!=='undefined'){
const model='1.1';
const stageIntro=document.getElementById('stageIntro');
if(stageIntro)stageIntro.dataset.original=stageIntro.textContent;
const calculator=document.querySelector('link[rel="canonical"]').href;
const $=id=>document.getElementById(id);
const form=$('wizard'), sections=[...form.querySelectorAll('section')];
let step=0, example=false, data=[];
const num=id=>Number($(id).value);
const format=(n,d=1)=>n.toLocaleString('en-GB',{maximumFractionDigits:d});
const money=n=>n.toLocaleString('en-GB',{style:'currency',currency:$('currency').value,maximumFractionDigits:2});
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function stage(values=['','','','','']){
  const box=document.createElement('fieldset');
  box.innerHTML='<legend></legend><div class="fields"><label>Stage / department<input required maxlength="70" placeholder="e.g. Sales"></label>'+
    ['Full labour cost per hour','Current minutes incl. review','With AI · minutes excl. review','With AI · review and rework minutes'].map(t=>'<label>'+t+'<input type="number" step="any" min="0" max="1000000" required></label>').join('')+
    '</div><button type="button" class="remove">Remove stage</button>';
  box.querySelectorAll('input').forEach((el,i)=>el.value=values[i]);
  box.querySelector('button').onclick=()=>{box.remove();renumber();preview()};
  $('stages').append(box);renumber();
  return box;
}
function renumber(){
  const boxes=document.querySelectorAll('fieldset');
  boxes.forEach((b,i)=>{
    b.querySelector('legend').textContent='Stage '+(i+1)+' · '+$('currency').value;
    b.querySelector('button').hidden=boxes.length===1;
  });
}
function inputs(){
  const stages=[...document.querySelectorAll('fieldset')].map(b=>[...b.querySelectorAll('input')].map((e,i)=>i?Number(e.value):e.value.trim()));
  return {stages,volume:num('volume'),share:num('share'),setup:num('setup'),fixed:num('fixed'),unit:num('unit')};
}
function preview(){
  const m=assess(inputs());
  $('time').textContent=sections[1].querySelector(':invalid')?'Include handoffs once. Enter 0 for work that disappears or for a new stage with no current effort.':
    format(m.released)+' h released · '+format(m.extra)+' h added per month. Include each handoff only once.';
  $('preview').textContent=sections[2].querySelector(':invalid')?'':'Modelled first-year net value at '+num('share')+'% realisation: '+money(m.net);
}
function pilotPlan(input,m,date,source,threshold){
  const panel=$('pilot'), slider=$('trial'), output=$('brief');
  panel.open=false;
  slider.value=input.share;
  const lines=[
    ['1. Define a fair comparison',
      'Compare matched batches with and without AI at the same quality standard. Record the acceptance rule before starting. Check whether both groups can deliver '+input.volume+' accepted results per month. Count failed attempts, handoffs and sign-off once.'],
    ['2. Track where work moves',
      ...m.rows.map((r,i)=>'Stage '+(i+1)+' · '+format(r.current,2)+' → '+format(r.future,2)+' hours/month. '+(r.delta<0?'Confirm capacity for '+format(-r.delta,2)+' extra hours.':r.delta>0?'Document how '+format(r.delta,2)+' released hours are used.':'Check that effort stays unchanged.')),
      'Log minutes per accepted result, corrections, rejected outputs and actual AI charges. Track what the team can do independently on a comparable follow-up task.'],
    ['3. Agree on a decision rule',
      'Year-one break-even share: '+threshold+'. '+(m.annual(100)<0?'Even full realisation falls short. Test a lower cost or a different workflow before scaling.':m.gain?'Divide the documented value of productive reuse or avoided paid work by the full value of released hours. Do not count the same benefit twice.':'There is no released labour value to credit. Check the baseline.'),
      'Recalculate with observed times and costs. Pause expansion if quality drops, workload exceeds capacity or net value is negative. Record cash savings separately from productive reuse.']
  ];
  output.replaceChildren();
  for(const [heading,...paragraphs] of lines){
    const h=document.createElement('h3');
    h.textContent=heading;output.append(h);
    for(const text of paragraphs){
      const p=document.createElement('p');p.textContent=text;output.append(p);
    }
  }
  function update(){
    const share=Number(slider.value),net=m.annual(share);
    $('trialValue').textContent=format(share,4)+'%';
    $('trialResult').textContent='First-year net at '+$('trialValue').textContent+' · '+money(net)+'. '+(net<0?'Shortfall: '+money(-net/12)+' per month on average.':net>0?'Test whether the assumed benefit is repeatable.':'Break-even with no margin for additional costs.');
  }
  slider.oninput=update;
  update();
  $('savePlan').onclick=()=>{
    const text=['GTNEra® | Pilot plan · '+date+' · Model '+model,calculator,source+' · '+$('currency').value,
      'Original estimate at '+input.share+'%: '+money(m.net),$('trialResult').textContent,
      'Setup '+input.setup+' · Monthly fixed '+input.fixed+' · Variable per accepted result '+input.unit,
      ...lines.map(parts=>parts.join('\n')),
      'Pilot record | Owner: ____  Dates: ____  Acceptance rule: ____',
      'Observed quality: ____  Extra work: ____  Reused hours: ____  Cash impact: ____',
      'Review question for GTNEra® Core or the team',
      'Which assumption could reverse this decision? Name one measurement that would test it and one result that would change the next step.'
    ].join('\n\n');
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='GTNEra-pilot-plan.txt';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
}
// Rebuild the baseline from raw inputs only. Never trust a saved result or execute a cell.
let baseline=null;
const scopeIds=['process','industry','criteria','currency','source'];
function parseBaseline(text){
  const rows=[];
  let row=[],cell='',quoted=false,closed=false;
  const requireValid=valid=>{if(!valid)throw Error('Invalid baseline')};
  text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n';
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){
      if(c!=='"')cell+=c;
      else if(text[i+1]==='"'){cell+='"';i++}
      else {quoted=false;closed=true}
    }else if(c===','||c==='\n'){
      row.push(cell);cell='';closed=false;
      if(c==='\n'){rows.push(row);row=[]}
    }else if(c==='"'){requireValid(!cell&&!closed);quoted=true}
    else {requireValid(!closed);cell+=c}
  }
  requireValid(!quoted);
  const keys=['GTNEra AI Value Assessment','Calculation date','Model version','Calculator','Assumptions','Process','Industry','Accepted/month','Criteria','Currency','Setup','Fixed/month','Per result','Realised %'];
  const v=keys.map((key,i)=>{
    requireValid(rows[i].length===2&&rows[i][0]===key);
    return rows[i][1];
  });
  const clean=(s,max)=>{
    const value=s.replace(/^'(?=[=+@-])/,'');
    requireValid(value.trim()&&value.length<=max&&!/[\x00-\x1f]/.test(value));
    return value;
  };
  const numeric=(s,max)=>{
    requireValid(/^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(s)&&Number(s)<=max);
    return Number(s);
  };
  const illustrative=v[0].startsWith('Illustrative starting point · ');
  const saved={date:v[1],illustrative,source:v[0].replace(/^Illustrative starting point · /,''),
    process:clean(v[5],90),industry:v[6],volume:numeric(v[7],1e8),criteria:clean(v[8],200),
    currency:v[9],setup:numeric(v[10],1e9),fixed:numeric(v[11],1e9),unit:numeric(v[12],1e6),
    share:numeric(v[13],100),stages:[]};
  requireValid(v[2]===model&&/^\d{4}-\d{2}-\d{2}$/.test(saved.date));
  for(const id of ['source','currency','industry'])requireValid([...$(id).options].some(o=>o.value===saved[id]));
  for(const id of ['volume','setup','fixed','unit','share']){
    const el=$(id).cloneNode();el.disabled=false;el.value=saved[id];requireValid(el.validity.valid);
  }
  requireValid(rows[14].join('|')==='Stage|Rate|Current min|AI-assisted min|Review min|Hours released (+)|Current hours|With AI hours');
  let i=15;
  while(rows[i]?.length===8){
    const r=rows[i++];
    saved.stages.push([clean(r[0],70),...r.slice(1,5).map(x=>numeric(x,1e6))]);
  }
  requireValid(saved.stages.length&&saved.stages.length<=250&&rows[i]?.[0]==='Monthly labour cost today'&&rows.some(r=>r[0]==='First-year net'&&r.length===2));
  return saved;
}
$('restore').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file)return;
  let saved;
  try{
    if(file.size>1000000)throw Error();
    saved=parseBaseline(await file.text());
  }catch{
    $('restoreStatus').textContent='Cannot read this file. Select an original GTNEra model 1.1 CSV (up to 1 MB and 250 stages). Your entries are unchanged.';
    return;
  }
  if(step!==0||!confirm('Load the saved baseline from '+saved.date+' and replace the current inputs?'))return;
  start(false);
  baseline=saved;example=saved.illustrative;
  for(const id of [...scopeIds,'volume','setup','fixed','unit','share'])$(id).value=saved[id];
  $('stages').replaceChildren();saved.stages.forEach(s=>stage(s));
  $('savedNotice').hidden=false;
  $('savedNotice').textContent='Baseline loaded · '+saved.date+' · '+(example?'Illustrative · ':'')+saved.source+'. Update the working copy and select the source of the new figures. Start over clears both.';
  show(0);
};
function compareBaseline(input,m,date,source){
  if(!baseline)return;
  const box=document.createElement('div');box.className='note';
  $('report').prepend(box);
  const heading=document.createElement('h3');heading.textContent='Saved plan vs current estimate';box.append(heading);
  const changes=['process','criteria','volume','currency','industry'].filter(id=>String(baseline[id])!==$(id).value.trim());
  if(changes.length){
    box.append('Comparison paused. Restore the original '+changes.join(', ')+' to compare like with like.');
    return;
  }
  const old=assess(baseline);
  const lines=[
    'Plan · '+baseline.date+' · '+(baseline.illustrative?'Illustrative · ':'')+baseline.source+' · '+baseline.share+'% realised share',
    'Current · '+date+' · '+source+' · '+input.share+'% realised share',
    'First-year net: '+money(old.net)+' → '+money(m.net),
    'Change in projected net: '+money(m.net-old.net),
    'Contribution from reused time: '+money(12*(m.gain*input.share-old.gain*baseline.share)/100),
    'Contribution from extra work: '+money(12*(old.burden-m.burden)),
    'Contribution from AI and setup costs: '+money(old.cost-m.cost),
    'Positive contributions improve the forecast. Compare equivalent work and verify quality separately. Both figures are annual projections, even when based on pilot data.'
  ];
  for(const line of lines){
    const p=document.createElement('p');p.textContent=line;box.append(p);
  }
}
function fitSchedule(hours,count,block,task,lost,delay){
    const available=count-lost;
    const tasks=available*Math.floor((block-delay)/task);
    const usable=Math.min(hours,tasks*task/60);
    return {available,tasks,usable};
}
function workflowAnalysis(input,m){
  $("scheduleDemo").hidden=true;
  $("shared").querySelectorAll("input").forEach(el=>el.disabled=true);
  const stage=$('capStage'), result=$('capResult');
  $('capacity').open=false;
  stage.replaceChildren();
  m.rows.forEach(({name,delta},i)=>{
    if(delta>0)stage.add(new Option((i+1)+' · '+name+' · '+format(delta,3)+' h/month',i));
  });
  $('schedule').hidden=!stage.length;
  const intro=$('stageIntro');
  if(!intro.dataset.original)intro.dataset.original=intro.textContent;
  intro.textContent=stage.length?intro.dataset.original:'No stage releases time under these assumptions. Review the workflow before testing alternative schedules.';
  if(!stage.length)return;

  function update(){
    const i=Number(stage.value), hours=m.rows[i].delta, rate=input.stages[i][1];
    const block=num('blockMinutes'), task=num('taskMinutes'), lost=num('conflicts'), delay=num('overhead');
    const count=$('blockMinutes').validity.valid?Math.floor(hours*60/block+1e-8):0;
    $('conflicts').max=count;
    $('overhead').max=block;
    $('capLimit').textContent='0 to '+format(count)+' full blocks. Count only known clashes with required colleagues.';
    const extra=m.rows.filter(r=>r.delta<0).map(r=>r.name+' +'+format(-r.delta,3)+' h').join(', ');
    $('capContext').textContent=extra?'Additional monthly workload already costed: '+extra+'. Check which blocks actually overlap.':'No stage adds hours. Check colleague availability separately.';
    const invalid=$('schedule').querySelector('input:invalid');
    if(invalid){
      result.textContent=invalid.parentNode.firstChild.textContent+' — enter a whole number from '+invalid.min+' to '+invalid.max+'.';
      return;
    }
    const {available,tasks,usable}=fitSchedule(hours,count,block,task,lost,delay);
    // Replace just this stage's credit. The assessment already includes added labour.
    const hypothetical=m.net+12*rate*(usable-hours*input.share/100);
    const net=Math.abs(hypothetical)<1e-7?0:hypothetical;
    const share=100*usable/hours;
    result.innerHTML='<h3>'+format(tasks)+' complete tasks per month</h3>'+
      '<p>'+format(count)+' full blocks · '+format(available)+' available · '+format(available*delay/60,2)+' h overhead</p>'+
      '<strong>'+format(usable,3)+' of '+format(hours,3)+' h fit this task ('+format(share,2)+'%)</strong>'+
      '<div class="bar"><div style="width:'+share+'%;background:var(--green)"></div></div>'+
      '<p>'+format(hours-usable,3)+' h remain outside this task, including conflicts, overhead and gaps.</p>'+
      '<div class="row"><span>Original year-one net</span><strong>'+money(m.net)+'</strong></div>'+
      '<div class="row"><span>What if every fitting hour earns its labour rate?</span><strong>'+money(net)+'</strong></div>'+
      '<p>This year-one scenario credits only the hours that fit at this stage. Other stages keep their original assumptions. Actual value depends on what the work achieves.</p>';
  }
  function preset(minutes){
    $('blockMinutes').value=minutes;
    $('taskMinutes').value=120;
    $('conflicts').value=0;
    $('overhead').value=0;
    update();
  }
  $('shortBlocks').onclick=()=>preset(5);
  $('longBlocks').onclick=()=>preset(120);
  $('schedule').oninput=e=>{
    if(e.target===stage)$('conflicts').value=0;
    update();
  };
  preset(120);
}
function report(){
  const input=inputs(), {volume,share,setup,fixed,unit,stages}=input;
  const m=assess(input), title=$('process').value.trim(), criteria=$('criteria').value.trim();
  const source=(example?'Illustrative starting point · ':'')+$('source').value;
  const date=new Date().toLocaleDateString('sv-SE');
  const impossible=m.annual(100)<0;
  const pct=n=>n.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})+'%';
  const threshold=m.threshold===null?(impossible?'Unreachable':'0.00%'):pct(m.threshold);
  workflowAnalysis(input,m);
  pilotPlan(input,m,date,source,threshold);
  const pay=!setup?'No setup cost':m.payback===null?'No payback':format(m.payback)+' months';
  const metrics=[['First-year net value',money(m.net)],['First-year ROI',m.roi===null?'N/A · zero AI cost':pct(m.roi)],['Year-one break-even share',threshold],['Setup payback',pay]];
  const ledger=[
    ['Monthly labour cost today',m.base],['Monthly labour cost with AI',m.assisted],
    ['Current cost per result',m.base/volume],['With AI per result incl. year-one setup', (m.assisted+m.cost/12)/volume],
    ['Annual value of released hours at 100%',12*m.gain],
    ['Annual extra labour cost',12*m.burden],
    ['Potential annual labour savings at 100%',12*(m.gain-m.burden)],
    ['Modelled annual labour benefit at '+share+'% after extra work',12*(m.gain*share/100-m.burden)],
    ['First-year AI costs incl. setup',m.cost]];
  const scenarios=[...new Set([0,share,50,90,100])].sort((a,b)=>a-b);
  const max=Math.max(1,...scenarios.map(x=>Math.abs(m.annual(x))));
  const bottleneck=m.rows.reduce((a,b)=>a.delta<b.delta?a:b);
  let advice=m.net>0.005?'Test the assumptions in a small pilot. Track how much released time actually replaces paid work or produces useful output.':
    impossible?'Year-one break-even is impossible at these inputs. Even 100% realisation cannot cover costs. Review the workflow or costs before scaling.':
    m.gain?'Check whether the break-even share is realistic before committing to a rollout.':'No measurable labour benefit yet. Check the baseline and the scope of the comparison.';
  if(m.extra>0.001)advice+=' Check capacity in '+bottleneck.name+' first. It needs '+format(-bottleneck.delta)+' extra hours each month.';
  const metadata='Calculated '+date+' · GTNEra® AI Value Assessment · Model '+model;
  const assumptions='Released hours are credited at '+share+'%. Additional hours are charged in full. Volume and quality stay constant for 12 months. Variable costs include retries.';
  $('report').innerHTML='<p class="meta">'+metadata+'<br><a href="'+calculator+'">'+calculator+'</a></p>'+
    '<small>Planning estimate · '+esc(source)+'</small><h2>'+esc(title)+'</h2><p>'+esc($('industry').value||'Workflow')+' · '+format(volume)+' accepted results/month · '+$('currency').value+'</p><p>Acceptance criteria: '+esc(criteria)+'</p>'+
    '<div class="metrics">'+metrics.map(([k,v])=>'<div class="metric">'+k+'<strong>'+v+'</strong></div>').join('')+'</div>'+
    '<p class="note"><strong>Before you scale</strong><br>'+esc(advice)+' Compare the same work at the same quality. Count rejections, corrections and sign-off time.</p>'+
    '<h3>Where the work moves</h3><p>Human hours per month · '+format(m.released)+' released, '+format(m.extra)+' added.</p>'+
    '<table><thead><tr><th>Stage</th><th>Today</th><th>With AI</th><th>Saved (+)</th></tr></thead><tbody>'+
    m.rows.map(r=>'<tr><td>'+esc(r.name)+'</td><td>'+format(r.current)+'</td><td>'+format(r.future)+'</td><td>'+format(r.delta)+'</td></tr>').join('')+'</tbody></table>'+
    '<h3>How much time will become value?</h3><p>First-year net value by realised share. Bar length shows the size of the gain or loss.</p>'+
    scenarios.map(x=>'<div class="row"><span>'+x+'%'+(x===share?' · Your estimate':'')+'</span><strong>'+money(m.annual(x))+'</strong></div><div class="bar"><div style="width:'+100*Math.abs(m.annual(x))/max+'%;background:'+(m.annual(x)<0?'var(--rust)':'var(--green)')+'"></div></div>').join('')+
    '<h3>Cost breakdown</h3>'+ledger.map(([k,v])=>'<div class="row"><span>'+k+'</span><strong>'+money(v)+'</strong></div>').join('')+
    '<p class="note">A lower cost per result can still mean negative ROI. Unit costs value all staff time. Net value only credits '+share+'% of released time. These estimates do not guarantee cash savings.</p>'+
    '<details open><summary>Inputs to verify</summary><p>'+assumptions+'</p><p>Setup '+setup+' · Fixed per month '+fixed+' · Per result '+unit+' '+$('currency').value+'</p>'+
    stages.map(([n,r,b,a,v])=>'<p><b>'+esc(n)+'</b> · '+r+' '+$('currency').value+'/h · '+b+' min today · '+a+' min with AI + '+v+' min review and rework</p>').join('')+'</details>';
  compareBaseline(input,m,date,source);
  // Match displayed precision for derived values, preserving the original inputs.
  const rounded=(n,d=2)=>Number(n.toLocaleString('en-GB',{useGrouping:false,maximumFractionDigits:d}));
  data=[['GTNEra AI Value Assessment',source],['Calculation date',date],['Model version',model],['Calculator',calculator],['Assumptions',assumptions],['Process',title],['Industry',$('industry').value],['Accepted/month',volume],['Criteria',criteria],['Currency',$('currency').value],['Setup',setup],['Fixed/month',fixed],['Per result',unit],['Realised %',share],['Stage','Rate','Current min','AI-assisted min','Review min','Hours released (+)','Current hours','With AI hours'],...stages.map((s,i)=>[...s,...[m.rows[i].delta,m.rows[i].current,m.rows[i].future].map(h=>rounded(h,1))]),...ledger.map(([k,v])=>[k,rounded(v)]),['First-year net',rounded(m.net)],['ROI %',m.roi===null?'N/A':rounded(m.roi)],['Break-even %',m.threshold===null?(impossible?'N/A':0):rounded(m.threshold)],['Year-one break-even possible',impossible?'No':'Yes'],['Payback months',m.payback===null?pay:rounded(m.payback,1)],['Realised %','Annual net'],...scenarios.map(x=>[x,rounded(m.annual(x))])];
}
function show(i,focus=true){
  step=i;
  sections.forEach((s,j)=>{
    s.hidden=j!==i;
    s.querySelectorAll('input,select').forEach(el=>el.disabled=i!==j);
    const li=$('steps').children[j];
    li.classList.toggle('done',j<i);
    if(i===j)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');
  });
  $('back').hidden=i===0;$('next').hidden=i===3;
  $('next').textContent=['Map workflow','Add AI costs','See results',''][i];
  $('back').textContent=i===3?'Edit assumptions':'Back';
  if(i===3)report();else {renumber();preview()}
  if(focus){
    const h=sections[i].querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});form.scrollIntoView();
  }
}
form.oninput=e=>{
  if(e.target.closest("#capacity")||e.target.id==="trial")return;
  if(e.target.type==='text')e.target.setCustomValidity(e.target.value.trim()?'':'Please enter a name or description.');
  preview();
};
form.onsubmit=e=>{e.preventDefault();if(step<3)show(step+1)};
$('back').onclick=()=>show(step-1);
$('add').onclick=()=>{stage().querySelector('input').focus();preview()};
function start(sample){
  baseline=null;$('savedNotice').hidden=true;$('restoreStatus').textContent='';
  form.reset();form.querySelectorAll('input').forEach(e=>e.setCustomValidity(''));
  example=sample;$('stages').replaceChildren();data=[];$('report').replaceChildren();
  if(sample==='drawings'){
    Object.entries({process:'Release of Manufacturing Drawings',industry:'Manufacturing',criteria:'Complete drawing set checked and approved by QA',volume:60,share:50,setup:7200,fixed:600,unit:5}).forEach(([id,v])=>$(id).value=v);
    stage(['Engineering',100,60,25,5]);stage(['QA',60,10,20,10]);
  }else if(sample){
    Object.entries({process:'Customer quotations',industry:'Manufacturing',criteria:'Feasibility checked and price approved',volume:200,share:50,setup:2400,fixed:250,unit:0.5}).forEach(([id,v])=>$(id).value=v);
    stage(['Sales',42,25,9,3]);stage(['Engineering',60,18,10,5]);stage(['Approval',54,5,4,3]);
  }else stage();
  show(0,!form.hidden);
}
for(const id of ['sample','drawings']) $(id).onclick=()=>{if(![$('process'),$('criteria'),$('volume'),$('industry')].some(e=>e.value)||confirm(window.gtnText?.('Replace your entries with the example?') ?? 'Replace your entries with the example?'))start(id)};
$('restart').onclick=()=>{if(confirm(window.gtnText?.('Clear the entire assessment?') ?? 'Clear the entire assessment?'))start(false)};
// Include all input rows even if the user collapsed them before printing.
let collapsed;
window.addEventListener('beforeprint',()=>{
  collapsed=$('report').querySelector('details:not([open])');
  if(collapsed)collapsed.open=true;
});
window.addEventListener('afterprint',()=>{if(collapsed)collapsed.open=false});
$('print').onclick=()=>window.print();
// Local review packet. No names, free text, prior plan or contact details.
$('caseDownload').onclick=()=>{
  const rows=data.map(row=>[...row]);
  rows[5][1]='Process withheld';
  rows[6][1]='';
  rows[8][1]='Criteria withheld';
  for(let i=15;rows[i]?.length===8;i++)rows[i][0]='Stage '+(i-14);
  const packet={schema:'GTNEra.case.1',kind:'scenario',model,rows};
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(packet,null,2)],{type:'application/json'}));
  link.download='GTNEra-case-review.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),2000);
};
$('csv').onclick=()=>{
  const cell=v=>typeof v==='number'?String(v):'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';
  const url=URL.createObjectURL(new Blob(['\ufeff'+data.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='GTNEra-assessment.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
start(false);form.hidden=false;
function sharedExample(modelCase){
  const n=19;
  // Each project has 13 guaranteed sessions and at most one contested session.
  const base=Math.round(modelCase.annual(100*26/modelCase.released));
  const increment=Math.round(modelCase.annual(100*28/modelCase.released))-base;
  const total=k=>n*base+k*increment;
  const fields=['Extra teams served per month','Full months until ready','Direct costs in year one (€)','Lost work hours in year one','Value per lost hour (€)'];
  const options=['Reschedule','Reassign work','Train a second QA specialist','Hire a specialist'];
  const cards=options.map((name,i)=>{
    const card=document.createElement('details');
    card.innerHTML='<summary>'+name+'<span></span></summary><div class="fields">'+
      fields.map((label,j)=>'<label>'+label+'<input type="number" required min="0" max="'+[19,12,100000000,1000000,100000][j]+'" step="'+(j<2?1:0.01)+'" value="'+(j===0?1:0)+'"></label>').join('')+
      '</div><p aria-live="polite"></p>';
    $('choices').append(card);
    return card;
  });
  function render(){
    const k=num('secured'), current=total(k);
    const gap=Math.max(0,Math.floor(-current/increment)+1);
    $('portfolio').innerHTML='<strong>'+k+' of 19 teams · '+money(current)+' in year one</strong>'+
      '<div class="bar"><div style="width:'+100*k/n+'%;background:var(--green)"></div></div>'+
      '<p>Separate plans: '+money(total(n))+'<br>Overstatement: '+money(total(n)-current)+'</p>'+
      (gap?'For a positive year, secure '+gap+' more monthly slots before extra costs.':'The portfolio is positive before extra costs.');
    for(const card of cards){
      const summary=card.querySelector('span'), note=card.querySelector('p');
      const inputs=[...card.querySelectorAll('input')];
      const invalid=inputs.find(el=>!el.validity.valid);
      if(invalid){
        summary.textContent='Check inputs';
        note.textContent=invalid.validationMessage;
        continue;
      }
      const [requested,delay,direct,lost,rate]=inputs.map(el=>el.valueAsNumber);
      const added=Math.min(n-k,requested);
      const gross=added*(12-delay)*increment/12;
      const costs=direct+lost*rate;
      const change=Math.round((gross-costs)*100)/100;
      summary.textContent=money(current+change)+' year-one net · '+money(change)+' change';
      note.textContent=(requested>added?'Limited to '+added+' remaining teams. ':'')+
        (added>1?'Multiple slots require additional matching times or staff. ':'')+
        added+' extra teams × '+(12-delay)+' months. Gross benefit '+money(gross)+
        ' · Added costs '+money(costs)+'. '+(current+change>0?'Portfolio positive.':current+change===0?'Portfolio breaks even.':'Portfolio still below break-even.');
    }
  }
  $('shared').oninput=render;
  render();
}
const scenario=new URLSearchParams(location.search).get('demo');
function resilienceAnalysis(){
  const panel=$('resilience'), result=$('riskResults');
  const controls=[...panel.querySelectorAll('input')];
  const eur=v=>v.toLocaleString('en-GB',{style:'currency',currency:'EUR'});
  function update(){
    const invalid=controls.find(c=>!c.validity.valid);
    if(invalid){
      result.textContent=$('riskStatus').textContent=invalid.parentNode.firstChild.textContent+' — '+invalid.validationMessage;
      return;
    }
    const [chance,days,daily,delay,ready,cover,cost]=controls.map(c=>c.valueAsNumber);
    const full=days*daily;
    const protectedLoss=Math.max(0,days-delay)*daily*(cover/100);
    const avoided=protectedLoss*(ready/100);
    const expected=avoided*(chance/100);
    const net=Math.round((expected-cost)*100)/100;
    const threshold=cost===0?'No additional cost to recover.':
      avoided<cost?'Even a certain departure cannot recover this cost at the assumed readiness and coverage.':
      'Break-even departure probability: '+(100*cost/avoided).toFixed(2)+'%.';
    const row=(name,value)=>'<div class="row"><span>'+name+'</span><strong>'+eur(value)+'</strong></div>';
    result.innerHTML='<h3>If the specialist leaves on Monday</h3>'+
      row('Schedule only · loss',full)+row('Trained backup available · loss',full-protectedLoss)+
      row('Backup unavailable · loss',full)+row('Average loss with backup across both outcomes',full-avoided)+
      '<h3>Before a departure · 12-month outlook</h3>'+
      '<div class="metrics"><div class="metric">Expected loss avoided<strong>'+eur(expected)+'</strong></div>'+
      '<div class="metric">After readiness cost<strong>'+eur(net)+'</strong></div></div>'+
      row('Expected loss without backup',full*chance/100)+row('Expected loss with backup, before cost',(full-avoided)*chance/100)+
      '<p class="note">'+threshold+' If no one leaves, the model counts no avoided loss that year.</p>';
    $('riskStatus').textContent='Expected net protection value: '+eur(net);
  }
  panel.oninput=update;
  $('riskReset').onclick=()=>{controls.forEach(c=>c.value=c.defaultValue);update()};
  $('riskView').onclick=()=>result.scrollIntoView({block:'start'});
  update();
  if(scenario==='resilience'){
    form.before(panel);
    panel.open=true;
    window.addEventListener('load',()=>panel.scrollIntoView(),{once:true});
  }
}
resilienceAnalysis();

if(['engineering-qa','shared-qa'].includes(scenario)){
  start('drawings');
  show(3,false);
  const demo=$('scheduleDemo');
  demo.hidden=false;
  $('capacity').open=true;
  const input=inputs(), modelCase=assess(input);
  const hours=modelCase.rows[0].delta;
  const needed=hours*modelCase.threshold/100;
  const minimum=Math.ceil(needed/2);
  $('demoInsight').textContent='Break-even takes '+format(needed)+' hours per month ('+format(modelCase.threshold)+'%). With whole two-hour tasks, that means at least '+minimum+' shared slots. Select a schedule to inspect it below.';
  for(const [minutes,blocked] of [[5,0],[120,0],[120,1],[120,2]]){
    const slots=Math.round(hours*60/minutes);
    const fit=fitSchedule(hours,slots,minutes,120,blocked,0);
    const button=document.createElement('button');
    button.type='button';
    button.innerHTML='<span>'+slots+' × '+minutes+' min · '+blocked+' blocked</span><strong>'+money(modelCase.annual(100*fit.usable/hours))+'</strong>'+fit.tasks+' investigations / month';
    button.onclick=()=>{
      $(minutes===5?'shortBlocks':'longBlocks').click();
      $('conflicts').value=blocked;
      $('conflicts').dispatchEvent(new Event('input',{bubbles:true}));
      $('capResult').tabIndex=-1;
      $('capResult').focus({preventScroll:true});
      $('capResult').scrollIntoView({block:'center'});
    };
    $('demoOptions').append(button);
  }
  sharedExample(modelCase);
  $("secured").disabled=false;
  if(scenario==='shared-qa'){
    demo.prepend($('shared'));
    $('shared').open=true;
  }
  demo.tabIndex=-1;
  demo.focus({preventScroll:true});
  window.addEventListener('load',()=>{if(!demo.hidden&&step===3) $('capacity').scrollIntoView()},{once:true});
}

}
if(typeof module!=='undefined') module.exports=assess;
