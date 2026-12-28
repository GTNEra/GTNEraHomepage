// Site copy only. Never send text, form data or calculations to a translation service.
(() => {
  const menu = document.getElementById('menu-btn');
  if (!menu) return;
  const css = document.createElement('style');
  css.textContent = `
    #gtn-lang{flex:none;display:flex;align-items:center;padding:3px;background:#eff4fa;border-radius:20px;margin:0 6px}
    #gtn-lang button{font:600 13px/1.2 system-ui;cursor:pointer;background:transparent;color:#244967;border:0;border-radius:18px;padding:9px 10px}
    #gtn-lang [aria-pressed=true]{color:white;background:#234b76}
    #gtn-lang button:focus-visible{outline:2px solid #994000}
    html:lang(de) .mission span{white-space:normal!important}
    html:lang(de) body{overflow-wrap:anywhere;hyphens:auto}
    html:lang(de) #gtn-nav{gap:14px;font-size:.92rem}
    html:lang(de) #gtn-nav>*{margin-left:0}
    html:lang(de) #gtn-nav ul{min-width:14rem}
    @media(max-width:1279px){
      header #menu-btn{display:flex!important}
      header #gtn-nav{display:none!important}
      header #mobile-nav:not(.hidden){display:block!important;max-height:75vh;overflow:auto}
      #gtn-lang{margin-left:auto;margin-right:10px}
    }
    @media(max-width:420px){
      header div:has(>#gtn-lang){padding-inline:9px}
      header div:has(>#gtn-lang)>:first-child span{font-size:17px}
      header div:has(>#gtn-lang)>:first-child img{height:30px;width:auto}
      #gtn-lang button{padding:9px 7px}
    }
    @media print{#gtn-lang{display:none}}
  `;
  document.head.append(css);
  const control = document.createElement('div');
  control.id='gtn-lang';
  control.setAttribute('role','group');
  control.setAttribute('aria-label','Language / Sprache');
  control.innerHTML='<button type="button" lang="en" title="English · original">EN</button><button type="button" lang="de" title="Deutsch · teilweise maschinell übersetzt">DE</button>';
  menu.before(control);
  if(location.pathname.startsWith('/legal/')){
    const notice=document.createElement('p');
    notice.setAttribute('translate','no');
    notice.style.cssText='max-width:42rem;margin:1rem auto;padding:0 1rem;color:#495c70';
    notice.textContent='Maschinell unterstützte Arbeitsübersetzung. Zum englischen Original wechseln Sie oben auf EN.';
    notice.hidden=true;
    document.querySelector('header').after(notice);
    window.addEventListener('gtn-language',()=>notice.hidden=locale!=='de');
  }
  const key='gtnera.language';
  let locale='en', pending, words={}, request=0;
  const originals=new WeakMap();
  const skip='script,style,pre,code,textarea,noscript,math,mjx-container,#gtn-lang,#practice-en,#practice-de,[translate=no],[contenteditable=true]';
  const compact=s=>s.trim().replace(/\s+/g,' ');
  const number=/-?(?:€|£|\$|US\$|CA\$|CHF ?|UAH ?)?\d[\d,]*(?:\.\d+)?/g;
  const templates=new Map();
  function prepare(){
    for(const [a,b] of Object.entries(words)){
      const nums=a.match(number);
      if(!nums || !/[a-zA-Z]{2}/.test(a) || nums.join('|')!==b.match(number)?.join('|')) continue;
      templates.set(a.replace(number,'#'),b.replace(number,'#'));
    }
  }
  function display(s){
    const m=s.match(/^(-?)([^\d]*)([\d,]+)(\.\d+)?$/);
    if(!m)return s;
    return m[1]+m[3].replaceAll(',','.')+(m[4]||'').replace('.',',')+(m[2]?' '+m[2].trim():'');
  }
  function translate(s){
    let m;
    if((m=s.match(/^([\d.,]+)% · (Selected|current|Break-even)$/)))return display(m[1])+' % · '+({Selected:'Ausgewählt',current:'aktuell','Break-even':'Gewinnschwelle'})[m[2]];
    if((m=s.match(/^([\d.,]+) h released · ([\d.,]+) h added per month/)))return display(m[1])+' h frei · '+display(m[2])+' h zusätzlich pro Monat. Jede Übergabe nur einmal zählen.';
    if((m=s.match(/^([\d.,]+)% · Your estimate$/)))return display(m[1])+' % · Ihre Schätzung';
    if((m=s.match(/^([\d.,]+) \/ yr$/)))return display(m[1])+' / Jahr';
    if((m=s.match(/^([\d.,]+) · current$/)))return display(m[1])+' · aktuell';
    if((m=s.match(/^(.+) extra teams × (\d+) months. Gross benefit (.+) · Added costs (.+)\. Portfolio (.+)$/)))return m[1].replace(/Limited to (\d+) remaining teams\./,'Begrenzt auf $1 verbleibende Teams.').replace('Multiple slots require additional matching times or staff.','Mehrere Termine erfordern weitere gemeinsame Zeiten oder zusätzliches Personal.')+' weitere Teams × '+m[2]+' Monate. Bruttonutzen '+display(m[3])+' · Zusatzkosten '+display(m[4])+'. '+({'positive.':'Gesamtergebnis positiv.','breaks even.':'Kosten gedeckt.','still below break-even.':'Kosten noch nicht gedeckt.'})[m[5]];
    if(s.endsWith(' If no one leaves, the model counts no avoided loss that year.')&&!s.startsWith('Break-even'))return (s.startsWith('No additional')?'Keine zusätzlichen Kosten zu decken.':'Selbst bei sicherem Austritt sind diese Kosten unter den aktuellen Annahmen nicht gedeckt.')+' Ohne Austritt wird für das Jahr kein vermiedener Verlust angesetzt.';
    if(s.endsWith(' Compare the same work at the same quality. Count rejections, corrections and sign-off time.')){
      const extra=s.match(/Check capacity in (.+) first\. It needs (.+) extra hours each month\./);
      const advice=s.startsWith('Test')?'Prüfen Sie im Pilotprojekt, wie viel freie Zeit tatsächlich bezahlte Arbeit ersetzt oder zu nutzbaren Ergebnissen führt.':s.startsWith('Year-one')?'Die Gewinnschwelle ist im ersten Jahr selbst bei 100 % nicht erreichbar. Prüfen Sie Ablauf und Kosten.':s.startsWith('Check')?'Prüfen Sie vor der Einführung, ob der nötige Realisierungsanteil erreichbar ist.':'Noch kein messbarer Arbeitszeitvorteil. Prüfen Sie Ausgangswerte und Vergleichsumfang.';
      return advice+(extra?' Prüfen Sie zuerst die Kapazität im Bereich '+extra[1]+'. Mehrbedarf: '+display(extra[2])+' Stunden pro Monat.':'')+' Vergleichen Sie dieselbe Arbeit bei gleicher Qualität. Berücksichtigen Sie Ablehnungen, Korrekturen und Freigabezeiten.';
    }
    if((m=s.match(/^Showing (\d+) of (\d+)$/)))return m[1]+' von '+m[2]+' Treffern';
    if((m=s.match(/^Calculated (.+) · GTNEra® AI Value Assessment · Model (.+)$/)))return 'Berechnet am '+m[1]+' · GTNEra® KI-Wirtschaftlichkeit · Modell '+m[2];
    if((m=s.match(/^Released value credited at (.+)%$/)))return 'Angerechneter Zeitwert bei '+display(m[1])+' %';
    if((m=s.match(/^Affected volume · (.+) · excluded from the economic estimate$/)))return 'Betroffener Produktionswert · '+display(m[1])+' · nicht in der Wirtschaftlichkeitsrechnung enthalten';
    if((m=s.match(/^Modelled first-year net value at (.+)% realisation: (.+)$/)))return 'Nettonutzen im ersten Jahr bei '+display(m[1])+' % Realisierung: '+display(m[2]);
    if((m=s.match(/^Expected net protection value: (.+)$/)))return 'Erwarteter Nettonutzen der Absicherung: '+display(m[1]);
    if((m=s.match(/^(.+) of 19 teams · (.+) in year one$/)))return m[1]+' von 19 Teams · '+display(m[2])+' im ersten Jahr';
    if((m=s.match(/^(.+) year-one net · (.+) change$/)))return display(m[1])+' netto im ersten Jahr · Änderung '+display(m[2]);
    if((m=s.match(/^(Separate plans|Overstatement): (.+)$/)))return (m[1]==='Separate plans'?'Einzelplanungen: ':'Überschätzung: ')+display(m[2]);
    if((m=s.match(/^First-year net at (.+)% · (.+?)\. (.+)$/)))return 'Nettonutzen im ersten Jahr bei '+display(m[1])+' % · '+display(m[2])+'. '+(m[3].startsWith('Shortfall:')?'Durchschnittlicher Fehlbetrag pro Monat: '+display(m[3].split(' ')[1]):m[3].startsWith('Break-even')?'Kosten gedeckt, kein Spielraum für Zusatzkosten.':'Prüfen Sie, ob der angenommene Nutzen wiederholbar ist.');
    if((m=s.match(/^(.+) · ([\d,.]+) accepted results\/month · (.+)$/)))return (words[m[1]]||m[1])+' · '+display(m[2])+' abgenommene Ergebnisse/Monat · '+m[3];
    if((m=s.match(/^Acceptance criteria: (.+)$/)))return 'Abnahmekriterien: '+(words[m[1]]||m[1]);
    if((m=s.match(/^Stage (\d+) · ([A-Z]{3})$/)))return 'Prozessschritt '+m[1]+' · '+m[2];
    if((m=s.match(/^([\d.,]+) months$/)))return display(m[1])+' Monate';
    if(/^[-\d€£$]/.test(s)&&/^[-\d€£$.,%+ /()h]+$/.test(s))return s.replace(number,display);
    if(s.endsWith(' · unreachable'))return display(s.split('%')[0])+' % · nicht erreichbar';
    const tpl=templates.get(s.replace(number,'#'));
    if(tpl&&tpl.includes('#')&&!/GTN-|Issue |https?:|@/.test(s)){
      const nums=s.match(number)||[];
      let i=0;
      if(nums.length===tpl.split('#').length-1)return tpl.replaceAll('#',()=>display(nums[i++]));
    }
    return Object.hasOwn(words,s)?words[s]:s;
  }
  window.gtnText=s=>locale==='de'?translate(compact(s)):s;
  function apply(node,attr){
    const current=attr?node.getAttribute(attr):node.data;
    if(!current?.trim())return;
    if(!originals.has(node))originals.set(node,new Map());
    const state=originals.get(node), old=state.get(attr);
    const raw=old?.shown===current?old.raw:current;
    const value=compact(raw);
    const translated=locale==='de'?translate(value):value;
    const shown=translated===value?raw:raw.replace(raw.trim(),()=>translated);
    state.set(attr,{raw,shown});
    if(current===shown)return;
    if(attr)node.setAttribute(attr,shown);
    else{
      const p=node.parentElement;
      if(p?.tagName==='OPTION'&&!p.hasAttribute('value'))p.value=p.value;
      node.data=shown;
    }
  }
  const attrs=['title','alt','placeholder','aria-label'];
  function visit(n){
    if(n.nodeType===3){if(!n.parentElement?.closest(skip))apply(n);return}
    if(n.nodeType!==1||n.closest(skip))return;
    for(const a of attrs)if(n.hasAttribute(a))apply(n,a);
    n.childNodes.forEach(visit);
  }
  const observer=new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='childList')r.addedNodes.forEach(visit);
      else if(r.type==='attributes')apply(r.target,r.attributeName);
      else visit(r.target);
    }
  });
  async function set(lang,save){
    const id=++request;
    if(lang==='de'){
      try{
        pending??=fetch('/assets/js/site-de.json?v=7').then(r=>r.json()).then(data=>{words=data;prepare()});
        await pending;
      }catch{
        pending=null;
        control.lastChild.title='Übersetzung konnte nicht geladen werden. Bitte erneut versuchen.';
        return;
      }
    }
    if(id!==request)return;
    observer.disconnect();
    const wasGerman=locale==='de';
    locale=lang;
    document.documentElement.lang=lang;
    if(save)try{
      localStorage.setItem(key,lang);
      const url=new URL(location.href);
      if(url.searchParams.has('lang')&&url.searchParams.get('lang')!==lang){
        url.searchParams.set('lang',lang);
        history.replaceState(history.state,'',url);
      }
    }catch{}
    for(const btn of control.children)btn.setAttribute('aria-pressed',String(btn.lang===lang));
    if(lang==='de'||save||wasGerman){
      visit(document.body);
      document.querySelectorAll('title').forEach(visit);
    }
    if(lang==='de')observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
    if(save||lang==='de')document.querySelector('[aria-controls="practice-'+lang+'"]')?.click();
    window.dispatchEvent(new Event('gtn-language'));
  }
  for(const btn of control.children)btn.onclick=()=>set(btn.lang,true);
  const param=new URLSearchParams(location.search).get('lang');
  let saved;
  try{saved=localStorage.getItem(key)}catch{}
  const explicit=['de','en'].includes(param);
  set(explicit?param:saved==='de'?'de':'en',explicit);
  window.addEventListener('pageshow',e=>{
    if(e.persisted)try{set(localStorage.getItem(key)==='de'?'de':'en',false)}catch{}
  });
})();
