// =============================================================================
// /help — Show all available commands with descriptions
// =============================================================================
import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show all available commands'),

  async execute(interaction, distube, config) {
    const embed = new EmbedBuilder()
      .setColor(config.colors.embed)
      .setTitle('Music Bot — Command Reference')
      .setThumbnail(interaction.client.user.displayAvatarURL({ size: 128 }))
      .setTimestamp();

    const categories = {
      '🎵 Playback': [
        '`/play <query>` — Play a song (YouTube, Spotify, SoundCloud, URL)',
        '`/skip` — Skip the current track',
        '`/pause` — Pause playback',
        '`/resume` — Resume paused playback',
        '`/stop` — Stop and clear the queue',
        '`/nowplaying` — Show current track info',
        '`/seek <time>` — Seek to a position (e.g. 2:30)',
        '`/volume <0-150>` — Set volume level',
      ],
      '🔁 Queue': [
        '`/queue [page]` — View the queue (with page navigation)',
        '`/remove <pos>` — Remove a track by position',
        '`/move <from> <to>` — Move a track to a new position',
        '`/jump <pos>` — Jump to a specific track',
        '`/clear` — Clear the entire queue',
        '`/shuffle` — Shuffle the queue',
        '`/repeat <off|track|queue>` — Set repeat mode',
        '`/history` — Show recently played tracks',
      ],
      '🎧 Filters': [
        '`/filter <preset>` — Toggle an audio filter',
        '`/filters` — List all available filters',
        '',
        '**Presets:** bassboost, nightcore, vaporwave, 8d,',
        'karaoke, pop, soft, radio, slow, fast, treble',
      ],
      '📁 Playlists': [
        '`/playlist-save <name>` — Save queue as a playlist',
        '`/playlist-load <name>` — Load a saved playlist',
        '`/playlist-list` — List your saved playlists',
        '`/playlist-delete <name>` — Delete a saved playlist',
      ],
      '⚙ Other': [
        '`/join` — Join your voice channel',
        '`/leave` — Leave voice channel',
        '`/djrole [role]` — Set DJ role (Manage Server)',
        '`/lyrics <title> [artist]` — Fetch song lyrics',
      ],
    };

    for (const [category, commands] of Object.entries(categories)) {
      const value = commands.filter(Boolean).join('\n');
      embed.addFields({ name: category, value, inline: false });
    }

    embed.setFooter({ text: 'Tip: Use the buttons on the Now Playing message for quick controls!' });
    await interaction.reply({ embeds: [embed] });
  },
};