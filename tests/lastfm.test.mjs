import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRecentTrack, fetchRecentTrack, isConfigurationError, LASTFM_PROFILE } from '../js/lastfm.mjs';

const sample = {
  name: 'Example track', artist: { '#text': 'Example artist' },
  url: 'https://www.last.fm/music/Example/_/Track',
};

test('reads a recent track without calling it currently playing', () => {
  assert.deepEqual(parseRecentTrack({ recenttracks: { track: [sample] } }), {
    name: sample.name, artist: 'Example artist', url: sample.url, nowPlaying: false,
  });
});

test('recognizes the documented now-playing flag and singleton track', () => {
  assert.equal(parseRecentTrack({ recenttracks: { track: { ...sample, '@attr': { nowplaying: 'true' } } } }).nowPlaying, true);
});

test('handles empty history and rejects an invalid response', () => {
  assert.equal(parseRecentTrack({ recenttracks: { track: [] } }), null);
  assert.throws(() => parseRecentTrack({}), /unexpected response/);
  assert.throws(() => parseRecentTrack({ recenttracks: { track: [{}] } }), /without a name/);
});

test('never uses script URLs or a lookalike Last.fm host', () => {
  for (const url of ['javascript:alert(1)', 'https://www.last.fm.example.com/track', 'http://www.last.fm/track', 'invalid']) {
    assert.equal(parseRecentTrack({ recenttracks: { track: [{ ...sample, url }] } }).url, LASTFM_PROFILE);
  }
});

test('preserves the Pro Required error from an HTTP 403 response', async () => {
  const fetcher = async () => ({ ok: false, status: 403, json: async () => ({ error: 33, message: 'Pro Required' }) });
  await assert.rejects(fetchRecentTrack('https://example.test/', { fetcher }), error => {
    assert.equal(error.code, 33);
    assert.equal(isConfigurationError(error), true);
    return true;
  });
});

test('recognizes API errors even with a successful HTTP response', async () => {
  const fetcher = async () => ({ ok: true, status: 200, json: async () => ({ error: 10, message: 'Invalid API key' }) });
  await assert.rejects(fetchRecentTrack('https://example.test/', { fetcher }), error => error.code === 10);
});

test('transient failures can be retried; configuration failures stop polling', () => {
  for (const code of [10, 26, 33]) assert.equal(isConfigurationError({ code }), true);
  for (const code of [11, 16, 29]) assert.equal(isConfigurationError({ code }), false);
  assert.equal(isConfigurationError(new Error('Network error')), false);
});

test('rejects non-JSON and HTTP failure responses cleanly', async () => {
  await assert.rejects(fetchRecentTrack('https://example.test/', {
    fetcher: async () => ({ ok: false, status: 502, json: async () => { throw new SyntaxError('Bad JSON'); } }),
  }), SyntaxError);
  await assert.rejects(fetchRecentTrack('https://example.test/', {
    fetcher: async () => ({ ok: false, status: 500, json: async () => ({}) }),
  }), /500/);
});
