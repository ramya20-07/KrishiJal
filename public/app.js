'use strict';
/* KrishiJal front end: plain JavaScript, no build step. Talks to the Node backend at /api. */

const T = {
en: {
  brand:'KrishiJal', artH:'Know when to water, and for how long.', artP:'Daily irrigation advice for your field, based on your crop and the weather.',
  welcome:'Welcome back', loginSub:'Sign in with your mobile number.', login:'Sign in', signup:'Create account', noAcc:'New here?', haveAcc:'Already registered?',
  createH:'Create your account', createSub:'A few details help us give reliable advice.', s1:'About you', s2:'Your field', s3:'Irrigation and location',
  next:'Next', back:'Back', name:'Full name', phone:'Mobile number (10 digits)', email:'Email address', pw:'Password', pwH:'At least 6 characters',
  crop:'Crop', acres:'Land size (acres)', sown:'Date you sowed or planted', last:'Date you last watered', lastH:'A rough date is fine.', soil:'Soil type',
  sandy:'Sandy', red:'Red soil', loamy:'Loamy', black:'Black soil', unsure:'Not sure',
  method:'How do you irrigate?', m_surface:'Surface', m_surfaceD:'Water flows over the field (flood or furrow)', m_sprinkler:'Sprinkler', m_sprinklerD:'Water sprays like rain',
  m_drip:'Drip', m_dripD:'Pipes drip water at the plant roots', m_subsurface:'Subsurface', m_subsurfaceD:'Drip pipes buried under the soil',
  flow:'Your system flow (litres per hour), optional', flowH:'Not sure? Leave it blank and we will assume a typical flow: ',
  village:'Village or town', district:'District', locate:'Use my current location', located:'Location saved', locFail:'Could not get your location. Your village name will be used.', locH:'Used to fetch the weather for your field.',
  ov:'Overview', det:'My details', mycrop:'My crop', inbox:'Inbox', out:'Sign out', hello:'Hello',
  irrNow:'Irrigate today', skipNow:'No watering today', noNeed:'No water needed', openMsg:'Read today’s message', watered:'I have watered', wSaved:'Saved. We will count from today.',
  yest:'Yesterday', tod:'Today', tom:'Tomorrow', rainw:'rain', norain:'No rain', mm:'mm', rain5:'Rain in the next 5 days', rain5T:'Total expected', chance:'chance',
  soilW:'Soil water used since last watering', soilWH:'When the bar is full, it is time to water.', live:'Live forecast', sim:'Simulated forecast (offline)',
  st0:'Early growth', st1:'Rapid growth', st2:'Peak water use', st3:'Maturing', st4:'Ready for harvest', prog:'Season progress', das:'Days since sowing', etcd:'Water the crop uses per day', lit:'litres', kc:'Crop factor (Kc)',
  save:'Save changes', saved:'Saved', member:'Member since', coords:'Weather location', noCoords:'Not found. Weather is simulated.', phoneH:'Your phone number is your login and cannot be changed.',
  inboxT:'Messages', demoL:'Show the professor', sc_live:'Live weather', sc_hot:'Hot day', sc_rain:'Rain tomorrow', sc_dry:'Dry spell', sendDemo:'Send demo message', pick:'Select a message to read', newMsg:'You have a new message', open:'Open',
  secStage:'Your crop', secWx:'Weather', secDec:'Decision', secTime:'How long to water', daily:'Daily advice', demoTag:'Demo', irrTag:'Irrigate', skipTag:'Skip', noMsg:'No messages yet',
  ragi:'Ragi', maize:'Maize', cane:'Sugarcane', hr:'h', min:'min', ac:'acres', loading:'Loading…',
  e_name:'Enter your name', e_phone:'Phone number must be exactly 10 digits', e_email:'Enter a valid email address', e_pw:'At least 6 characters', e_req:'This is required', e_acres:'Enter 0.1 to 500 acres',
  e_date:'Date must be today or earlier', e_flow:'Enter 100 to 500000, or leave blank', e_login:'Phone number or password is incorrect', e_dup:'This number is already registered. Please sign in.', e_net:'Could not reach the server. Is it running?'
},
kn: {
  brand:'ಕೃಷಿಜಲ', artH:'ಯಾವಾಗ, ಎಷ್ಟು ಹೊತ್ತು ನೀರು ಹಾಯಿಸಬೇಕೆಂದು ತಿಳಿಯಿರಿ.', artP:'ನಿಮ್ಮ ಬೆಳೆ ಮತ್ತು ಹವಾಮಾನದ ಆಧಾರದ ಮೇಲೆ ಪ್ರತಿದಿನ ನೀರಾವರಿ ಸಲಹೆ.',
  welcome:'ಮರಳಿ ಸ್ವಾಗತ', loginSub:'ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯಿಂದ ಲಾಗಿನ್ ಮಾಡಿ.', login:'ಲಾಗಿನ್', signup:'ಖಾತೆ ತೆರೆಯಿರಿ', noAcc:'ಹೊಸಬರೇ?', haveAcc:'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?',
  createH:'ನಿಮ್ಮ ಖಾತೆ ತೆರೆಯಿರಿ', createSub:'ಕೆಲವು ವಿವರಗಳು ನಿಖರವಾದ ಸಲಹೆ ನೀಡಲು ಸಹಾಯ ಮಾಡುತ್ತವೆ.', s1:'ನಿಮ್ಮ ಬಗ್ಗೆ', s2:'ನಿಮ್ಮ ಹೊಲ', s3:'ನೀರಾವರಿ ಮತ್ತು ಸ್ಥಳ',
  next:'ಮುಂದೆ', back:'ಹಿಂದೆ', name:'ಪೂರ್ಣ ಹೆಸರು', phone:'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (10 ಅಂಕೆ)', email:'ಇಮೇಲ್ ವಿಳಾಸ', pw:'ಪಾಸ್‌ವರ್ಡ್', pwH:'ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳು',
  crop:'ಬೆಳೆ', acres:'ಜಮೀನಿನ ಗಾತ್ರ (ಎಕರೆ)', sown:'ಬಿತ್ತನೆ ಮಾಡಿದ ದಿನಾಂಕ', last:'ಕೊನೆಯ ಬಾರಿ ನೀರು ಹಾಯಿಸಿದ ದಿನಾಂಕ', lastH:'ಸ್ಥೂಲ ದಿನಾಂಕ ಸಾಕು.', soil:'ಮಣ್ಣಿನ ಪ್ರಕಾರ',
  sandy:'ಮರಳು ಮಣ್ಣು', red:'ಕೆಂಪು ಮಣ್ಣು', loamy:'ಗೋಡು ಮಣ್ಣು', black:'ಕಪ್ಪು ಮಣ್ಣು', unsure:'ಗೊತ್ತಿಲ್ಲ',
  method:'ನೀವು ಹೇಗೆ ನೀರು ಹಾಯಿಸುತ್ತೀರಿ?', m_surface:'ಮೇಲ್ಮೈ', m_surfaceD:'ಹೊಲದ ಮೇಲೆ ನೀರು ಹರಿಸುವುದು (ಕಾಲುವೆ/ಸಾಲು)', m_sprinkler:'ತುಂತುರು', m_sprinklerD:'ಮಳೆಯಂತೆ ನೀರು ಸಿಂಪಡಿಸುವುದು',
  m_drip:'ಹನಿ', m_dripD:'ಪೈಪ್‌ನಿಂದ ಬೇರಿನ ಬಳಿ ಹನಿ ಹನಿಯಾಗಿ ನೀರು', m_subsurface:'ಭೂಗರ್ಭ', m_subsurfaceD:'ಮಣ್ಣಿನ ಅಡಿಯಲ್ಲಿ ಹೂತ ಹನಿ ಪೈಪ್',
  flow:'ನಿಮ್ಮ ವ್ಯವಸ್ಥೆಯ ಹರಿವು (ಗಂಟೆಗೆ ಲೀಟರ್), ಐಚ್ಛಿಕ', flowH:'ಗೊತ್ತಿಲ್ಲವೇ? ಖಾಲಿ ಬಿಡಿ; ನಾವು ಸಾಮಾನ್ಯ ಹರಿವನ್ನು ಊಹಿಸುತ್ತೇವೆ: ',
  village:'ಹಳ್ಳಿ ಅಥವಾ ಪಟ್ಟಣ', district:'ಜಿಲ್ಲೆ', locate:'ನನ್ನ ಈಗಿನ ಸ್ಥಳ ಬಳಸಿ', located:'ಸ್ಥಳ ಉಳಿಸಲಾಗಿದೆ', locFail:'ಸ್ಥಳ ಸಿಗಲಿಲ್ಲ. ನಿಮ್ಮ ಹಳ್ಳಿಯ ಹೆಸರು ಬಳಸಲಾಗುತ್ತದೆ.', locH:'ನಿಮ್ಮ ಹೊಲದ ಹವಾಮಾನ ಪಡೆಯಲು ಬಳಸಲಾಗುತ್ತದೆ.',
  ov:'ಸಾರಾಂಶ', det:'ನನ್ನ ವಿವರ', mycrop:'ನನ್ನ ಬೆಳೆ', inbox:'ಸಂದೇಶಗಳು', out:'ಲಾಗ್ ಔಟ್', hello:'ನಮಸ್ಕಾರ',
  irrNow:'ಇಂದು ನೀರು ಹಾಯಿಸಿ', skipNow:'ಇಂದು ನೀರು ಬೇಡ', noNeed:'ನೀರು ಬೇಕಿಲ್ಲ', openMsg:'ಇಂದಿನ ಸಂದೇಶ ಓದಿ', watered:'ನೀರು ಹಾಯಿಸಿದ್ದೇನೆ', wSaved:'ಉಳಿಸಲಾಗಿದೆ. ಇಂದಿನಿಂದ ಲೆಕ್ಕ ಹಾಕುತ್ತೇವೆ.',
  yest:'ನಿನ್ನೆ', tod:'ಇಂದು', tom:'ನಾಳೆ', rainw:'ಮಳೆ', norain:'ಮಳೆ ಇಲ್ಲ', mm:'ಮಿ.ಮೀ', rain5:'ಮುಂದಿನ 5 ದಿನಗಳ ಮಳೆ', rain5T:'ಒಟ್ಟು ನಿರೀಕ್ಷೆ', chance:'ಸಾಧ್ಯತೆ',
  soilW:'ಕೊನೆಯ ನೀರಾವರಿಯ ನಂತರ ಬಳಕೆಯಾದ ಮಣ್ಣಿನ ನೀರು', soilWH:'ಪಟ್ಟಿ ತುಂಬಿದಾಗ ನೀರು ಹಾಯಿಸುವ ಸಮಯ.', live:'ನೇರ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ', sim:'ಕೃತಕ ಮುನ್ಸೂಚನೆ (ಆಫ್‌ಲೈನ್)',
  st0:'ಆರಂಭಿಕ ಬೆಳವಣಿಗೆ', st1:'ವೇಗದ ಬೆಳವಣಿಗೆ', st2:'ಹೆಚ್ಚು ನೀರು ಬಳಸುವ ಹಂತ', st3:'ಪಕ್ವವಾಗುವ ಹಂತ', st4:'ಕಟಾವಿಗೆ ಸಿದ್ಧ', prog:'ಬೆಳೆ ಅವಧಿಯ ಪ್ರಗತಿ', das:'ಬಿತ್ತನೆಯ ನಂತರದ ದಿನಗಳು', etcd:'ಬೆಳೆ ದಿನಕ್ಕೆ ಬಳಸುವ ನೀರು', lit:'ಲೀಟರ್', kc:'ಬೆಳೆ ಅಂಶ (Kc)',
  save:'ಬದಲಾವಣೆ ಉಳಿಸಿ', saved:'ಉಳಿಸಲಾಗಿದೆ', member:'ಸೇರಿದ ದಿನಾಂಕ', coords:'ಹವಾಮಾನ ಸ್ಥಳ', noCoords:'ಸಿಗಲಿಲ್ಲ. ಹವಾಮಾನ ಕೃತಕವಾಗಿದೆ.', phoneH:'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಿಮ್ಮ ಲಾಗಿನ್ ಆಗಿದ್ದು ಬದಲಾಯಿಸಲಾಗುವುದಿಲ್ಲ.',
  inboxT:'ಸಂದೇಶಗಳು', demoL:'ಪ್ರಾಧ್ಯಾಪಕರಿಗೆ ತೋರಿಸಿ', sc_live:'ನೇರ ಹವಾಮಾನ', sc_hot:'ಬಿಸಿಲಿನ ದಿನ', sc_rain:'ನಾಳೆ ಮಳೆ', sc_dry:'ಒಣ ವಾತಾವರಣ', sendDemo:'ಮಾದರಿ ಸಂದೇಶ ಕಳುಹಿಸಿ', pick:'ಓದಲು ಸಂದೇಶ ಆರಿಸಿ', newMsg:'ನಿಮಗೆ ಹೊಸ ಸಂದೇಶ ಬಂದಿದೆ', open:'ತೆರೆಯಿರಿ',
  secStage:'ನಿಮ್ಮ ಬೆಳೆ', secWx:'ಹವಾಮಾನ', secDec:'ನಿರ್ಧಾರ', secTime:'ಎಷ್ಟು ಹೊತ್ತು ನೀರು ಹಾಯಿಸಬೇಕು', daily:'ದಿನದ ಸಲಹೆ', demoTag:'ಮಾದರಿ', irrTag:'ನೀರು ಹಾಯಿಸಿ', skipTag:'ಬೇಡ', noMsg:'ಇನ್ನೂ ಸಂದೇಶಗಳಿಲ್ಲ',
  ragi:'ರಾಗಿ', maize:'ಮೆಕ್ಕೆಜೋಳ', cane:'ಕಬ್ಬು', hr:'ಗಂ', min:'ನಿಮಿ', ac:'ಎಕರೆ', loading:'ಲೋಡ್ ಆಗುತ್ತಿದೆ…',
  e_name:'ನಿಮ್ಮ ಹೆಸರು ನಮೂದಿಸಿ', e_phone:'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಿಖರವಾಗಿ 10 ಅಂಕೆಗಳಿರಬೇಕು', e_email:'ಸರಿಯಾದ ಇಮೇಲ್ ನಮೂದಿಸಿ', e_pw:'ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳು', e_req:'ಇದು ಅಗತ್ಯ', e_acres:'0.1 ರಿಂದ 500 ಎಕರೆ ನಮೂದಿಸಿ',
  e_date:'ದಿನಾಂಕ ಇಂದು ಅಥವಾ ಹಿಂದಿನದಾಗಿರಬೇಕು', e_flow:'100 ರಿಂದ 500000 ನಮೂದಿಸಿ ಅಥವಾ ಖಾಲಿ ಬಿಡಿ', e_login:'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ತಪ್ಪಾಗಿದೆ', e_dup:'ಈ ಸಂಖ್ಯೆ ಈಗಾಗಲೇ ನೋಂದಣಿಯಾಗಿದೆ. ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಮಾಡಿ.', e_net:'ಸರ್ವರ್ ತಲುಪಲಾಗಲಿಲ್ಲ. ಸರ್ವರ್ ಚಾಲನೆಯಲ್ಲಿದೆಯೇ?'
}};

const S = { lang: 'en', user: null, unread: 0, msgs: [], sel: null, dash: null, page: 'home', rinse: false };
try { S.lang = localStorage.getItem('kj-lang') || 'en'; } catch (e) {}
const t = (k) => T[S.lang][k] ?? T.en[k] ?? k;
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toLocaleDateString('en-CA');
const CROPS = ['ragi', 'maize', 'cane'], METHODS = ['surface', 'sprinkler', 'drip', 'subsurface'], SOILS = ['red', 'black', 'sandy', 'loamy', 'unsure'];
const MMPH = { sprinkler: 8, drip: 5, subsurface: 4 }, SURFACE_LPH = 20000;
const fmtN = (n) => Math.round(n).toLocaleString('en-IN');
const dur = (m) => { const h = Math.floor(m / 60), r = m % 60; return (h ? `${h} ${t('hr')} ` : '') + (r || !h ? `${r} ${t('min')}` : '').trim(); };
const dlabel = (d, o) => new Date(d + 'T00:00:00').toLocaleDateString(S.lang === 'kn' ? 'kn-IN' : 'en-IN', o);

const ICON = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
  rain: '<path d="M7 15a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a3.5 3.5 0 0 1-.5 6zM9 19l1-2M14 19l1-2"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 11a3.5 3.5 0 0 1-.5 7z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>',
  grid: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  leaf: '<path d="M12 21v-9M12 12C12 7 8 5 4 5c0 5 3 7 8 7zM12 14c0-4 3-6 8-6 0 4-3 6-8 6z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  out: '<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
  drop: '<path d="M12 3C8 8.5 5 11 5 15a7 7 0 0 0 14 0c0-4-3-6.5-7-12z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'
};
const ico = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C8 7.5 5 10.8 5 15a7 7 0 0 0 14 0c0-4.2-3-7.5-7-13z" fill="currentColor"/><path d="M12 19v-6m0 3 2.6-2.6M12 14l-2.2-2.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>';
const wIcon = (d) => ico(d.rain >= 1 ? 'rain' : d.tmax >= 33 ? 'sun' : 'cloud');

async function api(method, path, body) {
  let res;
  try { res = await fetch(path, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); }
  catch (e) { throw { status: 0, data: { error: t('e_net') } }; }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw { status: res.status, data };
  return data;
}

/* ---------- shared bits ---------- */
const langSw = () => `<div class="lang" role="group" aria-label="Language"><button data-a="lang" data-l="kn" aria-pressed="${S.lang === 'kn'}">ಕನ್ನಡ</button><button data-a="lang" data-l="en" aria-pressed="${S.lang === 'en'}">English</button></div>`;
function toast(msg, label, fn) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status');
  el.innerHTML = `<span>${esc(msg)}</span>${label ? `<button>${esc(label)}</button>` : ''}`;
  if (label) el.querySelector('button').onclick = () => { el.remove(); fn(); };
  document.body.appendChild(el); setTimeout(() => el.remove(), 7000);
}
function field(name, label, o = {}) {
  const v = o.v ?? '';
  return `<label class="f"><span>${label}</span>${o.html || `<input name="${name}" type="${o.type || 'text'}" value="${esc(v)}" ${o.attrs || ''}>`}${o.hint ? `<span class="hint">${o.hint}</span>` : ''}<span class="err" data-e="${name}"></span></label>`;
}
function showErrs(root, errs) {
  root.querySelectorAll('[data-e]').forEach((el) => { const k = errs[el.dataset.e]; el.textContent = k ? (T[S.lang][k] || T.en[k] || k) : ''; el.closest('.f')?.classList.toggle('bad', !!k); });
}
const radios = (name, items, cur, three) => `<div class="opts ${three ? 'c3' : 'c2'}">${items.map(([v, b, s]) => `<label class="rc"><input type="radio" name="${name}" value="${v}" ${cur === v ? 'checked' : ''}><span><b>${b}</b>${s ? `<small>${s}</small>` : ''}</span></label>`).join('')}</div>`;
const assumedFlow = (m, ac) => (MMPH[m] ? fmtN(MMPH[m] * ac * 4046.86) : fmtN(SURFACE_LPH));

/* ---------- auth ---------- */
let step = 1, F = {}, errs = {};
const STEP_KEYS = [['name', 'phone', 'email', 'password'], ['crop', 'land_acres', 'sowing_date', 'last_irrigation', 'soil'], ['method', 'flow_lph', 'village', 'district']];

function authView(mode) {
  const su = mode === 'signup';
  return `<div class="auth"><div class="art" style="background-image:url(img/${su ? 'paddy' : 'sapling'}.jpg)"><h2>${t('artH')}</h2><p>${t('artP')}</p></div>
  <div class="pane"><div class="top"><span class="brand">${LOGO}${t('brand')}</span>${langSw()}</div>
  <div class="form fade" id="fm">${su ? signupHTML() : loginHTML()}</div></div></div>`;
}
const loginHTML = () => `<h1>${t('welcome')}</h1><p class="muted">${t('loginSub')}</p><br>
  <form data-f="login" class="stack" novalidate>
    ${field('phone', t('phone'), { attrs: 'inputmode="numeric" maxlength="10" autocomplete="tel"' })}
    ${field('password', t('pw'), { type: 'password', attrs: 'autocomplete="current-password"' })}
    <div class="err" id="fe"></div><button class="btn">${t('login')}</button></form>
  <p class="swap muted">${t('noAcc')} <a href="#signup">${t('signup')}</a></p>`;

function signupHTML() {
  const names = [t('s1'), t('s2'), t('s3')];
  let body = '';
  if (step === 1) body = `${field('name', t('name'), { v: F.name, attrs: 'autocomplete="name"' })}
    ${field('phone', t('phone'), { v: F.phone, attrs: 'inputmode="numeric" maxlength="10" autocomplete="tel"' })}
    ${field('email', t('email'), { v: F.email, type: 'email', attrs: 'autocomplete="email"' })}
    ${field('password', t('pw'), { v: F.password, type: 'password', hint: t('pwH'), attrs: 'autocomplete="new-password"' })}`;
  if (step === 2) body = `<div><b class="sm">${t('crop')}</b>${radios('crop', CROPS.map((c) => [c, t(c)]), F.crop, true)}<span class="err" data-e="crop"></span></div>
    <div class="g2">${field('land_acres', t('acres'), { v: F.land_acres, type: 'number', attrs: 'min="0.1" max="500" step="0.1" inputmode="decimal"' })}
    ${field('soil', t('soil'), { html: `<select name="soil">${SOILS.map((s) => `<option value="${s}" ${(F.soil || 'unsure') === s ? 'selected' : ''}>${t(s)}</option>`).join('')}</select>` })}</div>
    <div class="g2">${field('sowing_date', t('sown'), { v: F.sowing_date, type: 'date', attrs: `max="${today()}"` })}
    ${field('last_irrigation', t('last'), { v: F.last_irrigation, type: 'date', hint: t('lastH'), attrs: `max="${today()}"` })}</div>`;
  if (step === 3) body = `<div><b class="sm">${t('method')}</b>${radios('method', METHODS.map((m) => [m, t('m_' + m), t('m_' + m + 'D')]), F.method, false)}<span class="err" data-e="method"></span></div>
    ${field('flow_lph', t('flow'), { v: F.flow_lph, type: 'number', attrs: 'min="100" max="500000" inputmode="numeric"', hint: `<span id="fh">${flowHint()}</span>` })}
    <div class="g2">${field('village', t('village'), { v: F.village, attrs: 'autocomplete="address-level2"' })}${field('district', t('district'), { v: F.district })}</div>
    <div><button type="button" class="btn o" data-a="locate">${ico('pin')} ${t('locate')}</button> <span class="hint" id="lm">${F.lat != null ? t('located') : t('locH')}</span></div>`;
  return `<span class="stepname">${step} / 3 · ${names[step - 1]}</span>
    <div class="steps">${[1, 2, 3].map((n) => `<i class="${n <= step ? 'on' : ''}"></i>`).join('')}</div>
    <h1>${t('createH')}</h1><p class="muted" style="margin:.4rem 0 1.4rem">${t('createSub')}</p>
    <form data-f="signup" id="sf" class="stack fade" novalidate>${body}<div class="err" id="fe"></div>
    <div class="row">${step > 1 ? `<button type="button" class="btn o" data-a="back">${t('back')}</button>` : ''}<button class="btn">${step < 3 ? t('next') : t('signup')}</button></div></form>
    <p class="swap muted">${t('haveAcc')} <a href="#login">${t('login')}</a></p>`;
}
function flowHint() { const m = $('#sf [name=method]:checked')?.value || F.method; if (!m) return ''; const ac = Number(F.land_acres) || 1; return `${t('flowH')}<b>${assumedFlow(m, ac)} ${t('lit')}/${t('hr')}</b>`; }
const collect = () => document.querySelectorAll('#sf [name]').forEach((el) => { if (el.type === 'radio') { if (el.checked) F[el.name] = el.value; } else F[el.name] = el.value; });

function check(keys) {
  const e = {}, v = (k) => String(F[k] ?? '').trim(), td = today();
  if (keys.includes('name') && v('name').length < 2) e.name = 'e_name';
  if (keys.includes('phone') && !/^\d{10}$/.test(v('phone'))) e.phone = 'e_phone';
  if (keys.includes('email') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) e.email = 'e_email';
  if (keys.includes('password') && v('password').length < 6) e.password = 'e_pw';
  if (keys.includes('crop') && !v('crop')) e.crop = 'e_req';
  if (keys.includes('land_acres') && !(Number(v('land_acres')) >= 0.1 && Number(v('land_acres')) <= 500)) e.land_acres = 'e_acres';
  ['sowing_date', 'last_irrigation'].forEach((k) => { if (keys.includes(k) && (!v(k) || v(k) > td)) e[k] = 'e_date'; });
  if (keys.includes('method') && !v('method')) e.method = 'e_req';
  if (keys.includes('flow_lph') && v('flow_lph') !== '' && !(Number(v('flow_lph')) >= 100 && Number(v('flow_lph')) <= 500000)) e.flow_lph = 'e_flow';
  ['village', 'district'].forEach((k) => { if (keys.includes(k) && !v(k)) e[k] = 'e_req'; });
  return e;
}
function serverErrs(err) {
  const d = err.data || {};
  if (d.errors) { const map = { name: 'e_name', phone: 'e_phone', email: 'e_email', password: 'e_pw', land_acres: 'e_acres', sowing_date: 'e_date', last_irrigation: 'e_date', flow_lph: 'e_flow', crop: 'e_req', method: 'e_req', village: 'e_req', district: 'e_req' }; const o = {}; for (const k in d.errors) o[k] = err.status === 409 && k === 'phone' ? 'e_dup' : (map[k] || d.errors[k]); return o; }
  return null;
}

const forms = {
  async login(f) {
    const body = { phone: f.phone.value.trim(), password: f.password.value }, e = {};
    if (!/^\d{10}$/.test(body.phone)) e.phone = 'e_phone';
    if (!body.password) e.password = 'e_pw';
    showErrs(f, e); if (Object.keys(e).length) return;
    const b = f.querySelector('.btn'); b.disabled = true;
    try { const r = await api('POST', '/api/login', body); await enter(r.user); }
    catch (err) { $('#fe').textContent = err.status === 401 ? t('e_login') : err.data?.error || t('e_net'); b.disabled = false; }
  },
  async signup(f) {
    collect();
    const e = check(STEP_KEYS[step - 1]); showErrs(f, e);
    if (Object.keys(e).length) return;
    if (step < 3) { step++; $('#fm').innerHTML = signupHTML(); return; }
    const b = f.querySelector('.btn:last-child'); b.disabled = true;
    try { const r = await api('POST', '/api/signup', F); F = {}; step = 1; await enter(r.user); }
    catch (err) {
      b.disabled = false;
      const se = serverErrs(err);
      if (se) { const first = STEP_KEYS.findIndex((ks) => ks.some((k) => se[k])); step = first + 1; $('#fm').innerHTML = signupHTML(); showErrs($('#sf'), se); }
      else $('#fe').textContent = err.data?.error || t('e_net');
    }
  },
  async details(f) { await saveProfile(f, ['name', 'email', 'village', 'district']); },
  async crop(f) { await saveProfile(f, ['crop', 'land_acres', 'sowing_date', 'soil', 'last_irrigation', 'method', 'flow_lph']); }
};
async function saveProfile(f, keys) {
  const body = {}; keys.forEach((k) => { body[k] = f.elements[k].value; if (f.elements[k].type === 'radio') body[k] = f.querySelector(`[name=${k}]:checked`)?.value; });
  const fake = {}; keys.forEach((k) => (fake[k] = body[k])); const old = F; F = fake; const e = check(keys); F = old;
  showErrs(f, e); if (Object.keys(e).length) return;
  try { const r = await api('PUT', '/api/me', body); S.user = r.user; S.dash = null; toast(t('saved')); await loadPage(S.page); header(); }
  catch (err) { const se = serverErrs(err); if (se) showErrs(f, se); else toast(err.data?.error || t('e_net')); }
}

async function enter(user) {
  S.user = user; S.dash = null;
  const m = await api('GET', '/api/messages'); S.msgs = m.messages; S.unread = m.unread; S.rinse = m.unread > 0;
  location.hash = 'home'; route();
  if (S.unread > 0) setTimeout(() => toast(t('newMsg'), t('open'), () => (location.hash = 'inbox')), 900);
}

/* ---------- app shell ---------- */
const NAV = [['home', 'grid', 'ov'], ['details', 'user', 'det'], ['crop', 'leaf', 'mycrop'], ['inbox', 'mail', 'inbox']];
function shellHTML() {
  return `<div class="app"><aside class="side"><span class="brand">${LOGO}${t('brand')}</span>
    <nav>${NAV.map(([p, i, k]) => `<a class="nv" href="#${p}" data-p="${p}">${ico(i)}<span>${t(k)}</span>${p === 'inbox' ? '<em id="nb" hidden></em>' : ''}</a>`).join('')}</nav>
    <button class="out" data-a="logout">${ico('out')}<span>${t('out')}</span></button></aside>
  <div class="main"><div class="bar"><h1 id="hi"></h1><div class="tools">${langSw()}<div class="chip" id="wc" hidden></div>
    <button class="ib" id="bell" data-a="bell" aria-label="${t('inbox')}">${ico('bell')}<b id="bb" hidden></b></button>
    <div class="acct"><button data-a="acct" aria-haspopup="true" aria-expanded="false"><span class="av" id="av"></span><span id="an"></span></button>
      <div class="menu" id="menu" hidden><div><b id="mn"></b><div class="muted sm" id="mv"></div></div><button class="btn o" data-a="logout">${t('out')}</button></div></div></div></div>
  <div id="page"></div></div></div>`;
}
function header() {
  const u = S.user; if (!u) return;
  $('#hi').textContent = `${t('hello')}, ${u.name.split(' ')[0]}`; $('#av').textContent = u.name[0].toUpperCase(); $('#an').textContent = u.name.split(' ')[0];
  $('#mn').textContent = u.name; $('#mv').textContent = `${u.village} · ${u.phone}`;
  document.querySelectorAll('.nv').forEach((a) => a.setAttribute('aria-current', a.dataset.p === S.page ? 'page' : 'false'));
  badges();
  const d = S.dash?.advice, wc = $('#wc'); if (d) { wc.hidden = false; wc.innerHTML = `${wIcon(d.t)}${Math.round(d.t.tmax)}°C`; }
}
function badges() {
  const n = S.unread; $('#bb').hidden = !n; $('#bb').textContent = n; $('#nb').hidden = !n; $('#nb').textContent = n;
  $('#bell').classList.toggle('ring', S.rinse && n > 0);
}

function route() {
  const h = location.hash.slice(1);
  if (!S.user) { const m = h === 'signup' ? 'signup' : 'login'; if (h !== m) history.replaceState(null, '', '#' + m); $('#app').innerHTML = authView(m); return; }
  S.page = ['home', 'details', 'crop', 'inbox'].includes(h) ? h : 'home';
  if (h !== S.page) history.replaceState(null, '', '#' + S.page);
  if (!$('.app')) { $('#app').innerHTML = shellHTML(); }
  header(); scrollTo(0, 0); loadPage(S.page);
}
addEventListener('hashchange', route);

async function loadPage(p) {
  const el = $('#page'); if (!el) return;
  try {
    if ((p === 'home' || p === 'crop') && !S.dash) { el.innerHTML = `<p class="muted">${t('loading')}</p>`; S.dash = await api('GET', '/api/dashboard'); header(); }
    if (p === 'inbox') { const m = await api('GET', '/api/messages'); S.msgs = m.messages; S.unread = m.unread; badges(); }
    el.innerHTML = `<div class="fade">${{ home: homeHTML, details: detailsHTML, crop: cropHTML, inbox: inboxHTML }[p]()}</div>`;
  } catch (e) { if (e.status === 401) { S.user = null; route(); } else el.innerHTML = `<p class="err">${esc(e.data?.error || t('e_net'))}</p>`; }
}

/* ---------- pages ---------- */
function rainChart(days) {
  const W = 320, H = 190, pb = 44, pt = 22, max = Math.max(...days.map((d) => d.rain), 5) * 1.2, bw = W / days.length, ph = H - pb - pt;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('rain5')}">${days.map((d, i) => {
    const h = d.rain / max * ph, x = i * bw + bw * 0.2, y = H - pb - h;
    return `<rect class="w" x="${x}" y="${y}" width="${bw * 0.6}" height="${Math.max(h, 2)}" rx="4" opacity="${d.rain < 1 ? 0.35 : 1}"/><text class="v" x="${x + bw * 0.3}" y="${y - 6}" text-anchor="middle">${Math.round(d.rain * 10) / 10}</text>
    <text x="${x + bw * 0.3}" y="${H - 24}" text-anchor="middle">${dlabel(d.date, { weekday: 'short' })}</text><text x="${x + bw * 0.3}" y="${H - 8}" text-anchor="middle">${d.pop == null ? '' : d.pop + '%'}</text>`;
  }).join('')}</svg>`;
}
function homeHTML() {
  const { advice: a, message: m } = S.dash, go = a.decision === 'irrigate', msg = m[S.lang];
  const pct = Math.min(a.deficit / a.thr * 100, 100), total = a.rain5.reduce((s, d) => s + d.rain, 0);
  const wx = (d, k) => `<div class="card c4 wd"><span class="muted sm">${t(k)} · ${dlabel(d.date, { day: 'numeric', month: 'short' })}</span><div class="t">${wIcon(d)}${Math.round(d.tmax)}° <span class="muted sm">/ ${Math.round(d.tmin)}°</span></div><span>${d.rain < 1 ? t('norain') : `${Math.round(d.rain * 10) / 10} ${t('mm')} ${t('rainw')}`}</span></div>`;
  return `<div class="grid">
   <div class="card hero c8"><span class="badge ${go ? 'go' : ''}">${go ? t('irrNow') : t('skipNow')}</span>
     <div class="big">${go ? dur(a.minutes) : t('noNeed')}</div><p>${esc(msg.decision)}</p>
     <div class="acts"><button class="btn w" data-a="bell">${ico('mail')} ${t('openMsg')}</button>${go ? `<button class="btn o" data-a="watered">${ico('drop')} ${t('watered')}</button>` : ''}</div></div>
   <div class="card c4"><h2>${t('soilW')}</h2><div class="gauge ${a.deficit >= a.thr ? 'hi' : ''}"><i style="width:${pct}%"></i></div>
     <p><b>${a.deficit}</b> / ${a.thr} ${t('mm')}</p><p class="muted sm" style="margin-top:.5rem">${t('soilWH')}</p></div>
   ${wx(a.y, 'yest')}${wx(a.t, 'tod')}${wx(a.tm, 'tom')}
   <div class="card c7"><h2>${t('rain5')}</h2>${rainChart(a.rain5)}<p class="muted sm">${t('rain5T')}: <b>${Math.round(total * 10) / 10} ${t('mm')}</b> · % = ${t('chance')}</p></div>
   <div class="card c5"><h2>${t(S.user.crop)} · ${t('st' + a.stage)}</h2><div class="gauge"><i style="width:${a.progress * 100}%"></i></div>
     <dl><dt>${t('das')}</dt><dd>${a.das}</dd><dt>${t('etcd')}</dt><dd>${a.etc} ${t('mm')}</dd><dt>${t('ac')}</dt><dd>${S.user.land_acres}</dd></dl>
     <p style="margin-top:1rem"><span class="tag ${S.dash.source === 'live' ? '' : 'sim'}">${t(S.dash.source === 'live' ? 'live' : 'sim')}</span></p></div></div>`;
}
function detailsHTML() {
  const u = S.user, f = (k, l, o = {}) => field(k, l, { v: u[k], ...o });
  return `<div class="grid"><form class="card c7 stack" data-f="details" novalidate><h2>${t('det')}</h2>
    ${f('name', t('name'))}${f('phone', t('phone'), { attrs: 'readonly', hint: t('phoneH') })}${f('email', t('email'), { type: 'email' })}
    <div class="g2">${f('village', t('village'))}${f('district', t('district'))}</div><button class="btn">${t('save')}</button></form>
    <div class="card c5"><h2>${t('coords')}</h2><p>${ico('pin')} ${esc(u.village)}, ${esc(u.district)}</p>
     <p class="muted sm">${u.lat != null ? `${u.lat.toFixed(3)}, ${u.lon.toFixed(3)}` : t('noCoords')}</p><br><dl><dt>${t('member')}</dt><dd>${esc(String(u.created_at).slice(0, 10))}</dd></dl></div></div>`;
}
function cropHTML() {
  const u = S.user, a = S.dash.advice;
  return `<div class="grid"><div class="card c5"><h2>${t(u.crop)}</h2><span class="tag">${t('st' + a.stage)}</span>
    <div class="gauge" style="margin-top:1rem"><i style="width:${a.progress * 100}%"></i></div><p class="muted sm">${t('prog')}: ${Math.round(a.progress * 100)}%</p><br>
    <dl><dt>${t('das')}</dt><dd>${a.das}</dd><dt>${t('kc')}</dt><dd>${a.kc}</dd><dt>${t('etcd')}</dt><dd>${a.etc} ${t('mm')}<br><span class="muted sm">${fmtN(a.etcLitres)} ${t('lit')}</span></dd><dt>${t('ac')}</dt><dd>${u.land_acres}</dd></dl></div>
   <form class="card c7 stack" data-f="crop" id="cf" novalidate><h2>${t('mycrop')}</h2>
    ${field('crop', t('crop'), { html: `<select name="crop">${CROPS.map((c) => `<option value="${c}" ${u.crop === c ? 'selected' : ''}>${t(c)}</option>`).join('')}</select>` })}
    <div class="g2">${field('land_acres', t('acres'), { v: u.land_acres, type: 'number', attrs: 'min="0.1" max="500" step="0.1"' })}
    ${field('soil', t('soil'), { html: `<select name="soil">${SOILS.map((s) => `<option value="${s}" ${u.soil === s ? 'selected' : ''}>${t(s)}</option>`).join('')}</select>` })}</div>
    <div class="g2">${field('sowing_date', t('sown'), { v: u.sowing_date, type: 'date', attrs: `max="${today()}"` })}${field('last_irrigation', t('last'), { v: u.last_irrigation, type: 'date', attrs: `max="${today()}"` })}</div>
    <div><b class="sm">${t('method')}</b>${radios('method', METHODS.map((m) => [m, t('m_' + m), t('m_' + m + 'D')]), u.method, false)}</div>
    ${field('flow_lph', t('flow'), { v: u.flow_lph ?? '', type: 'number', attrs: 'min="100" max="500000"', hint: `<span id="fh">${t('flowH')}<b>${assumedFlow(u.method, u.land_acres)} ${t('lit')}/${t('hr')}</b></span>` })}
    <button class="btn">${t('save')}</button></form></div>`;
}
function msgHTML(m) {
  const b = m.body[S.lang], dec = m.decision === 'irrigate';
  const sec = (ic, k, txt, cls = '') => `<div class="sec ${cls}"><div class="ic">${ico(ic)}</div><div><h3>${t(k)}</h3><p>${esc(txt)}</p></div></div>`;
  return `<div class="card msg fade"><span class="tag">${m.kind === 'demo' ? t('demoTag') : t('daily')}</span> <span class="tag ${m.body.source === 'live' ? '' : 'sim'}">${t(m.body.source === 'live' ? 'live' : 'sim')}</span>
    <h2 style="margin-top:.7rem">${esc(b.head)}</h2>${sec('leaf', 'secStage', b.stage)}${sec('cloud', 'secWx', b.weather)}${sec('drop', 'secDec', b.decision, 'dec')}${sec('clock', 'secTime', b.time, 'tm')}</div>`;
}
function inboxHTML() {
  if (S.sel == null && S.msgs.length) S.sel = S.msgs[0].id;
  const cur = S.msgs.find((m) => m.id === S.sel);
  if (cur && !cur.read) markRead(cur);
  return `<div class="card" style="margin-bottom:1.1rem"><h2>${t('demoL')}</h2><div class="demo"><select id="sc" aria-label="${t('demoL')}">${['live', 'hot', 'rain', 'dry'].map((s) => `<option value="${s}">${t('sc_' + s)}</option>`).join('')}</select><button class="btn" data-a="demo">${ico('mail')} ${t('sendDemo')}</button></div></div>
  <div class="inbox"><div class="list" id="ml">${listHTML()}</div><div id="md">${cur ? msgHTML(cur) : `<div class="card empty">${t('pick')}</div>`}</div></div>`;
}
const listHTML = () => S.msgs.length ? S.msgs.map((m) => `<button class="mi ${m.read ? '' : 'un'}" data-a="pick" data-id="${m.id}" aria-current="${m.id === S.sel}"><b>${esc(m.body[S.lang].head)}</b>
  <span class="muted sm">${m.kind === 'demo' ? t('demoTag') + ' · ' : ''}${t(m.decision === 'irrigate' ? 'irrTag' : 'skipTag')} · ${dlabel(m.day, { day: 'numeric', month: 'short' })}</span></button>`).join('') : `<div class="muted">${t('noMsg')}</div>`;
async function markRead(m) { m.read = true; S.unread = Math.max(0, S.unread - 1); S.rinse = false; badges(); try { await api('POST', `/api/messages/${m.id}/read`); } catch (e) {} }

/* ---------- events ---------- */
const actions = {
  lang(el) {
    S.lang = el.dataset.l; try { localStorage.setItem('kj-lang', S.lang); } catch (e) {}
    document.documentElement.lang = S.lang === 'kn' ? 'kn' : 'en';
    if (!S.user && $('#sf')) collect();
    if (S.user) { $('#app').innerHTML = shellHTML(); header(); loadPage(S.page); } else route();
  },
  async logout() { try { await api('POST', '/api/logout'); } catch (e) {} S.user = null; S.dash = null; S.msgs = []; S.sel = null; history.replaceState(null, '', '#login'); route(); },
  bell() { location.hash = 'inbox'; },
  acct(el) { const m = $('#menu'); m.hidden = !m.hidden; el.setAttribute('aria-expanded', !m.hidden); },
  back() { collect(); step--; $('#fm').innerHTML = signupHTML(); },
  locate(el) {
    if (!navigator.geolocation) return ($('#lm').textContent = t('locFail'));
    navigator.geolocation.getCurrentPosition((p) => { F.lat = p.coords.latitude; F.lon = p.coords.longitude; $('#lm').textContent = t('located'); }, () => ($('#lm').textContent = t('locFail')), { timeout: 8000 });
  },
  async watered(el) { el.disabled = true; try { const r = await api('POST', '/api/irrigated'); S.user = r.user; S.dash = null; toast(t('wSaved')); loadPage('home'); } catch (e) { el.disabled = false; } },
  pick(el) { S.sel = Number(el.dataset.id); const cur = S.msgs.find((m) => m.id === S.sel); if (cur && !cur.read) markRead(cur); $('#ml').innerHTML = listHTML(); $('#md').innerHTML = msgHTML(cur); },
  async demo(el) {
    el.disabled = true;
    try { const r = await api('POST', '/api/messages/demo', { scenario: $('#sc').value }); S.msgs = r.messages; S.unread = r.unread; S.sel = r.messages[0].id; loadPage('inbox'); }
    catch (e) { toast(e.data?.error || t('e_net')); }
  }
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-a]'); if (a) actions[a.dataset.a]?.(a, e);
  if (!e.target.closest('.acct')) { const m = $('#menu'); if (m) m.hidden = true; }
});
document.addEventListener('submit', (e) => { const f = e.target.closest('form[data-f]'); if (f) { e.preventDefault(); forms[f.dataset.f](f); } });
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.name === 'phone' && !el.readOnly) { const c = el.value.replace(/\D/g, '').slice(0, 10); if (c !== el.value) el.value = c; }
  if (el.name === 'method' || el.name === 'land_acres') {
    const f = el.form; if (!f || !$('#fh')) return;
    const m = f.querySelector('[name=method]:checked')?.value, ac = Number(f.elements.land_acres?.value) || Number(F.land_acres) || 1;
    if (m) $('#fh').innerHTML = `${t('flowH')}<b>${assumedFlow(m, ac)} ${t('lit')}/${t('hr')}</b>`;
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const m = $('#menu'); if (m) m.hidden = true; } });

/* ---------- start ---------- */
(async () => {
  document.documentElement.lang = S.lang === 'kn' ? 'kn' : 'en';
  try {
    const r = await api('GET', '/api/me'); S.user = r.user; S.unread = r.unread;
    const m = await api('GET', '/api/messages'); S.msgs = m.messages; S.unread = m.unread;
  } catch (e) { S.user = null; }
  route();
})();
