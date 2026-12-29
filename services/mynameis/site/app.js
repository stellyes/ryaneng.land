const safeUrl = (url) => (/^(https:\/\/|mailto:)/i.test(url || '') ? url : null);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
}

function card(href, art, title, subtitle) {
  const text = el('span', {}, el('strong', { textContent: title }), subtitle && el('small', { textContent: subtitle }));
  const image = el('img', { src: art || 'assets/deco-left.svg', alt: '' });
  return href
    ? el('a', { className: 'card', href, target: '_blank', rel: 'noopener noreferrer' }, text, image)
    : el('div', { className: 'card' }, text, image);
}

// Posts and pictures written by the admin app.
let feedRequest;
const feed = () => (feedRequest ||= fetch('/content/feed.json').then((r) => (r.ok ? r.json() : null)).catch(() => null));

function shadowbox(...children) {
  const close = el('button', { type: 'button', className: 'close', textContent: 'Close' });
  const box = el('dialog', { className: 'shadowbox' }, close, ...children.filter(Boolean));
  close.onclick = () => box.close();
  box.onclick = (event) => event.target === box && box.close(); // a tap on the dimmed backdrop
  box.onclose = () => box.remove();
  document.body.append(box);
  box.showModal();
}

const isClipped = (node) => node.scrollHeight > node.clientHeight + 1;

function announcement(item) {
  const url = safeUrl(item.url);
  const text = el('span', { className: 'clamp', textContent: item.text });
  const icon = url && el('img', { src: 'assets/link.webp', alt: '(link)' });
  const tile = url
    ? el('a', { className: 'card', href: url, target: '_blank', rel: 'noopener noreferrer' }, text, icon)
    : el('button', { type: 'button', className: 'card' }, text);
  tile.onclick = (event) => {
    if (!isClipped(text)) return; // short entries: a link is just followed
    event.preventDefault();
    shadowbox(
      el('p', { textContent: item.text }),
      url && el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', textContent: 'Open link' }),
    );
  };
  return el('li', {}, tile);
}

function picture(item) {
  const src = `/${item.image}`;
  const taken = new Date(item.date).toLocaleString([], { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  const stamp = () => el('time', { dateTime: item.date, textContent: taken });
  const tile = el('button', { type: 'button', className: 'picture' },
    el('img', { src, alt: item.caption || 'Picture', loading: 'lazy' }),
    item.caption && el('span', { className: 'clamp', textContent: item.caption }),
    stamp());
  tile.onclick = () => shadowbox(el('img', { src, alt: item.caption || 'Picture' }), item.caption && el('p', { textContent: item.caption }), stamp());
  return tile;
}

const widgets = {
  announcements: () => {
    const list = el('ul', { className: 'news', tabIndex: 0 });
    feed().then((data) => list.replaceChildren(...(data?.announcements.length
      ? data.announcements.map(announcement)
      : [el('li', { textContent: 'Nothing to announce yet.' })])));
    return list;
  },
  gallery: () => {
    const grid = el('div', { className: 'gallery', hidden: true });
    feed().then((data) => {
      grid.hidden = !data?.pictures.length;
      grid.replaceChildren(...(data?.pictures || []).map(picture));
    });
    return grid;
  },
  carousel: (b) => {
    const track = el('div', { className: 'track' }, ...b.slides.map((s) => el('div', { className: 'slide' }, widgets[s.type](s))));
    const tabs = b.slides.map((s, i) => el('button', {
      type: 'button', textContent: s.label,
      onclick: () => track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' }),
    }));
    const mark = () => {
      const current = Math.round(track.scrollLeft / track.clientWidth) || 0;
      tabs.forEach((tab, i) => tab.setAttribute('aria-current', i === current));
    };
    track.onscroll = mark;
    mark();
    return el('section', {}, el('nav', {}, ...tabs), track);
  },
  break: () => el('hr', { className: 'break' }),
  heading: (b) => el('h2', { textContent: b.text }),
  link: (b) => safeUrl(b.url) && card(b.url, b.icon, b.label, b.note),
  copy: (b) => {
    const { childNodes } = card(null, b.icon, b.label, b.note);
    const tile = el('button', { type: 'button', className: 'card' }, ...childNodes);
    const note = tile.querySelector('small');
    note.ariaLive = 'polite';
    // if the clipboard is refused, show the text so it can be copied by hand
    tile.onclick = () => navigator.clipboard.writeText(b.text).then(
      () => { note.textContent = `Copied ${b.text}`; },
      () => { note.textContent = b.text; },
    );
    return tile;
  },
  embed: (b) =>safeUrl(b.url) && el('iframe', {
    src: b.url, title: b.title, height: b.height || 152, loading: 'lazy',
    allow: 'encrypted-media; clipboard-write; fullscreen; picture-in-picture',
  }),
  nowPlaying: (b) => {
    const box = el('div', { className: 'now', hidden: true });
    const show = (t) => {
      box.hidden = !t?.title;
      if (!t?.title) return;
      // toLocaleString with no locale or zone uses the viewer's own
      const when = t.playing ? 'Now playing' : `Last played ${new Date(t.playedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`;
      const from = t.source;
      const source = safeUrl(from?.url) && el('a', { className: 'source', href: from.url, target: '_blank', rel: 'noopener noreferrer' },
        el('span', { textContent: from.name
          ? `From the ${from.type} ${from.name}${from.author ? ` by ${from.author}` : ''}`
          : `From this ${from.type}` }),
        safeUrl(from.art) && el('img', { src: from.art, alt: '' }));
      box.replaceChildren(...[card(safeUrl(t.url), safeUrl(t.art), t.title, `${b.sample ? 'Demo data' : when} · ${t.artist}`), source].filter(Boolean));
    };
    const refresh = () => fetch(b.endpoint)
      .then((r) => (r.ok ? r.json() : null))
      .then(show, () => show(null));
    if (b.sample) show(b.sample);
    else if (b.endpoint) {
      // one tile as tall as the two show() builds, so nothing jumps when the song arrives
      box.hidden = false;
      const waiting = card(null, null, 'What was Ryan listening to?');
      waiting.classList.add('waiting');
      box.replaceChildren(waiting);
      refresh();
      setInterval(() => document.hidden || refresh(), 30000);
    }
    return box;
  },
};

if (typeof document !== 'undefined') {
  document.getElementById('name').textContent = PAGE.name;
  document.getElementById('bio').textContent = PAGE.bio;
  document.getElementById('blocks').append(...PAGE.blocks.map((b) => widgets[b.type]?.(b)).filter(Boolean));
} else {
  module.exports = { safeUrl };
}
