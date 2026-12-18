(() => {
  const form = document.getElementById('scenario-editor');
  const presets = {
    '5A': [100, 0.7931, 3, 60, 1500, 200, 70, false],
    '5B': [100, 1, 3, 60, 1500, 200, 70, false],
    '5C': [100, 1.19, 0, 60, 1500, 200, 70, true],
    '002': [100, 0.749, 0, 60, 1500, 200, 100, false]
  };
  const names = ['baseline','factor','review','wage','setup','monthly','share','included'];
  const numbers = new Intl.NumberFormat('en-IE', {maximumFractionDigits:2});
  const money = new Intl.NumberFormat('en-IE', {style:'currency',currency:'EUR'});
  let active = '5A';
  function update() {
    const input = form.elements;
    input.review.disabled = input.included.checked;
    const valid = form.checkValidity();
    document.getElementById('input-message').textContent = valid ? '' : 'Complete each active field with a value in the indicated range.';
    const saved = input.baseline.valueAsNumber;
    const hours = saved * input.factor.valueAsNumber + (input.review.disabled ? 0 : input.review.valueAsNumber);
    const delta = saved - hours;
    const value = 12 * delta * input.wage.valueAsNumber;
    const annual = value * (delta > 0 ? input.share.valueAsNumber / 100 : 1);
    const cost = input.setup.valueAsNumber + 12 * input.monthly.valueAsNumber;
    const net = annual - cost;
    const threshold = value > 0 ? cost / value : null;
    const roi = cost > 0 ? 100 * net / cost : null;
    const finite = valid && [hours,delta,annual,cost,net,threshold,roi].every(x=>x === null || Number.isFinite(x));
    if (valid && !finite) document.getElementById('input-message').textContent = 'These inputs exceed the calculation range.';
    const values = [numbers.format(hours)+' h',numbers.format(delta)+' h',money.format(cost),money.format(annual),money.format(net),
      roi === null ? 'Undefined · zero AI cost' : numbers.format(roi)+'%',
      threshold === null ? 'No positive time value' : numbers.format(threshold * 100)+'%'];
    document.querySelectorAll('#scenario-results output').forEach((el,i)=>el.textContent=finite ? values[i] : '—');
    document.getElementById('interpretation').textContent = !finite ? '' : threshold === null ?
      (cost > 0 ? 'Positive AI costs cannot be covered by time savings in this scenario.' : 'There is no AI cost to recover and no positive time value.') :
      threshold > 1 ? 'Even realizing all saved time would leave part of the first-year cost uncovered.' :
      'Break-even is the share of saved time needed to cover first-year AI costs.';
  }
  function loadPreset(id) {
    active = id;
    names.forEach((name,i)=>{
      const field = form.elements[name];
      if (field.type === 'checkbox') field.checked = presets[id][i]; else field.value = presets[id][i];
    });
    const issue = id === '002' ? '002' : '001';
    const link = document.getElementById('base-scenario');
    link.href = '#issue-'+issue;
    link.textContent = 'Issue '+issue+' · '+(id === '002' ? 'Economic realization' : id);
    update();
  }
  document.querySelectorAll('[data-copy]').forEach(button=>button.onclick=()=>{
    loadPreset(button.dataset.copy);
    form.elements.baseline.focus();
  });
  form.addEventListener('input',update);
  document.getElementById('reset-scenario').onclick=()=>loadPreset(active);
  loadPreset(location.hash === '#issue-002' ? '002' : '5A');
})();
