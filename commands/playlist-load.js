// =============================================================================
// /playlist load — Load a saved playlist into the queue
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed, addedPlaylistEmbed, formatTime } from '../utils/embeds.js';
import { loadPlaylist } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('playlist-load')
    .setDescription('Load a saved playlist into the queue')
    .addStringOption(o => o.setName('name').setDescription('Playlist name').setRequired(true)),

  async execute(interaction, distube, config) {
    const name = interaction.options.getString('name');
    const tracks = loadPlaylist(interaction.guildId, interaction.user.id, name);
    if (!tracks || tracks.length === 0) {
      return interaction.reply({ embeds: [errorEmbed('Not Found', `Playlist **${name}** not found.`)], ephemeral: true });
    }

    const voiceChannel = interaction.member.voice?.channel;
    if (!voiceChannel) {
      return interaction.reply({ embeds: [errorEmbed('Not in Voice', 'Join a voice channel first.')], ephemeral: true });
    }

    const queue = distube.getQueue(interaction.guildId);
    if (queue && queue.voice.channelId !== voiceChannel.id) {
      return interaction.reply({ embeds: [errorEmbed('Wrong Channel', `I'm in **${queue.voice.channel.name}**. Join that channel.`)], ephemeral: true });
    }

    await interaction.deferReply();

    let addedCount = 0;
    for (const trackData of tracks) {
      if (!trackData.url) continue;
      try {
        await distube.play(voiceChannel, trackData.url, {
          textChannel: interaction.channel,
          member: interaction.member,
        });
        addedCount++;
      } catch {}
    }

    if (addedCount === 0) {
      return interaction.followUp({ embeds: [errorEmbed('Load Failed', 'Could not load any tracks. The URLs may be invalid.')], });
    }

    await interaction.followUp({ embeds: [successEmbed('Playlist Loaded', `Loaded **${addedCount}/${tracks.length}** tracks from **${name}** 🎵`)] });
  },
};