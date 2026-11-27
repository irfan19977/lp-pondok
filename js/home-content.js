/* Populate the static home-page news section with saved news records. */
'use strict';
(() => {
  const P = window.Pondok;
  const cards = document.querySelector('[data-home-news-cards]');
  const template = document.getElementById('home-news-card-template');
  const items = P.read().news.filter(item => item.status === 'published')
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  items.forEach(item => {
    const card = template.content.cloneNode(true);
    const link = card.querySelector('[data-link]');
    link.href = 'detail-berita.html?id=' + encodeURIComponent(item.id);
    link.setAttribute('aria-label', item.title);
    const image = card.querySelector('[data-image]');
    const source = P.safeImage(item.image);
    image.hidden = !source;
    if (source) {
      image.src = source;
      image.alt = item.title;
    } else {
      const fallback = card.querySelector('[data-cover-fallback]');
      fallback.hidden = false;
      fallback.querySelector('[data-cover-title]').textContent = item.title;
    }
    card.querySelector('[data-category]').textContent = item.category;
    const date = card.querySelector('[data-date]');
    date.dateTime = item.date;
    date.textContent = P.date(item.date);
    card.querySelector('[data-title]').textContent = item.title;
    const summary = P.contentText(item.content);
    card.querySelector('[data-excerpt]').textContent = summary.slice(0, 125) + (summary.length > 125 ? '…' : '');
    card.querySelector('[data-author]').textContent = item.author;
    cards.append(card);
  });
  const empty = document.querySelector('[data-home-news-empty]');
  if (empty) empty.hidden = items.length > 0;
})();
