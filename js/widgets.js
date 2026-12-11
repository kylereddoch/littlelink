import { widgetConfig } from './widget-config.js';
import { fetchRecentTrack, isConfigurationError, LASTFM_PROFILE } from './lastfm.mjs';

const listening = document.getElementById('listening');
const label = document.getElementById('listening-label');
const currentTrack = document.getElementById('current-track');
let trackRequestPending = false;
let trackPollingStopped = false;
let nextTrackFetch = 0;

async function updateTrack() {
  if (document.hidden || trackRequestPending || trackPollingStopped || Date.now() < nextTrackFetch) return;
  if (!widgetConfig.lastfmApiKey) return;
  trackRequestPending = true;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  const url = new URL('https://ws.audioscrobbler.com/2.0/');
  url.search = new URLSearchParams({
    method: 'user.getrecenttracks', user: widgetConfig.lastfmUser,
    api_key: widgetConfig.lastfmApiKey, format: 'json', limit: '1',
  });
  try {
    const track = await fetchRecentTrack(url, { signal: controller.signal });
    listening.classList.toggle('is-playing', Boolean(track?.nowPlaying));
    listening.href = track?.url || LASTFM_PROFILE;
    label.textContent = track ? (track.nowPlaying ? 'Listening now' : 'Last played') : 'On repeat';
    // Track metadata is external content. Render it as text, never HTML.
    currentTrack.textContent = track ? `${track.name} — ${track.artist}` : 'Explore my listening history on Last.fm ↗';
    nextTrackFetch = Date.now() + 60000;
  } catch (error) {
    listening.classList.remove('is-playing');
    listening.href = LASTFM_PROFILE;
    label.textContent = 'On repeat';
    currentTrack.textContent = 'See what I’m listening to on Last.fm ↗';
    trackPollingStopped = isConfigurationError(error);
    nextTrackFetch = Date.now() + 300000;
    if (error.code === 33) {
      console.info('Last.fm recent tracks require an active Pro subscription for the API key owner. Showing the profile link.');
    }
  } finally {
    clearTimeout(timeout);
    trackRequestPending = false;
  }
}

async function updateWeather() {
  if (!widgetConfig.weatherApiKey) return;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  const url = new URL('https://api.openweathermap.org/data/2.5/weather');
  url.search = new URLSearchParams({ q: 'Amarillo', appid: widgetConfig.weatherApiKey, units: 'imperial' });
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error('Weather is unavailable.');
    const data = await response.json();
    const temperature = data.main?.temp;
    const description = data.weather?.[0]?.description;
    if (!Number.isFinite(temperature) || typeof description !== 'string') return;
    document.getElementById('weather').textContent = `${Math.round(temperature)}°F · ${description}`;
    const icon = data.weather?.[0]?.icon || '';
    document.querySelector('.weather-mark').textContent = icon.startsWith('01')
      ? (icon.endsWith('n') ? '☾' : '☀') : '☁';
  } catch { /* Keep the static location text when weather is unavailable. */ }
  finally { clearTimeout(timeout); }
}

updateTrack();
updateWeather();
setInterval(updateTrack, 60000);
document.addEventListener('visibilitychange', updateTrack);
