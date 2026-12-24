// Keep the shared menu local to this page.
(() => {
  const header = document.querySelector('header');
  const controls = [...header.querySelectorAll('button[aria-controls]')];
  const burger = document.getElementById('menu-btn');
  function setOpen(button, open) {
    document.getElementById(button.getAttribute('aria-controls')).classList.toggle('hidden', !open);
    button.setAttribute('aria-expanded', String(open));
    if (button !== burger) button.querySelector('svg')?.classList.toggle('rotate-180', open);
  }
  function closeAll() {
    controls.forEach(button => setOpen(button, false));
  }
  controls.forEach(button => button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    const mobileSection = Boolean(button.closest('#mobile-nav'));
    controls.forEach(other => {
      if (!mobileSection || other !== burger) setOpen(other, false);
    });
    setOpen(button, open);
    if (open && mobileSection) button.scrollIntoView({block:'nearest'});
  }));
  document.addEventListener('click', event => {
    if (!header.contains(event.target) || event.target.closest('a')) closeAll();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const active = controls.find(button => button.getAttribute('aria-expanded') === 'true');
    closeAll();
    active?.focus();
  });
  matchMedia('(min-width: 1080px)').addEventListener('change', closeAll);
})();
