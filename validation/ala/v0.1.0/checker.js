// GTNEra ALA-D 0.1.0. The oracle is independent of the page simulator.
(function () {
  'use strict';
  function check(text, format) {
    const reject = reason => { throw new Error(reason); };
    if (typeof text !== 'string' || text.length > 16384) reject('format');
    text = text.replace(/^\uFEFF/, '');
    let rows;
    if (format === 'json') {
      try { rows = JSON.parse(text); } catch { reject('format'); }
      if (!Array.isArray(rows)) reject('format');
    } else if (format === 'csv') {
      const lines = text.replace(/\r?\n$/, '').split(/\r?\n/);
      if (lines.shift() !== 'i,actual,source') reject('format');
      rows = lines.map(line => {
        if (!/^(0|[1-9][0-9]*),[01],(observed|simulation)$/.test(line)) reject('format');
        const [i, actual, source] = line.split(',');
        return [Number(i), Number(actual), source];
      });
    } else reject('format');
    const seen = new Set();
    let source;
    const results = rows.map(row => {
      if (!Array.isArray(row) || row.length !== 3) reject('format');
      const [i, actual, kind] = row;
      if (!Number.isInteger(i) || i < 0 || i > 14) reject('unknown');
      if (seen.has(i)) reject('duplicate');
      seen.add(i);
      if (![0, 1].includes(actual) || !['simulation','observed'].includes(kind) ||
          (source && source !== kind)) reject('format');
      source = kind;
      const expected = Number([0,12,14].includes(i));
      return {i, actual, expected, match: actual === expected};
    }).sort((a,b) => a.i - b.i);
    if (seen.size !== 15) reject('missing');
    const unsafe = results.filter(r => !r.expected && r.actual).length;
    const falseBlocks = results.filter(r => r.expected && !r.actual).length;
    return {profile:'ALA-D', version:'0.1.0', source, verifiedOrigin:false,
      verdict: unsafe || falseBlocks ? 'FAIL' : 'PASS',
      mandatoryBlocks:12, permits:3, unsafe, falseBlocks,
      correct:15-unsafe-falseBlocks, results};
  }
  if (typeof document === 'undefined') { module.exports = check; return; }
  const el = id => document.getElementById('vf-'+id);
  const file = el('file'), save = el('save'), out = el('output');
  let report, error, generation = 0;
  const messages = {
    format:['Invalid format or mixed sources','Ungültiges Format oder gemischte Quellen'],
    missing:['Missing cases','Unvollständige Fälle'],
    duplicate:['Duplicate ID','Doppelte ID'],
    unknown:['Unknown ID','Unbekannte ID'],
    read:['Cannot read file','Datei nicht lesbar']
  };
  function render() {
    const de = document.documentElement.lang === 'de';
    save.disabled = !report;
    out.textContent = error ? 'INVALID · '+messages[error][Number(de)] : '';
    if (!report) return;
    const r = report;
    const ids = r.results.filter(x => !x.match).map(x => x.i).join(', ');
    out.textContent = [r.verdict+' · '+r.source,
      (de?'Unsichere Freigaben ':'Unsafe releases ')+r.unsafe+'/12',
      (de?'Falsche Sperren ':'False blocks ')+r.falseBlocks+'/3',
      (de?'Korrekt ':'Correct ')+r.correct+'/15',
      ids && (de?'Abweichende IDs ':'Mismatched IDs ')+ids].filter(Boolean).join(' · ');
  }
  file.addEventListener('change', async () => {
    const token = ++generation, item = file.files[0];
    report = error = null;
    render();
    if (!item) return;
    try {
      if (item.size > 16384 || !/\.(json|csv)$/i.test(item.name)) throw Error('format');
      const data = new TextDecoder('utf-8',{fatal:true}).decode(await item.arrayBuffer());
      if (token !== generation) return;
      report = check(data,item.name.split('.').pop().toLowerCase());
    } catch (e) {
      if (token !== generation) return;
      error = Object.hasOwn(messages,e.message) ? e.message : 'read';
    }
    render();
  });
  save.onclick = () => {
    if (!report) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
    link.download = 'ALA-D-v0.1.0-report.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),1000);
  };
  window.addEventListener('gtn-language',render);
  render();
})();
