'use strict';
(() => {
  const P = window.Pondok;
  const items = P.read().news
    .filter(item => item.status === 'published')
    .sort((a, b) => b.date.localeCompare(a.date));
  const results = document.getElementById('news-results');
  const count = document.getElementById('news-count');
  const search = document.getElementById('news-search-input');
  const filters = document.getElementById('news-filters');
  const clone = id => document.getElementById(id).content.cloneNode(true);
  const articleUrl = item => 'detail-berita.html?id=' + encodeURIComponent(item.id);
  const imageUrl = item => P.safeImage(item.image) || 'assets/regenerated_image_1793155414159-_itzhYoq.jpg';
  const readTime = item => item.readTime || Math.max(3, Math.ceil(P.contentText(item.content).trim().split(/\s+/).length / 180));
  let category = 'Semua';
  let currentPage = 1;
  const pageSize = 4;
  const pagination = document.createElement('nav');
  pagination.className = 'news-pagination';
  pagination.setAttribute('aria-label', 'Navigasi halaman berita');
  results.after(pagination);

  function updateFilters() {
    filters.querySelectorAll('[data-news-category]').forEach(button => {
      const active = button.dataset.newsCategory === category;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function addFilter(value) {
    const button = clone('news-filter-template').querySelector('button');
    button.dataset.newsCategory = value;
    button.textContent = value;
    button.addEventListener('click', () => {
      category = value;
      currentPage = 1;
      updateFilters();
      render();
    });
    filters.append(button);
  }

  function setArticleFields(fragment, item) {
    const url = articleUrl(item);
    const image = fragment.querySelector('[data-image]');
    image.src = imageUrl(item);
    image.alt = item.title;
    fragment.querySelector('[data-image-link]').href = url;
    fragment.querySelector('[data-image-link]').setAttribute('aria-label', item.title);
    fragment.querySelector('[data-category]').textContent = item.category;
    const date = fragment.querySelector('[data-date]');
    date.dateTime = item.date;
    date.textContent = P.date(item.date);
    fragment.querySelector('[data-read-time]').textContent = readTime(item) + ' min baca';
    const title = fragment.querySelector('[data-title-link]');
    title.href = url;
    title.textContent = item.title;
    fragment.querySelector('[data-excerpt]').textContent = P.contentText(item.content);
    fragment.querySelector('[data-author]').textContent = (fragment.querySelector('.news-feature') ? 'Oleh: ' : '') + item.author;
    const read = fragment.querySelector('[data-read-link]');
    read.href = url;
    read.setAttribute('aria-label', 'Baca ' + item.title);
  }

  function render() {
    const term = search.value.trim().toLocaleLowerCase('id');
    const filtered = items.filter(item => (category === 'Semua' || item.category === category)
      && (item.title + ' ' + P.contentText(item.content) + ' ' + item.author).toLocaleLowerCase('id').includes(term));
    count.textContent = 'Menampilkan ' + filtered.length + ' artikel';
    results.replaceChildren();
    if (!filtered.length) {
      const empty = clone('news-empty-template');
      empty.querySelector('[data-reset-news]').addEventListener('click', () => {
        category = 'Semua';
        currentPage = 1;
        search.value = '';
        updateFilters();
        render();
      });
      results.append(empty);
      pagination.replaceChildren();
      pagination.hidden = true;
      return;
    }
    const totalPages = Math.ceil(filtered.length / pageSize);
    currentPage = Math.min(currentPage, totalPages);
    const pageItems = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const cards = currentPage === 1 ? pageItems.slice(1) : pageItems;
    if (currentPage === 1) {
      const feature = clone('news-feature-template');
      setArticleFields(feature, pageItems[0]);
      results.append(feature);
    }
    if (cards.length) {
      const grid = document.createElement('section');
      grid.className = 'news-grid';
      grid.setAttribute('aria-label', 'Daftar berita');
      cards.forEach(item => {
        const card = clone('news-card-template');
        setArticleFields(card, item);
        grid.append(card);
      });
      results.append(grid);
    }
    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    pagination.replaceChildren();
    pagination.hidden = totalPages <= 1;
    if (totalPages <= 1) return;
    const addButton = (label, page, options = {}) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'news-page-button' + (options.active ? ' is-active' : '');
      button.textContent = label;
      button.disabled = Boolean(options.disabled);
      if (options.active) button.setAttribute('aria-current', 'page');
      if (!options.disabled) button.addEventListener('click', () => {
        currentPage = page;
        render();
      });
      pagination.append(button);
    };
    addButton('Sebelumnya', currentPage - 1, { disabled: currentPage === 1 });
    const pages = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
      .filter(page => page >= 1 && page <= totalPages).sort((a, b) => a - b);
    pages.forEach((page, index) => {
      if (index && page - pages[index - 1] > 1) {
        const ellipsis = document.createElement('span');
        ellipsis.className = 'news-page-ellipsis';
        ellipsis.textContent = '…';
        pagination.append(ellipsis);
      }
      addButton(String(page), page, { active: page === currentPage });
    });
    addButton('Berikutnya', currentPage + 1, { disabled: currentPage === totalPages });
  }

  filters.replaceChildren();
  [...new Set(['Semua', 'Pengumuman', 'Kegiatan', 'Pendidikan', 'Prestasi', 'Kajian', 'Akademik', ...items.map(item => item.category)])]
    .forEach(addFilter);
  search.addEventListener('input', () => { currentPage = 1; render(); });
  updateFilters();
  render();
})();
