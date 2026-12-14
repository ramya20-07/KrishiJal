'use strict';
// Live forecast from Open-Meteo (free, no key). If the internet or the API is unavailable,
// a deterministic simulated forecast is used so the prototype always works. source tells which.

const PAST = 14, FUTURE = 6; // days of history and forecast days (today is the first forecast day)
const cache = new Map();

const todayStr = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const addDays = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);

function rng(seed) { // small deterministic generator
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function simulated(lat, lon, scenario) {
  const today = todayStr(), days = [];
  for (let i = -PAST; i < FUTURE; i++) {
    const date = addDays(today, i);
    const r = rng(Math.floor(Date.parse(date) / 864e5) * 31 + Math.round((lat || 12) * 10) + Math.round((lon || 77) * 10));
    const wet = r() < 0.22;
    days.push({
      date,
      tmax: Math.round((30 + r() * 5 - (wet ? 4 : 0)) * 10) / 10,
      tmin: Math.round((19 + r() * 3) * 10) / 10,
      rain: wet ? Math.round(r() * 14 * 10) / 10 : 0,
      et0: Math.round((4.2 + r() * 1.6 - (wet ? 1.2 : 0)) * 10) / 10,
      pop: wet ? 70 : 15,
    });
  }
  const ti = PAST;
  if (scenario === 'hot') {
    for (let i = ti - 1; i < days.length; i++) Object.assign(days[i], { tmax: 37, tmin: 24, rain: 0, et0: 6.6, pop: 5 });
  } else if (scenario === 'rain') {
    Object.assign(days[ti], { tmax: 27, rain: 2, et0: 3.8, pop: 60 });
    Object.assign(days[ti + 1], { tmax: 25, rain: 16, et0: 3.2, pop: 90 });
    Object.assign(days[ti + 2], { tmax: 26, rain: 8, et0: 3.4, pop: 75 });
  } else if (scenario === 'dry') {
    for (let i = ti - 8; i < days.length; i++) Object.assign(days[i], { rain: 0, pop: 5, et0: 5.4 });
  }
  return { source: 'simulated', todayIdx: ti, days };
}

async function live(lat, lon) {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < 30 * 60 * 1000) return hit.v;
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
    '&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,et0_fao_evapotranspiration' +
    `&past_days=${PAST}&forecast_days=${FUTURE}&timezone=Asia%2FKolkata`;
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error('weather http ' + res.status);
  const d = (await res.json()).daily;
  const days = d.time.map((date, i) => ({
    date,
    tmax: d.temperature_2m_max[i] ?? 30,
    tmin: d.temperature_2m_min[i] ?? 20,
    rain: d.precipitation_sum[i] ?? 0,
    et0: d.et0_fao_evapotranspiration[i] ?? 4.5,
    pop: d.precipitation_probability_max[i] ?? null,
  }));
  const ti = days.findIndex((x) => x.date === todayStr());
  if (ti < 1 || ti + 5 >= days.length) throw new Error('unexpected weather data');
  const v = { source: 'live', todayIdx: ti, days };
  cache.set(key, { t: Date.now(), v });
  return v;
}

async function getWeather(lat, lon, scenario) {
  if (scenario && scenario !== 'live') return simulated(lat, lon, scenario);
  if (lat != null && lon != null) {
    try { return await live(lat, lon); } catch (e) { console.log('[weather] live failed, using simulated:', e.message); }
  }
  return simulated(lat, lon, null);
}

async function geocode(q) {
  try {
    const url = 'https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&format=json&name=' + encodeURIComponent(q);
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    const j = await res.json();
    return (j.results || []).filter((r) => r.country_code === 'IN')
      .map((r) => ({ name: r.name, district: r.admin2 || '', state: r.admin1 || '', lat: r.latitude, lon: r.longitude }));
  } catch (e) { return []; }
}

module.exports = { getWeather, geocode, todayStr };
