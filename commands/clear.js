// =============================================================================
// /clear — Clear the entire queue
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Clear all tracks from the queue'),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue || queue.songs.length <= 1) {
      return interaction.reply({ embeds: [errorEmbed('Queue Empty', 'The queue is already empty.')], ephemeral: true });
    }
    const count = queue.songs.length - 1;
    queue.songs.splice(1);
    await interaction.reply({ embeds: [successEmbed('Queue Cleared', `Removed **${count}** track(s) from the queue. 🗑`)] });
  },
};