(() => {
 const root=document.getElementById('agentic-marketing');
 if(new URLSearchParams(location.search).get('demo')!=='agentic-marketing'){
  root.remove();return;
 }
 const keys='impressions ctrPct conversionPct returnsPct margin loss production qa rework governance setup monthlyAI media realizationPct'.split(' ');
 const names='Impressions/Sichtkontakte|CTR %|Conversion per click %/Konversion je Klick %|Returns %/Retouren %|Signed contribution per retained order €/Deckungsbeitrag je behaltenem Auftrag € (±)|Extra loss per return €/Zusatzverlust je Retoure €|Production h/Produktion h|QA h|Rework h/Nacharbeit h|Governance h|Setup €|AI per month €/KI monatlich €|Media €/Medien €|Realization %/Realisierung %'.split('|');
 const checks='Comparable scope, window and return policy/Gleicher Umfang, Zeitraum und Retourenregeln|Brand accuracy, independent QA, diversity and compliance accepted/Markentreue, unabhängige QA, Vielfalt und Compliance bestätigt|Independent time and commercial effects/Unabhängige Zeit- und Geschäftseffekte|Feasible staffing/Personal verfügbar'.split('|');
 const defaults=[[100000,2,3,5,100,10,100,10,10,0,0,0,2000,0],[100000,2.4,2.8,6,100,10,60,15,10,5,1500,300,2000,50],[100000,2.6,3,6,100,10,30,20,10,10,6000,1000,2000,50]];
 const ids=['A','B','C'], gates=['scope','quality','independence','capacity'];
 const de=()=>document.documentElement.lang==='de';
 const t=s=>s.split('/')[+de()]||s.split('/')[0];
 const tr=(label,list)=>'<tr><th scope="row">'+label+'</th>'+list.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
 const table=(headers,rows)=>'<div class="i5scroll" tabindex="0"><table><thead><tr>'+headers.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
 const el=id=>root.querySelector('#i5'+id);
 let packet;
 function render(reset=false){
  const old=reset?[]:[...root.querySelectorAll('input,select')].map(e=>[e.value,e.checked]);
  const input=(key,label,value,limit='min="0"')=>'<input type="number" step="any" required '+limit+' aria-label="'+label+'" id="i5'+key+'" value="'+value+'">';
  root.innerHTML=`<style>
  #agentic-marketing{padding:clamp(10px,3vw,32px);background:white;border:1px solid #d6e0ec;border-radius:18px;margin:18px auto;color:#183958}
  #agentic-marketing input[type=number]{min-width:76px;width:100%;max-width:126px;padding:7px}
  #agentic-marketing input[type=checkbox]{width:20px;height:20px}
  #agentic-marketing input::-webkit-inner-spin-button{appearance:none}#agentic-marketing input:invalid{outline:2px solid #ac3410}
  #agentic-marketing select,#agentic-marketing button{padding:9px;margin:5px;border-radius:8px;max-width:100%}
  #agentic-marketing button{background:#234b76;color:white}
  #agentic-marketing h2{margin-top:24px}
  #agentic-marketing td{white-space:nowrap}
  #agentic-marketing .loss{background:#fff0df}#agentic-marketing .gain{background:#def4ef}
  @media(max-width:520px){#agentic-marketing td,#agentic-marketing th{padding:3px;font-size:12px}#agentic-marketing input[type=number]{min-width:66px;padding:3px;font-size:14px;appearance:textfield}}
  @media print{body.i5print main>*:not(#agentic-marketing),body.i5print header,body.i5print footer,body.i5print nav,#agentic-marketing button{display:none!important}
  body.i5print main,body.i5print #agentic-marketing,body.i5print .i5scroll{display:block!important;overflow:visible;padding:0;margin:0;width:100%}
  #agentic-marketing th,#agentic-marketing td{font-size:10px;padding:3px}#agentic-marketing tr{break-inside:avoid}}
  </style><small>GTNEra® · Issue 005 · ${t('Published report · 1 January 2027/Veröffentlichter Bericht · 1. Januar 2027')}</small>
  <h1>Agentic Marketing</h1><p><a href="https://www.linkedin.com/pulse/beyond-automation-economic-value-agentic-marketing-humanai-systems-o8vle">${t('Read Issue 005 on LinkedIn/Issue 005 auf LinkedIn lesen')} ↗</a></p><p>${t('Monthly assumptions · A manual, B AI-assisted, C agentic Human–AI. Exclude media, labor and AI from unit contribution. Count each cost and benefit once. Released hours are potential capacity./Monatliche Annahmen · A manuell, B KI-gestützt, C agentisch mit Mensch und KI. Stückbeitrag ohne Medien-, Arbeits- und KI-Kosten. Kosten und Nutzen nur einmal erfassen. Freie Stunden sind potenzielle Kapazität.')}</p>
  <label>${t('Hourly rate €/Stundensatz €')} ${input('w','EUR/h',60)}</label>
  <label>${t('Method/Methode')} <select id="i5method"><option>M2</option><option>M1</option></select></label>
  <label>${t('Basis/Grundlage')} <select id="i5basis"><option value="illustrative">${t('Comparable by assumption · illustrative/Vergleichbar per Annahme · Beispiel')}</option><option value="pilot">${t('Measured pilot/Gemessener Pilot')}</option></select></label>
  ${table([t('Input/Eingabe'),...ids],keys.map((k,j)=>tr(t(names[j]),ids.map((id,i)=>!i&&[10,11,13].includes(j)?j===13?'—':'0':input(id+j,id+' '+t(names[j]),defaults[i][j],j===4?'':k.endsWith('Pct')?'min="0" max="100"':'min="0"')))).join(''))}
  <h2>${t('Comparison checks/Vergleichsprüfung')}</h2><p>${t('Clear unknown or failed checks. Confirm independently for pilots./Unbekannte oder nicht erfüllte Kriterien abwählen. Im Pilot unabhängig bestätigen.')}</p>
  ${table([t('Required/Erforderlich'),'B − A','C − A'],checks.map((s,j)=>tr(t(s),['B','C'].map(id=>'<input type="checkbox" checked id="i5'+id+gates[j]+'" aria-label="'+id+' '+t(s)+'">'))).join(''))}
  <button id="i5reset">${t('Reset/Zurücksetzen')}</button>
  <p>${t('M2 values gross released time at its realized share and charges added hours in full. M1 assumes added work fits paid capacity and discounts only positive net release. Choose one method. Compare alternatives before deployment. Migration costs excluded./M2 bewertet freie Zeit anteilig und Mehrarbeit voll. M1 setzt freie bezahlte Kapazität voraus und gewichtet nur positive Nettofreisetzung. Methoden getrennt verwenden. Vergleich vor Einführung ohne Migrationskosten.')}</p>
  <div id="i5results" aria-live="polite"></div><button id="i5json">JSON</button><button id="i5csv">CSV</button><button id="i5print">${t('Print/Drucken')} · PDF</button>`;
  root.querySelectorAll('input,select').forEach((e,i)=>{if(old[i]){e.value=old[i][0];if(e.type==='checkbox')e.checked=old[i][1]}});
  el('basis').onchange=()=>{root.querySelectorAll('[type=checkbox]').forEach(e=>e.checked=false);update()};
  el('reset').onclick=()=>render(true);
  el('json').onclick=()=>save('json');el('csv').onclick=()=>save('csv');
  el('print').onclick=()=>{document.body.classList.add('i5print');window.print()};
  update();
 }
 function calculate(){
  const w=el('w').valueAsNumber,method=el('method').value;
  const inputs=ids.map((id,i)=>Object.fromEntries(keys.map((k,j)=>[k,el(id+j)?.valueAsNumber??defaults[i][j]])));
  const checks=ids.map(id=>Object.fromEntries(gates.map(k=>[k,el(id+k)?.checked??true])));
  const eligible=checks.map(g=>Object.values(g).every(Boolean));
  const A=inputs[0];
  const components=inputs.map(x=>{
   const clicks=x.impressions*x.ctrPct/100,orders=clicks*x.conversionPct/100,returns=orders*x.returnsPct/100,retained=orders-returns;
   const G=retained*x.margin-returns*x.loss;
   let R=0,D=0,hours=0;
   for(const k of keys.slice(6,10)){hours+=x[k];R+=Math.max(0,A[k]-x[k]);D+=Math.max(0,x[k]-A[k])}
   return {clicks,orders,returns,retained,G,hours,R,D,netHours:R-D,addedQA:Math.max(0,x.qa-A.qa),addedGovernance:Math.max(0,x.governance-A.governance),cost:x.setup-A.setup+12*(x.monthlyAI-A.monthlyAI+x.media-A.media),releasedValue:12*w*R*x.realizationPct/100,addedCost:12*w*D};
  });
  components.forEach(x=>x.commercial=12*(x.G-components[0].G));
  const both=eligible[1]&&eligible[2],C=inputs[2];
  const models={};
  for(const m of ['M2','M1']){
   function labor(i,r=inputs[i].realizationPct/100){
    const {R,D,netHours:h}=components[i];
    return 12*w*(m==='M2'?r*R-D:Math.min(h,0)+r*Math.max(0,h));
   }
   function value(i,r,p=inputs[i].conversionPct){
    if(!eligible[i])return null;
    const x=inputs[i],a=components[i];
    const g=a.clicks*p/100*((1-x.returnsPct/100)*x.margin-x.returnsPct/100*x.loss);
    return 12*(g-components[0].G)+labor(i,r)-a.cost;
   }
   const roi=(v,c)=>v!==null&&c>0?100*v/c:null;
   const compare=(i,j,ok)=>{
    const cost=components[i].cost-components[j].cost,net=ok?value(i)-value(j):null;
    return {eligible:ok,cost,labor:labor(i)-labor(j),net,roiPct:roi(net,cost)};
   };
   const rootPct=(a,b)=>a===b?null:-100*a/(b-a);
   const delta=r=>value(2,r)-value(1,r);
   models[m]={BA:compare(1,0,eligible[1]),CA:compare(2,0,eligible[2]),CB:compare(2,1,both),
    crossoverPct:both?rootPct(delta(0),delta(1)):null,
    conversionPct:eligible[2]?rootPct(value(2,undefined,0),value(2,undefined,100)):null};
   if(m===method&&eligible[2])models[m].grid=[1,2,3,4,5].map(p=>[p,...[0,.25,.5,.75,1].map(r=>value(2,r,p))]);
  }
  return {schema:'GTNEra.issue005.funnel.1',currency:'EUR',months:12,basis:el('basis').value,assumptions:{M2:'gross released time at realized share and added work at full cost',M1:'paid capacity absorbs added work and only positive net release discounted',grid:'C-A EUR; conversionPct then realization 0/25/50/75/100%',comparison:'ex ante; migration excluded'},method,hourlyRate:w,ids,inputs,checks,eligible,components,models};
 }
 function update(){
  packet=null;const out=el('results');
  for(const id of ['json','csv','print'])el(id).disabled=true;
  out.textContent=t('Check numbers and ranges. Rates must be between 0 and 100%./Zahlen und Bereiche prüfen. Prozentsätze zwischen 0 und 100 %.');
  if(root.querySelector(':invalid'))return;
  const data=calculate();
  if(flat(data).some(([,v])=>typeof v==='number'&&!Number.isFinite(v)))return;
  packet=data;
  for(const id of ['json','csv','print'])el(id).disabled=false;
  const fmt=(v,n=2)=>v===null?'—':v.toLocaleString(de()?'de-DE':'en-GB',{minimumFractionDigits:n===2?2:0,maximumFractionDigits:n});
  const rate=v=>v===null?'—':fmt(v,9)+'%'+(v<0||v>100?t(' (infeasible)/ (unerreichbar)'):'');
  let s='<h2>'+t('Monthly funnel and annual bridge · EUR/Monatlicher Trichter und Jahresrechnung · EUR')+'</h2>';
  const labels=['Clicks/Klicks','Orders/Aufträge','Returns/Retouren','Retained/Verbleibend','Contribution/Deckungsbeitrag','Hours/Stunden','Gross release h/Brutto frei h','Added h/Mehrarbeit h','Net h/Netto h','+ QA h','+ Governance h','Δ '+t('Spend · 12 m/Ausgaben · 12 M'),'M2 + '+t('Release · 12 m/Frei · 12 M'),'M2 − '+t('Added · 12 m/Mehrarbeit · 12 M'),'Δ '+t('Contribution · 12 m/Beitrag · 12 M')];
  s+=table(['',...ids],Object.keys(data.components[0]).map((k,j)=>tr(t(labels[j]),data.components.map(x=>fmt(x[k],j<4?5:2)))).join(''));
  s+='<h2>'+t('Year one · ROI on incremental expenditure/Jahr eins · Rendite auf Zusatzausgaben')+'</h2>';
  const methods=data.method==='M2'?['M2','M1']:['M1','M2'];
  s+=table(['',...methods.flatMap(m=>['B−A','C−A','C−B'].map(k=>m+' '+k))],['Eligible/Vergleichbar','Δ €','Labor €/Arbeit €','Net €/Netto €','ROI %'].map((l,i)=>tr(t(l),methods.flatMap(m=>['BA','CA','CB'].map(k=>{const x=data.models[m][k];return i?fmt(x[['','cost','labor','net','roiPct'][i]]):x.eligible?t('Yes/Ja'):t('Blocked/Gesperrt')})))).join(''));
  s+='<p>'+t('— unavailable. Failed checks suppress net and ROI. ROI requires positive incremental spending./— nicht verfügbar. Fehlende Kriterien sperren Nettowert und Rendite. Rendite erfordert positive Zusatzausgaben.')+'</p>';
  s+=table(['',...methods],tr(t('C = B · common realization/C = B · gemeinsame Realisierung'),methods.map(m=>rate(data.models[m].crossoverPct)))+tr(t('C = A · conversion/C = A · Konversion'),methods.map(m=>rate(data.models[m].conversionPct))));
  const grid=data.models[data.method].grid;
  if(grid)s+='<h2>'+data.method+' · C − A (€)</h2><p>'+t('Rows vary conversion per click, columns vary realization. Other inputs fixed./Zeilen variieren Konversion je Klick, Spalten die Realisierung. Übrige Eingaben konstant.')+'</p>'+table(['%','0%','25%','50%','75%','100%'],grid.map(([p,...row])=>tr(p+'%',row.map(v=>'<span class="'+(v<0?'loss':'gain')+'">'+fmt(v)+'</span>'))).join(''));
  out.innerHTML=s;
 }
 function flat(x,key=''){return x!==null&&typeof x==='object'?Object.entries(x).flatMap(([k,v])=>flat(v,key?key+'.'+k:k)):[[key,x]]}
 function save(type){
  if(!packet)return;
  const a=document.createElement('a');
  const content=type==='json'?JSON.stringify(packet,null,2):'field,value\r\n'+flat(packet).map(r=>r.join(',')).join('\r\n');
  a.href=URL.createObjectURL(new Blob([content],{type:type==='json'?'application/json':'text/csv'}));
  a.download='GTNEra-Issue005.'+type;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
 }
 root.addEventListener('input',update);
 window.addEventListener('gtn-language',()=>render());
 window.addEventListener('afterprint',()=>document.body.classList.remove('i5print'));
 render();
 window.addEventListener('load',()=>root.scrollIntoView());
})();
