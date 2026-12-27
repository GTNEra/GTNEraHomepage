/* Each column describes one month. Reuse the workflow engine with one aggregate
   batch. Its setup and annualisation stay outside this variable-horizon view. */
(() => {
'use strict';
const engine=typeof module==='object'?require('./assessment.js'):assess;
const functions=['Design & visuals','Content & communications','Audience research','Campaign management','Analytics & reporting','Review, approvals & rework'];
const example=()=>({
 hours:[[160,140,100,110,80,50],[65,55,40,45,25,90],[55,45,30,35,20,110]],
 rates:[45,45,45,45,45,45],months:12,share:50,fte:160,load:85,salesRate:45,opsRate:45,
 staff:[5,5,2],accepted:[40,40,40],ads:[10000,10000,10000],leads:[60,54,54],conversion:[20,20,20],
 margin:[2500,2500,2500],customers:[null,null,null],sales:[60,60,75],ops:[20,20,30],
 setup:[0,12000,12000],training:[0,0,0],licences:[0,3000,3000],infra:[0,0,0],control:[0,0,0],
 quality:['reference','assumed','unknown'],overlap:['reference','independent','unknown']
});
const clean=n=>Math.abs(n)<1e-7?0:n;
const ratio=(a,b)=>b?a/b:null;
function calculate(d){
 const t=d.months;
 const rows=d.hours.map((hours,i)=>{
   const m=engine({stages:hours.map((h,j)=>[functions[j],d.rates[j],60*d.hours[0][j],60*h,0]),volume:1,setup:0,unit:0,fixed:0,share:d.share});
   const work=hours.reduce((a,b)=>a+b,0), allowance=d.staff[i]*d.fte*d.load/100;
   const ai=d.setup[i]+d.training[i]+t*(d.licences[i]+d.infra[i]+d.control[i]);
   const budget=m.assisted+d.ads[i]+ai/t;
   const orders=d.leads[i]*d.conversion[i]/100, sales=d.sales[i]*d.salesRate, ops=d.ops[i]*d.opsRate;
   return {work,allowance,shortage:Math.max(0,clean(work-allowance)),fte:work/d.fte,
     released:m.released,added:m.extra,netHours:m.released-m.extra,fteChange:(m.released-m.extra)/d.fte,
     gain:m.gain*t,extra:m.burden*t,ai,orders,contribution:orders*d.margin[i],sales,ops,
     costPerOutput:ratio(budget,d.accepted[i]),cpl:ratio(budget,d.leads[i]),cac:ratio(budget+sales,d.customers[i])};
 });
 const a=rows[0];
 return rows.map((r,i)=>{
   if(!i)return r;
   const ads=t*(d.ads[i]-d.ads[0]),transfer=t*(r.sales-a.sales+r.ops-a.ops);
   const costs=r.extra+r.ai+ads, credit=r.gain*d.share/100;
   const marketing=clean(credit-costs),commercial=clean(t*(r.contribution-a.contribution)-transfer);
   const allowed=d.quality[i]!=='unknown'&&d.accepted[i]===d.accepted[0]&&d.accepted[0]>0&&!r.shortage&&!a.shortage;
   const joint=allowed&&d.overlap[i]==='independent';
   const threshold=amount=>amount<=1e-7?0:r.gain?amount*100/r.gain:'unreachable';
   const net=joint?clean(marketing+commercial):null;
   const perLead=d.conversion[i]*d.margin[i]/100;
   return {...r,allowed,joint,ads,transfer,credit,marketing,commercial,net,
     roi:joint?ratio(net*100,r.ai):null,marketingThreshold:allowed?threshold(costs):null,
     threshold:joint?threshold(costs-commercial):null,
     leadBuffer:joint?ratio(marketing-transfer+t*(d.leads[0]*perLead-a.contribution),t*perLead):null,
     sensitivity:joint?[0,d.share,100].map(share=>[Math.max(0,d.conversion[i]-2),d.conversion[i],Math.min(100,d.conversion[i]+2)].map(c=>
       clean(r.gain*share/100-costs+t*(d.leads[i]*c*d.margin[i]/100-a.contribution)-transfer))):null};
 });
}
if(typeof module==='object'){module.exports={example,calculate};return}
const panel=document.getElementById('marketing');
const find=id=>panel.querySelector('#mk-'+id);
const markup=(a,b)=>'<label><span>'+a+'</span>'+b+'</label>';
const num=(id,v,min=0,max=1000000,step='0.01')=>'<input type="number" id="mk-'+id+'" value="'+(v??'')+'" step="'+step+'" min="'+min+'" max="'+max+'" '+(v===null?'':'required')+'>';
const select=(id,opts,selected)=>'<select id="mk-'+id+'">'+Object.entries(opts).map(([v,label])=>'<option value="'+v+'" '+(v===selected?'selected':'')+'>'+label+'</option>').join('')+'</select>';
const labels=['A','B','C'];
const fields={
 staff:'Available marketing FTE',accepted:'Accepted deliverables',leads:'Qualified leads',conversion:'Lead to order (%)',
 margin:'Contribution per order after returns (€)',customers:'New customers (optional)',ads:'Media spend (€)',sales:'Sales hours',ops:'Operations hours',
 setup:'Implementation once (€)',training:'Training once (€)',licences:'Licences (€)',infra:'Infrastructure (€)',control:'Additional oversight (€)'};
const shared={months:'Horizon (months)',share:'Realised time value (%)',fte:'Hours per FTE',load:'Sustainable utilisation (%)',salesRate:'Sales €/h',opsRate:'Operations €/h'};
const defaults=example();
const group=(key,label,controls)=>'<div class="mk-line"><b id="mk-label-'+key+'">'+label+'</b>'+controls+'</div>';
const cols=fn=>labels.map((l,i)=>markup(l,fn(i))).join('');
find('shared').innerHTML=Object.entries(shared).map(([k,l])=>markup(l,num(k,defaults[k],['months','fte','load'].includes(k)?1:0,k==='months'?120:['share','load'].includes(k)?100:k==='fte'?744:100000,k==='months'?1:0.01))).join('');
find('hours').innerHTML=functions.map((l,j)=>group('h'+j,l,cols(i=>num('h'+j+'-'+i,defaults.hours[i][j]))+markup('€/h',num('r'+j,45,0,100000)))).join('');
find('funnel').innerHTML=Object.entries(fields).map(([k,l])=>group(k,l,cols(i=>i===0&&['setup','training','licences','infra','control'].includes(k)?'—':num(k+i,defaults[k][i],0,k==='conversion'?100:k==='margin'?100000:1000000,['accepted','customers'].includes(k)?1:0.01)))).join('');
for(const row of panel.querySelectorAll('.mk-line')){
 row.querySelectorAll('label').forEach((el,j)=>{
   el.firstChild.id=row.firstChild.id+'-col'+j;
   el.querySelector('input')?.setAttribute('aria-labelledby',row.firstChild.id+' '+el.firstChild.id);
 });
}
const optionLabels={quality:{assumed:'Comparable by assumption',checked:'Checked against the same standard',unknown:'Different or unknown'},overlap:{independent:'Independent benefits',unknown:'Overlap possible or unknown'}};
find('checks').innerHTML=[1,2].map(i=>markup(labels[i]+' · Quality',select('quality'+i,optionLabels.quality,defaults.quality[i]))+markup(labels[i]+' · Attribution',select('overlap'+i,optionLabels.overlap,defaults.overlap[i]))).join('');
const get=id=>find(id)?.valueAsNumber??0;
function read(){
 const d=example();
 for(const k in shared)d[k]=get(k);
 for(let i=0;i<3;i++){
   for(const k in fields)d[k][i]=k==='customers'&&!find(k+i).value?null:get(k+i);
   for(const k in optionLabels)if(i)d[k][i]=find(k+i).value;
   functions.forEach((f,j)=>{d.hours[i][j]=get('h'+j+'-'+i);d.rates[j]=get('r'+j)});
 }
 return {...d,date:find('date').value,source:find('source').value};
}
const fmt=(n,unit='')=>n===null?'—':new Intl.NumberFormat(document.documentElement.lang==='de'?'de-DE':'en-IE',
 unit==='€'?{style:'currency',currency:'EUR'}:{maximumFractionDigits:2}).format(n===0?0:n)+(unit==='€'?'':unit);
const val=(n,u)=>'<span translate="no">'+fmt(n,u)+'</span>';
const money=n=>val(n,'€');
const pair=(title,v)=>'<div class="row"><span>'+title+'</span><strong>'+v+'</strong></div>';
const pct=n=>n===null?'—':n==='unreachable'?'Unreachable':
 '<span translate="no">'+n.toLocaleString(document.documentElement.lang==='de'?'de-DE':'en-IE',{minimumFractionDigits:2,maximumFractionDigits:2})+'%</span>'+(n>100?' · <span>Unreachable</span>':'');
const warn=s=>'<p class="note">'+s+'</p>';
function draw(d,rows){
 const i=+find('variant').value,r=rows[i],a=rows[0];
 const max=Math.max(1,...rows.map(v=>v.work));
 const metric=(title,x)=>'<div class="metric">'+title+'<strong>'+x+'</strong></div>';
 find('headline').innerHTML='<div class="metrics">'+metric('Marketing effect',money(r.marketing))+metric('Enterprise effect',money(r.net))+'</div>'+
 (r.allowed?'':warn('Comparison paused. Check staffing capacity, accepted volume and quality. Separate effects are illustrative only.'))+
 (d.overlap[i]==='unknown'?warn('Possible double counting. Keep time and commercial effects separate until independently attributable.'):'')+
 (d.quality[i]==='assumed'?warn('Comparable quality is assumed. Verify independently before acting.'):'');
 const table=(title,k,u='')=>'<div class="mk-trio"><b>'+title+'</b>'+rows.map(v=>val(v[k],u)).join('')+'</div>';
 find('comparison').innerHTML=rows.map((v,j)=>'<div class="mk-bar"><b>'+labels[j]+'</b><i style="width:'+100*v.work/max+'%"></i>'+val(v.work,' h')+'</div>').join('')+
 '<div class="mk-trio"><b></b><b>A</b><b>B</b><b>C</b></div>'+
 table('Hours at target load','allowance')+table('Capacity gap (h)','shortage')+table('Workload in FTE','fte')+table('Hours freed','released')+table('Hours added','added')+
 table('Net hours freed','netHours')+table('FTE equivalent freed','fteChange')+table('Cost per accepted output','costPerOutput','€')+table('Full CPL','cpl','€')+table('CAC','cac','€')+table('Expected orders','orders')+table('Monthly contribution','contribution','€');
 const steps=[['Realised labour value',r.credit],['Added labour',-r.extra],['AI and rollout',-r.ai],['Change in media costs',-r.ads]];
 if(r.joint)steps.push(['Change in contribution',d.months*(r.contribution-a.contribution)],['Sales and operations impact',-r.transfer]);
 let end=0;
 const levels=steps.map(([,v])=>end+=v),low=Math.min(0,...levels),range=Math.max(1,Math.max(...levels,0)-low);
 find('bridge').innerHTML=steps.map(([k,v],j)=>{
   const prev=levels[j-1]??0;
   return pair(k,money(v))+'<div class="mk-track" style="--zero:'+(-low/range*100)+'%"><i style="left:'+100*(Math.min(prev,levels[j])-low)/range+'%;width:'+100*Math.abs(v)/range+'%;background:'+(v<0?'#994000':'#416b56')+'"></i></div>';
 }).join('')+pair('Marketing effect',money(r.marketing))+pair('Commercial effect after downstream workload',money(r.commercial))+pair('Enterprise effect',money(r.net))+pair('ROI on incremental AI spend',val(r.roi,'%'))+
 pair('Break-even share · marketing',pct(r.marketingThreshold))+pair('Break-even share · enterprise',pct(r.threshold))+pair('Lead loss tolerated per month',val(r.leadBuffer))+
 (r.leadBuffer<0?warn('A negative buffer means additional qualified leads are required.'):'');
 find('flow').innerHTML=['Marketing','Sales','Operations'].map((l,j)=>'<div><b>'+l+'</b>'+val([r.work-a.work,d.sales[i]-d.sales[0],d.ops[i]-d.ops[0]][j],' h')+'</div>').join('<span>→</span>');
 find('sensitivity').innerHTML=r.joint?'<div class="mk-trio"><b>%</b>'+[Math.max(0,d.conversion[i]-2),d.conversion[i],Math.min(100,d.conversion[i]+2)].map(c=>val(c,'%')).join('')+'</div>'+
 r.sensitivity.map((row,j)=>'<div class="mk-trio"><b>'+val([0,d.share,100][j],'%')+'</b>'+row.map(n=>'<span class="'+(n<0?'loss':'gain')+'">'+money(n)+'</span>').join('')+'</div>').join('')+
 pair('Enterprise effect with 20% higher AI spend',money(r.net-r.ai*.2)):'—';
}
let packet;
function update(){
 packet=null;
 const valid=Array.from(panel.querySelectorAll('input')).every(x=>x.validity.valid);
 const d=valid?read():null;
 const badCustomers=d&&d.customers.some((n,i)=>n!==null&&n>d.leads[i]);
 const ok=valid&&!badCustomers;
 find('error').hidden=ok;
 find('results').hidden=!ok;
 find('save').disabled=find('print').disabled=!ok;
 if(!ok)return;
 const results=calculate(d);
 packet={schema:'GTNEra.marketing.0.1',kind:'scenario',currency:'EUR',saved:new Date().toISOString(),columns:['Human','Human–AI','Lean Human–AI'],functions,inputs:d,results};
 draw(d,results);
}
function preset(mode){
 for(const el of panel.querySelectorAll('input'))el.value=el.defaultValue;
 for(const el of panel.querySelectorAll('select'))el.selectedIndex=Math.max(0,Array.from(el.options).findIndex(o=>o.defaultSelected));
 if(mode==='stable')find('leads1').value=60;
 if(mode==='lean')find('variant').value='2';
 update();
}
panel.addEventListener('input',update);
panel.addEventListener('change',update);
window.addEventListener('gtn-language',update);
panel.querySelectorAll('[data-preset]').forEach(btn=>btn.onclick=()=>preset(btn.dataset.preset));
find('edit').onclick=()=>{find('inputs').focus();find('inputs').scrollIntoView()};
find('view').onclick=()=>{
 const invalid=panel.querySelector('input:invalid');
 if(invalid){invalid.reportValidity();return}
 find('variant').focus();find('variant').scrollIntoView();
};
find('save').onclick=()=>{
 if(!packet)return;
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(packet,null,2)],{type:'application/json'}));
 a.download='GTNEra-marketing-'+packet.inputs.date+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};
find('print').onclick=()=>{
 document.body.classList.add('mk-print');
 window.addEventListener('afterprint',()=>document.body.classList.remove('mk-print'),{once:true});
 window.print();
};
panel.hidden=false;update();
if(new URLSearchParams(location.search).get('demo')==='marketing'){
 document.getElementById('project').before(panel);
 panel.open=true;
 window.addEventListener('load',()=>panel.scrollIntoView(),{once:true});
}
})();
