// The whole page is this list. Add, remove or reorder blocks here; no other file needs to change.
//   link       { type, label, url, note?, icon? }
//   copy       { type, label, text, note, icon? } (a tap copies text)
//   heading    { type, text }
//   break      { type }                        (divider line)
//   embed      { type, title, url, height? }   (Spotify, YouTube etc. "embed" URL)
//   nowPlaying { type, endpoint }              (or sample: {...} to preview without a backend)
//   carousel   { type, slides: [block + label] }  (swipe sideways between them)
//   announcements, gallery { type }             (posted from /admin.html)
const PAGE = {
  name: 'Ryan England',
  bio: 'Former Concept. Current Human. Future Plant.',
  blocks: [
    { type: 'break'},
    { type: 'carousel', slides: [
      { label: 'Now Playing', type: 'nowPlaying', endpoint: '/now-playing' },
      { label: 'Announcements', type: 'announcements' },
    ] },
    { type: 'break'},
    { type: 'heading', text: 'Links' },
    { type: 'link', label: 'My website', url: 'https://ryaneng.land', note: 'Full of cool things and unsolicited advice', icon: 'assets/website.webp' },
    { type: 'copy', label: 'Email', text: 'mynameis@ryaneng.land', note: 'Copy my address and write me a digital letter', icon: 'assets/email.webp' },
    { type: 'break'},
    { type: 'heading', text: 'Recent Pictures' },
    { type: 'gallery' },
  ],
};
