# KrishiJal (prototype)

Daily irrigation advice for farmers: sign up with your field details, then get an
irrigate-or-skip message with the stage of your crop, the weather (yesterday, today,
tomorrow) and how long to run your irrigation system. English and Kannada.

## What you need

Only **Node.js 22.13 or newer** (free). VS Code alone cannot run a backend.

1. Check: open a terminal in VS Code (Ctrl + `) and run `node -v`.
   If it says `v22.13` or higher (v24 is fine), skip step 2.
2. Install the **LTS** version from https://nodejs.org, then close and reopen VS Code.

There is **nothing else to install**: no `npm install`, no database server.
The database is a single SQLite file created automatically in `data/`.

## Run

1. In VS Code: File > Open Folder > choose this `krishijal` folder.
2. Open a terminal (Ctrl + `) and run:

       node server.js

3. Open http://localhost:3000 in your browser. Press Ctrl+C in the terminal to stop.

If port 3000 is busy: `PORT=3001 node server.js` (PowerShell: `$env:PORT=3001; node server.js`).
To start with a fresh database, stop the server and delete `data/krishijal.db`.

## Demo script for your professor

1. Sign up (3 steps). Phone must be exactly 10 digits. Tap "Use my current location" or just type village and district.
2. You land on the Overview: today's decision, soil-water gauge, yesterday/today/tomorrow weather, 5-day rain chart.
3. A bell badge shows a new message. Open **Inbox**: the message names the crop and stage, summarises yesterday,
   today and tomorrow, gives the decision and the watering time for your irrigation method.
4. In Inbox use **Show the professor** to send demo messages: Hot day, Rain tomorrow (skips), Dry spell.
5. Switch language with the ಕನ್ನಡ / English pill (top right). Open **My crop** to edit details and system flow.
6. Tip: set "last watered" to yesterday to see short drip times; set it 4 or 5 days ago to see longer ones.

## How it works

- **Weather:** Open-Meteo (free, no key) gives 14 days of history and a 6-day forecast, including
  reference evapotranspiration (ET0). Village names are turned into coordinates with Open-Meteo geocoding.
  With no internet, a clearly labelled **simulated forecast** is used so the demo always works.
- **Water balance** (FAO-56 style): ETc = ET0 x Kc. Each day since the last irrigation adds ETc and subtracts
  effective rain. When the deficit passes the crop's limit, the app says irrigate; if enough rain (about 5 mm
  effective) is forecast for tomorrow it says skip.
- **Water amount to time:** litres = deficit (mm) x field area / efficiency; time = litres / flow.
  Flow is what the farmer enters; if left blank, a typical flow is assumed and the message says so.

## Assumptions you should state in your report (all editable in `lib/advice.js`)

| Item | Value used | Source |
|---|---|---|
| Kc (start / peak / end) and stage lengths | Ragi 0.30/1.00/0.30; maize 0.30/1.20/0.60; sugarcane 0.40/1.25/0.75 | FAO Paper 56 (check against your copy) |
| Allowed soil water deficit (mm) | Ragi 25, maize 30, sugarcane 35 | Project assumption |
| Soil multiplier | Sandy 0.8, red 1.0, loamy 1.1, black 1.2 | Project assumption |
| Share of the limit that triggers watering | Surface 100%, sprinkler 40%, drip and subsurface 12% (drip is watered little and often) | Project assumption |
| Application efficiency | Surface 60%, sprinkler 75%, drip and subsurface 90% | Typical textbook values |
| Assumed flow if farmer leaves it blank | Sprinkler 8 mm/h, drip 5 mm/h, subsurface 4 mm/h over the field; surface 20,000 litres/h | Project assumption |
| Effective rain | 80% of days with 3 mm or more | Project assumption |

These are prototype values, not agronomic recommendations. Replace them with figures from
your guide or agriculture department before real use.

## Project layout

    server.js        HTTP server, SQLite database, login and API
    lib/advice.js    crop stage, water balance, decision, bilingual message text
    lib/weather.js   Open-Meteo forecast and geocoding, simulated fallback
    public/          the web app (index.html, style.css, app.js, img/)
    data/            SQLite database file appears here

## API (for your report)

    POST /api/signup  POST /api/login  POST /api/logout  GET/PUT /api/me
    GET  /api/dashboard      POST /api/irrigated
    GET  /api/messages       POST /api/messages/demo      POST /api/messages/:id/read
    GET  /api/geocode?q=

Passwords are stored as salted scrypt hashes. Sessions use an HttpOnly cookie.
Kannada text was written for this prototype; have a Kannada speaker review it.
