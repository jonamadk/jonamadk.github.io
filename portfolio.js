'use strict';

// Without JavaScript, all entries remain available and expansion controls stay hidden.
const expandableLists = [...document.querySelectorAll('.expandable-list')];
function updateExpandedList(list) {
  const items = [...list.querySelectorAll(list.dataset.items)];
  const matches = items.filter(item => item.dataset.filtered !== 'true');
  const limit = Number(list.dataset.limit);
  const expanded = list.dataset.expanded === 'true';
  const visible = new Set(expanded ? matches : matches.slice(0, limit));
  for (const item of items) item.hidden = !visible.has(item);
  const button = document.querySelector(`.show-more[aria-controls="${list.id}"]`);
  button.hidden = matches.length <= limit;
  button.setAttribute('aria-expanded', String(expanded));
  button.textContent = expanded ? 'See less' : 'See more';
  return visible.size;
}
for (const list of expandableLists) {
  list.dataset.expanded = 'false';
  const button = document.querySelector(`.show-more[aria-controls="${list.id}"]`);
  button.addEventListener('click', () => {
    list.dataset.expanded = String(list.dataset.expanded !== 'true');
    updateExpandedList(list);
  });
  updateExpandedList(list);
}

const filters = document.querySelector('.publication-filters');
const publications = [...document.querySelectorAll('.publication')];
const status = document.querySelector('.filter-status');
if (filters && publications.length) {
  filters.hidden = false;
  function filterPublications(selection, announce = false) {
    let count = 0;
    for (const paper of publications) {
      const filtered = selection === 'selected' && paper.dataset.selected !== 'true';
      paper.dataset.filtered = String(filtered);
      if (!filtered) count++;
    }
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === selection));
    }
    const list = document.getElementById('publication-list');
    list.dataset.expanded = 'false';
    const shown = updateExpandedList(list);
    if (announce && status) status.textContent = `Showing ${shown} of ${count} ${selection === 'selected' ? 'selected ' : ''}publications.`;
  }
  filters.addEventListener('click', event => {
    const button = event.target.closest('button[data-filter]');
    if (button) filterPublications(button.dataset.filter, true);
  });
  filterPublications('all');
}

const navigationLinks = [...document.querySelectorAll('.navigation a')];
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of navigationLinks) {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-5% 0px -60% 0px', threshold: 0 });
  for (const link of navigationLinks) {
    const section = document.querySelector(link.hash);
    if (section) observer.observe(section);
  }
}
document.getElementById('year').textContent = new Date().getFullYear();
