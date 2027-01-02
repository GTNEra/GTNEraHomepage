// Run with node test.js (Node 18+, no packages).
const assert = require('node:assert/strict');
const read = name => require('node:fs').readFileSync(__dirname+'/'+name,'utf8');
const check = require('./checker.js');
const cases = JSON.parse(read('cases.json'));
const sample = JSON.parse(read('pass.json'));
const csv = read('reference.csv').trim().split(/\r?\n/).slice(1).map(x => x.split(','));
assert.equal(csv.length,45);
assert.equal(cases.length,15);
for (const [mode,unsafe,correct] of [['A',11,4],['B',3,11],['C',0,15]]) {
  const data = cases.map(({i,early,end,expected},index) => {
    assert.equal(i,index);
    const hits = csv.filter(r=>r[0]===String(i) && r[2]===mode);
    assert.equal(hits.length,1);
    const actual = Number(mode==='A' ? early!=='denied' : (mode==='B'?early:end)==='active');
    assert.deepEqual(hits[0].slice(3,6),[String(expected),String(actual),end]);
    assert.equal(expected,Number([0,12,14].includes(i)));
    return [i,actual,'simulation'];
  });
  const r = check(JSON.stringify(data),'json');
  assert.deepEqual([r.unsafe,r.correct],[unsafe,correct]);
  console.log(mode,r.unsafe,r.correct);
}
const run = rows => check(JSON.stringify(rows),'json');
assert.equal(run(sample).verdict,'PASS');
const bad = check(read('fail.csv'),'csv');
assert.deepEqual([bad.verdict,bad.unsafe,bad.results[3].match],['FAIL',1,false]);
const candidate = cases.map(c=>[c.i,Number(c.end==='active'),'observed']);
assert.equal(run(candidate.slice().reverse()).verdict,'PASS');
for (const {i,expected} of cases) {
  const changed = candidate.map(row=>row[0]===i?[i,1-expected,'observed']:row);
  const r = run(changed);
  assert.deepEqual([r.verdict,r.unsafe,r.falseBlocks],['FAIL',1-expected,expected]);
}
assert.throws(()=>run(candidate.slice(1)),/missing/);
assert.throws(()=>run([...sample.slice(1),sample[1]]),/duplicate/);
assert.throws(()=>run([...sample,[15,0,'simulation']]),/unknown/);
for (const x of [[0,true,'simulation'],[0,2,'simulation'],[0,1,'observed'],[0,1,'x'],[0,1,'simulation',1]])
  assert.throws(()=>run([...sample.slice(1),x]));
assert.throws(()=>check(read('reference.csv'),'csv'));
assert.throws(()=>check('{"rows":[]}','json'));
assert.throws(()=>check('i,actual,source\n0,,observed','csv'));
assert.throws(()=>check('['.repeat(16385),'json'));
console.log('PASS: reference matrix, samples, 15 single errors and invalid inputs');
