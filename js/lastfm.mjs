export const LASTFM_PROFILE = 'https://www.last.fm/user/beardedtechguy';

export function parseRecentTrack(data) {
  if (data?.error) {
    const error = new Error(data.message || 'Last.fm is unavailable.');
    error.code = Number(data.error);
    throw error;
  }
  const tracks = data?.recenttracks?.track;
  if (!Array.isArray(tracks) && (!tracks || typeof tracks !== 'object')) {
    throw new Error('Last.fm returned an unexpected response.');
  }
  const track = Array.isArray(tracks) ? tracks[0] : tracks;
  if (!track) return null;
  if (typeof track.name !== 'string' || !track.name.trim()) {
    throw new Error('Last.fm returned a track without a name.');
  }
  const artist = typeof track.artist === 'string'
    ? track.artist : track.artist?.['#text'] || track.artist?.name || 'Unknown artist';
  let url = LASTFM_PROFILE;
  try {
    const candidate = new URL(track.url);
    if (candidate.protocol === 'https:' && ['last.fm', 'www.last.fm'].includes(candidate.hostname)) {
      url = candidate.href;
    }
  } catch { /* The profile is always a usable destination. */ }
  return {
    name: track.name,
    artist,
    url,
    nowPlaying: track['@attr']?.nowplaying === 'true',
  };
}

export async function fetchRecentTrack(url, { fetcher = fetch, signal } = {}) {
  const response = await fetcher(url, { signal });
  // Last.fm returns useful error codes inside non-2xx JSON responses too.
  const data = await response.json();
  if (data?.error) return parseRecentTrack(data);
  if (!response.ok) throw new Error(`Last.fm request failed (${response.status}).`);
  return parseRecentTrack(data);
}

export function isConfigurationError(error) {
  // Invalid/suspended key and Pro Required cannot be fixed by polling.
  return [10, 26, 33].includes(error?.code);
}
