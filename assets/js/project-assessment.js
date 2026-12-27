(()=>{
'use strict';
const by=id=>document.getElementById(id);
const panel=by('project'), phases=by('projectStages'), report=by('projectReport');
const sample=[
 ['Requirements',40,28,100],['Feasibility',60,45,100],['Design',180,155,100],
 ['Engineering calculations',80,62,100],['Documentation',65,35,100],
 ['Checks & approvals',45,55,100],['Production planning',90,75,100],['Rework',40,35,100]
];
const fields=['pRevenue','pOther','pAI','pShare','pBefore','pAfter','pUnit','pUnits'];
const euro=v=>v.toLocaleString('en-IE',{style:'currency',currency:'EUR'});
const fmt=v=>v.toLocaleString('en-GB',{maximumFractionDigits:2});
const row=(label,v)=>'<div class="row"><span>'+label+'</span><strong>'+v+'</strong></div>';
const metric=(label,v)=>'<div class="metric">'+label+'<strong>'+v+'</strong></div>';
function numeric(input,max=1000000,step='0.01'){
 input.min=0;input.max=max;input.step=step;input.required=true;
}
for(const id of fields)numeric(by(id),id==='pShare'?100:id==='pUnit'?1e8:1e9,id==='pUnits'?1:0.01);
// Keep snapshot labels and user edits intact in either language.
function phaseCaption(input){
 const label=input.parentElement.firstChild;
 const de=document.documentElement.lang==='de';
 label.data=de&&sample.some(([name])=>name===input.value)?'Phase · '+window.gtnText(input.value):'Phase';
}
window.addEventListener('gtn-language',()=>phases.querySelectorAll('label:first-child input').forEach(phaseCaption));
function add(values=['','','','']){
 const div=document.createElement('div');
 div.className='phase';
 for(const [i,text] of ['Phase','Base h','AI h','€/h'].entries()){
  const label=document.createElement('label'),input=document.createElement('input');
  label.textContent=text;
  if(i){input.type='number';numeric(input)}else{input.maxLength=80;input.required=true}
  input.value=values[i];label.append(input);div.append(label);
  if(!i){phaseCaption(input);input.oninput=()=>phaseCaption(input)}
 }
 const remove=document.createElement('button');
 remove.type='button';remove.textContent='Remove';
 remove.onclick=()=>{div.remove();update()};
 div.append(remove);phases.append(div);
}
function getData(){
 const data={version:'GTNEra.project.1',quality:by('pQuality').value};
 for(const id of fields)data[id]=by(id).valueAsNumber;
 data.phases=Array.from(phases.children,d=>Array.from(d.querySelectorAll('input'),(x,i)=>i?x.valueAsNumber:x.value.trim()));
 return data;
}
function update(){
 by('projectStatus').textContent='';
 by('projectAdd').disabled=phases.children.length>=40;
 phases.querySelectorAll('button').forEach(b=>b.disabled=phases.children.length===1);
 const d=getData();
 const lotValid=by('pUnit').validity.valid&&by('pUnits').validity.valid;
 by('lotTotal').textContent=lotValid?'Affected volume · '+euro(d.pUnit*d.pUnits)+' · excluded from the economic estimate':'Enter a valid unit cost and whole quantity.';
 const missing=panel.querySelector('input:invalid')||d.phases.some(([name])=>!name);
 by('projectSave').disabled=!!missing;
 if(missing){report.textContent='Complete all inputs with non-negative values, a phase name and a share from 0 to 100%. Check the production exposure fields too.';return}
 let before=0,after=0,release=0,extra=0,gain=0,burden=0,baseCost=0,aiCost=d.pAI;
 for(const [,a,b,r] of d.phases){
  before+=a;after+=b;release+=Math.max(0,a-b);extra+=Math.max(0,b-a);
  gain+=Math.max(0,a-b)*r;burden+=Math.max(0,b-a)*r;baseCost+=a*r;aiCost+=b*r;
 }
 const bar=(h,type)=>'<div class="bar '+type+'"><div style="width:'+100*h/Math.max(1,before,after)+'%"></div></div>';
 report.innerHTML=row('Baseline',fmt(before)+' h')+bar(before,'')+row('AI-assisted',fmt(after)+' h')+bar(after,'assisted')+
 row('Hours released / added',fmt(release)+' / '+fmt(extra))+
 row('Net hours released',fmt(before-after)+(before?' ('+fmt(100*(before-after)/before)+'%)':''))+
 row('Elapsed days saved',fmt(d.pBefore-d.pAfter));
 if(d.quality==='unknown'){
  report.innerHTML+='<p class="note">Comparison on hold. Resolve differences in scope, quality or approval before interpreting any time difference as a benefit.</p>';return;
 }
 const cost=burden+d.pAI, net=gain*d.pShare/100-cost;
 const threshold=cost===0?'0%':gain===0?'Unreachable':fmt(100*cost/gain)+'%'+(gain<cost?' · unreachable':'');
 report.innerHTML+='<div class="metrics">'+metric('Modelled net value',euro(net))+metric('Break-even share',threshold)+'</div>'+
 row('Released value credited at '+fmt(d.pShare)+'%',euro(gain*d.pShare/100))+
 row('Added labour + AI cost',euro(burden)+' + '+euro(d.pAI))+
 '<p class="note">'+(d.quality==='assumed'?'Equivalent quality assumed. ':'Equivalent quality marked as checked by the user. ')+'Scenario estimate for one project. Actual savings depend on productive reuse.</p>'+
 '<details><summary>Project cost and margin at full labour rates</summary>'+
 row('Baseline project cost',euro(baseCost+d.pOther))+row('AI-assisted project cost',euro(aiCost+d.pOther))+
 row('Baseline margin',euro(d.pRevenue-baseCost-d.pOther))+row('AI-assisted margin',euro(d.pRevenue-aiCost-d.pOther))+
 '<p>This view values every released hour at its full rate. It does not measure cash saved.</p></details>';
}
function setData(d){
 phases.replaceChildren();
 for(const v of d.phases)add(v);
 for(const id of fields)by(id).value=d[id];
 by('pQuality').value=d.quality;update();
}
const initial={phases:sample,quality:'assumed',...Object.fromEntries(fields.map(id=>[id,by(id).defaultValue]))};
function replace(d){
 if(confirm(window.gtnText?.('Replace the current project inputs?') ?? 'Replace the current project inputs?'))setData(d);
}
by('projectBlank').onclick=()=>replace({...Object.fromEntries(fields.map(id=>[id,''])),phases:[['','','','']],quality:'unknown',pUnits:0,pUnit:0});
by('projectReset').onclick=()=>replace(initial);
by('projectAdd').onclick=()=>{add();update();phases.lastChild.querySelector('input').focus()};
by('projectView').onclick=()=>report.scrollIntoView();
panel.oninput=e=>{if(e.target.type!=='file')update()};
by('projectSave').onclick=()=>{
 const link=document.createElement('a');
 link.download='GTNEra-project-'+new Date().toISOString().slice(0,10)+'.json';
 link.href=URL.createObjectURL(new Blob([JSON.stringify({...getData(),saved:new Date().toISOString()},null,2)],{type:'application/json'}));
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
};
by('projectLoad').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>100000)throw Error();
  const d=JSON.parse(await file.text());
  const valid=(v,i)=>typeof v==='number'&&v>=0&&v<=Number(i.max)&&Number.isSafeInteger(Math.round(v*100))&&Math.round(v*100)/100===v;
  if(d.version!=='GTNEra.project.1'||!['assumed','checked','unknown'].includes(d.quality)||
   !fields.every(id=>valid(d[id],by(id)))||!Number.isInteger(d.pUnits)||
   !Array.isArray(d.phases)||!d.phases.length||d.phases.length>40||
   !d.phases.every(v=>Array.isArray(v)&&v.length===4&&typeof v[0]==='string'&&v[0].trim()&&v[0].length<=80&&v.slice(1).every(x=>valid(x,{max:1e6}))))throw Error();
  replace(d);
 }catch{by('projectStatus').textContent='Invalid project snapshot. Your inputs are unchanged.'}
 finally{e.target.value=''}
};
setData(initial);panel.hidden=false;
if(new URLSearchParams(location.search).get('demo')==='project'){
 panel.open=true;window.addEventListener('load',()=>panel.scrollIntoView(),{once:true});
}
})();
