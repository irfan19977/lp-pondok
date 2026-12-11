'use strict';
(() => {
  const P = window.Pondok;
  const items = P.read().news.filter(item => item.status === 'published');
  const main = document.getElementById('news-detail-content');
  const item = items.find(entry => entry.id === new URLSearchParams(location.search).get('id'));
  const clone = id => document.getElementById(id).content.cloneNode(true);

  if (!item) {
    main.replaceChildren(clone('news-detail-empty-template'));
    return;
  }

  document.title = item.title + ' | Warta Ma’had Al-Firqoh An-Najiyah';
  const fragment = clone('news-detail-template');
  fragment.querySelector('[data-category]').textContent = item.category;
  fragment.querySelector('[data-title]').textContent = item.title;
  fragment.querySelector('[data-author]').textContent = item.author;
  fragment.querySelector('[data-avatar]').textContent = item.author.split(/\s+/).slice(0, 2).map(part => part[0]).join('');
  const date = fragment.querySelector('[data-date]');
  date.dateTime = item.date;
  date.textContent = P.date(item.date);
  fragment.querySelector('[data-read-time]').textContent = Math.max(3, Math.ceil(P.contentText(item.content).trim().split(/\s+/).length / 180)) + ' min baca';
  fragment.querySelector('[data-end-category]').textContent = 'Warta Ma’had · ' + item.category;
  const cover = fragment.querySelector('[data-cover]');
  cover.src = P.safeImage(item.image) || 'assets/regenerated_image_1793155414159-_itzhYoq.jpg';
  cover.alt = item.title;
  const content = fragment.querySelector('[data-content]');
  const parsed = new DOMParser().parseFromString(P.contentHTML(item.content), 'text/html');
  [...parsed.body.childNodes].forEach(node => content.append(document.importNode(node, true)));

  const related = items.filter(entry => entry.id !== item.id)
    .sort((a, b) => Number(b.category === item.category) - Number(a.category === item.category))
    .slice(0, 3);
  const relatedSection = fragment.querySelector('[data-related]');
  if (related.length) {
    relatedSection.hidden = false;
    const grid = relatedSection.querySelector('[data-related-grid]');
    related.forEach(entry => {
      const card = clone('news-related-card-template');
      const url = 'detail-berita.html?id=' + encodeURIComponent(entry.id);
      const image = card.querySelector('[data-image]');
      image.src = P.safeImage(entry.image) || 'assets/regenerated_image_1793155414159-_itzhYoq.jpg';
      image.alt = entry.title;
      card.querySelector('[data-image-link]').href = url;
      card.querySelector('[data-image-link]').setAttribute('aria-label', entry.title);
      card.querySelector('[data-category]').textContent = entry.category;
      const cardDate = card.querySelector('[data-date]');
      cardDate.dateTime = entry.date;
      cardDate.textContent = P.date(entry.date);
      card.querySelector('[data-read-time]').textContent = Math.max(3, Math.ceil(P.contentText(entry.content).trim().split(/\s+/).length / 180)) + ' min baca';
      const title = card.querySelector('[data-title-link]');
      title.href = url;
      title.textContent = entry.title;
      card.querySelector('[data-excerpt]').textContent = P.contentText(entry.content);
      card.querySelector('[data-author]').textContent = entry.author;
      const read = card.querySelector('[data-read-link]');
      read.href = url;
      read.setAttribute('aria-label', 'Baca ' + entry.title);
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
        feedback.textContent = 'Tautan berita berhasil disalin.';
      }
    } catch (error) {
      if (error.name !== 'AbortError') feedback.textContent = 'Salin alamat halaman ini untuk membagikan berita.';
    }
  });
})();
