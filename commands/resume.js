// =============================================================================
// /resume — Resume paused playback
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed, warningEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('resume')
    .setDescription('Resume paused playback'),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) {
      return interaction.reply({ embeds: [errorEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
    }
    if (!queue.paused) {
      return interaction.reply({ embeds: [warningEmbed('Not Paused', 'The track is already playing.')], ephemeral: true });
    }
    distube.resume(interaction.guildId);
    await interaction.reply({ embeds: [successEmbed('Resumed', 'Playback resumed ▶')] });
  },
};