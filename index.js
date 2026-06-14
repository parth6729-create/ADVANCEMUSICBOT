// =============================================================================
// Discord Music Bot — Main Entry Point
// =============================================================================
// Advanced, feature-rich Discord music bot.
// Termux-compatible: zero native modules, pure JS.
//
// Features:
//   • YouTube, Spotify, SoundCloud, HTTP URL playback
//   • Full queue management (add, remove, move, clear, shuffle, jump)
//   • Audio filter presets (bass boost, nightcore, vaporwave, 8D, karaoke…)
//   • Live now-playing embed with animated progress bar & control buttons
//   • Lyrics fetching via Genius
//   • Persistent playlists (save / load / delete per user)
//   • DJ role system & per-guild settings
//   • Auto-disconnect on inactivity
//   • Slash commands + prefix commands
// =============================================================================

import 'dotenv/config';
import { Client, GatewayIntentBits, Collection, Partials, ActivityType } from 'discord.js';
import DisTube from 'distube';
import { SpotifyPlugin } from '@distube/spotify';
import { SoundCloudPlugin } from '@distube/soundcloud';
import { YtDlpPlugin } from '@distube/yt-dlp';
import { loadCommands } from './utils/loader.js';
import { MusicEvents } from './handlers/events.js';

// ---------------------------------------------------------------------------
// Validate token
// ---------------------------------------------------------------------------
const token = process.env.DISCORD_TOKEN;
if (!token || token === 'YOUR_DISCORD_BOT_TOKEN_HERE') {
  console.error('✘ DISCORD_TOKEN is not set. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Discord client
// ---------------------------------------------------------------------------
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Channel, Partials.Message],
});

client.commands = new Collection();

// ---------------------------------------------------------------------------
// DisTube — music engine
// ---------------------------------------------------------------------------
const distube = new DisTube(client, {
  emitNewSongOnly: true,
  leaveOnFinish: false,           // we handle auto-leave ourselves
  leaveOnStop: false,
  leaveOnEmpty: false,            // we handle it
  savePreviousSongs: true,
  searchSongs: 10,                // number of search results
  searchCooldown: 30,
  emptyCooldown: parseInt(process.env.LEAVE_ON_EMPTY_TIMEOUT) || 300,
  nsfw: false,
  ytdlOptions: {
    highWaterMark: 1 << 25,       // 32 MB buffer — better streaming on slow Termux
    requestTimeout: 60000,
  },
  plugins: [
    // --- Spotify (requires CLIENT_ID + SECRET) ---
    ...(process.env.SPOTIFY_CLIENT_ID
      ? [new SpotifyPlugin({ api: { clientId: process.env.SPOTIFY_CLIENT_ID, clientSecret: process.env.SPOTIFY_CLIENT_SECRET } })]
      : []),
    // --- SoundCloud ---
    new SoundCloudPlugin(),
    // --- yt-dlp backend (pure JS, Termux-friendly) ---
    new YtDlpPlugin(),
  ],
});

// Store distube on client so cogs can access it
client.distube = distube;
client.config = {
  prefix: process.env.BOT_PREFIX || '!',
  defaultVolume: parseInt(process.env.DEFAULT_VOLUME) || 75,
  maxQueueSize: parseInt(process.env.MAX_QUEUE_SIZE) || 500,
  djRoleName: process.env.DJ_ROLE_NAME || '',
  colors: {
    embed: parseInt(process.env.EMBED_COLOR || '5865F2', 16),
    success: parseInt(process.env.SUCCESS_COLOR || '57F287', 16),
    error: parseInt(process.env.ERROR_COLOR || 'ED4245', 16),
    warning: parseInt(process.env.WARNING_COLOR || 'FEE75C', 16),
  },
};

// ---------------------------------------------------------------------------
// Load slash commands + register event handlers
// ---------------------------------------------------------------------------
await loadCommands(client);
const events = new MusicEvents(client);
events.register();

// ---------------------------------------------------------------------------
// Login
// ---------------------------------------------------------------------------
client.login(token).then(() => {
  console.log('✔ Bot is online!');
}).catch(err => {
  console.error('✘ Failed to login:', err.message);
  process.exit(1);
});