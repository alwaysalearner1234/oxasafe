// Open-Meteo client (free, no key). Hard 5-second timeout, preset winter scenario on failure.

export const CITIES = [
  { name: 'Vancouver, BC', lat: 49.28, lon: -123.12 },
  { name: 'Victoria, BC', lat: 48.43, lon: -123.37 },
  { name: 'Calgary, AB', lat: 51.05, lon: -114.07 },
  { name: 'Edmonton, AB', lat: 53.55, lon: -113.49 },
  { name: 'Winnipeg, MB', lat: 49.9, lon: -97.14 },
  { name: 'Toronto, ON', lat: 43.65, lon: -79.38 },
  { name: 'Ottawa, ON', lat: 45.42, lon: -75.7 },
  { name: 'Montreal, QC', lat: 45.5, lon: -73.57 },
  { name: 'Halifax, NS', lat: 44.65, lon: -63.58 },
  { name: 'Bengaluru, India', lat: 12.97, lon: 77.59 },
  { name: 'Hyderabad, India', lat: 17.38, lon: 78.48 },
  { name: 'Mumbai, India', lat: 19.08, lon: 72.88 },
  { name: 'New Delhi, India', lat: 28.61, lon: 77.21 },
  { name: 'Chennai, India', lat: 13.08, lon: 80.27 },
  { name: 'London, UK', lat: 51.51, lon: -0.13 },
  { name: 'New York, USA', lat: 40.71, lon: -74.01 },
  { name: 'Chicago, USA', lat: 41.88, lon: -87.63 },
  { name: 'Seattle, USA', lat: 47.61, lon: -122.33 },
]

// Preset winter scenario used when live weather fails or times out.
export const FALLBACK = { temperature_2m: -3, apparent_temperature: -7, wind_speed_10m: 15 }

const TIMEOUT_MS = 5000

async function getJSON(url) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

export function findCity(name = '') {
  const q = name.split(',')[0].trim().toLowerCase()
  if (!q) return null
  return CITIES.find((c) => c.name.split(',')[0].trim().toLowerCase() === q) || null
}

// Known cities are hardcoded; anything else is geocoded once on profile save.
export async function geocodeCity(name) {
  const hit = findCity(name)
  if (hit) return { lat: hit.lat, lon: hit.lon, name: hit.name }
  const q = name.split(',')[0].trim()
  if (!q) return null
  const data = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`)
  const r = data.results?.[0]
  if (!r) return null
  return { lat: r.latitude, lon: r.longitude, name: [r.name, r.admin1, r.country].filter(Boolean).join(', ') }
}

export async function fetchWeather(lat, lon) {
  if (lat == null || lon == null) {
    return { ...FALLBACK, source: 'fallback', reason: 'no coordinates saved for this city' }
  }
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,wind_speed_10m&timezone=auto`
  try {
    const d = await getJSON(url)
    const c = d.current
    if (typeof c?.temperature_2m !== 'number' || typeof c?.apparent_temperature !== 'number') throw new Error('unexpected payload')
    return {
      temperature_2m: c.temperature_2m,
      apparent_temperature: c.apparent_temperature,
      wind_speed_10m: typeof c.wind_speed_10m === 'number' ? c.wind_speed_10m : null,
      time: c.time,
      source: 'live',
    }
  } catch (err) {
    const timedOut = err.name === 'AbortError'
    return { ...FALLBACK, source: 'fallback', reason: timedOut ? 'the weather request took longer than 5 seconds' : 'the weather service was unavailable' }
  }
}
