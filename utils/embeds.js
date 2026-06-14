// =============================================================================
// Embed Utilities — Consistent, polished rich embeds for the bot
// =============================================================================
import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

// ---------------------------------------------------------------------------
// Progress bar
// ---------------------------------------------------------------------------
export function progressBar(current, total, length = 22) {
  if (!total || total <= 0) return '▶ **LIVE**';
  const pct = Math.min(current / total, 1);
  const filled = Math.round(pct * length);
  const empty = length - filled;
  const bar = '█'.repeat(filled) + '░'.repeat(empty);
  return `\`${bar}\` **${pct * 100 | 0}%**`;
}

// ---------------------------------------------------------------------------
// Time formatter
// ---------------------------------------------------------------------------
export function formatTime(seconds) {
  if (!seconds || seconds < 0) return 'LIVE';
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Compact queue line: `#1. Title — Author  [3:45]`
// ---------------------------------------------------------------------------
export function queueLine(index, song) {
  const dur = formatTime(song.formattedDuration ? song.duration / 1000 : song.duration);
  const title = song.name?.length > 55 ? song.name.slice(0, 52) + '...' : (song.name || 'Unknown');
  return `\`${String(index + 1).padStart(2)}.\` [${title}](${song.url || '#'}) \`${dur}\``;
}

// ---------------------------------------------------------------------------
// Embed builders
// ---------------------------------------------------------------------------

export function nowPlayingEmbed(song, queue, member, config) {
  const embed = new EmbedBuilder().setColor(config.colors.embed).setTimestamp();
  embed.setAuthor({ name: 'Now Playing', iconURL: 'https://cdn.discordapp.com/emojis/741314891316383754.gif' });
  embed.setTitle(song.name || 'Unknown Track');
  embed.setURL(song.url || null);
  embed.addFields(
    { name: 'Artist / Channel', value: `\`${song.uploader?.name || 'Unknown'}\``, inline: true },
    { name: 'Duration', value: `\`${formatTime(song.duration / 1000)}\``, inline: true },
    { name: 'Requested By', value: `${member}`, inline: true },
  );
  if (song.thumbnail) embed.setThumbnail(song.thumbnail);
  if (queue.songs.length > 1) {
    embed.addFields({ name: 'Queue Position', value: `**${queue.songs.length - 1}** track(s) remaining`, inline: true });
  }
  // Active filters
  const filters = queue.filters.toArray();
  if (filters.length > 0) {
    embed.addFields({ name: 'Active Filters', value: filters.map(f => `\`${f}\``).join(' '), inline: true });
  }
  return embed;
}

export function nowPlayingWithProgress(song, queue, config) {
  const embed = new EmbedBuilder().setColor(config.colors.embed).setTimestamp();
  embed.setAuthor({ name: '▶ Now Playing', iconURL: 'https://cdn.discordapp.com/emojis/741314891316383754.gif' });
  embed.setTitle(song.name || 'Unknown Track');
  embed.setURL(song.url || null);
  // Progress bar
  const elapsed = (queue.currentTime || 0) / 1000;
  const total = song.duration / 1000;
  embed.addFields(
    { name: 'Artist', value: `\`${song.uploader?.name || 'Unknown'}\``, inline: true },
    { name: 'Progress', value: `${formatTime(elapsed)}  ${progressBar(elapsed, total)}  ${formatTime(total)}`, inline: false },
  );
  if (song.thumbnail) embed.setThumbnail(song.thumbnail);
  const filters = queue.filters.toArray();
  if (filters.length > 0) {
    embed.setFooter({ text: `Filters: ${filters.join(', ')}` });
  }
  return embed;
}

export function addedToQueueEmbed(song, position, queue, member, config, playlistName = null) {
  const embed = new EmbedBuilder().setColor(config.colors.success).setTimestamp();
  embed.setTitle(playlistName ? `Added from Playlist: ${playlistName}` : 'Added to Queue');
  embed.setDescription(`**[${song.name}](${song.url})** — \`${song.uploader?.name || 'Unknown'}\``);
  embed.addFields(
    { name: 'Position', value: `#${position}`, inline: true },
    { name: 'Queue Size', value: `${queue.songs.length}`, inline: true },
    { name: 'Duration', value: `\`${formatTime(song.duration / 1000)}\``, inline: true },
  );
  if (song.thumbnail) embed.setThumbnail(song.thumbnail);
  embed.setFooter({ text: `Requested by ${member.displayName}`, iconURL: member.displayAvatarURL({ size: 32 }) });
  return embed;
}

export function addedPlaylistEmbed(playlist, count, queue, member, config) {
  const embed = new EmbedBuilder().setColor(config.colors.success).setTimestamp();
  embed.setTitle('Playlist Added to Queue');
  embed.setDescription(`**${playlist.name || 'Playlist'}** — ${count} tracks`);
  embed.addFields(
    { name: 'Total in Queue', value: `${queue.songs.length}`, inline: true },
    { name: 'Est. Duration', value: `\`${formatTime(queue.songs.reduce((a, s) => a + (s.duration || 0), 0) / 1000)}\``, inline: true },
  );
  embed.setFooter({ text: `Requested by ${member.displayName}`, iconURL: member.displayAvatarURL({ size: 32 }) });
  return embed;
}

export function queueEmbed(queue, page, totalPages, config) {
  const embed = new EmbedBuilder().setColor(config.colors.embed).setTimestamp();
  embed.setTitle('Music Queue');
  const songs = queue.songs.slice(1); // skip currently playing
  const totalDur = songs.reduce((a, s) => a + (s.duration || 0), 0) / 1000;
  if (songs.length === 0) {
    embed.setDescription('The queue is empty. Use `/play` to add songs!');
    return embed;
  }
  const perPage = 10;
  const start = (page - 1) * perPage;
  const pageSongs = songs.slice(start, start + perPage);
  let desc = `**Now Playing:** [${queue.songs[0].name}](${queue.songs[0].url})\n\n`;
  pageSongs.forEach((s, i) => {
    desc += queueLine(start + i, s) + '\n';
  });
  embed.setDescription(desc);
  embed.addFields(
    { name: 'Total Tracks', value: `${songs.length}`, inline: true },
    { name: 'Total Duration', value: `\`${formatTime(totalDur)}\``, inline: true },
    { name: 'Page', value: `${page} / ${totalPages}`, inline: true },
  );
  return embed;
}

export function successEmbed(title, description, config) {
  return new EmbedBuilder().setColor(config.colors.success).setTitle(title).setDescription(description).setTimestamp();
}

export function errorEmbed(title, description) {
  return new EmbedBuilder().setColor(0xED4245).setTitle(title).setDescription(description).setTimestamp();
}

export function warningEmbed(title, description) {
  return new EmbedBuilder().setColor(0xFEE75C).setTitle(title).setDescription(description).setTimestamp();
}

export function infoEmbed(title, description, config) {
  return new EmbedBuilder().setColor(config.colors.embed).setTitle(title).setDescription(description).setTimestamp();
}

export function filtersEmbed(activeFilters, allPresets, config) {
  const embed = new EmbedBuilder().setColor(config.colors.embed).setTitle('Audio Filters').setTimestamp();
  if (activeFilters.length === 0) {
    embed.setDescription('No active filters. Use the buttons below or `/filter` to apply one.');
  } else {
    embed.setDescription('**Active:** ' + activeFilters.map(f => `\`${f}\``).join(', '));
  }
  embed.addFields({ name: 'Available Presets', value: allPresets.map(p => `\`${p}\``).join(', ') });
  return embed;
}

export function lyricsEmbed(title, artist, lyrics, thumbnail) {
  const embed = new EmbedBuilder().setColor(0x5865F2).setTitle(`Lyrics — ${title}`);
  const maxLen = 3900;
  embed.setDescription(lyrics.length > maxLen ? lyrics.slice(0, maxLen) + '\n\n*... (truncated)*' : lyrics);
  embed.setFooter({ text: `by ${artist}` });
  if (thumbnail) embed.setThumbnail(thumbnail);
  return embed;
}

// ---------------------------------------------------------------------------
// Control buttons row (for now-playing message)
// ---------------------------------------------------------------------------
export function controlButtons(guildId) {
  const cid = (id) => `${id}_${guildId}`;
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(cid('prev')).setEmoji('⏮').setStyle(ButtonStyle.Secondary).setLabel('Previous'),
    new ButtonBuilder().setCustomId(cid('pause')).setEmoji('⏯').setStyle(ButtonStyle.Secondary).setLabel('Pause'),
    new ButtonBuilder().setCustomId(cid('skip')).setEmoji('⏭').setStyle(ButtonStyle.Secondary).setLabel('Skip'),
    new ButtonBuilder().setCustomId(cid('stop')).setEmoji('⏹').setStyle(ButtonStyle.Danger).setLabel('Stop'),
    new ButtonBuilder().setCustomId(cid('shuffle')).setEmoji('🔀').setStyle(ButtonStyle.Secondary).setLabel('Shuffle'),
  );
}

export function filterButtons(guildId) {
  const cid = (id) => `filter_${id}_${guildId}`;
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(cid('bassboost')).setEmoji('🔊').setLabel('Bass Boost').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(cid('nightcore')).setEmoji('🌙').setLabel('Nightcore').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(cid('vaporwave')).setEmoji('🌊').setLabel('Vaporwave').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(cid('8d')).setEmoji('🎧').setLabel('8D Audio').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(cid('reset')).setEmoji('✖').setLabel('Reset All').setStyle(ButtonStyle.Danger),
  );
}

export function queueNavButtons(guildId, page, totalPages) {
  const cid = (id) => `queue_${id}_${guildId}`;
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(cid('prev_page')).setEmoji('◀').setStyle(ButtonStyle.Secondary).setDisabled(page <= 1),
    new ButtonBuilder().setCustomId(cid('clear')).setEmoji('🗑').setLabel('Clear').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId(cid('shuffle')).setEmoji('🔀').setLabel('Shuffle').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(cid('next_page')).setEmoji('▶').setStyle(ButtonStyle.Secondary).setDisabled(page >= totalPages),
  );
}