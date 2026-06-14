// =============================================================================
// /autoplay — Toggle autoplay (auto-play related songs after queue ends)
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('autoplay')
    .setDescription('Toggle autoplay (related songs after queue ends)'),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) {
      return interaction.reply({ embeds: [errorEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
    }
    const mode = queue.toggleAutoplay();
    await interaction.reply({ embeds: [successEmbed('Autoplay', mode ? 'Autoplay **enabled** — related songs will be added when the queue ends.' : 'Autoplay **disabled**.')] });
  },
};