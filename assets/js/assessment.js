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
  const annual=p=>12*(gain*p/100-burden)-cost;
  const net=annual(share), recurring=gain*share/100-burden-monthly;
  return {rows,base,assisted,released,extra,gain,burden,cost,monthly,annual,net,
    roi:cost?100*net/cost:null, threshold:gain?100*(cost/12+burden)/gain:null,
    payback:setup && recurring>0 ? setup/recurring:null};
}

if(typeof document!=='undefined'){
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
function report(){
  const input=inputs(), {volume,share,setup,fixed,unit,stages}=input;
  const m=assess(input), title=$('process').value.trim(), criteria=$('criteria').value.trim();
  const source=(example?'Illustrative starting point · ':'')+$('source').value;
  const threshold=m.threshold===null?(m.cost+m.burden?'No released value':'No cost to recover'):
    m.threshold>100+1e-8?'Above 100%':format(Math.ceil(m.threshold*10-1e-9)/10)+'%';
  const pay=!setup?'No setup cost':m.payback===null?'No payback':format(m.payback)+' months';
  const metrics=[['First-year net value',money(m.net)],['First-year ROI',m.roi===null?'No AI cost':format(m.roi)+'%'],['Break-even share',threshold],['Setup payback',pay]];
  const ledger=[['Monthly labour cost today',m.base],['Monthly labour cost with AI',m.assisted],['Current cost per result',m.base/volume],['With AI per result incl. year-one setup', (m.assisted+m.cost/12)/volume],['Annual value of released time at '+share+'%',12*m.gain*share/100],['Annual extra labour cost',12*m.burden],['First-year AI costs incl. setup',m.cost]];
  const scenarios=[...new Set([0,share,50,100])].sort((a,b)=>a-b);
  const max=Math.max(1,...scenarios.map(x=>Math.abs(m.annual(x))));
  const bottleneck=m.rows.reduce((a,b)=>a.delta<b.delta?a:b);
  let advice=m.net>0.005?'Test the assumptions in a small pilot. Track how much released time actually replaces paid work or produces useful output.':
    m.annual(100)<-0.005?'Even full use of released hours cannot cover year-one costs. Review the workflow or costs before scaling.':
    m.gain?'Check whether the break-even share is realistic before committing to a rollout.':'No measurable labour benefit yet. Check the baseline and the scope of the comparison.';
  if(m.extra>0.001)advice+=' Check capacity in '+bottleneck.name+' first. It needs '+format(-bottleneck.delta)+' extra hours each month.';
  $('report').innerHTML='<small>Planning estimate · '+esc(source)+'</small><h2>'+esc(title)+'</h2><p>'+esc($('industry').value||'Workflow')+' · '+format(volume)+' accepted results/month · '+$('currency').value+'</p><p>Acceptance criteria: '+esc(criteria)+'</p>'+
    '<div class="metrics">'+metrics.map(([k,v])=>'<div class="metric">'+k+'<strong>'+v+'</strong></div>').join('')+'</div>'+
    '<p class="note"><strong>Before you scale</strong><br>'+esc(advice)+' Compare the same work at the same quality. Count rejections, corrections and sign-off time.</p>'+
    '<h3>Where the work moves</h3><p>Human hours per month · '+format(m.released)+' released, '+format(m.extra)+' added.</p>'+
    '<table><thead><tr><th>Stage</th><th>Today</th><th>With AI</th><th>Saved (+)</th></tr></thead><tbody>'+
    m.rows.map(r=>'<tr><td>'+esc(r.name)+'</td><td>'+format(r.current)+'</td><td>'+format(r.future)+'</td><td>'+format(r.delta)+'</td></tr>').join('')+'</tbody></table>'+
    '<h3>How much time will become value?</h3><p>First-year net value by realised share. Bar length shows the size of the gain or loss.</p>'+
    scenarios.map(x=>'<div class="row"><span>'+x+'%'+(x===share?' · Your estimate':'')+'</span><strong>'+money(m.annual(x))+'</strong></div><div class="bar"><div style="width:'+100*Math.abs(m.annual(x))/max+'%;background:'+(m.annual(x)<0?'var(--rust)':'var(--green)')+'"></div></div>').join('')+
    '<h3>Cost breakdown</h3>'+ledger.map(([k,v])=>'<div class="row"><span>'+k+'</span><strong>'+money(v)+'</strong></div>').join('')+
    '<p class="note">Unit costs value all staff time. Net value only credits '+share+'% of released time. These estimates do not guarantee cash savings.</p>'+
    '<details open><summary>Inputs to verify</summary><p>Setup '+money(setup)+' · Fixed per month '+money(fixed)+' · Per result '+unit+' '+$('currency').value+'</p>'+
    stages.map(([n,r,b,a,v])=>'<p><b>'+esc(n)+'</b> · '+money(r)+'/h · '+b+' min today · '+a+' min with AI + '+v+' min review</p>').join('')+'</details>';
  data=[['GTNEra AI Value Assessment',source],['Process',title],['Industry',$('industry').value],['Accepted/month',volume],['Criteria',criteria],['Currency',$('currency').value],['Setup',setup],['Fixed/month',fixed],['Per result',unit],['Realised %',share],['Stage','Rate','Current min','AI-assisted min','Review min','Hours released (+)'],...stages.map((s,i)=>[...s,m.rows[i].delta]),...ledger,['First-year net',m.net],['ROI %',m.roi??'N/A'],['Break-even %',m.threshold??'N/A'],['Payback months',m.payback??pay],['Realised %','Annual net'],...scenarios.map(x=>[x,m.annual(x)])];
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
  if(e.target.type==='text')e.target.setCustomValidity(e.target.value.trim()?'':'Please enter a name or description.');
  preview();
};
form.onsubmit=e=>{e.preventDefault();if(step<3)show(step+1)};
$('back').onclick=()=>show(step-1);
$('add').onclick=()=>{stage().querySelector('input').focus();preview()};
function start(sample){
  form.reset();form.querySelectorAll('input').forEach(e=>e.setCustomValidity(''));
  example=sample;$('stages').replaceChildren();data=[];$('report').replaceChildren();
  if(sample){
    Object.entries({process:'Customer quotations',industry:'Manufacturing',criteria:'Feasibility checked and price approved',volume:200,share:50,setup:2400,fixed:250,unit:0.5}).forEach(([id,v])=>$(id).value=v);
    stage(['Sales',42,25,9,3]);stage(['Engineering',60,18,10,5]);stage(['Approval',54,5,4,3]);
  }else stage();
  show(0,!form.hidden);
}
$('sample').onclick=()=>{if(![$('process'),$('criteria'),$('volume'),$('industry')].some(e=>e.value)||confirm('Replace your entries with the example?'))start(true)};
$('restart').onclick=()=>{if(confirm('Clear the entire assessment?'))start(false)};
$('print').onclick=()=>window.print();
$('csv').onclick=()=>{
  const cell=v=>typeof v==='number'?String(v):'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';
  const url=URL.createObjectURL(new Blob(['\ufeff'+data.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='GTNEra-assessment.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
start(false);form.hidden=false;
}
if(typeof module!=='undefined') module.exports=assess;
