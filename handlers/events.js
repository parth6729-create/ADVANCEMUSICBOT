// =============================================================================
// Event Handlers — DisTube events + Discord interaction events
// =============================================================================
import { EmbedBuilder, ChannelType, PermissionFlagsBits } from 'discord.js';
import {
  nowPlayingEmbed, nowPlayingWithProgress, controlButtons,
  addedToQueueEmbed, addedPlaylistEmbed, errorEmbed, successEmbed,
  warningEmbed, formatTime,
} from '../utils/embeds.js';
import { getRepeatMode, setRepeatMode, RepeatMode, clearNowPlayingMessage, getNowPlayingMessage } from '../utils/musicManager.js';
import { registerCommands } from '../utils/loader.js';

// Keep a Map of progress-update intervals per guild
const progressIntervals = new Map();

export class MusicEvents {
  constructor(client) {
    this.client = client;
    this.distube = client.distube;
    this.config = client.config;
  }

  register() {
    const dt = this.distube;

    // ---- DisTube events ----
    dt.on('playSong',        (queue, song) => this.playSong(queue, song));
    dt.on('addSong',         (queue, song) => this.addSong(queue, song));
    dt.on('addList',         (queue, playlist) => this.addList(queue, playlist));
    dt.on('finishSong',      (queue) => this.finishSong(queue));
    dt.on('finish',          (queue) => this.finish(queue));
    dt.on('empty',           (queue) => this.empty(queue));
    dt.on('error',           (channel, error) => this.error(channel, error));
    dt.on('noRelated',       (message) => { /* ignore */ });
    dt.on('initQueue',       (queue) => { queue.volume = this.config.defaultVolume; });
    dt.on('searchResult',    (message, result) => this.searchResult(message, result));
    dt.on('searchCancel',    (message) => this.searchCancel(message));
    dt.on('searchInvalidResponse', (message, answer) => this.searchInvalidResponse(message, answer));
    dt.on('searchDone',      () => {});

    // ---- Discord events ----
    this.client.on('ready', () => this.onReady());
    this.client.on('interactionCreate', (i) => this.onInteraction(i));
  }

  // =========================================================================
  // Discord events
  // =========================================================================

  async onReady() {
    console.log(`✔ Logged in as ${this.client.user.tag}`);
    this.client.user.setActivity(this.config.prefix + 'help | Music', { type: 3 }); // LISTENING
    await registerCommands(this.client);
  }

  async onInteraction(interaction) {
    // ---- Slash commands ----
    if (interaction.isChatInputCommand()) {
      const command = this.client.commands.get(interaction.commandName);
      if (!command) return;
      try {
        await command.execute(interaction, this.distube, this.config);
      } catch (err) {
        console.error(`✘ Command /${interaction.commandName}:`, err);
        const reply = { embeds: [errorEmbed('Command Error', err.message)], ephemeral: true };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(reply);
        } else {
          await interaction.reply(reply);
        }
      }
      return;
    }

    // ---- Button interactions (now-playing controls + filter + queue nav) ----
    if (interaction.isButton()) {
      const [type, ...rest] = interaction.customId.split('_');
      const guildId = rest.join('_'); // handle "8d" which has no extra parts
      const realGuildId = interaction.guildId;

      if (type === 'pause' || type === 'skip' || type === 'stop' || type === 'prev' || type === 'shuffle') {
        return this.handleControlButton(interaction, type, realGuildId);
      }
      if (type === 'filter') {
        const filterName = rest[0];
        const gId = rest.slice(1).join('_');
        return this.handleFilterButton(interaction, filterName, gId);
      }
      if (type === 'queue') {
        const action = rest[0];
        const gId = rest.slice(1).join('_');
        return this.handleQueueButton(interaction, action, gId);
      }
    }
  }

  // =========================================================================
  // DisTube event handlers
  // =========================================================================

  async playSong(queue, song) {
    const channel = queue.textChannels?.[0];
    if (!channel || !channel.isTextBased()) return;

    // Delete old now-playing message
    const old = getNowPlayingMessage(queue.id);
    if (old) {
      try { await channel.messages.delete(old.messageId).catch(() => {}); } catch {}
    }

    const member = song.member || channel.guild.members.me;
    const embed = nowPlayingEmbed(song, queue, member, this.config);
    const components = [controlButtons(queue.id), require('../utils/embeds.js').filterButtons(queue.id)];

    const msg = await channel.send({ embeds: [embed], components });
    setNowPlayingMessage(queue.id, channel.id, msg.id);

    // Start progress bar updater
    this.startProgressUpdater(queue);

    // Handle repeat-song mode
    const repeatMode = getRepeatMode(queue.id);
    if (repeatMode === RepeatMode.SONG) {
      queue.setRepeatMode(1); // DisTube repeat song
    } else if (repeatMode === RepeatMode.QUEUE) {
      queue.setRepeatMode(2); // DisTube repeat queue
    } else {
      queue.setRepeatMode(0);
    }
  }

  async addSong(queue, song) {
    // Only send if queue was not empty (i.e. this is NOT the first song being played)
    if (queue.songs.length <= 1) return;
    const channel = queue.textChannels?.[0];
    if (!channel || !channel.isTextBased()) return;
    const member = song.member || channel.guild.members.me;
    const embed = addedToQueueEmbed(song, queue.songs.length - 1, queue, member, this.config);
    try { await channel.send({ embeds: [embed] }); } catch {}
  }

  async addList(queue, playlist) {
    const channel = queue.textChannels?.[0];
    if (!channel || !channel.isTextBased()) return;
    const member = playlist.member || channel.guild.members.me;
    const count = playlist.songs?.length || 0;
    const embed = addedPlaylistEmbed(playlist, count, queue, member, this.config);
    try { await channel.send({ embeds: [embed] }); } catch {}
  }

  finishSong(queue) {
    // Stop progress updater when song changes (it restarts in playSong)
    this.stopProgressUpdater(queue.id);
  }

  async finish(queue) {
    this.stopProgressUpdater(queue.id);
    const channel = queue.textChannels?.[0];
    if (!channel || !channel.isTextBased()) return;
    clearNowPlayingMessage(queue.id);
    try { await channel.send({ embeds: [successEmbed('Queue Finished', 'All songs have been played. Queue is now empty.', this.config)] }); } catch {}
  }

  async empty(queue) {
    this.stopProgressUpdater(queue.id);
    clearNowPlayingMessage(queue.id);
    try {
      const channel = queue.textChannels?.[0];
      if (channel?.isTextBased()) {
        await channel.send({ embeds: [warningEmbed('Left Voice Channel', 'Voice channel was empty — I left to save resources.')] });
      }
    } catch {}
  }

  async error(channel, error) {
    console.error('DisTube error:', error);
    if (channel?.isTextBased?.()) {
      try { await channel.send({ embeds: [errorEmbed('Playback Error', `Something went wrong: \`${error.message || error}\``)] }); } catch {}
    }
  }

  async searchResult(message, result) {
    if (!message) return;
    let i = 0;
    const list = result.map((song) => `**${++i}.** [${song.name}](${song.url}) — \`${song.formattedDuration}\``).join('\n');
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('Search Results')
      .setDescription(`${list}\n\n**Reply with a number** (1-${result.length}) or \`cancel\``);
    await message.reply({ embeds: [embed] });
  }

  async searchCancel(message) {
    if (!message) return;
    try { await message.reply('Search cancelled.'); } catch {}
  }

  async searchInvalidResponse(message, answer) {
    if (!message) return;
    try { await message.reply(`Invalid response: \`${answer}\`. Please reply with a number (1-10) or \`cancel\`.`); } catch {}
  }

  // =========================================================================
  // Now-Playing progress updater (updates embed every 5 seconds)
  // =========================================================================

  startProgressUpdater(queue) {
    this.stopProgressUpdater(queue.id);
    const interval = setInterval(async () => {
      try {
        const np = getNowPlayingMessage(queue.id);
        if (!np) { this.stopProgressUpdater(queue.id); return; }
        const channel = queue.client.channels.cache.get(np.channelId);
        if (!channel) { this.stopProgressUpdater(queue.id); return; }
        const msg = await channel.messages.fetch(np.messageId).catch(() => null);
        if (!msg) { this.stopProgressUpdater(queue.id); return; }
        if (!queue.playing || !queue.songs[0]) { this.stopProgressUpdater(queue.id); return; }

        const { nowPlayingWithProgress, controlButtons, filterButtons } = require('../utils/embeds.js');
        const song = queue.songs[0];
        const embed = nowPlayingWithProgress(song, queue, this.config);

        // Add repeat + volume info
        const rm = queue.repeatMode;
        const repeatEmoji = rm === 1 ? '🔂' : rm === 2 ? '🔁' : '➡';
        embed.addFields(
          { name: 'Volume', value: `\`${queue.volume}%\``, inline: true },
          { name: 'Repeat', value: `${repeatEmoji} ${rm === 0 ? 'Off' : rm === 1 ? 'Track' : 'Queue'}`, inline: true },
        );

        const components = [controlButtons(queue.id), filterButtons(queue.id)];
        await msg.edit({ embeds: [embed], components }).catch(() => this.stopProgressUpdater(queue.id));
      } catch {
        this.stopProgressUpdater(queue.id);
      }
    }, 5000);
    progressIntervals.set(queue.id, interval);
  }

  stopProgressUpdater(guildId) {
    const interval = progressIntervals.get(guildId);
    if (interval) {
      clearInterval(interval);
      progressIntervals.delete(guildId);
    }
  }

  // =========================================================================
  // Button handlers
  // =========================================================================

  async handleControlButton(interaction, action, guildId) {
    const queue = this.distube.getQueue(guildId);
    if (!queue) {
      await interaction.reply({ embeds: [warningEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
      return;
    }
    const member = interaction.member;
    // Check voice
    if (!member.voice?.channel || member.voice.channelId !== queue.voice.channelId) {
      await interaction.reply({ embeds: [errorEmbed('Not in Voice', 'You must be in the same voice channel as me.')], ephemeral: true });
      return;
    }

    // Update member for song metadata
    if (queue.songs[0]) queue.songs[0].member = member;

    await interaction.deferUpdate();
    switch (action) {
      case 'pause':
        if (queue.paused) {
          this.distube.resume(guildId);
        } else {
          this.distube.pause(guildId);
        }
        break;
      case 'skip':
        this.distube.skip(guildId);
        break;
      case 'stop':
        this.stopProgressUpdater(guildId);
        clearNowPlayingMessage(guildId);
        await this.distube.stop(guildId);
        break;
      case 'prev': {
        const prev = queue.previousSongs?.[queue.previousSongs.length - 1];
        if (prev) {
          queue.songs.unshift(prev);
          this.distube.skip(guildId);
        } else {
          this.distube.seek(guildId, 0);
        }
        break;
      }
      case 'shuffle':
        queue.shuffle();
        break;
    }
  }

  async handleFilterButton(interaction, filterName, guildId) {
    const queue = this.distube.getQueue(guildId);
    if (!queue) {
      await interaction.reply({ embeds: [warningEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
      return;
    }

    const { FILTER_PRESETS } = require('../utils/musicManager.js');

    if (filterName === 'reset') {
      queue.filters.clear();
      await interaction.reply({ embeds: [successEmbed('Filters Cleared', 'All audio filters have been removed.', this.config)], ephemeral: true });
      return;
    }

    const preset = FILTER_PRESETS[filterName];
    if (!preset) return;

    if (queue.filters.has(filterName)) {
      // Toggle off
      queue.filters.remove(filterName);
      await interaction.reply({ embeds: [successEmbed('Filter Removed', `**${preset.name}** has been disabled.`, this.config)], ephemeral: true });
    } else {
      // Toggle on
      try {
        if (queue.filters.has(filterName)) queue.filters.remove(filterName);
        queue.filters.add(filterName, preset.ffmpeg);
        await interaction.reply({ embeds: [successEmbed('Filter Applied', `**${preset.name}** is now active ${preset.emojis.join('')}`, this.config)], ephemeral: true });
      } catch (err) {
        await interaction.reply({ embeds: [errorEmbed('Filter Error', `Could not apply ${preset.name}: \`${err.message}\``)], ephemeral: true });
      }
    }
  }

  async handleQueueButton(interaction, action, guildId) {
    const queue = this.distube.getQueue(guildId);
    if (!queue) {
      await interaction.reply({ embeds: [warningEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
      return;
    }
    await interaction.deferUpdate();

    const { setQueuePage, getQueuePage } = require('../utils/musicManager.js');
    const { queueEmbed, queueNavButtons } = require('../utils/embeds.js');
    const perPage = 10;

    switch (action) {
      case 'prev_page': {
        let page = getQueuePage(guildId);
        if (page > 1) { page--; setQueuePage(guildId, page); }
        const totalPages = Math.max(1, Math.ceil((queue.songs.length - 1) / perPage));
        await interaction.message.edit({ embeds: [queueEmbed(queue, page, totalPages, this.config)], components: [queueNavButtons(guildId, page, totalPages)] });
        break;
      }
      case 'next_page': {
        let page = getQueuePage(guildId);
        const totalPages = Math.max(1, Math.ceil((queue.songs.length - 1) / perPage));
        if (page < totalPages) { page++; setQueuePage(guildId, page); }
        await interaction.message.edit({ embeds: [queueEmbed(queue, page, totalPages, this.config)], components: [queueNavButtons(guildId, page, totalPages)] });
        break;
      }
      case 'clear':
        queue.songs.splice(1);
        await interaction.message.delete().catch(() => {});
        break;
      case 'shuffle':
        queue.shuffle();
        break;
    }
  }
}