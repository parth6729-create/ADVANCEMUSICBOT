// =============================================================================
// Simple JSON File Database — No native modules, Termux-safe
// =============================================================================
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', 'data');
const DB_FILE = join(DATA_DIR, 'bot_data.json');

function ensureDir() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  if (!existsSync(DB_FILE)) writeFileSync(DB_FILE, '{}', 'utf-8');
}

function _read() {
  ensureDir();
  try { return JSON.parse(readFileSync(DB_FILE, 'utf-8')); }
  catch { return {}; }
}

function _write(data) {
  ensureDir();
  writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// ---------------------------------------------------------------------------
// Playlists
// ---------------------------------------------------------------------------

/**
 * Save a playlist for a user in a guild.
 * @param {string} guildId
 * @param {string} userId
 * @param {string} name
 * @param {Array<{name, url, duration, uploader}>} tracks
 */
export function savePlaylist(guildId, userId, name, tracks) {
  const data = _read();
  const key = `playlists.${guildId}.${userId}`;
  if (!data[key]) data[key] = {};
  data[key][name] = tracks;
  _write(data);
}

/**
 * Load a playlist.
 * @returns {Array|null}
 */
export function loadPlaylist(guildId, userId, name) {
  const data = _read();
  return data?.playlists?.[guildId]?.[userId]?.[name] ?? null;
}

/**
 * Delete a playlist.
 * @returns {boolean}
 */
export function deletePlaylist(guildId, userId, name) {
  const data = _read();
  const list = data?.playlists?.[guildId]?.[userId];
  if (!list || !list[name]) return false;
  delete list[name];
  _write(data);
  return true;
}

/**
 * List all playlists for a user.
 * @returns {Object<string, number>}  name → track count
 */
export function listPlaylists(guildId, userId) {
  const data = _read();
  const list = data?.playlists?.[guildId]?.[userId];
  if (!list) return {};
  const result = {};
  for (const [name, tracks] of Object.entries(list)) {
    result[name] = Array.isArray(tracks) ? tracks.length : 0;
  }
  return result;
}

// ---------------------------------------------------------------------------
// Guild Settings
// ---------------------------------------------------------------------------

export function getSetting(guildId, key, defaultValue = null) {
  const data = _read();
  return data?.settings?.[guildId]?.[key] ?? defaultValue;
}

export function setSetting(guildId, key, value) {
  const data = _read();
  if (!data.settings) data.settings = {};
  if (!data.settings[guildId]) data.settings[guildId] = {};
  data.settings[guildId][key] = value;
  _write(data);
}

// ---------------------------------------------------------------------------
// Per-guild music state (now-playing message id, etc.)
// ---------------------------------------------------------------------------

export function getGuildState(guildId) {
  const data = _read();
  return data?.guildState?.[guildId] ?? {};
}

export function setGuildState(guildId, state) {
  const data = _read();
  if (!data.guildState) data.guildState = {};
  data.guildState[guildId] = { ...(data.guildState[guildId] || {}), ...state };
  _write(data);
}