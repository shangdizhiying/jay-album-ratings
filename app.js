const get = (id) => document.getElementById(id);
const storageKey = 'jay-album-ratings/v1';
const trackTotal = albums.reduce((count, album) => count + album.tracks.length, 0);
const shareParams = new URLSearchParams(location.hash.slice(1));
const readOnly = shareParams.has('view');
const snapshotPattern = new RegExp(`^1\\.[0-5]{${trackTotal}}$`);

function decodeSnapshot(snapshot) {
  if (!snapshotPattern.test(snapshot ?? '')) return null;
  const digits = snapshot.slice(2);
  let offset = 0;
  return Object.fromEntries(albums.map((album) => {
    const end = offset + album.tracks.length;
    const scores = Array.from(digits.slice(offset, end), Number);
    offset = end;
    return [album.id, scores];
  }));
}

function loadDraft() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {};
  } catch {
    return {};
  }
}

function cleanRatings(saved) {
  return Object.fromEntries(albums.map((album) => [album.id, album.tracks.map((_, index) => {
    const score = saved?.[album.id]?.[index];
    return Number.isInteger(score) && score >= 1 && score <= 5 ? score : 0;
  })]));
}

function findAlbum(id) {
  const index = albums.findIndex((album) => album.id === id);
  return index < 0 ? 0 : index;
}

function albumResult(scores) {
  const rated = scores.filter(Boolean).length;
  const average = rated === scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null;
  return { rated, average };
}

const draft = readOnly ? {} : loadDraft();
const snapshot = readOnly ? decodeSnapshot(shareParams.get('view')) : null;
const ratings = cleanRatings(readOnly ? snapshot : draft.ratings);
let albumIndex = findAlbum(readOnly ? shareParams.get('album') : draft.album);

// A link pasted into the open editor can change just the URL fragment.
window.addEventListener('hashchange', () => {
  const next = new URLSearchParams(location.hash.slice(1));
  if (next.get('view') !== shareParams.get('view') || (readOnly && next.get('album') !== albums[albumIndex].id)) {
    location.reload();
  }
});

let toastTimer;
let posterUrl;
let posterRequest = 0;
let dialogTrack;

function saveDraft() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ album: albums[albumIndex].id, ratings }));
    get('save-state').textContent = '本机自动保存';
    return true;
  } catch {
    get('save-state').textContent = '本次评分未能保存';
    notify('浏览器无法保存进度。离开前可复制评分链接。');
    return false;
  }
}

function notify(message) {
  const toast = get('toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
}

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

const albumButtons = [];
albums.forEach((album, index) => {
  const button = make('button', 'album-option');
  button.type = 'button';
  const name = make('span');
  name.append(make('strong', '', album.title), make('small', '', `${album.year} 年`));
  const result = make('span', 'album-result');
  button.append(make('span', 'album-number', String(index + 1).padStart(2, '0')), name, result);
  button.addEventListener('click', () => selectAlbum(index));
  get('album-list').append(button);
  albumButtons.push({ button, result });

  const option = make('option', '', `${album.year} · ${album.title}`);
  option.value = String(index);
  get('album-select').append(option);
});

function updateCatalog() {
  let complete = 0;
  albums.forEach((album, index) => {
    const { rated, average } = albumResult(ratings[album.id]);
    const { button, result } = albumButtons[index];
    if (index === albumIndex) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
    if (average !== null) complete += 1;
    result.classList.toggle('complete', average !== null);
    result.textContent = average === null ? `${rated}/${album.tracks.length}` : average.toFixed(2);
    const option = get('album-select').options[index];
    option.textContent = `${album.year} · ${album.title}${average === null ? '' : ` · ${average.toFixed(2)}`}`;
  });
  get('album-total').textContent = `${albums.length} 张`;
  get('all-progress').textContent = `已完成 ${complete} / ${albums.length} 张`;
  get('all-progress-bar').max = albums.length;
  get('all-progress-bar').value = complete;
  get('album-select').value = String(albumIndex);
  get('previous').disabled = albumIndex === 0;
  get('next').disabled = albumIndex === albums.length - 1;
}

function renderAlbum() {
  const album = albums[albumIndex];
  const { artwork, theme } = album;
  const hero = get('album-hero');
  hero.style.setProperty('--album-dark', theme.dark);
  hero.style.setProperty('--album-glow', theme.glow);
  hero.style.setProperty('--album-accent', theme.accent);
  hero.dataset.pattern = theme.pattern;
  document.body.style.setProperty('--album-paper', theme.paper);
  const cover = get('album-cover');
  cover.alt = `《${album.title}》专辑封面`;
  cover.src = artwork.image;
  get('cover-source').href = artwork.page;
  get('album-meta').textContent = `${album.year} 年 · 第 ${albumIndex + 1} 张专辑`;
  get('album-title').textContent = album.title;
  get('album-track-count').textContent = `周杰伦 · ${album.tracks.length} 首曲目`;
  const source = get('source');
  source.href = album.source;
  source.textContent = `曲目来源 · ${album.sourceName}`;
  document.title = `${album.title} · 周杰伦专辑评级`;
  renderRatings();
  const list = get('album-list');
  if (list.clientHeight) {
    const bounds = list.getBoundingClientRect();
    const selected = albumButtons[albumIndex].button.getBoundingClientRect();
    if (selected.top < bounds.top) list.scrollTop += selected.top - bounds.top;
    if (selected.bottom > bounds.bottom) list.scrollTop += selected.bottom - bounds.bottom;
  }
}

function renderRatings() {
  const album = albums[albumIndex];
  const scores = ratings[album.id];
  const { rated, average } = albumResult(scores);
  get('album-score').textContent = average === null ? '—' : average.toFixed(2);
  const progress = `已评 ${rated} / ${scores.length} 首`;
  get('rating-progress').textContent = progress;
  get('track-progress-bar').max = scores.length;
  get('track-progress-bar').value = rated;
  get('rating-hint').textContent = readOnly
    ? (snapshot ? (average === null ? '评完全部曲目后显示专辑均分。' : '按档位查看这张专辑的评分。') : '这条评分链接不完整，请向分享者索取新链接。')
    : '拖动歌曲到对应档位，也可点按歌曲选档。';

  const groups = Array.from({ length: 6 }, () => []);
  album.tracks.forEach((track, index) => {
    const score = scores[index];
    const entry = make(readOnly ? 'span' : 'button', 'track');
    if (!readOnly) {
      entry.type = 'button';
      entry.dataset.track = index;
      const grip = make('span', 'track-grip');
      grip.setAttribute('aria-hidden', 'true');
      entry.append(grip);
      entry.setAttribute('aria-label', `${track}，${tiers.find((tier) => tier.score === score)?.title ?? '待评级'}，选择档位`);
    }
    entry.append(make('span', 'track-name', track));
    groups[score].push(entry);
  });

  const rows = tiers.map(({ score, title, color }) => {
    const row = make('div', 'tier-row');
    row.dataset.zone = score;
    row.style.setProperty('--tier', color);
    const label = make('div', 'tier-label');
    label.append(make('strong', '', title));
    const tracks = make('div', 'tier-tracks');
    tracks.append(...(groups[score].length ? groups[score] : [make('span', 'empty-tier', '—')]));
    row.append(label, tracks);
    return row;
  });
  get('tiers').replaceChildren(...rows);
  get('pool-count').textContent = `${groups[0].length} 首`;
  get('pool-tracks').replaceChildren(...(groups[0].length ? groups[0] : [make('p', 'pool-empty', '这张专辑的曲目已全部评完。')]));
  updateCatalog();
}

function selectAlbum(index, fromStep = false) {
  if (!albums[index] || index === albumIndex) return;
  albumIndex = index;
  posterRequest += 1;
  if (readOnly) {
    shareParams.set('album', albums[index].id);
    history.replaceState(null, '', `#${shareParams}`);
  } else {
    saveDraft();
  }
  renderAlbum();
  if (fromStep) {
    get('album-hero').scrollIntoView({ block: 'start' });
  }
}

function setScore(index, score, restoreFocus = false) {
  if (readOnly || !Number.isInteger(index) || !Number.isInteger(score) || score < 0 || score > 5) return;
  const scores = ratings[albums[albumIndex].id];
  if (index < 0 || index >= scores.length || scores[index] === score) return;
  scores[index] = score;
  saveDraft();
  renderRatings();
  if (restoreFocus) document.querySelector(`.track[data-track="${index}"]`)?.focus({ preventScroll: true });
}

function openTrackDialog(index) {
  const album = albums[albumIndex];
  dialogTrack = index;
  get('tier-dialog-title').textContent = album.tracks[index];
  const current = ratings[album.id][index];
  const choices = [...tiers, { score: 0, title: '移回待评级' }].map(({ title, score, color }) => {
    const button = make('button', 'tier-choice');
    button.type = 'submit';
    button.value = String(score);
    if (color) button.style.setProperty('--tier', color);
    if (score === current) button.autofocus = true;
    button.append(make('strong', '', title));
    if (score === current) button.append(make('span', '', '当前档位'));
    return button;
  });
  get('tier-options').replaceChildren(...choices);
  const dialog = get('tier-dialog');
  dialog.returnValue = 'cancel';
  dialog.showModal();
}

get('tier-dialog').addEventListener('close', (event) => {
  const value = event.target.returnValue;
  if (/^[0-5]$/.test(value)) setScore(dialogTrack, Number(value), true);
});

const ratingArea = document.querySelector('.rating');
let drag;
let suppressClick = false;

function highlightDropTarget() {
  const zone = document.elementFromPoint(drag.x, drag.y)?.closest('[data-zone]');
  if (zone === drag.zone) return;
  drag.zone?.classList.remove('is-target');
  zone?.classList.add('is-target');
  drag.zone = zone;
}

function scrollWhileDragging() {
  if (!drag?.ghost) return;
  const edge = 72;
  if (drag.y < edge) window.scrollBy(0, -Math.ceil((edge - drag.y) / 6));
  if (drag.y > innerHeight - edge) window.scrollBy(0, Math.ceil((drag.y - innerHeight + edge) / 6));
  highlightDropTarget();
  drag.frame = requestAnimationFrame(scrollWhileDragging);
}

ratingArea.addEventListener('pointerdown', (event) => {
  const track = event.target.closest('button[data-track]');
  if (readOnly || !track || !event.isPrimary || event.button !== 0) return;
  if (event.pointerType !== 'mouse' && !event.target.closest('.track-grip')) return;
  drag = { track, pointer: event.pointerId, startX: event.clientX, startY: event.clientY };
});

window.addEventListener('pointermove', (event) => {
  if (!drag || drag.pointer !== event.pointerId) return;
  if (!drag.ghost && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 7) return;
  drag.x = event.clientX;
  drag.y = event.clientY;
  if (!drag.ghost) {
    drag.ghost = make('span', 'track drag-ghost', drag.track.textContent);
    drag.ghost.setAttribute('aria-hidden', 'true');
    document.body.append(drag.ghost);
    drag.track.classList.add('drag-origin');
    ratingArea.classList.add('dragging');
    ratingArea.setPointerCapture(event.pointerId);
    drag.frame = requestAnimationFrame(scrollWhileDragging);
  }
  event.preventDefault();
  drag.ghost.style.left = `${Math.min(drag.x, innerWidth - drag.ghost.offsetWidth - 16)}px`;
  drag.ghost.style.top = `${drag.y}px`;
  highlightDropTarget();
}, { passive: false });

function endDrag(event) {
  if (!drag || drag.pointer !== event.pointerId) return;
  const finished = drag;
  if (finished.ghost && event.type === 'pointerup') {
    finished.x = event.clientX;
    finished.y = event.clientY;
    highlightDropTarget();
  }
  drag = null;
  if (!finished.ghost) return;
  cancelAnimationFrame(finished.frame);
  finished.ghost.remove();
  finished.track.classList.remove('drag-origin');
  finished.zone?.classList.remove('is-target');
  ratingArea.classList.remove('dragging');
  suppressClick = true;
  setTimeout(() => { suppressClick = false; }, 0);
  if (event.type === 'pointerup' && finished.zone) setScore(Number(finished.track.dataset.track), Number(finished.zone.dataset.zone));
}

window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);
ratingArea.addEventListener('lostpointercapture', endDrag);
ratingArea.addEventListener('click', (event) => {
  const track = event.target.closest('button[data-track]');
  if (!readOnly && !suppressClick && track) openTrackDialog(Number(track.dataset.track));
});

get('album-select').addEventListener('change', (event) => selectAlbum(Number(event.target.value)));
get('previous').addEventListener('click', () => selectAlbum(albumIndex - 1, true));
get('next').addEventListener('click', () => selectAlbum(albumIndex + 1, true));

get('share').addEventListener('click', () => {
  if (location.protocol === 'file:') {
    notify('请在已发布的网页中生成分享链接。');
    return;
  }
  const digits = albums.map((album) => ratings[album.id].join('')).join('');
  if (!/[1-5]/.test(digits)) {
    notify('给任意一首歌评级后就能分享。');
    return;
  }
  const url = new URL(location.href);
  url.hash = new URLSearchParams({ view: `1.${digits}`, album: albums[albumIndex].id });
  const field = get('share-url');
  field.value = url.href;
  get('copy-url').textContent = '复制链接';
  get('share-dialog').showModal();
});

get('import').addEventListener('click', () => {
  get('import-error').hidden = true;
  get('import-url').value = '';
  get('import-dialog').showModal();
});

get('close-import').addEventListener('click', () => get('import-dialog').close());

get('import-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (readOnly) return;
  let params;
  try {
    const url = new URL(get('import-url').value);
    params = new URLSearchParams(url.hash.slice(1));
  } catch {
    params = new URLSearchParams();
  }
  const imported = decodeSnapshot(params.get('view'));
  if (!imported) {
    const error = get('import-error');
    error.textContent = '链接中没有有效评分，请复制旧网页里的完整分享链接。';
    error.hidden = false;
    return;
  }
  let added = 0;
  for (const album of albums) {
    const scores = ratings[album.id];
    imported[album.id].forEach((score, index) => {
      if (score && !scores[index]) {
        scores[index] = score;
        added += 1;
      }
    });
  }
  get('import-dialog').close();
  if (added === 0) {
    notify('这条链接里没有可补充的评分。');
    return;
  }
  albumIndex = findAlbum(params.get('album'));
  const saved = saveDraft();
  renderAlbum();
  get('album-hero').scrollIntoView({ block: 'start' });
  if (saved) notify(`已导入 ${added} 首歌曲的评分。`);
});

get('copy-url').addEventListener('click', async () => {
  const field = get('share-url');
  try {
    await navigator.clipboard.writeText(field.value);
    get('copy-url').textContent = '已复制';
  } catch {
    field.focus();
    field.select();
    field.setSelectionRange(0, field.value.length);
    get('copy-url').textContent = '请复制选中的链接';
  }
});

get('export').addEventListener('click', async () => {
  const album = albums[albumIndex];
  const scores = ratings[album.id].slice();
  const request = ++posterRequest;
  try {
    const image = get('album-cover');
    const cover = await image.decode().then(() => image, () => null);
    if (request !== posterRequest) return;
    const png = await createPoster(album, scores, albumResult(scores), cover);
    if (request !== posterRequest) return;
    if (posterUrl) URL.revokeObjectURL(posterUrl);
    posterUrl = URL.createObjectURL(png);
    get('poster').src = posterUrl;
    const download = get('download-png');
    download.href = posterUrl;
    download.download = `周杰伦-${album.title}-评级.png`;
    get('image-dialog').showModal();
  } catch {
    notify('生成图片失败，请再试一次。');
  }
});

if (readOnly) {
  get('share').hidden = true;
  get('save-state').hidden = true;
  get('view-tag').hidden = false;
  get('import').hidden = true;
  if (!snapshot) get('export').disabled = true;
}
renderAlbum();
