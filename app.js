/* Vitalis Innovation assistant – clickable prototype.
   The "AI" is scripted: it matches keywords in what the user types
   to the innovations in data.js. No data leaves the browser. */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const byId = Object.fromEntries(INNOVATIONS.map(i => [i.id, i]));
const themeOf = id => THEMES.find(t => t.id === id);

const state = {
  who: 'your loved one',   // "your mother", "your father", …
  pronoun: 'they',
  saved: [],               // innovation ids
  lastResults: [],
  busy: false
};

/* ---------- helpers ---------- */
function icon(name, extra = '') {
  return `<svg class="icon ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}
function hydrateIcons(root = document) {
  $$('i[data-icon]', root).forEach(i => { i.outerHTML = icon(i.dataset.icon, i.className); });
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
// "your loved one … themselves" → "your mother … herself"
function personal(text) {
  const self = state.pronoun === 'she' ? 'herself' : state.pronoun === 'he' ? 'himself' : 'themselves';
  return text.replace(/your loved one/g, state.who).replace(/themselves/g, self);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- start view ---------- */
function renderStart() {
  $('#exampleChips').innerHTML = EXAMPLES.map(e => `<button class="chip" data-say="${esc(e)}">${esc(e)}</button>`).join('');
  $('#themeGrid').innerHTML = THEMES.map(t => {
    const n = INNOVATIONS.filter(i => i.theme === t.id).length;
    return `<button class="tile" data-theme="${t.id}">
      <span class="ico-box c-${t.color}">${icon(t.icon)}</span>
      <strong>${esc(t.label)}</strong><small>${n} innovation${n === 1 ? '' : 's'}</small></button>`;
  }).join('');
}

function showView(name) {
  $('#startView').hidden = name !== 'start';
  $('#chatView').hidden = name !== 'chat';
  window.scrollTo({ top: 0 });
}

function resetApp() {
  closeModal();
  $('#messages').innerHTML = '';
  state.who = 'your loved one'; state.pronoun = 'they'; state.lastResults = [];
  $$('.composer input').forEach(i => (i.value = ''));
  setStep(1);
  renderSaved();
  showView('start');
  $('#startInput').focus();
}

/* ---------- chat rendering ---------- */
// The messages list is its own scroll box: jump it to the newest message.
function scrollToBottom() {
  requestAnimationFrame(() => {
    const box = $('#messages');
    box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
  });
}
function addUser(text) {
  const d = document.createElement('div');
  d.className = 'msg-user';
  // show a theme choice as a readable message instead of "theme:care"
  const th = text.startsWith('theme:') ? themeOf(text.slice(6)) : null;
  d.textContent = th ? `Show me ${th.label.toLowerCase()}` : text;
  $('#messages').appendChild(d);
  scrollToBottom();
}
function botShell(inner) {
  const d = document.createElement('div');
  d.className = 'msg-bot';
  d.innerHTML = `<div class="avatar">${icon('person')}</div><div class="bubble">${inner}</div>`;
  $('#messages').appendChild(d);
  return d;
}
async function addBot(paragraphs) {
  const t = botShell('<div class="typing" aria-label="The assistant is typing"><span></span><span></span><span></span></div>');
  t.querySelector('.bubble').style.padding = '0';
  scrollToBottom();
  await sleep(650 + Math.min(900, paragraphs.join(' ').length * 6));
  t.querySelector('.bubble').style.padding = '';
  t.querySelector('.bubble').innerHTML = paragraphs.map(p => `<p>${p}</p>`).join('');
  scrollToBottom();
}
function addCards(ids) {
  const d = document.createElement('div');
  d.className = 'cards indent';
  d.innerHTML = ids.map(cardHTML).join('');
  $('#messages').appendChild(d);
  scrollToBottom();
}
function addQuick(options) {
  const d = document.createElement('div');
  d.className = 'chips quick indent';
  d.innerHTML = options.map(o => `<button class="chip" data-quick="${esc(o.value || o.label)}">${esc(o.label)}</button>`).join('');
  $('#messages').appendChild(d);
  scrollToBottom();
}
function disableOldQuick() { $$('.quick .chip').forEach(b => (b.disabled = true)); }

function cardHTML(id) {
  const i = byId[id];
  const t = themeOf(i.theme);
  const saved = state.saved.includes(id);
  return `<article class="card">
    <div class="card-visual c-${i.color}">${icon(i.icon)}</div>
    <div class="card-body">
      <span class="tag">${esc(t.label)}</span>
      <h3>${esc(i.name)}</h3>
      <p>${esc(personal(i.short))}</p>
      <div class="who">${icon('users')}<span>${esc(i.forWho)}</span></div>
      <button class="more" data-detail="${id}">More about ${esc(i.name)}</button>
      <div class="card-actions">
        <button class="btn btn--primary" data-try="${id}">Try it ${icon('arrow')}</button>
        <button class="save" data-save="${id}" aria-pressed="${saved}" aria-label="${saved ? 'Remove from saved' : 'Save'} ${esc(i.name)}">${icon('bookmark')}</button>
      </div>
    </div></article>`;
}

/* ---------- "AI": understanding the message ---------- */
const WHO = [
  [/\b(mother|mom|mum|mama)\b/, 'your mother', 'she'],
  [/\b(father|dad|papa)\b/, 'your father', 'he'],
  [/\b(grandmother|grandma|granny|nan)\b/, 'your grandmother', 'she'],
  [/\b(grandfather|grandpa|granddad)\b/, 'your grandfather', 'he'],
  [/\b(wife)\b/, 'your wife', 'she'],
  [/\b(husband)\b/, 'your husband', 'he'],
  [/\b(aunt)\b/, 'your aunt', 'she'],
  [/\b(uncle)\b/, 'your uncle', 'he']
];
function detectWho(text) {
  const t = text.toLowerCase();
  for (const [re, who, pron] of WHO) if (re.test(t)) { state.who = who; state.pronoun = pron; return; }
  if (state.who === 'your loved one') {
    if (/\b(she|her)\b/.test(t)) state.pronoun = 'she';
    else if (/\b(he|him|his)\b/.test(t)) state.pronoun = 'he';
  }
}
function words(text) { return text.toLowerCase().replace(/[^a-z\s-]/g, ' ').split(/\s+/).filter(Boolean); }
function match(text) {
  const w = words(text);
  // each word in the message counts once per innovation, so keyword variants don't stack up
  const scored = INNOVATIONS.map(i => {
    const score = new Set(w).size && [...new Set(w)].filter(x =>
      i.keywords.some(k => x === k || (k.length > 4 && x.startsWith(k)))).length;
    return { id: i.id, score };
  }).filter(s => s.score > 0).sort((a, b) => b.score - a.score);
  if (!scored.length) return [];
  const top = scored[0].score;
  return scored.filter(s => s.score >= Math.max(1, top - 1)).slice(0, 3).map(s => s.id);
}

/* ---------- conversation flow ---------- */
async function handleInput(text) {
  text = text.trim();
  if (!text || state.busy) return;
  state.busy = true;
  if ($('#chatView').hidden) {
    showView('chat');
    $('#chatStarted').textContent = 'Started today at ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  disableOldQuick();
  addUser(text);
  try { await respond(text); } finally { state.busy = false; $('#chatInput').focus(); }
}

async function respond(text) {
  const t = text.toLowerCase();
  detectWho(text);

  // quick-reply intents
  if (t.startsWith('theme:')) return showTheme(t.slice(6));
  if (/^i'?d like to try|^request a trial/.test(t)) {
    const name = text.replace(/^i'?d like to try\s*/i, '');
    const inn = INNOVATIONS.find(i => i.name.toLowerCase() === name.toLowerCase());
    await addBot(['Great choice. I\'ve opened a short form. The innovation team will get in touch to plan the trial with you.']);
    setStep(3);
    return openRequest(inn ? [inn.id] : state.lastResults.slice(0, 1));
  }
  if (/lives? (still )?at home|at home/.test(t) && !match(text).length) {
    await addBot([`Thanks, that helps. Vitalis also supports people at home. The innovation team will check together with you which of these can be used in ${state.who}'s situation.`]);
    return afterResults();
  }
  if (/lives? at vitalis|at vitalis/.test(t) && !match(text).length) {
    await addBot(['Good to know. Then the care staff at the location can try it out together with the innovation team.']);
    return afterResults();
  }
  if (/cost|price|pay|money|free/.test(t)) {
    await addBot(['That depends on the innovation and the situation. The innovation team can tell you more about it when they contact you.']);
    return afterResults();
  }
  if (/^something else|^other|^none/.test(t)) return askTheme();
  if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(t) && t.split(' ').length < 4) {
    await addBot(['Hello! Tell me in your own words what your loved one is struggling with, for example: "My mother often forgets her medication".']);
    return;
  }

  const ids = match(text);
  if (!ids.length) return askTheme(true);
  state.lastResults = ids;
  setStep(2);
  const n = ids.length;
  await addBot([
    `${state.who === 'your loved one' ? 'Thank you for thinking along.' : `It's good that you're looking out for ${state.who}.`} Vitalis often uses ${n === 1 ? 'this innovation' : `these ${n} innovations`} for this. ${n === 1 ? 'It helps' : 'They help'} ${state.who} keep doing things ${state.pronoun === 'she' ? 'herself' : state.pronoun === 'he' ? 'himself' : 'themselves'}:`
  ]);
  addCards(ids);
  await sleep(300);
  await addBot([`Would you like to try one of these? Or tell me more, for example whether ${state.who} lives at home or at Vitalis.`]);
  addQuick([
    { label: `I'd like to try ${byId[ids[0]].name}` },
    { label: `${cap(state.pronoun === 'they' ? 'they live' : state.pronoun + ' lives')} at home`, value: 'lives at home' },
    { label: `${cap(state.pronoun === 'they' ? 'they live' : state.pronoun + ' lives')} at Vitalis`, value: 'lives at vitalis' },
    { label: 'What does it cost?' },
    { label: 'Something else' }
  ]);
}

async function afterResults() {
  const opts = [];
  if (state.lastResults.length) opts.push({ label: `I'd like to try ${byId[state.lastResults[0]].name}` });
  opts.push({ label: 'Something else' });
  addQuick(opts);
}

async function askTheme(notSure) {
  await addBot([
    notSure ? 'I\'m not completely sure what would help most yet.' : 'No problem.',
    'Which of these comes closest? You can also describe it in other words.'
  ]);
  addQuick(THEMES.map(th => ({ label: th.label, value: 'theme:' + th.id })));
}

async function showTheme(themeId) {
  const th = themeOf(themeId);
  if (!th) return askTheme(true);
  const ids = INNOVATIONS.filter(i => i.theme === themeId).map(i => i.id);
  state.lastResults = ids;
  setStep(2);
  await addBot([`These are the Vitalis innovations for <strong>${esc(th.label.toLowerCase())}</strong>:`]);
  addCards(ids);
  await sleep(300);
  await addBot(['Does one of these sound useful? Tap "Try it" or ask me anything about them.']);
  afterResults();
}

/* ---------- side panel ---------- */
function setStep(n) { $$('.side .steps li').forEach((li, i) => li.classList.toggle('on', i === n - 1)); }

function toggleSave(id) {
  state.saved = state.saved.includes(id) ? state.saved.filter(x => x !== id) : [...state.saved, id];
  $$(`[data-save="${id}"]`).forEach(b => {
    const on = state.saved.includes(id);
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', `${on ? 'Remove from saved' : 'Save'} ${byId[id].name}`);
  });
  renderSaved();
}
function renderSaved() {
  $('#savedTitle').textContent = state.who === 'your loved one' ? 'Saved innovations' : `Saved for ${state.who}`;
  $('#savedList').innerHTML = state.saved.map(id => {
    const i = byId[id];
    return `<li><span class="ico-box c-${i.color}">${icon(i.icon)}</span>
      <span class="txt"><strong>${esc(i.name)}</strong><small>${esc(themeOf(i.theme).label)}</small></span>
      <button class="unsave" data-save="${id}" aria-label="Remove ${esc(i.name)}">${icon('x')}</button></li>`;
  }).join('');
  $('#savedEmpty').hidden = state.saved.length > 0;
  const btn = $('#requestSaved');
  btn.hidden = !state.saved.length;
  btn.innerHTML = `${state.saved.length > 1 ? `Request a trial of all ${state.saved.length}` : 'Request a trial'} ${icon('arrow')}`;
}

/* ---------- modals ---------- */
let lastFocus = null;
function openModal(html, wide = false) {
  lastFocus = document.activeElement;
  $('#modalBody').innerHTML = html;
  $('.modal-box').classList.toggle('wide', wide);
  $('#modal').hidden = false;
  document.body.style.overflow = 'hidden';
  const first = $('#modalBody').querySelector('input, button, a');
  (first || $('.modal-close')).focus();
}
function closeModal() {
  if ($('#modal').hidden) return;
  $('#modal').hidden = true;
  document.body.style.overflow = '';
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
}

function openDetail(id) {
  const i = byId[id];
  const saved = state.saved.includes(id);
  openModal(`
    <span class="tag">${esc(themeOf(i.theme).label)}</span>
    <h2 id="modalTitle" style="margin-top:12px">${esc(i.name)}</h2>
    <div class="detail-visual c-${i.color}">${icon(i.icon)}</div>
    <div class="who">${icon('users')}<span>${esc(i.forWho)}</span></div>
    <div class="detail-sections">
      <section><h3>What is it?</h3><p>${esc(i.what)}</p></section>
      <section><h3>How does it work?</h3><p>${esc(i.how)}</p></section>
      <section><h3>Why it might help</h3><p>${esc(personal(i.why))}</p></section>
    </div>
    <div class="row">
      <button class="btn btn--primary" data-try="${id}">Request a trial ${icon('arrow')}</button>
      <button class="btn btn--secondary" data-save="${id}" aria-pressed="${saved}">${saved ? 'Saved' : 'Save for later'}</button>
    </div>`);
}

function openRequest(ids = []) {
  ids = ids.filter(Boolean);
  const choice = ids.length
    ? `<div class="choice-box">${ids.map(id => { const i = byId[id]; return `<span class="choice-pill"><span class="ico-box c-${i.color}">${icon(i.icon)}</span>${esc(i.name)}</span>`; }).join('')}</div>`
    : '<p>You haven\'t chosen an innovation yet. That\'s fine: describe the situation below and the team will think along with you.</p>';
  const rel = state.who === 'your loved one' ? '' : cap(state.who.replace('your ', 'my '));
  openModal(`
    <h2 id="modalTitle">Ask the innovation team</h2>
    <p>Fill in a few details. The Vitalis innovation team will then get in touch with you.</p>
    <form class="form" id="requestForm" novalidate>
      ${choice}
      <div class="two">
        <div class="field"><label for="f-rel">Name of your relative</label><input id="f-rel" name="relative" value="${esc(rel)}" placeholder="e.g. Henk de Vries" /></div>
        <div class="field"><label for="f-app">Apartment number or location <span class="opt">(optional)</span></label><input id="f-app" name="apartment" placeholder="e.g. Vitalis Kronehoef, apt. 12" /></div>
      </div>
      <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" required /></div>
      <fieldset class="field">
        <legend>How can we reach you?</legend>
        <div class="seg">
          <input type="radio" id="r-phone" name="via" value="phone" checked><label for="r-phone">Phone</label>
          <input type="radio" id="r-mail" name="via" value="email"><label for="r-mail">Email</label>
        </div>
      </fieldset>
      <div class="field"><label for="f-contact" id="contactLabel">Phone number</label><input id="f-contact" name="contact" type="tel" autocomplete="tel" required /></div>
      <div class="field"><label for="f-msg">Message <span class="opt">(optional)</span></label><textarea id="f-msg" name="message" placeholder="Anything the team should know?"></textarea></div>
      <label class="check"><input type="checkbox" name="consent" required> Vitalis may contact me about this request.</label>
      <p class="error" id="formError" hidden></p>
      <button class="btn btn--primary" type="submit">Send to the innovation team ${icon('arrow')}</button>
    </form>`);
  const form = $('#requestForm');
  form.addEventListener('change', e => {
    if (e.target.name !== 'via') return;
    const mail = e.target.value === 'email';
    $('#contactLabel').textContent = mail ? 'Email address' : 'Phone number';
    const c = $('#f-contact'); c.type = mail ? 'email' : 'tel'; c.autocomplete = mail ? 'email' : 'tel'; c.value = '';
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    const err = $('#formError');
    const contact = (f.get('contact') || '').trim();
    let msg = '';
    if (!(f.get('name') || '').trim()) msg = 'Please fill in your name.';
    else if (!contact) msg = `Please fill in your ${f.get('via') === 'email' ? 'email address' : 'phone number'}.`;
    else if (f.get('via') === 'email' && !/^\S+@\S+\.\S+$/.test(contact)) msg = 'That email address doesn\'t look right.';
    else if (!f.get('consent')) msg = 'Please tick the box so the team may contact you.';
    if (msg) { err.textContent = msg; err.hidden = false; return; }
    showSent((f.get('name') || '').trim().split(' ')[0], ids);
  });
}

function showSent(firstName, ids) {
  setStep(3);
  const what = ids.length === 1 ? `to try ${esc(byId[ids[0]].name)}` : ids.length ? 'to try these innovations' : '';
  $('#modalBody').innerHTML = `
    <div class="sent">
      <div class="sent-check">${icon('check')}</div>
      <h2 id="modalTitle" style="padding:0">Sent! Thank you, ${esc(firstName)}.</h2>
      <p>The innovation team got your request ${what}. They will look at it and contact you.</p>
      <div class="panel">
        <h3 class="panel-title">What happens next?</h3>
        <ol class="steps">
          <li><span>1</span>The innovation team gets in touch with you.</li>
          <li><span>2</span>Together you plan a moment to try it out.</li>
          <li><span>3</span>Afterwards you look together at whether it helps.</li>
        </ol>
      </div>
      <div class="panel" style="background:var(--yellow-soft)">
        <p><strong>Tip:</strong> talk about the innovation with ${esc(state.who)} beforehand, so it doesn't come as a surprise.</p>
      </div>
      <div class="row" style="justify-content:center">
        <button class="btn btn--secondary" data-close>Back to the chat</button>
        <button class="btn btn--primary" data-action="home">Back to start</button>
      </div>
    </div>`;
  $('#modalBody .btn').focus();
}

function openAll() {
  openModal(`<h2 id="modalTitle">All Vitalis innovations</h2>
    <p>${INNOVATIONS.length} innovations that help older people keep control over their own lives.</p>
    <div class="all-grid">${INNOVATIONS.map(i => cardHTML(i.id)).join('')}</div>`, true);
}
function openHow() {
  openModal(`<h2 id="modalTitle">How it works</h2>
    <div class="how-steps">
      <div class="panel"><ol class="steps"><li class="on"><span>1</span></li></ol><div><strong>Tell us what's going on</strong><p>Describe in your own words what your loved one struggles with. You can also pick an example or a theme, or use the microphone.</p></div></div>
      <div class="panel"><ol class="steps"><li class="on"><span>2</span></li></ol><div><strong>See innovations that fit</strong><p>The assistant shows which Vitalis innovations could help, what they do and who they're for.</p></div></div>
      <div class="panel"><ol class="steps"><li class="on"><span>3</span></li></ol><div><strong>Request a trial</strong><p>Send a short request. The innovation team gets in touch to try it out together.</p></div></div>
    </div>
    <p style="margin-top:18px">The assistant gives suggestions, not medical advice.</p>`);
}
function openContact() {
  openModal(`<h2 id="modalTitle">Contact</h2>
    <p>Prefer to talk to someone? The Vitalis innovation team is happy to think along with you.</p>
    <p class="mail" style="margin:18px 0">${icon('mail')}<a href="mailto:info@vitalisgroep.nl">info@vitalisgroep.nl</a></p>
    <button class="btn btn--primary" data-action="request">Send a request ${icon('arrow')}</button>`);
}

/* ---------- voice input ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function startVoice(btn) {
  const input = btn.closest('form').querySelector('input');
  if (!SR) { input.placeholder = 'Voice input isn\'t supported in this browser. Please type.'; input.focus(); return; }
  const rec = new SR();
  rec.lang = 'en-GB'; rec.interimResults = true;
  btn.classList.add('listening');
  rec.onresult = e => { input.value = [...e.results].map(r => r[0].transcript).join(''); };
  rec.onend = () => { btn.classList.remove('listening'); if (input.value.trim()) btn.closest('form').requestSubmit(); };
  rec.onerror = () => btn.classList.remove('listening');
  rec.start();
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('button, a');
  if (!el) return;
  const d = el.dataset;
  if (d.say) return handleInput(d.say);
  if (d.quick) return handleInput(d.quick.startsWith('theme:') ? d.quick : el.textContent);
  if (d.theme) {
    closeModal();
    return handleInput('theme:' + d.theme).then(() => {});
  }
  if (d.detail) return openDetail(d.detail);
  if (d.try) { setStep(3); return openRequest([d.try]); }
  if (d.save) {
    toggleSave(d.save);
    if (el.classList.contains('btn')) el.textContent = state.saved.includes(d.save) ? 'Saved' : 'Save for later';
    return;
  }
  if (d.mic !== undefined) return startVoice(el);
  if (d.close !== undefined) return closeModal();
  if (el.id === 'requestSaved') return openRequest([...state.saved]);
  switch (d.action) {
    case 'home': e.preventDefault(); return resetApp();
    case 'all': return openAll();
    case 'how': return openHow();
    case 'contact': return openContact();
    case 'request': return openRequest(state.saved.length ? [...state.saved] : []);
  }
});
$('.modal-backdrop').addEventListener('click', closeModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

$$('[data-composer]').forEach(form => form.addEventListener('submit', e => {
  e.preventDefault();
  const input = form.querySelector('input');
  const v = input.value;
  input.value = '';
  handleInput(v);
}));

$('#textSize').addEventListener('click', e => {
  const on = document.documentElement.classList.toggle('large');
  e.currentTarget.setAttribute('aria-pressed', on);
  e.currentTarget.querySelector('.label').textContent = on ? 'Smaller text' : 'Larger text';
});

hydrateIcons();
renderStart();
renderSaved();
setStep(1);
