// =============================================================================
// /pause — Pause playback
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed, warningEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('pause')
    .setDescription('Pause the current track'),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) {
      return interaction.reply({ embeds: [errorEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
    }
    if (queue.paused) {
      return interaction.reply({ embeds: [warningEmbed('Already Paused', 'The track is already paused.')], ephemeral: true });
    }
    distube.pause(interaction.guildId);
    await interaction.reply({ embeds: [successEmbed('Paused', 'Playback paused ⏸')] });
  },
};