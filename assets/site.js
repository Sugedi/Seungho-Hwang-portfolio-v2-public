const filters = document.querySelector('.project-filters');

if (filters) {
  filters.hidden = false;
  filters.addEventListener('click', event => {
    const button = event.target.closest('button[data-filter]');
    if (!button) return;
    for (const option of filters.querySelectorAll('button')) {
      option.setAttribute('aria-pressed', String(button === option));
    }
    for (const group of document.querySelectorAll('[data-game-group]')) {
      group.hidden = button.dataset.filter !== '전체' && group.dataset.gameGroup !== button.dataset.filter;
    }
  });
}

const themeSwitch = document.querySelector('.theme-switch');

if (themeSwitch) {
  let preference = readPortfolioTheme();
  const options = [...themeSwitch.querySelectorAll('input')];

  function syncTheme() {
    applyPortfolioTheme(preference);
    for (const option of options) option.checked = option.value === preference;
  }

  function reloadTheme() {
    preference = readPortfolioTheme();
    syncTheme();
  }

  themeSwitch.addEventListener('change', event => {
    if (!options.includes(event.target)) return;
    preference = event.target.value;
    try {
      if (preference === 'system') localStorage.removeItem('portfolio-theme');
      else localStorage.setItem('portfolio-theme', preference);
    } catch {}
    syncTheme();
  });
  themeMedia.addEventListener('change', syncTheme);
  window.addEventListener('storage', event => {
    if (event.key === 'portfolio-theme' || event.key === null) reloadTheme();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) reloadTheme();
  });
  syncTheme();
  themeSwitch.hidden = false;
}

for (const menu of document.querySelectorAll('.project-switch, .theme-switch')) {
  document.addEventListener('pointerdown', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
}

const tocList = document.querySelector('.toc > ol');

if (tocList) {
  const root = document.documentElement;
  const sections = [...tocList.querySelectorAll('a[href^="#"]')].map(link => ({
    link,
    heading: document.getElementById(link.hash.slice(1))
  })).filter(({ heading }) => heading);
  let currentLink;
  let frame;

  function updateProjectNavigation() {
    frame = undefined;

    const offset = Number.parseFloat(getComputedStyle(root).scrollPaddingTop) + 12;
    let activeLink;
    for (const { heading, link } of sections) {
      if (heading.getBoundingClientRect().top > offset) break;
      activeLink = link;
    }
    if (window.scrollY > 0 && Math.ceil(window.scrollY + root.clientHeight) >= root.scrollHeight) {
      activeLink = sections.at(-1)?.link;
    }
    if (activeLink === currentLink) return;

    currentLink?.removeAttribute('aria-current');
    currentLink = activeLink;
    if (!currentLink) return;
    currentLink.setAttribute('aria-current', 'location');

    if (tocList.scrollWidth > tocList.clientWidth) {
      const item = currentLink.getBoundingClientRect();
      const list = tocList.getBoundingClientRect();
      if (item.left < list.left) tocList.scrollLeft += item.left - list.left;
      if (item.right > list.right) tocList.scrollLeft += item.right - list.right;
    }
  }

  const scheduleUpdate = () => {
    if (frame === undefined) frame = requestAnimationFrame(updateProjectNavigation);
  };
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('hashchange', scheduleUpdate);
  document.querySelector('.article-body').addEventListener('toggle', scheduleUpdate, true);
  document.querySelector('.detail-page').addEventListener('load', scheduleUpdate, true);
  updateProjectNavigation();
}

const pageJump = document.querySelector('.page-jump');

if (pageJump) {
  const topLink = document.querySelector('.wordmark');
  const footer = document.querySelector('#page-end');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  pageJump.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const toEnd = link.hash === '#page-end';
    (toEnd ? footer : topLink).focus({ preventScroll: true });
    window.scrollTo({
      top: toEnd ? document.documentElement.scrollHeight : 0,
      behavior: toEnd || reducedMotion.matches ? 'instant' : 'smooth'
    });
  });
}

function revealDeepLink() {
  const hash = location.hash.slice(1);
  if (!hash) return;
  let id;
  try {
    id = decodeURIComponent(hash);
  } catch {
    return;
  }
  const target = document.getElementById(id);
  if (!target) return;
  let fold = target.closest('details');
  if (!fold) return;
  while (fold) {
    fold.open = true;
    fold = fold.parentElement.closest('details');
  }
  target.scrollIntoView({ block: 'start' });
}
revealDeepLink();
window.addEventListener('hashchange', revealDeepLink);

const imageViewer = document.querySelector('#image-viewer');

if (imageViewer && typeof imageViewer.showModal === 'function') {
  const image = imageViewer.querySelector('img');
  const caption = imageViewer.querySelector('figcaption');
  let trigger;

  document.querySelector('.detail-page').addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || imageViewer.open) return;
    const link = event.target.closest('a.figure-image');
    if (!link) return;
    const thumbnail = link.querySelector('img');
    if (!thumbnail) return;
    event.preventDefault();

    const description = link.closest('figure')?.querySelector('figcaption')?.textContent.trim() || '';
    trigger = link;
    image.src = link.href;
    image.alt = thumbnail.alt === description ? '' : thumbnail.alt;
    caption.textContent = description;
    caption.hidden = !description;
    imageViewer.showModal();
  });

  imageViewer.querySelector('.image-viewer-close').addEventListener('click', () => imageViewer.close());
  imageViewer.addEventListener('click', event => {
    if (event.target === imageViewer) imageViewer.close();
  });
  imageViewer.addEventListener('close', () => {
    image.removeAttribute('src');
    trigger?.focus({ preventScroll: true });
    trigger = undefined;
  });
}
