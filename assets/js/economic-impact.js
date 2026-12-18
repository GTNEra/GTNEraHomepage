(() => {
  'use strict';
  const form = document.getElementById('scenario-editor');
  if (!form) return;
  const $ = id => document.getElementById(id);
  const presets = {
    '5A': [100, 0.7931, 3, 60, 1500, 200, 70, false],
    '5B': [100, 1, 3, 60, 1500, 200, 70, false],
    '5C': [100, 1.19, 0, 60, 1500, 200, 70, true],
    '002': [100, 0.749, 0, 60, 1500, 200, 100, false]
  };
  const names = ['baseline','factor','review','wage','setup','monthly','share','included'];
  const numbers = new Intl.NumberFormat('en-IE', {maximumFractionDigits:2});
  const money = new Intl.NumberFormat('en-IE', {style:'currency',currency:'EUR'});
  const ranges = Array.from(form.querySelectorAll('[data-range]'));
  const outputs = Array.from(document.querySelectorAll('#scenario-results output'));
  const chart = $('roi-chart');
  const colors = {ink:'#1E3651',muted:'#596979',line:'#E5EAF0',purple:'#705879',orange:'#994000'};
  let active = '5A';
  let latest = null;
  let frame = 0;
  const pct = n => numbers.format(n*100)+'%';
  const text = (id, value) => {const e=$(id);if(e)e.textContent=value;};
  const width = (id,n) => {const e=$(id); if(e)e.style.width=Math.max(0,Math.min(100,n))+'%';};
  const position = (id,n) => {const e=$(id); if(e)e.style.left=Math.max(0,Math.min(100,n))+'%';};
  function resultAt(model, share) {
    const annual = model.value > 0 ? model.value*share : model.value;
    const net = annual-model.cost;
    return {annual,net,roi:model.cost>0?100*(net/model.cost):null};
  }
  function calculate(input) {
    const baseline=input.baseline.valueAsNumber;
    const hours=baseline*input.factor.valueAsNumber+(input.included.checked?0:input.review.valueAsNumber);
    const delta=baseline-hours;
    const value=12*delta*input.wage.valueAsNumber;
    const cost=input.setup.valueAsNumber+12*input.monthly.valueAsNumber;
    const share=input.share.valueAsNumber/100;
    const threshold=value>0?cost/value:null;
    const model={baseline,hours,delta,value,cost,share,threshold};
    const result=resultAt(model,share);
    const boundary=[resultAt(model,0),resultAt(model,1)];
    const all=[baseline,hours,delta,value,cost,share,threshold,
      result.annual,result.net,result.roi,...boundary.flatMap(p=>[p.annual,p.net,p.roi])];
    return all.every(n=>n===null||Number.isFinite(n))?{...model,...result}:null;
  }
  function syncRanges() {
    ranges.forEach(range=>{
      const field=form.elements[range.dataset.range];
      range.disabled=field.disabled;
      const val=field.valueAsNumber;
      const base=Number(range.dataset.defaultMax);
      // Numeric inputs remain authoritative; extend the slider for larger custom inputs.
      range.max=String(Number.isFinite(val)&&val>base?val:base);
      if(Number.isFinite(val)&&val>=0){range.value=String(val);range.setAttribute('aria-valuetext',numbers.format(val));}
      else {range.value='0';range.removeAttribute('aria-valuetext');}
    });
  }
  function scheduleChart() {
    if(frame) cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{frame=0;drawChart(latest);});
  }
  function drawChart(m) {
    if(!chart || !m)return;
    const ctx=chart.getContext('2d');if(!ctx)return;
    const rect=chart.getBoundingClientRect();
    if(rect.width<80||rect.height<80)return;
    const W=rect.width,H=rect.height,dpr=Math.min(window.devicePixelRatio||1,2);
    chart.width=Math.round(W*dpr);chart.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    if(m.cost===0){
      text('roi-chart-note','ROI is undefined when incremental AI cost is zero. The table still shows modeled net effects.');
      chart.hidden=true;return;
    }
    chart.hidden=false;
    const first=resultAt(m,0).roi,last=resultAt(m,1).roi,current=m.roi;
    let lo=Math.min(0,first,last),hi=Math.max(0,first,last);
    if(lo===hi){lo=-10;hi=10;}
    const span=hi-lo;
    if(!Number.isFinite(span)||span<=0){
      chart.hidden=true;text('roi-chart-note','The ROI range is too large to plot; use the numerical table.');return;
    }
    const compact=new Intl.NumberFormat('en-IE',{notation:'compact',maximumFractionDigits:1});
    const yfmt=n=>Math.abs(n)>=10000?compact.format(n)+'%':numbers.format(n)+'%';
    ctx.font='11px system-ui, sans-serif';
    const values=[lo,lo+span/4,lo+span/2,lo+span*3/4,hi];
    const padL=Math.min(W*.37,Math.max(46,...values.map(v=>ctx.measureText(yfmt(v)).width+10)));
    const padR=13,padT=13,padB=31;
    const x=r=>padL+r*(W-padL-padR);
    const y=v=>padT+(1-(v-lo)/span)*(H-padT-padB);
    ctx.lineWidth=1;ctx.font='11px system-ui, sans-serif';
    for(const v of values){
      const py=y(v);ctx.strokeStyle=colors.line;ctx.beginPath();ctx.moveTo(padL,py);ctx.lineTo(W-padR,py);ctx.stroke();
      ctx.fillStyle=colors.muted;ctx.textAlign='right';ctx.textBaseline='middle';ctx.fillText(yfmt(v),padL-6,py);
    }
    ctx.strokeStyle=colors.muted;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(padL,y(0));ctx.lineTo(W-padR,y(0));ctx.stroke();ctx.setLineDash([]);
    for(const r of [0,.25,.5,.75,1]){
      ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle=colors.muted;
      ctx.fillText(Math.round(r*100)+'%',x(r),H-padB+7);
    }
    ctx.strokeStyle=colors.purple;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x(0),y(first));ctx.lineTo(x(1),y(last));ctx.stroke();
    if(m.threshold!==null&&m.threshold>=0&&m.threshold<=1){
      ctx.strokeStyle=colors.orange;ctx.lineWidth=1.5;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(x(m.threshold),y(0));ctx.lineTo(x(m.threshold),H-padB);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle=colors.orange;ctx.beginPath();ctx.arc(x(m.threshold),y(0),4,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle=colors.ink;ctx.beginPath();ctx.arc(x(m.share),y(current),5,0,Math.PI*2);ctx.fill();
    text('roi-chart-note','Purple line: modeled ROI. Navy point: selected realization. Orange marker: break-even when feasible. Current ROI '+numbers.format(current)+'%.');
  }
  function render(m) {
    $('economic-live-charts').hidden=!m;
    latest=m;
    if(!m)return;
    const max=Math.max(m.baseline,m.hours,1);
    width('live-baseline-bar',100*m.baseline/max);
    width('live-assisted-bar',100*m.hours/max);
    text('live-baseline',numbers.format(m.baseline)+' h');
    text('live-assisted',numbers.format(m.hours)+' h');
    text('live-time-summary','Baseline: '+numbers.format(m.baseline)+' h/month · AI-assisted: '+numbers.format(m.hours)+' h/month · Net time saved: '+numbers.format(m.delta)+' h/month.');
    const rail=$('threshold-slider-visual');
    rail.hidden=m.value<=0;
    width('threshold-progress',m.share*100);
    position('threshold-current',m.share*100);
    const feasible=m.threshold!==null&&m.threshold>=0&&m.threshold<=1;
    $('threshold-marker').hidden=!feasible;
    $('threshold-zone').hidden=!feasible;
    if(feasible){position('threshold-marker',m.threshold*100);position('threshold-zone',m.threshold*100);}
    text('live-share',pct(m.share));
    text('live-threshold',m.threshold===null?'Not applicable':pct(m.threshold));
    const explanation=m.threshold===null?(m.cost===0?'No positive time value and no incremental AI cost to recover.':'No positive annual time value: realization cannot cover positive AI costs.'):
      m.threshold>1?'Even 100% realization would not recover the incremental AI cost.':
      m.share>=m.threshold?'The selected realization reaches or exceeds the modeled break-even share.':'The selected realization is below the modeled break-even share.';
    text('threshold-explanation',explanation);
    text('live-net',money.format(m.net));
    $('live-net').dataset.sign=m.net<0?'negative':m.net>0?'positive':'neutral';
    text('live-roi',m.roi===null?'Undefined':numbers.format(m.roi)+'%');
    $('live-roi').dataset.sign=m.roi===null?'neutral':m.roi<0?'negative':m.roi>0?'positive':'neutral';
    const rs=[0,.25,.5,.75,1,m.share];
    if(feasible)rs.push(m.threshold);
    const tbody=$('roi-sensitivity-values');
    tbody.replaceChildren();
    [...new Set(rs)].sort((a,b)=>a-b).forEach(r=>{
      const result=resultAt(m,r), row=document.createElement('tr');
      const labels=[pct(r)+(r===m.share?' · Selected':'')+(r===m.threshold?' · Break-even':''),money.format(result.net),result.roi===null?'Undefined':numbers.format(result.roi)+'%'];
      labels.forEach((v,i)=>{const cell=document.createElement(i===0?'th':'td');if(i===0)cell.scope='row';cell.textContent=v;row.appendChild(cell);});
      tbody.appendChild(row);
    });
    chart.hidden=m.cost===0;
    if(m.cost===0)text('roi-chart-note','ROI is undefined at zero incremental AI cost; net effect remains available below.');
    else scheduleChart();
  }
  function update() {
    const input=form.elements;
    input.review.disabled=input.included.checked;
    syncRanges();
    const valid=form.checkValidity();
    const m=valid?calculate(input):null;
    text('input-message',!valid?'Complete each active field with a value in the indicated range.':!m?'These inputs exceed the calculation range.':'');
    const values=m?[numbers.format(m.hours)+' h',numbers.format(m.delta)+' h',money.format(m.cost),money.format(m.annual),money.format(m.net),
      m.roi===null?'Undefined · zero AI cost':numbers.format(m.roi)+'%',
      m.threshold===null?'No positive time value':pct(m.threshold)]:[];
    outputs.forEach((el,i)=>el.textContent=m?values[i]:'—');
    text('interpretation',!m?'':m.threshold===null?(m.cost>0?'Positive AI costs cannot be covered by time savings in this scenario.':'There is no AI cost to recover and no positive time value.'):m.threshold>1?'Even realizing all saved time would leave part of the first-year cost uncovered.':'Break-even is the share of saved time needed to cover first-year AI costs.');
    render(m);
  }
  function loadPreset(id) {
    if(!presets[id])return;
    active=id;
    names.forEach((name,i)=>{
      const field=form.elements[name];
      if(field.type==='checkbox')field.checked=presets[id][i];else field.value=presets[id][i];
    });
    const issue=id==='002'?'002':'001';
    const link=$('base-scenario');link.href='#issue-'+issue;
    link.textContent='Issue '+issue+' · '+(id==='002'?'Economic realization':id);
    form.querySelectorAll('[data-copy]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.copy===id)));
    update();
  }
  document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',()=>{
    loadPreset(button.dataset.copy);
    form.elements.baseline.focus();
  }));
  form.addEventListener('input',event=>{
    const range=event.target.closest('[data-range]');
    if(range)form.elements[range.dataset.range].value=range.value;
    update();
  });
  $('reset-scenario').addEventListener('click',()=>loadPreset(active));
  if('ResizeObserver' in window&&chart)new ResizeObserver(()=>{if(latest&&latest.cost>0)scheduleChart();}).observe(chart.parentElement);
  else window.addEventListener('resize',scheduleChart);
  loadPreset(location.hash==='#issue-002'?'002':'5A');
})();
