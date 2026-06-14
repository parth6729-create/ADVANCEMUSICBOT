// =============================================================================
// Music Manager — Per-guild state wrapper around DisTube
// =============================================================================
// Holds: repeat mode, now-playing message, filter presets, DJ role logic.
// =============================================================================

import { getSetting, setSetting, getGuildState, setGuildState } from './db.js';

// ---------------------------------------------------------------------------
// Audio Filter Presets
// ---------------------------------------------------------------------------
export const FILTER_PRESETS = {
  bassboost:   { name: 'Bass Boost',   ffmpeg: ['bass=g=12,dynaudnorm=f=150'],     emojis: ['🔊'] },
  nightcore:   { name: 'Nightcore',    ffmpeg: ['aresample=48000,atempo=1.25,asetrate=48000*1.25'], emojis: ['🌙'] },
  vaporwave:   { name: 'Vaporwave',    ffmpeg: ['aresample=44100,atempo=0.85,asetrate=44100*1.25'], emojis: ['🌊'] },
  '8d':        { name: '8D Audio',     ffmpeg: ['apad=pad_dur=0.3,aresample=48000,pan=1s:C=c0+c1'], emojis: ['🎧'] },
  karaoke:     { name: 'Karaoke',      ffmpeg: ['stereotools=mlev=0.15'], emojis: ['🎤'] },
  pop:         { name: 'Pop Enhance',  ffmpeg: ['equalizer=f=100:t=h:w=50:g=2,equalizer=f=2500:t=h:w=100:g=-1.5'], emojis: ['🎵'] },
  soft:        { name: 'Soft',         ffmpeg: ['dynaudnorm=f=200,bass=g=3'], emojis: ['☁'] },
  radio:       { name: 'Radio',        ffmpeg: ['aecho=0.8:0.88:40:0.4,lowpass=f=3500'], emojis: ['📻'] },
  slow:        { name: 'Slow',         ffmpeg: ['atempo=0.75'], emojis: ['🐌'] },
  fast:        { name: 'Fast',         ffmpeg: ['atempo=1.5'], emojis: ['⏩'] },
  treble:      { name: 'Treble Boost', ffmpeg: ['treble=g=8'], emojis: ['🔔'] },
};

export const PRESET_NAMES = Object.keys(FILTER_PRESETS);

// ---------------------------------------------------------------------------
// Repeat mode enum-like
// ---------------------------------------------------------------------------
export const RepeatMode = {
  OFF: 0,
  SONG: 1,
  QUEUE: 2,
};
const REPEAT_LABELS = { 0: 'Off', 1: 'Repeat Track', 2: 'Repeat Queue' };

// ---------------------------------------------------------------------------
// Guild music state
// ---------------------------------------------------------------------------

/**
 * Get the repeat mode for a guild.
 */
export function getRepeatMode(guildId) {
  return getSetting(guildId, 'repeatMode', RepeatMode.OFF);
}

export function setRepeatMode(guildId, mode) {
  setSetting(guildId, 'repeatMode', mode);
}

/**
 * Get/set DJ role for a guild.
 */
export function getDJRole(guildId) {
  return getSetting(guildId, 'djRole', null);
}

export function setDJRole(guildId, roleId) {
  setSetting(guildId, 'djRole', roleId);
}

// ---------------------------------------------------------------------------
// Now-playing message tracking
// ---------------------------------------------------------------------------

export function setNowPlayingMessage(guildId, channelId, messageId) {
  setGuildState(guildId, { npChannel: channelId, npMessage: messageId });
}

export function getNowPlayingMessage(guildId) {
  const s = getGuildState(guildId);
  return s.npMessage ? { channelId: s.npChannel, messageId: s.npMessage } : null;
}

export function clearNowPlayingMessage(guildId) {
  setGuildState(guildId, { npChannel: null, npMessage: null });
}

// ---------------------------------------------------------------------------
// Queue page state
// ---------------------------------------------------------------------------

export function setQueuePage(guildId, page) {
  setGuildState(guildId, { queuePage: page });
}

export function getQueuePage(guildId) {
  return getGuildState(guildId).queuePage || 1;
}

// ---------------------------------------------------------------------------
// DJ role check
// ---------------------------------------------------------------------------
export function isDJ(member, guild) {
  const roleId = getDJRole(guild.id);
  if (!roleId) return true; // DJ role not set — everyone is DJ
  return member.roles.cache.has(roleId) || member.permissions.has('ManageGuild');
}

// ---------------------------------------------------------------------------
// Helper: repeat label
// ---------------------------------------------------------------------------
export function repeatLabel(mode) {
  return REPEAT_LABELS[mode] || 'Off';
}