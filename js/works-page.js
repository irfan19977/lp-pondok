'use strict';
(() => {
  const P = window.Pondok;
  const store = P.read();
  const items = store.works.filter(item => item.status === 'published').sort((a, b) => b.date.localeCompare(a.date));
  const categories = store.categories;
  const types = { gambar: 'Gambar', artikel: 'Artikel', tulisan: 'Tulisan' };
  const clone = id => document.getElementById(id).content.cloneNode(true);
  const categoryName = item => categories.find(category => category.id === item.category)?.name || 'Karya Santri';
  const typeName = item => types[item.type] || 'Karya';
  const detailUrl = item => 'detail-karya.html?id=' + encodeURIComponent(item.id);
  const main = document.body.dataset.page === 'works' ? document.getElementById('works-archive') : document.getElementById('works-detail-content');

  function configureCover(fragment, item, eager = false) {
    const source = P.safeImage(item.image);
    const image = fragment.querySelector('[data-cover-image]');
    const art = fragment.querySelector('[data-art-cover]');
    image.hidden = !source;
    art.hidden = Boolean(source);
    if (source) {
      image.src = source;
      image.alt = item.title;
      image.loading = eager ? 'eager' : 'lazy';
    } else {
      const label = typeName(item);
      art.setAttribute('aria-label', 'Karya ' + label + ': ' + item.title);
      art.querySelector('[data-art-type]').textContent = label;
      art.querySelector('[data-art-title]').textContent = item.title;
    }
  }

  function configureCard(fragment, item, featured = false) {
    const url = detailUrl(item);
    configureCover(fragment, item, featured);
    const coverLink = fragment.querySelector('[data-cover-link]');
    coverLink.href = url;
    coverLink.setAttribute('aria-label', 'Lihat karya ' + item.title);
    fragment.querySelector('[data-category]').textContent = categoryName(item);
    const typeLabel = fragment.querySelector('[data-type-label]');
    if (typeLabel) typeLabel.textContent = typeName(item);
    fragment.querySelector('[data-type]').textContent = typeName(item);
    const date = fragment.querySelector('[data-date]');
    date.dateTime = item.date;
    date.textContent = P.date(item.date);
    const title = fragment.querySelector('[data-title-link]');
    title.href = url;
    title.textContent = item.title;
    const fullText = P.contentText(item.content);
    fragment.querySelector('[data-excerpt]').textContent = featured || fullText.length <= 155 ? fullText : fullText.slice(0, 155) + '…';
    fragment.querySelector('[data-author]').textContent = featured ? 'Karya oleh ' + item.author : item.author;
    const readLink = fragment.querySelector('[data-read-link]');
    readLink.href = url;
    readLink.setAttribute('aria-label', 'Lihat karya ' + item.title);
  }

  function renderArchive() {
    let category = 'Semua';
    let type = 'Semua';
    let currentPage = 1;
    const pageSize = 4;
    const search = document.getElementById('works-search');
    const categoryFilters = document.getElementById('works-category-filters');
    const typeFilters = document.getElementById('works-type-filters');
    const results = document.getElementById('works-results');
    const count = document.getElementById('works-count');
    const pagination = document.createElement('nav');
    pagination.className = 'works-pagination';
    pagination.setAttribute('aria-label', 'Navigasi halaman karya');
    results.after(pagination);
    const categoryOptions = [['Semua', 'Semua Kategori'], ...categories.filter(entry => items.some(item => item.category === entry.id)).map(entry => [entry.id, entry.name])];
    const typeOptions = [['Semua', 'Semua Jenis'], ...[...new Set(items.map(typeName))].map(value => [value, value])];

    function addFilter(parent, value, label, key) {
      const button = clone('works-filter-template').querySelector('button');
      button.dataset[key] = value;
      button.textContent = label;
      button.addEventListener('click', () => {
        if (key === 'category') category = value;
        else type = value;
        currentPage = 1;
        updateFilters();
        render();
      });
      parent.append(button);
    }
    function updateFilters() {
      categoryFilters.querySelectorAll('[data-category]').forEach(button => {
        const active = button.dataset.category === category;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      typeFilters.querySelectorAll('[data-type]').forEach(button => {
        const active = button.dataset.type === type;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    }
    function render() {
      const term = search.value.trim().toLocaleLowerCase('id');
      const filtered = items.filter(item => (category === 'Semua' || item.category === category)
        && (type === 'Semua' || typeName(item) === type)
        && (item.title + ' ' + P.contentText(item.content) + ' ' + item.author).toLocaleLowerCase('id').includes(term));
      count.textContent = 'Menampilkan ' + filtered.length + ' karya';
      results.replaceChildren();
      if (!filtered.length) {
        const empty = clone('works-empty-template');
        empty.querySelector('[data-title]').textContent = 'Belum ada hasil yang sesuai';
        empty.querySelector('[data-message]').textContent = 'Coba kata kunci lain atau ubah kategori dan jenis karya.';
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
        const feature = clone('works-feature-template');
        configureCard(feature, pageItems[0], true);
        results.append(feature);
      }
      if (cards.length) {
        const grid = document.createElement('section');
        grid.className = 'news-grid';
        grid.setAttribute('aria-label', 'Daftar karya siswa');
        cards.forEach(item => {
          const card = clone('works-card-template');
          configureCard(card, item);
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
        button.className = 'works-page-button' + (options.active ? ' is-active' : '');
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
          ellipsis.className = 'works-page-ellipsis';
          ellipsis.textContent = '…';
          pagination.append(ellipsis);
        }
        addButton(String(page), page, { active: page === currentPage });
      });
      addButton('Berikutnya', currentPage + 1, { disabled: currentPage === totalPages });
    }

    categoryOptions.forEach(([value, label]) => addFilter(categoryFilters, value, label, 'category'));
    typeOptions.forEach(([value, label]) => addFilter(typeFilters, value, label, 'type'));
    search.addEventListener('input', () => { currentPage = 1; render(); });
    updateFilters();
    render();
  }

  function renderDetail() {
    const item = items.find(entry => entry.id === new URLSearchParams(location.search).get('id'));
    if (!item) {
      main.replaceChildren(clone('works-detail-empty-template'));
      return;
    }
    document.title = item.title + ' | Karya Siswa Ma’had Al-Firqoh An-Najiyah';
    const fragment = clone('works-detail-template');
    fragment.querySelector('[data-category]').textContent = categoryName(item);
    fragment.querySelector('[data-type-label]').textContent = typeName(item);
    fragment.querySelector('[data-title]').textContent = item.title;
    fragment.querySelector('[data-author]').textContent = item.author;
    fragment.querySelector('[data-avatar]').textContent = item.author.split(/\s+/).slice(0, 2).map(part => part[0]).join('');
    const date = fragment.querySelector('[data-date]');
    date.dateTime = item.date;
    date.textContent = P.date(item.date);
    fragment.querySelector('[data-type]').textContent = typeName(item);
    configureCover(fragment, item, true);
    fragment.querySelector('[data-caption]').textContent = 'Karya ' + typeName(item).toLocaleLowerCase('id') + ' oleh ' + item.author;
    fragment.querySelector('[data-end-category]').textContent = 'Portofolio Santri · ' + categoryName(item);
    fragment.querySelector('[data-sidebar-title]').textContent = typeName(item) + ' Santri';
    fragment.querySelector('[data-sidebar-copy]').textContent = 'Karya ini dibuat oleh ' + item.author + ' dan menjadi bagian dari portofolio belajar santri Ma’had Al-Firqoh An-Najiyah.';
    const content = fragment.querySelector('[data-content]');
    const parsed = new DOMParser().parseFromString(P.contentHTML(item.content), 'text/html');
    [...parsed.body.childNodes].forEach(node => content.append(document.importNode(node, true)));

    const related = items.filter(entry => entry.id !== item.id)
      .sort((a, b) => Number(b.category === item.category) - Number(a.category === item.category))
      .slice(0, 3);
    if (related.length) {
      const section = fragment.querySelector('[data-related]');
      section.hidden = false;
      const grid = section.querySelector('[data-related-grid]');
      related.forEach(entry => {
        const card = clone('works-card-template');
        configureCard(card, entry);
        grid.append(card);
      });
    }
    main.replaceChildren(fragment);
    main.querySelector('[data-share]').addEventListener('click', async () => {
      const feedback = main.querySelector('[data-share-feedback]');
      try {
        if (navigator.share) await navigator.share({ title: item.title, url: location.href });
        else {
          await navigator.clipboard.writeText(location.href);
          feedback.textContent = 'Tautan karya berhasil disalin.';
        }
      } catch (error) {
        if (error.name !== 'AbortError') feedback.textContent = 'Salin alamat halaman ini untuk membagikan karya.';
      }
    });
  }

  if (document.body.dataset.page === 'works') renderArchive();
  else renderDetail();
})();
