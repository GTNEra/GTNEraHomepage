(() => {
  if (document.getElementById('ler-launch')) return;
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/assets/css/ler-guide.css';
  document.head.append(css);
  const launch = document.createElement('button');
  launch.id = 'ler-launch';
  launch.type = 'button';
  launch.title = 'Ask LER';
  launch.setAttribute('aria-label', 'Open LER Cloud site guide');
  launch.setAttribute('aria-haspopup', 'dialog');
  launch.innerHTML = '<img src="/assets/ler-cloud/avatar.png" alt="" width="44" height="48">';
  const dialog = document.createElement('dialog');
  dialog.id = 'ler-dialog';
  dialog.setAttribute('aria-labelledby', 'ler-title');
  dialog.innerHTML = `
    <div class="ler-head">
      <video muted playsinline preload="none" poster="/assets/ler-cloud/avatar.png" aria-hidden="true"></video>
      <div><h2 id="ler-title">Hi, I’m LER.</h2><small>LER Cloud by GTNEra®</small></div>
      <button type="button" class="ler-close">Close</button>
    </div>
    <div class="ler-body">
      <p>I can help you find a GTNEra partner, research article or demo.</p>
      <div class="ler-choices"><button data-group="partners">Choose a partner</button><button data-group="research">Find an article</button><button data-group="demos">Show me a demo</button></div>
      <form><input type="search" aria-label="Ask the site guide" placeholder="Ask about Kids, Triundra, costs…"><button>Ask</button></form>
      <p role="status"></p><div class="ler-results"></div>
    </div>
    <a class="ler-pet" href="https://chatgpt.com/s/sharepet_6b1537b730ac81918d4b20d2cfae0b1d">Get LER Cloud in ChatGPT ↗</a>`;
  document.body.append(launch, dialog);
  const video = dialog.querySelector('video');
  launch.onclick = () => {
    dialog.showModal();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.src = '/assets/ler-cloud/motion.mp4';
      video.play().catch(() => {});
    }
  };
  dialog.querySelector('.ler-close').onclick = () => dialog.close();
  dialog.onclose = () => { video.pause(); launch.focus(); };
  const hints = { Kids:'child children parents parenting', Edu:'teacher school education teaching lessons', Tech:'engineering technology coding', Work:'career jobs', Juris:'law legal', 'GTNEra Core':'personal development everyday growth', Oeko:'ecology environment', 'Economic Impact Simulator':'costs roi savings benchmark' };
  const words = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const ignore = new Set(words('a an the i me my to of for in is are and or about how can do does what which where find show between compare difference partner partners gtnera article research demo'));
  const labels = {partners:'Choose a partner to explore its focus.',research:'Choose an article to read on LinkedIn.',demos:'Choose a demo to try.'};
  const status = dialog.querySelector('[role=status]');
  const results = dialog.querySelector('.ler-results');
  let catalog;
  let request = 0;
  async function answer(group, query = '') {
    const id = ++request;
    results.replaceChildren();
    status.textContent = 'Looking through the site…';
    try {
      catalog ||= fetch('/assets/ler-cloud/catalog.json').then(response => {
        if (!response.ok) throw Error();
        return response.json();
      });
      const entries = await catalog;
      if (id !== request) return;
      let matches;
      if (group) matches = entries.filter(entry => entry.group === group);
      else {
        const tokens = [...new Set(words(query).filter(word => !ignore.has(word)))];
        matches = entries.map(entry => {
          const title = words(entry.name);
          const context = words(entry.detail + ' ' + (hints[entry.name] || ''));
          const score = tokens.reduce((sum, word) => sum + (title.includes(word) ? 5 : context.includes(word) ? 1 : 0), 0);
          return {entry, score};
        }).filter(result => result.score > 0).sort((a,b) => b.score - a.score).slice(0,4).map(result => result.entry);
      }
      status.textContent = labels[group] || (matches.length ? 'Here’s what I found.' : 'Try a partner name, a research topic or one of the choices above.');
      for (const entry of matches) {
        const link = document.createElement('a');
        link.href = entry.url;
        link.textContent = entry.name;
        const description = document.createElement('p');
        description.textContent = entry.detail;
        results.append(link, description);
      }
      results.scrollTop = 0;
    } catch {
      catalog = undefined;
      if (id === request) status.textContent = 'The guide could not load its index. Please try again.';
    }
  }
  dialog.querySelector('.ler-choices').onclick = event => {
    if (event.target.dataset.group) answer(event.target.dataset.group);
  };
  dialog.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const query = dialog.querySelector('input').value.trim();
    if (query) answer(null, query);
  };
})();
