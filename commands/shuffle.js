// =============================================================================
// /shuffle — Shuffle the queue
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed, warningEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('shuffle')
    .setDescription('Shuffle the queue'),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue || queue.songs.length <= 1) {
      return interaction.reply({ embeds: [warningEmbed('Cannot Shuffle', 'Need at least 2 tracks in the queue.')], ephemeral: true });
    }
    queue.shuffle();
    await interaction.reply({ embeds: [successEmbed('Shuffled', `Shuffled **${queue.songs.length - 1}** queued tracks 🔀`)] });
  },
};