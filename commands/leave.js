// =============================================================================
// /leave — Disconnect from voice
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed, clearNowPlayingMessage } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('leave')
    .setDescription('Make the bot leave the voice channel'),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) {
      return interaction.reply({ embeds: [errorEmbed('Not Connected', 'I am not in a voice channel.')], ephemeral: true });
    }

    const channelName = queue.voice.channel.name;
    clearNowPlayingMessage(interaction.guildId);
    await distube.voices.leave(interaction.guild);
    await interaction.reply({ embeds: [successEmbed('Left', `Disconnected from **${channelName}** 👋`)] });
  },
};