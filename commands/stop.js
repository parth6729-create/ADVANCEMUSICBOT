// =============================================================================
// /stop — Stop playback and clear the queue
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed, clearNowPlayingMessage } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('stop')
    .setDescription('Stop playback and clear the queue'),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) {
      return interaction.reply({ embeds: [errorEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
    }
    clearNowPlayingMessage(interaction.guildId);
    await distube.stop(interaction.guildId);
    await interaction.reply({ embeds: [successEmbed('Stopped', 'Playback stopped and queue cleared.')] });
  },
};