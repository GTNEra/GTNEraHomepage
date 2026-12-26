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
function report(){
  const input=inputs(), {volume,share,setup,fixed,unit,stages}=input;
  const m=assess(input), title=$('process').value.trim(), criteria=$('criteria').value.trim();
  const source=(example?'Illustrative starting point · ':'')+$('source').value;
  const date=new Date().toLocaleDateString('sv-SE');
  const impossible=m.annual(100)<0;
  const pct=n=>n.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})+'%';
  const threshold=m.threshold===null?(impossible?'Unreachable':'0.00%'):pct(m.threshold);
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
  if(e.target.id==="trial")return;
  if(e.target.type==='text')e.target.setCustomValidity(e.target.value.trim()?'':'Please enter a name or description.');
  preview();
};
form.onsubmit=e=>{e.preventDefault();if(step<3)show(step+1)};
$('back').onclick=()=>show(step-1);
$('add').onclick=()=>{stage().querySelector('input').focus();preview()};
function start(sample){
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
for(const id of ['sample','drawings']) $(id).onclick=()=>{if(![$('process'),$('criteria'),$('volume'),$('industry')].some(e=>e.value)||confirm('Replace your entries with the example?'))start(id)};
$('restart').onclick=()=>{if(confirm('Clear the entire assessment?'))start(false)};
// Include all input rows even if the user collapsed them before printing.
let collapsed;
window.addEventListener('beforeprint',()=>{
  collapsed=$('report').querySelector('details:not([open])');
  if(collapsed)collapsed.open=true;
});
window.addEventListener('afterprint',()=>{if(collapsed)collapsed.open=false});
$('print').onclick=()=>window.print();
$('csv').onclick=()=>{
  const cell=v=>typeof v==='number'?String(v):'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';
  const url=URL.createObjectURL(new Blob(['\ufeff'+data.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='GTNEra-assessment.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
start(false);form.hidden=false;
}
if(typeof module!=='undefined') module.exports=assess;
