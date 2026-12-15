const tabs = [...document.querySelectorAll('[role="tab"]')];
const photos = document.querySelector('.closeup');
function select(tab, focus) {
  tabs.forEach(item => {
    const on = item === tab;
    item.setAttribute('aria-selected', String(on));
    item.tabIndex = on ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !on;
  });
  photos.dataset.view = tab.dataset.view;
  if (focus) tab.focus();
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => select(tab));
  tab.addEventListener('keydown', e => {
    const n = tabs.length;
    const dest = { ArrowRight: (i+1)%n, ArrowLeft: (i+n-1)%n, Home: 0, End: n-1 }[e.key];
    if (dest !== undefined) { e.preventDefault(); select(tabs[dest], true); }
  });
});
select(tabs[0]);
const menu = document.querySelector('.menu');
const links = document.querySelector('.links');
function toggle(on) {
  menu.setAttribute('aria-expanded', String(on));
  links.classList.toggle('show', on);
}
menu.addEventListener('click', e => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  toggle(open);
  if (open && e.detail === 0) links.querySelector('a').focus();
});
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggle(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { toggle(false); menu.focus(); }
});
document.querySelectorAll('details').forEach(row => row.addEventListener('toggle', () => {
  if (row.open) document.querySelectorAll('details').forEach(other => { if (other !== row) other.open = false; });
}));
