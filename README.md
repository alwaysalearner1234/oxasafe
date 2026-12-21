# OxaSafe

Winter cold-sensitivity companion for patients on oxaliplatin chemotherapy. React + Tailwind CSS, no backend, no login. All data stays in the browser's localStorage.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## Deploy

- **Vercel:** import the repo. It detects Vite automatically (build `npm run build`, output `dist`).
- **Netlify:** import the repo. Build command `npm run build`, publish directory `dist`.

## Data

| Key | Shape |
| --- | --- |
| `oxasafe.entries` | `[{ date, handScore, footScore, throatScore, interferenceScore, note }]` |
| `oxasafe.checklist` | `{ "YYYY-MM-DD": { gloves, warmCar, scarf, noCold, moisturizer, barefoot } }` |
| `oxasafe.lowGlare` | `true` / `false` |

Clearing site data in the browser deletes everything.

OxaSafe is an educational daily companion. It does not provide medical diagnoses or replace your care team.
