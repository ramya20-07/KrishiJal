'use strict';
// KrishiJal irrigation logic. Kc and crop lengths follow FAO-56 (finger millet, maize, sugarcane).
// Limits, efficiencies and flow rates below are PROJECT ASSUMPTIONS and can be tuned here.

const ACRE = 4046.86; // m2
const CROPS = {
  ragi:  { kc: [0.30, 1.00, 0.30], d: [20, 30, 55, 40],   lim: 25 },
  maize: { kc: [0.30, 1.20, 0.60], d: [20, 35, 40, 30],   lim: 30 },
  cane:  { kc: [0.40, 1.25, 0.75], d: [50, 70, 220, 140], lim: 35 },
};
// eff = share of applied water the crop gets; thr = how much of the crop limit is allowed before watering
// mmph = typical application depth per hour (area based); lph = typical total pump flow (surface)
const METHODS = {
  surface:    { eff: 0.60, thr: 1.0, lph: 20000 },
  sprinkler:  { eff: 0.75, thr: 0.4, mmph: 8 },
  drip:       { eff: 0.90, thr: 0.12, mmph: 5 },
  subsurface: { eff: 0.90, thr: 0.12, mmph: 4 },
};
const SOIL = { sandy: 0.8, red: 1.0, loamy: 1.1, black: 1.2, unsure: 1.0 };

const N = {
  en: {
    crop: { ragi: 'ragi', maize: 'maize', cane: 'sugarcane' },
    method: { surface: 'surface (flood or furrow) irrigation', sprinkler: 'sprinkler irrigation', drip: 'drip irrigation', subsurface: 'subsurface drip irrigation' },
    stage: ['early growth', 'rapid growth', 'peak water use', 'maturing', 'ready for harvest'],
    need: ['its water need is low', 'its water need is rising', 'this is when the crop drinks the most', 'its water need is falling', 'it needs little water now'],
    heat: { hot: 'hot', warm: 'warm', mild: 'mild', cool: 'cool' },
  },
  kn: {
    crop: { ragi: 'ರಾಗಿ', maize: 'ಮೆಕ್ಕೆಜೋಳ', cane: 'ಕಬ್ಬು' },
    method: { surface: 'ಮೇಲ್ಮೈ (ಕಾಲುವೆ/ಸಾಲು) ನೀರಾವರಿ', sprinkler: 'ತುಂತುರು ನೀರಾವರಿ', drip: 'ಹನಿ ನೀರಾವರಿ', subsurface: 'ಭೂಗರ್ಭ ಹನಿ ನೀರಾವರಿ' },
    stage: ['ಆರಂಭಿಕ ಬೆಳವಣಿಗೆ', 'ವೇಗದ ಬೆಳವಣಿಗೆ', 'ಹೆಚ್ಚು ನೀರು ಬಳಸುವ ಹಂತ', 'ಪಕ್ವವಾಗುವ ಹಂತ', 'ಕಟಾವಿಗೆ ಸಿದ್ಧ'],
    need: ['ನೀರಿನ ಅಗತ್ಯ ಕಡಿಮೆ', 'ನೀರಿನ ಅಗತ್ಯ ಹೆಚ್ಚುತ್ತಿದೆ', 'ಈ ಹಂತದಲ್ಲಿ ಬೆಳೆಗೆ ಅತಿ ಹೆಚ್ಚು ನೀರು ಬೇಕು', 'ನೀರಿನ ಅಗತ್ಯ ಕಡಿಮೆಯಾಗುತ್ತಿದೆ', 'ಈಗ ಹೆಚ್ಚು ನೀರು ಬೇಕಿಲ್ಲ'],
    heat: { hot: 'ಬಿಸಿಲು ಹೆಚ್ಚು', warm: 'ಸ್ವಲ್ಪ ಬಿಸಿ', mild: 'ಹಿತಕರ', cool: 'ತಂಪು' },
  },
};

const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const r1 = (x) => Math.round(x * 10) / 10;
const effRain = (mm) => (mm >= 3 ? mm * 0.8 : 0);

function kcAt(c, das) {
  const [k0, k1, k2] = c.kc, [a, b, m, l] = c.d;
  if (das <= a) return { kc: k0, stage: 0 };
  if (das <= a + b) return { kc: k0 + (k1 - k0) * (das - a) / b, stage: 1 };
  if (das <= a + b + m) return { kc: k1, stage: 2 };
  return { kc: k1 + (k2 - k1) * Math.min((das - a - b - m) / l, 1), stage: das > a + b + m + l ? 4 : 3 };
}

// wx = { source, todayIdx, days:[{date,tmax,tmin,rain,et0,pop}] }
function compute(u, wx) {
  const crop = CROPS[u.crop], meth = METHODS[u.method];
  const days = wx.days, ti = wx.todayIdx, today = days[ti].date;
  const total = crop.d.reduce((a, b) => a + b, 0);
  const das = Math.max(dayDiff(u.sowing_date, today), 0);
  const { kc, stage } = kcAt(crop, das);

  // running water balance since the last irrigation (history limited to the days the weather source gives)
  let bal = 0;
  for (let i = 0; i <= ti; i++) {
    if (days[i].date <= u.last_irrigation) continue;
    const k = kcAt(crop, Math.max(dayDiff(u.sowing_date, days[i].date), 0)).kc;
    bal = Math.max(0, bal + days[i].et0 * k - effRain(days[i].rain));
  }
  const etc = days[ti].et0 * kc;
  const thr = Math.max(3, crop.lim * (SOIL[u.soil] || 1) * meth.thr);
  const tom = days[ti + 1], tomEff = effRain(tom.rain);
  const critical = bal >= crop.lim * (SOIL[u.soil] || 1); // soil is already very dry

  let decision = 'skip_ok';
  if (tomEff >= 5 && !critical) decision = 'skip_rain';
  else if (bal >= thr) decision = 'irrigate';

  const area = u.land_acres * ACRE;
  const out = { stage, das, kc: r1(kc), etc: r1(etc), etcLitres: etc * area, deficit: r1(bal), thr: r1(thr), decision, totalDays: total, progress: Math.min(das / total, 1) };
  if (decision === 'irrigate') {
    const net = Math.max(bal - tomEff, bal * 0.5);
    out.rainSoon = tomEff >= 5;
    out.mm = r1(net / meth.eff);
    out.litres = out.mm * area;
    out.assumed = !(u.flow_lph > 0);
    out.rate = out.assumed ? (meth.mmph ? meth.mmph * area : meth.lph) : u.flow_lph;
    out.minutes = Math.max(5, Math.round(out.litres / out.rate * 12) * 5);
  }
  if (decision === 'skip_ok') out.daysToNext = Math.max(1, Math.ceil((thr - bal) / Math.max(etc, 0.5)));
  const t = days[ti].tmax;
  out.heat = t >= 35 ? 'hot' : t >= 30 ? 'warm' : t >= 24 ? 'mild' : 'cool';
  out.y = days[ti - 1]; out.t = days[ti]; out.tm = tom;
  out.rain5 = days.slice(ti + 1, ti + 6);
  out.source = wx.source;
  return out;
}

const fmt = (n) => (n >= 1e4 ? Math.round(n / 1e3) * 1e3 : Math.round(n / 100) * 100).toLocaleString('en-IN');
const dur = (m, l) => {
  const h = Math.floor(m / 60), r = m % 60;
  if (l === 'kn') return (h ? `${h} ಗಂಟೆ ` : '') + (r || !h ? `${r} ನಿಮಿಷ` : '');
  return (h ? `${h} hour${h > 1 ? 's' : ''} ` : '') + (r || !h ? `${r} minutes` : '');
};

function buildMessage(u, a) {
  const res = {};
  for (const l of ['en', 'kn']) {
    const n = N[l], kn = l === 'kn', c = n.crop[u.crop], m = n.method[u.method];
    const rain = (mm) => (mm < 1 ? (kn ? 'ಮಳೆ ಇಲ್ಲ' : 'no rain') : kn ? `${Math.round(mm)} ಮಿ.ಮೀ ಮಳೆ` : `${Math.round(mm)} mm rain`);
    const need = fmt(a.etcLitres);
    const head = kn ? `ನಿಮ್ಮ ${c} ಹೊಲಕ್ಕೆ ನೀರಾವರಿ ಸಲಹೆ` : `Irrigation advice for your ${c} field`;
    const stage = kn
      ? `ನೀವು ${c} ಬೆಳೆಯುತ್ತಿದ್ದೀರಿ; ಬಿತ್ತನೆ ಮಾಡಿ ${a.das} ದಿನಗಳಾಗಿವೆ. ಈಗ "${n.stage[a.stage]}" ಹಂತದಲ್ಲಿದೆ; ${n.need[a.stage]}. ಬೆಳೆ ದಿನಕ್ಕೆ ಸುಮಾರು ${a.etc} ಮಿ.ಮೀ ನೀರು ಬಳಸುತ್ತದೆ, ಅಂದರೆ ನಿಮ್ಮ ${u.land_acres} ಎಕರೆ ಹೊಲಕ್ಕೆ ದಿನಕ್ಕೆ ಸುಮಾರು ${need} ಲೀಟರ್.`
      : `You are growing ${c}, planted ${a.das} days ago. It is in the ${n.stage[a.stage]} stage: ${n.need[a.stage]}. The crop uses about ${a.etc} mm of water a day, which is about ${need} litres a day for your ${u.land_acres}-acre field.`;
    const weather = kn
      ? `ನಿನ್ನೆ: ${Math.round(a.y.tmax)}°C, ${rain(a.y.rain)}. ಇಂದು: ${Math.round(a.t.tmax)}°C (${n.heat[a.heat]}), ${rain(a.t.rain)}. ನಾಳೆ: ${Math.round(a.tm.tmax)}°C, ${rain(a.tm.rain)}. ಕೊನೆಯ ನೀರಾವರಿಯ (${u.last_irrigation}) ನಂತರ ಬೆಳೆ ಪಡೆದ ನೀರಿಗಿಂತ ಸುಮಾರು ${a.deficit} ಮಿ.ಮೀ ಹೆಚ್ಚು ಬಳಸಿದೆ.`
      : `Yesterday: ${Math.round(a.y.tmax)}°C, ${rain(a.y.rain)}. Today: ${Math.round(a.t.tmax)}°C (${n.heat[a.heat]}), ${rain(a.t.rain)}. Tomorrow: ${Math.round(a.tm.tmax)}°C, ${rain(a.tm.rain)}. Since your last irrigation on ${u.last_irrigation}, the crop has used about ${a.deficit} mm more water than it received.`;
    let decision, time;
    if (a.decision === 'irrigate') {
      decision = kn ? 'ಇಂದು ನೀರು ಹಾಯಿಸಿ.' : 'Irrigate today.';
      const base = kn
        ? `ನೀವು ${m} ಬಳಸುವುದರಿಂದ ಸುಮಾರು ${dur(a.minutes, l)} ನೀರು ಹಾಯಿಸಿ (ಸುಮಾರು ${fmt(a.litres)} ಲೀಟರ್).`
        : `Because you use ${m}, run it for about ${dur(a.minutes, l)} (about ${fmt(a.litres)} litres).`;
      const why = a.assumed
        ? (kn ? ` ಇದು ಗಂಟೆಗೆ ಸುಮಾರು ${fmt(a.rate)} ಲೀಟರ್ ಎಂಬ ಸಾಮಾನ್ಯ ಹರಿವಿನ ಊಹೆಯ ಮೇಲೆ ಆಧಾರಿತ; ನಿಮ್ಮ ವ್ಯವಸ್ಥೆ ಬೇರೆಯಾಗಿದ್ದರೆ "ನನ್ನ ಬೆಳೆ" ಪುಟದಲ್ಲಿ ಹರಿವನ್ನು ತಿಳಿಸಿ.` : ` This assumes a typical flow of about ${fmt(a.rate)} litres per hour. If your system is different, enter your flow on the My crop page.`)
        : (kn ? ` ಇದು ನೀವು ತಿಳಿಸಿದ ಗಂಟೆಗೆ ${fmt(a.rate)} ಲೀಟರ್ ಹರಿವಿನ ಆಧಾರದ ಮೇಲೆ.` : ` This uses the flow you gave us: ${fmt(a.rate)} litres per hour.`);
      time = base + why;
      const mmr = Math.round(a.tm.rain);
      if (a.rainSoon) decision += kn ? ` ಮಣ್ಣು ತುಂಬಾ ಒಣಗಿದೆ; ನಾಳೆ ${mmr} ಮಿ.ಮೀ ಮಳೆ ಬರುವುದರಿಂದ ಕಡಿಮೆ ನೀರು ಸಾಕು.` : ` The soil is very dry, but about ${mmr} mm of rain tomorrow will add water, so a smaller amount is enough.`;
      else if (a.tm.rain >= 1) decision += kn ? ` ನಾಳೆ ಕೇವಲ ${mmr} ಮಿ.ಮೀ ಮಳೆ ನಿರೀಕ್ಷಿತ, ಅದು ಸಾಕಾಗುವುದಿಲ್ಲ.` : ` Only light rain (${mmr} mm) is expected tomorrow, which will not be enough.`;
    } else if (a.decision === 'skip_rain') {
      decision = kn ? `ಇಂದು ನೀರು ಬೇಡ. ನಾಳೆ ಸುಮಾರು ${Math.round(a.tm.rain)} ಮಿ.ಮೀ ಮಳೆ ನಿರೀಕ್ಷಿತ; ಅದು ಬೆಳೆಗೆ ನೀರು ಒದಗಿಸುತ್ತದೆ.` : `Skip irrigation today. About ${Math.round(a.tm.rain)} mm of rain is expected tomorrow and it will water the crop.`;
      time = kn ? 'ಇಂದು ನೀರು ಹಾಯಿಸುವ ಸಮಯ ಬೇಕಿಲ್ಲ.' : 'No watering time is needed today.';
    } else {
      decision = kn ? `ಇಂದು ನೀರು ಹಾಯಿಸುವ ಅಗತ್ಯವಿಲ್ಲ. ಮಣ್ಣಿನಲ್ಲಿ ಸಾಕಷ್ಟು ನೀರಿದೆ. ಸುಮಾರು ${a.daysToNext} ದಿನಗಳ ನಂತರ ಮತ್ತೆ ನೋಡಿ.` : `No need to irrigate today. The soil still has enough water. Check again in about ${a.daysToNext} day${a.daysToNext > 1 ? 's' : ''}.`;
      time = kn ? 'ಇಂದು ನೀರು ಹಾಯಿಸುವ ಸಮಯ ಬೇಕಿಲ್ಲ.' : 'No watering time is needed today.';
    }
    res[l] = { head, stage, weather, decision, time };
  }
  return res;
}

module.exports = { CROPS, METHODS, SOIL, ACRE, compute, buildMessage };
